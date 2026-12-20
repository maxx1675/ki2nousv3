/**
 * Cœur du relais de salons (sans dépendance à Hono : c'est ce qui est testé dans relay.test.ts).
 *
 * Ce que fait le relais, en plus de simplement transmettre les messages :
 *  - HÔTE : le 1er arrivé (ou celui qui crée le salon) est l'hôte. Si l'hôte disparaît plus de
 *    HOST_GRACE_MS (coupure réseau, onglet fermé…), le relais désigne automatiquement un autre joueur
 *    (le plus ancien encore connecté) et lui envoie la dernière « photo » (snapshot) de la partie :
 *    la partie continue. Si l'ancien hôte revient, il redevient un simple joueur.
 *  - REPRISE : un salon vide est gardé ROOM_TTL_MS (au lieu d'être supprimé immédiatement), avec son
 *    snapshot : tout le monde peut se reconnecter (téléphones verrouillés, page rechargée…).
 *  - CLASSEMENT DE SOIRÉE : les résultats de chaque jeu s'additionnent par code de salon.
 */

import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export type Sink = { send(event: string, data: unknown): void; close(): void };
type Conn = { id: string; cid: string; sink: Sink };
type Ticket = { room: Room; cid: string; exp: number };
type Snap = { data: unknown; ts: number; epoch: number };
export type Room = {
  name: string;
  createdAt: number;
  lastActive: number;
  emptySince: number;
  hostCid: string;
  epoch: number;
  hostLostAt: number;
  order: string[];
  conns: Map<string, Conn>;
  snap: Snap | null;
};

export type Row = { cid: string; n: string; e: string; c: string; total: number; wins: number; games: number; per: Record<string, number> };
type Party = { code: string; ts: number; rows: Map<string, Row>; sids: Set<string>; history: { game: string; sid: string; ts: number }[] };

export const ROOM_RE = /^[A-Za-z0-9-]{3,16}$/;
export const RANK_PTS = [10, 7, 5, 4, 3, 2];
/** Sujets que seul l'hôte (ou le serveur) peut émettre : un invité ne doit pas pouvoir
 *  fabriquer un faux état de partie, expulser quelqu'un ou lancer un jeu à sa place. */
export const HOST_ONLY_TOPICS = new Set([
  "st", "go", "back", "kick", "kicked", "late", "full", "priv", "key", "play", "content",
  "err", "pv", "clips", "board", "mt-state",
]);
const MAX_ORDER = 128;

export type RelayOpts = {
  now?: () => number;
  hostGraceMs?: number;
  roomTtlMs?: number;
  maxRooms?: number;
  maxConnsPerRoom?: number;
  ticketTtlMs?: number;
  secret?: string;
};

export type JoinResult =
  | { ok: true; conn: string; host: boolean; epoch: number; hostCid: string; serverNow: number; token: string; snap?: unknown }
  | { ok: false; status: number; error: string; code?: string };

export class Relay {
  rooms = new Map<string, Room>();
  parties = new Map<string, Party>();
  publicRooms = new Map<string, { game: string; room: string; host: string; count: number; max: number; ts: number }>();
  tickets = new Map<string, Ticket>();
  now: () => number;
  hostGraceMs: number;
  roomTtlMs: number;
  maxRooms: number;
  maxConnsPerRoom: number;
  ticketTtlMs: number;
  secret: string;

  constructor(o: RelayOpts = {}) {
    this.now = o.now ?? Date.now;
    this.hostGraceMs = o.hostGraceMs ?? 20_000;
    this.roomTtlMs = o.roomTtlMs ?? 20 * 60_000;
    this.maxRooms = o.maxRooms ?? 2000;
    this.maxConnsPerRoom = o.maxConnsPerRoom ?? 32;
    this.ticketTtlMs = o.ticketTtlMs ?? 2 * 60_000;
    this.secret = o.secret ?? randomBytes(32).toString("hex");
  }

  /* ---------- jetons d'identité ---------- */
  /** Jeton secret lié au couple (salon, cid). Sans lui, impossible de reprendre l'identité
   *  d'un joueur déjà présent (et surtout pas celle de l'hôte). */
  tokenFor(room: string, cid: string): string {
    return createHmac("sha256", this.secret).update(`${room}\n${cid}`).digest("base64url");
  }
  private validToken(room: Room, cid: string, token: string): boolean {
    if (!token) return false;
    const a = Buffer.from(token);
    const b = Buffer.from(this.tokenFor(room.name, cid));
    return a.length === b.length && timingSafeEqual(a, b);
  }
  private pruneTickets() {
    const t = this.now();
    if (this.tickets.size < 5000) return;
    for (const [k, v] of this.tickets) if (v.exp < t) this.tickets.delete(k);
    while (this.tickets.size > 10000) {
      const first = this.tickets.keys().next().value;
      if (first === undefined) break;
      this.tickets.delete(first);
    }
  }

