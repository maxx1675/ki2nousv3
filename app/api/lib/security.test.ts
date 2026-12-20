import { describe, it, expect } from "vitest";
import { Hono } from "hono";
import { RateLimiter, clientIp, contentSecurityPolicy, escapeAttr, isValidHost, safeOrigin, sameOriginGuard, securityHeaders } from "./security";

describe("safeOrigin", () => {
  it("accepte un hôte et un protocole valides", () => {
    expect(safeOrigin({ proto: "https", host: "qui-de-nous-ulya.onrender.com" }, "x")).toBe("https://qui-de-nous-ulya.onrender.com");
    expect(safeOrigin({ proto: "http", host: "localhost:5173" }, "x")).toBe("http://localhost:5173");
    expect(safeOrigin({ proto: "https", host: "[::1]:3000" }, "x")).toBe("https://[::1]:3000");
  });
  it("rejette les hôtes forgés (injection HTML, espaces, guillemets)", () => {
    expect(isValidHost("evil.com\"><script>")).toBe(false);
    expect(isValidHost("a b.com")).toBe(false);
    expect(safeOrigin({ proto: "https", host: "evil.com\"><script>", url: "https://ok.example/" }, "fb")).toBe("https://ok.example");
    expect(safeOrigin({ proto: "javascript", host: "evil.com", url: "https://ok.example/" }, "fb")).toBe("https://ok.example");
    expect(safeOrigin({ proto: "https", host: "a\r\nb", url: "nawak" }, "fb")).toBe("fb");
  });
  it("échappe les attributs HTML", () => {
    expect(escapeAttr(`"><img onerror='x'>&`)).toBe("&quot;&gt;&lt;img onerror=&#39;x&#39;&gt;&amp;");
  });
});

describe("RateLimiter", () => {
  it("bloque au-delà du plafond puis se réinitialise à la fenêtre suivante", () => {
    let t = 0;
    const lim = new RateLimiter({ windowMs: 1000, max: 2, now: () => t });
    expect(lim.allow("a")).toBe(true);
    expect(lim.allow("a")).toBe(true);
    expect(lim.allow("a")).toBe(false);
    expect(lim.allow("b")).toBe(true);
    t = 1000;
    expect(lim.allow("a")).toBe(true);
    lim.reset();
    expect(lim.allow("a")).toBe(true);
  });
});

describe("clientIp", () => {
  const req = (headers: Record<string, string>, socket?: string) => ({
    req: { header: (n: string) => headers[n.toLowerCase()], url: "https://x/" },
    env: { incoming: { socket: { remoteAddress: socket } } },
  });
  it("privilégie cf-connecting-ip puis X-Forwarded-For puis la socket", () => {
    expect(clientIp(req({ "cf-connecting-ip": "1.2.3.4", "x-forwarded-for": "9.9.9.9" }, "10.0.0.1"))).toBe("1.2.3.4");
    expect(clientIp(req({ "x-forwarded-for": "5.6.7.8, 10.0.0.2" }, "10.0.0.1"))).toBe("5.6.7.8");
    expect(clientIp(req({}, "10.0.0.1"))).toBe("10.0.0.1");
    expect(clientIp(req({}))).toBe("local");
  });
});

describe("middlewares", () => {
  const makeApp = () => {
    const app = new Hono();
    app.use("*", securityHeaders);
    app.use("/api/*", sameOriginGuard);
    app.get("/", (c) => c.html("<h1>ok</h1>"));
    app.post("/api/x", (c) => c.json({ ok: true }));
    return app;
  };
  it("ajoute les en-têtes de sécurité à toutes les réponses", async () => {
    const res = await makeApp().request("https://exemple.test/");
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    expect(res.headers.get("x-frame-options")).toBe("DENY");
    expect(res.headers.get("referrer-policy")).toBe("strict-origin-when-cross-origin");
    expect(res.headers.get("content-security-policy")).toContain("frame-ancestors 'none'");
  });
  it("refuse un POST venant d'un autre site, accepte le même site et les clients sans Origin", async () => {
    const app = makeApp();
    const bad = await app.request("https://exemple.test/api/x", {
      method: "POST",
      headers: { host: "exemple.test", origin: "https://mechant.test" },
    });
    expect(bad.status).toBe(403);
    // X-Forwarded-Host forgé ne contourne pas la vérification
    const forged = await app.request("https://exemple.test/api/x", {
      method: "POST",
      headers: { host: "exemple.test", "x-forwarded-host": "mechant.test", origin: "https://mechant.test" },
    });
    expect(forged.status).toBe(403);
    const ok = await app.request("https://exemple.test/api/x", {
      method: "POST",
      headers: { host: "exemple.test", origin: "https://exemple.test" },
    });
    expect(ok.status).toBe(200);
    const noOrigin = await app.request("https://exemple.test/api/x", { method: "POST" });
    expect(noOrigin.status).toBe(200);
  });
  it("la CSP autorise les lecteurs externes sans ouvrir sur n'importe quel script", () => {
    const csp = contentSecurityPolicy(true);
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("https://www.youtube.com");
    expect(csp).toContain("https://cdn.jsdelivr.net");
    expect(csp).toContain("'wasm-unsafe-eval'");
    expect(csp).not.toContain("script-src *");
    expect(csp).toContain("upgrade-insecure-requests");
    expect(contentSecurityPolicy(false)).not.toContain("upgrade-insecure-requests");
  });
});
