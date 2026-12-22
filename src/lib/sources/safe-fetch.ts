import { lookup } from "node:dns/promises";

export interface SafeFetchOptions {
  allowlist: string[];
  timeoutMs?: number;
  bodyCapBytes?: number;
  maxRedirects?: number;
  rateLimitPerMinute?: number;
  concurrency?: number;
  headers?: Record<string, string>;
  method?: string;
  signal?: AbortSignal;
}

export interface SafeFetchResult {
  status: number;
  headers: Headers;
  body: Buffer;
  url: string;
}

export function hostAllowed(host: string, allowlist: string[]): boolean {
  const h = host.toLowerCase().replace(/\.$/, "");
  return allowlist.some((a) => a.toLowerCase().replace(/\.$/, "") === h);
}

export function isPrivateIp(ip: string): boolean {
  const v4 = ip.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (v4) {
    const a = Number(v4[1]);
    const b = Number(v4[2]);
    const c = Number(v4[3]);
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 192 && b === 0 && c === 0) return true;
    if (a === 198 && (b === 18 || b === 19)) return true;
    if (a >= 224) return true;
    return false;
  }
  const lower = ip.toLowerCase();
  if (lower === "::1" || lower === "::") return true;
  if (lower.startsWith("::ffff:")) return isPrivateIp(lower.slice(7));
  if (lower.startsWith("fc") || lower.startsWith("fd")) return true;
  if (/^fe[89ab]/.test(lower)) return true;
  return false;
}

async function assertPublic(host: string, allowlist: string[]): Promise<void> {
  if (!hostAllowed(host, allowlist)) throw new Error(`host not allowed: ${host}`);
  const bare = host.replace(/^\[|\]$/g, "");
  if (isPrivateIp(bare)) throw new Error("private address blocked");
  const isIp = /^\d+\.\d+\.\d+\.\d+$/.test(bare) || bare.includes(":");
  if (isIp) return;
  const addrs = await lookup(bare, { all: true, verbatim: true });
  if (!addrs.length) throw new Error("dns empty");
  for (const a of addrs) if (isPrivateIp(a.address)) throw new Error("private dns blocked");
}

interface Sem {
  active: number;
  queue: Array<() => void>;
}
const sems = new Map<string, Sem>();

function getSem(host: string): Sem {
  let s = sems.get(host);
  if (!s) {
    s = { active: 0, queue: [] };
    sems.set(host, s);
  }
  return s;
}

async function acquire(s: Sem, max: number): Promise<() => void> {
  if (s.active < max) s.active++;
  else await new Promise<void>((resolve) => s.queue.push(resolve));
  let done = false;
  return () => {
    if (done) return;
    done = true;
    const next = s.queue.shift();
    if (next) next();
    else s.active--;
  };
}

interface Bucket {
  tokens: number;
  last: number;
}
const buckets = new Map<string, Bucket>();

async function rateLimit(host: string, perMinute: number): Promise<void> {
  const now = Date.now();
  let b = buckets.get(host);
  if (!b) {
    b = { tokens: perMinute, last: now };
    buckets.set(host, b);
  }
  b.tokens = Math.min(perMinute, b.tokens + ((now - b.last) / 60000) * perMinute);
  b.last = now;
  if (b.tokens < 1) {
    const wait = Math.ceil(((1 - b.tokens) * 60000) / perMinute);
    await new Promise((r) => setTimeout(r, wait));
    b.tokens = 1;
    b.last = Date.now();
  }
  b.tokens -= 1;
}

interface Breaker {
  failures: number;
  openUntil: number;
}
const breakers = new Map<string, Breaker>();

function breakerCheck(host: string) {
  const b = breakers.get(host);
  if (b && b.openUntil > Date.now()) throw new Error(`circuit open: ${host}`);
}

function breakerRecord(host: string, ok: boolean) {
  let b = breakers.get(host);
  if (!b) {
    b = { failures: 0, openUntil: 0 };
    breakers.set(host, b);
  }
  if (ok) {
    b.failures = 0;
    b.openUntil = 0;
    return;
  }
  b.failures++;
  if (b.failures >= 5) {
    b.openUntil = Date.now() + 60000;
    b.failures = 0;
  }
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

async function readCapped(res: Response, cap: number): Promise<Buffer> {
  if (!res.body) return Buffer.alloc(0);
  const reader = res.body.getReader();
  const chunks: Buffer[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      total += value.byteLength;
      if (total > cap) {
        await reader.cancel();
        throw new Error("body too large");
      }
      chunks.push(Buffer.from(value));
    }
  }
  return Buffer.concat(chunks);
}

async function once(start: URL, opts: SafeFetchOptions, allowlist: string[], timeoutMs: number, cap: number, maxRedirects: number): Promise<SafeFetchResult> {
  let current = start;
  let method = opts.method ?? "GET";

  for (let hop = 0; hop <= maxRedirects; hop++) {
    await assertPublic(current.hostname, allowlist);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const onAbort = () => controller.abort();
    opts.signal?.addEventListener("abort", onAbort, { once: true });
    try {
      const res = await fetch(current, { method, headers: opts.headers, redirect: "manual", signal: controller.signal });
      if ([301, 302, 303, 307, 308].includes(res.status)) {
        const loc = res.headers.get("location");
        if (!loc) throw new Error("redirect without location");
        if (hop === maxRedirects) throw new Error("too many redirects");
        const next = new URL(loc, current);
        if (next.protocol !== "https:" && next.protocol !== "http:") throw new Error("bad redirect protocol");
        current = next;
        if (res.status === 303) method = "GET";
        continue;
      }
      const len = Number(res.headers.get("content-length") ?? "0");
      if (len > cap) throw new Error("body too large");
      const body = await readCapped(res, cap);
      return { status: res.status, headers: res.headers, body, url: current.toString() };
    } finally {
      clearTimeout(timer);
      opts.signal?.removeEventListener("abort", onAbort);
    }
  }
  throw new Error("too many redirects");
}

export async function safeFetch(input: string, opts: SafeFetchOptions): Promise<SafeFetchResult> {
  const allowlist = opts.allowlist.map((a) => a.toLowerCase());
  const timeoutMs = opts.timeoutMs ?? 10000;
  const cap = opts.bodyCapBytes ?? 5 * 1024 * 1024;
  const maxRedirects = opts.maxRedirects ?? 3;
  const perMinute = opts.rateLimitPerMinute ?? 60;
  const maxConc = opts.concurrency ?? 4;

  let url: URL;
  try {
    url = new URL(input);
  } catch {
    throw new Error("invalid url");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("bad protocol");

  const host = url.hostname.toLowerCase();
  breakerCheck(host);
  const release = await acquire(getSem(host), maxConc);
  try {
    await rateLimit(host, perMinute);
    let lastErr: unknown;
    for (let attempt = 0; attempt <= 2; attempt++) {
      try {
        const res = await once(url, opts, allowlist, timeoutMs, cap, maxRedirects);
        breakerRecord(host, res.status < 500);
        if (res.status >= 500 && attempt < 2) {
          await sleep(300 * 2 ** attempt + Math.random() * 150);
          continue;
        }
        return res;
      } catch (err) {
        lastErr = err;
        breakerRecord(host, false);
        if (attempt < 2) {
          await sleep(300 * 2 ** attempt + Math.random() * 150);
          continue;
        }
      }
    }
    throw lastErr instanceof Error ? lastErr : new Error("fetch failed");
  } finally {
    release();
  }
}