  /* ---------- utilitaires ---------- */
  liveCids(room: Room): Set<string> {
    return new Set([...room.conns.values()].map((c) => c.cid));
  }
  private newRoom(name: string): Room {
    const t = this.now();
    return { name, createdAt: t, lastActive: t, emptySince: t, hostCid: "", epoch: 0, hostLostAt: t, order: [], conns: new Map(), snap: null };
  }
  private broadcastPeers(room: Room) {
    const peers = [...this.liveCids(room)];
    for (const c of room.conns.values()) c.sink.send("peers", peers);
  }
  private promote(room: Room, cid: string) {
    room.hostCid = cid;
    room.epoch++;
    room.hostLostAt = 0;
    for (const c of room.conns.values()) {
      const msg: { cid: string; epoch: number; snap?: unknown } = { cid, epoch: room.epoch };
      if (c.cid === cid && room.snap) msg.snap = room.snap.data;
      c.sink.send("host", msg);
    }
  }

  /* ---------- connexion ---------- */
  join(p: { room: unknown; cid: unknown; create?: unknown; resume?: unknown; wasHost?: unknown; token?: unknown }): JoinResult {
    const name = String(p.room ?? "");
    const cid = String(p.cid ?? "");
    if (!ROOM_RE.test(name) || !cid || cid.length > 32 || !/^[A-Za-z0-9_.-]+$/.test(cid)) {
      return { ok: false, status: 400, error: "Salon introuvable" };
    }
    const create = p.create === true;
    const resume = p.resume === true;
    const wasHost = p.wasHost === true;
    const token = typeof p.token === "string" ? p.token.slice(0, 128) : "";
    let room = this.rooms.get(name);
    let fresh = false;

    // Un vieux salon vide avec le même code : seul un membre qui prouve son identité
    // (jeton) peut le recréer ; sinon on ne détruit pas le salon et le client créateur
    // choisira un autre code (Net.enter voit host:false).
    if (room && create && room.conns.size === 0) {
      if (room.order.includes(cid) && this.validToken(room, cid, token)) {
        this.rooms.delete(name);
        room = undefined;
      }
    }
    if (!room) {
      if (!create && !resume) return { ok: false, status: 404, error: "Salon introuvable", code: "noroom" };
      if (this.rooms.size >= this.maxRooms) this.sweep();
      if (this.rooms.size >= this.maxRooms) return { ok: false, status: 503, error: "Trop de salons actifs" };
      room = this.newRoom(name);
      this.rooms.set(name, room);
      fresh = true;
    } else if (room.order.includes(cid) || room.hostCid === cid) {
      // cid déjà connu du salon : le jeton est obligatoire (empêche d'usurper l'hôte ou un joueur).
      if (!this.validToken(room, cid, token)) {
        return { ok: false, status: 403, error: "Identité refusée : reprends la partie depuis ton appareil.", code: "badid" };
      }
    }
    // salon sans hôte (tout neuf, ou recréé après un redémarrage du serveur) :
    // le créateur, ou l'ancien hôte qui revient, devient hôte tout de suite.
    if (!room.hostCid && (create || (wasHost && (fresh || room.order.includes(cid))))) {
      room.hostCid = cid;
      room.hostLostAt = 0;
    }
    if (!room.order.includes(cid) && room.order.length < MAX_ORDER) room.order.push(cid);
    room.lastActive = this.now();
    const host = room.hostCid === cid;
    const conn = crypto.randomUUID();
    this.tickets.set(conn, { room, cid, exp: this.now() + this.ticketTtlMs });
    this.pruneTickets();
    const res: JoinResult = { ok: true, conn, host, epoch: room.epoch, hostCid: room.hostCid, serverNow: this.now(), token: this.tokenFor(name, cid) };
    if (host && room.snap) res.snap = room.snap.data;
    return res;
  }

  /** Branche un flux SSE. Le billet `conn` doit avoir été délivré par join() pour ce couple (salon, cid). */
  open(roomName: string, cid: string, conn: string, sink: Sink): { ok: true; close: () => void } | { ok: false; status: number } {
    if (!ROOM_RE.test(roomName) || !cid || cid.length > 32 || !conn || conn.length > 64) return { ok: false, status: 400 };
    const room = this.rooms.get(roomName);
    if (!room) return { ok: false, status: 404 };
    const ticket = this.tickets.get(conn);
    if (!ticket || ticket.room !== room || ticket.cid !== cid || ticket.exp < this.now()) return { ok: false, status: 403 };
    if (room.conns.size >= this.maxConnsPerRoom && !room.conns.has(conn)) return { ok: false, status: 429 };
    const old = room.conns.get(conn);
    if (old && old.sink !== sink) old.sink.close();
    room.conns.set(conn, { id: conn, cid, sink });
    if (!room.order.includes(cid) && room.order.length < MAX_ORDER) room.order.push(cid);
    room.emptySince = 0;
    room.lastActive = this.now();
    if (cid === room.hostCid) room.hostLostAt = 0;
    sink.send("host", { cid: room.hostCid, epoch: room.epoch });
    this.broadcastPeers(room);
    return {
      ok: true,
      close: () => this.dropConn(roomName, conn, sink),
    };
  }

