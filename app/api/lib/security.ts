import type { Context, Next } from "hono";
import { env } from "./env";

/**
 * Petits utilitaires de sécurité partagés par les routes HTTP.
 * Aucun ne dépend d'un état de jeu : ils sont testés dans security.test.ts.
 */

type ReqLike = {
  req: { header: (name: string) => string | undefined; url: string };
  env?: unknown;
};

const HOST_RE = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)*[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?::\d{1,5})?$/i;
const IPV6_HOST_RE = /^\[[0-9a-f:.]+\](?::\d{1,5})?$/i;

export function isValidHost(host: string): boolean {
  return host.length > 0 && host.length <= 255 && (HOST_RE.test(host) || IPV6_HOST_RE.test(host));
}

export function isValidProto(proto: string): boolean {
  return proto === "http" || proto === "https";
}

export function escapeAttr(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);
}

/**
 * Construit l'origine publique du site à partir des en-têtes de la requête, sans jamais
 * faire confiance à un Host / X-Forwarded-Host arbitraire (sinon injection HTML dans les
 * balises OG de la page d'accueil, ou empoisonnement de cache).
 */
export function safeOrigin(input: { proto?: string; host?: string; url?: string }, fallback = ""): string {
  const proto = (input.proto ?? "").split(",")[0].trim().toLowerCase();
  const host = (input.host ?? "").split(",")[0].trim().toLowerCase();
  if (isValidProto(proto) && isValidHost(host)) return `${proto}://${host}`;
  try {
    const u = new URL(input.url ?? "");
    if ((u.protocol === "http:" || u.protocol === "https:") && isValidHost(u.host)) return u.origin;
  } catch {
    /* URL illisible */
  }
  return fallback;
}

/** IP cliente pour les limites de débit. Cloudflare renseigne cf-connecting-ip ; sinon on
 *  prend la première entrée de X-Forwarded-For (Render), puis X-Real-IP, puis la socket. */
export function clientIp(c: ReqLike): string {
  const h = (name: string) => (c.req.header(name) ?? "").trim();
  const socket = (c.env as { incoming?: { socket?: { remoteAddress?: string } } } | undefined)?.incoming?.socket?.remoteAddress ?? "";
  const raw = h("cf-connecting-ip") || h("x-forwarded-for").split(",")[0].trim() || h("x-real-ip") || socket;
  if (!raw) return "local";
  const cleaned = raw.replace(/[^0-9a-fA-F:._-]/g, "").slice(0, 64);
  return cleaned || "local";
}

/** Limiteur à fenêtre fixe, en mémoire (suffisant pour un serveur unique). */
export class RateLimiter {
  private hits = new Map<string, { n: number; reset: number }>();
  private windowMs: number;
  private max: number;
  private maxKeys: number;
  private now: () => number;

  constructor(o: { windowMs: number; max: number; maxKeys?: number; now?: () => number }) {
    this.windowMs = o.windowMs;
    this.max = o.max;
    this.maxKeys = o.maxKeys ?? 5000;
    this.now = o.now ?? Date.now;
  }

  /** true si la requête passe, false si la limite est dépassée. */
  allow(key: string): boolean {
    const now = this.now();
    const cur = this.hits.get(key);
    if (!cur || now >= cur.reset) {
      this.hits.set(key, { n: 1, reset: now + this.windowMs });
      this.prune(now);
      return true;
    }
    cur.n += 1;
    return cur.n <= this.max;
  }

  private prune(now: number) {
    if (this.hits.size <= this.maxKeys) return;
    for (const [k, v] of this.hits) if (now >= v.reset) this.hits.delete(k);
    if (this.hits.size > this.maxKeys) {
      let drop = this.hits.size - this.maxKeys;
      for (const k of this.hits.keys()) {
        if (drop-- <= 0) break;
        this.hits.delete(k);
      }
    }
  }

  reset() {
    this.hits.clear();
  }
}

/** Réponse 429 homogène pour les routes. */
export function tooMany(c: Context) {
  c.header("Retry-After", "30");
  return c.json({ ok: false, error: "Trop de requêtes, réessaie dans un instant" }, 429);
}

/**
 * Refuse les POST/PUT/PATCH/DELETE dont l'en-tête Origin appartient à un autre site.
 * Les clients sans Origin (curl, tests, sendBeacon de certains navigateurs) restent acceptés :
 * les endpoints restent protégés par leurs jetons / connexions.
 */
export async function sameOriginGuard(c: Context, next: Next) {
  const method = c.req.method.toUpperCase();
  if (method !== "GET" && method !== "HEAD" && method !== "OPTIONS") {
    const origin = c.req.header("origin");
    if (origin !== undefined) {
      let originHost = "";
      try {
        originHost = new URL(origin).host.toLowerCase();
      } catch {
        return c.json({ ok: false, error: "Origine refusée" }, 403);
      }
      // On compare au Host réellement reçu (et non à X-Forwarded-Host, que le client peut forger).
      const hostHeader = (c.req.header("host") ?? "").split(",")[0].trim();
      let reqHost = hostHeader.toLowerCase();
      if (!reqHost) {
        try {
          reqHost = new URL(c.req.url).host.toLowerCase();
        } catch {
          reqHost = "";
        }
      }
      if (!originHost || !reqHost || originHost !== reqHost) {
        return c.json({ ok: false, error: "Origine refusée" }, 403);
      }
    }
  }
  await next();
}

const CSP_DIRECTIVES = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  // Les pages de jeux embarquent leur script et leur style : 'unsafe-inline' reste requis.
  // 'wasm-unsafe-eval' est nécessaire à MediaPipe (Poker Face) ; www.youtube.com sert l'API IFrame du Blind Test.
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://cdn.jsdelivr.net https://www.youtube.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  "media-src 'self' data: blob: https:",
  "connect-src 'self' data: blob: https://cdn.jsdelivr.net https://storage.googleapis.com",
  "frame-src https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com https://www.dailymotion.com https://www.tiktok.com https://www.instagram.com",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
];

export function contentSecurityPolicy(production: boolean): string {
  const parts = [...CSP_DIRECTIVES];
  if (production) parts.push("upgrade-insecure-requests");
  return parts.join("; ");
}

/** En-têtes de sécurité appliqués à toutes les réponses (HTML, API, SSE, statique). */
export async function securityHeaders(c: Context, next: Next) {
  await next();
  c.header("X-Content-Type-Options", "nosniff");
  c.header("Referrer-Policy", "strict-origin-when-cross-origin");
  c.header("X-Frame-Options", "DENY");
  c.header("Permissions-Policy", "camera=(self), microphone=(self), geolocation=(), payment=(), usb=()");
  c.header("Content-Security-Policy", contentSecurityPolicy(env.isProduction));
  if (env.isProduction) c.header("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
}