  private dropConn(roomName: string, conn: string, sink?: Sink) {
    const room = this.rooms.get(roomName);
    if (!room) return;
    const c = room.conns.get(conn);
    if (!c || (sink && c.sink !== sink)) return;
    room.conns.delete(conn);
    const live = this.liveCids(room);
    if (room.hostCid && !live.has(room.hostCid) && !room.hostLostAt) room.hostLostAt = this.now();
    if (room.conns.size === 0) room.emptySince = this.now();
    this.broadcastPeers(room);
  }

  leave(roomName: string, conn: string) {
    const room = this.rooms.get(String(roomName));
    const c = room?.conns.get(String(conn));
    if (room && c) {
      c.sink.close();
      this.dropConn(room.name, c.id, c.sink);
    }
  }

  /* ---------- messages ---------- */
  event(p: { room: unknown; conn: unknown; topic: unknown; data: unknown; to?: unknown }) {
    const roomName = String(p.room ?? "");
    const from = String(p.conn ?? "");
    const topic = String(p.topic ?? "");
    const to = p.to ? String(p.to) : "";
    const room = this.rooms.get(roomName);
    if (!room) return { ok: false as const, status: 404, error: "Salon introuvable", code: "noroom" };
    if (!topic || topic.length > 24) return { ok: false as const, status: 400, error: "Sujet invalide" };
    const sender = room.conns.get(from);
    if (!sender) return { ok: false as const, status: 403, error: "Connexion inconnue", code: "noconn" };
    if (HOST_ONLY_TOPICS.has(topic) && sender.cid !== room.hostCid) {
      return { ok: false as const, status: 403, error: "Réservé à l'hôte" };
    }
    room.lastActive = this.now();
    // `cid` est l'identité vérifiée par le relais (jeton) : les clients l'utilisent à la place
    // du champ `p` fourni par l'émetteur pour savoir qui agit réellement.
    const payload = { topic, data: p.data, from, cid: sender.cid, serverNow: this.now() };
    let delivered = 0;
    const targetCid = to === "host" ? room.hostCid : to;
    for (const [id, cn] of room.conns) {
      if (id === from) continue;
      if (to && !(cn.cid === targetCid || id === to)) continue;
      cn.sink.send("evt", payload);
      delivered++;
    }
    return { ok: true as const, delivered };
  }

  /** Envoi initié par le serveur lui-même (ex. classement de soirée). */
  serverBroadcast(roomName: string, topic: string, data: unknown) {
    const room = this.rooms.get(roomName);
    if (!room) return 0;
    let n = 0;
    for (const cn of room.conns.values()) {
      cn.sink.send("evt", { topic, data, from: "server", serverNow: this.now() });
      n++;
    }
    return n;
  }

  /* ---------- snapshot de l'hôte ---------- */
  setSnap(roomName: string, conn: string, data: unknown) {
    const room = this.rooms.get(String(roomName));
    if (!room) return { ok: false as const, status: 404 };
    const c = room.conns.get(String(conn));
    if (!c) return { ok: false as const, status: 403 };
    if (c.cid !== room.hostCid) return { ok: false as const, status: 409 };
    room.snap = { data, ts: this.now(), epoch: room.epoch };
    return { ok: true as const };
  }

  /* ---------- balayage périodique (promotion d'hôte, nettoyage) ---------- */
  sweep() {
    const t = this.now();
    for (const [name, room] of this.rooms) {
      const live = this.liveCids(room);
      if (live.size === 0) {
        if (!room.emptySince) room.emptySince = t;
        if (t - room.emptySince > this.roomTtlMs) this.rooms.delete(name);
        continue;
      }
      room.emptySince = 0;
      if (room.hostCid && live.has(room.hostCid)) {
        room.hostLostAt = 0;
        continue;
      }
      if (!room.hostLostAt) room.hostLostAt = t;
      if (t - room.hostLostAt >= this.hostGraceMs) {
        const next = room.order.find((cid) => live.has(cid)) ?? [...live][0];
        this.promote(room, next);
      }
    }
    for (const [k, v] of this.publicRooms) if (t - v.ts > 45_000) this.publicRooms.delete(k);
    for (const [k, p] of this.parties) if (t - p.ts > 12 * 3600_000) this.parties.delete(k);
  }

  /* ---------- salons publics ---------- */
  setPublic(b: { room?: unknown; game?: unknown; host?: unknown; count?: unknown; max?: unknown; close?: unknown }) {
    const room = String(b.room ?? "");
    const game = String(b.game ?? "").slice(0, 16);
    if (!ROOM_RE.test(room) || !/^[A-Za-z0-9_-]{1,16}$/.test(game)) return false;
    if (b.close) this.publicRooms.delete(room);
    else if (this.publicRooms.size < 2000) {
      const max = Math.max(2, Math.min(64, Math.round(Number(b.max)) || 20));
      const count = Math.max(1, Math.min(max, Math.round(Number(b.count)) || 1));
      const host = String(b.host ?? "").replace(/[<>"'`\u0000-\u001f]/g, "").trim().slice(0, 20);
      this.publicRooms.set(room, { game, room, host, count, max, ts: this.now() });
    }
    return true;
  }
  listPublic(game: string) {
    const t = this.now();
    const out: unknown[] = [];
    for (const [k, v] of this.publicRooms) {
      if (t - v.ts > 45_000) this.publicRooms.delete(k);
      else if (v.game === game) out.push(v);
    }
    return out;
  }

  /* ---------- classement de la soirée ---------- */
  static partyCode(room: string): string {
    const m = /^(?:[a-z]{2,4}-)?([A-Za-z0-9]{4})$/.exec(room);
    return m ? m[1].toUpperCase() : "";
  }

  score(p: { room: unknown; conn: unknown; sid: unknown; game: unknown; scores: unknown }) {
    const roomName = String(p.room ?? "");
    const room = this.rooms.get(roomName);
    if (!room) return { ok: false as const, status: 404, error: "Salon introuvable" };
    const c = room.conns.get(String(p.conn ?? ""));
    if (!c) return { ok: false as const, status: 403, error: "Connexion inconnue" };
    if (c.cid !== room.hostCid) return { ok: false as const, status: 403, error: "Réservé à l'hôte" };
    const code = Relay.partyCode(roomName);
    const sid = String(p.sid ?? "").slice(0, 40);
    const game = String(p.game ?? "").slice(0, 8);
    if (!code || !sid || !game || !Array.isArray(p.scores)) return { ok: false as const, status: 400, error: "Requête invalide" };
    const scores = (p.scores as Record<string, unknown>[])
      .slice(0, 40)
      .map((s) => ({
        cid: String(s.cid ?? "").slice(0, 32),
        n: String(s.n ?? "?").replace(/[<>]/g, "").slice(0, 24),
        e: String(s.e ?? "").slice(0, 8),
        c: /^#[0-9a-fA-F]{6}$/.test(String(s.c ?? "")) ? String(s.c) : "",
        s: Number(s.s),
      }))
      .filter((s) => s.cid && Number.isFinite(s.s));
    if (scores.length < 2) return { ok: false as const, status: 400, error: "Il faut au moins 2 joueurs" };

    let party = this.parties.get(code);
    if (!party) {
      if (this.parties.size >= 500) this.sweep();
      party = { code, ts: this.now(), rows: new Map(), sids: new Set(), history: [] };
      this.parties.set(code, party);
    }
    party.ts = this.now();
    if (party.sids.has(sid)) return { ok: true as const, dup: true, board: this.board(code) };
    party.sids.add(sid);
    party.history.push({ game, sid, ts: this.now() });
    if (party.history.length > 100) party.history.shift();

    const sorted = [...scores].sort((a, b) => b.s - a.s);
    sorted.forEach((s) => {
      const rank = sorted.findIndex((x) => x.s === s.s); // égalité = même rang
      const pts = RANK_PTS[rank] ?? 1;
      let row = party!.rows.get(s.cid);
      if (!row) {
        row = { cid: s.cid, n: s.n, e: s.e, c: s.c, total: 0, wins: 0, games: 0, per: {} };
        party!.rows.set(s.cid, row);
      }
      row.n = s.n;
      row.e = s.e;
      row.c = s.c;
      row.total += pts;
      row.games += 1;
      if (rank === 0) row.wins += 1;
      row.per[game] = (row.per[game] ?? 0) + pts;
    });
    const board = this.board(code);
    // on prévient le « salon de la soirée » (page /soiree/) s'il est ouvert
    this.serverBroadcast("pt-" + code, "board", board);
    return { ok: true as const, dup: false, board };
  }

  board(code: string) {
    const party = this.parties.get(String(code).toUpperCase());
    if (!party) return { rows: [] as Row[], games: 0, last: null as null | { game: string; ts: number } };
    const rows = [...party.rows.values()].sort((a, b) => b.total - a.total || b.wins - a.wins || a.n.localeCompare(b.n));
    const last = party.history[party.history.length - 1] ?? null;
    return { rows, games: party.history.length, last: last ? { game: last.game, ts: last.ts } : null };
  }
}
