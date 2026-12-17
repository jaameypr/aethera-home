import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { MAX_AGE_MS, MIN_AGE_MS } from "./rules";

/**
 * What keeps the form from being a machine for sending mail: a stamp that
 * says when a form was handed out, and two counters. All of it lives in the
 * memory of the running server and nowhere else; a restart forgets it.
 */

/** How many messages one address may send, and all visitors together. */
const PER_ADDRESS = { max: 3, windowMs: 10 * 60 * 1000 };
const PER_HOUR = { max: 20, windowMs: 60 * 60 * 1000 };
const PER_DAY = { max: 60, windowMs: 24 * 60 * 60 * 1000 };
/** Addresses can be made up without end; the list of them cannot grow without end. */
const ADDRESSES_MAX = 2000;

interface Guard {
  secret: Buffer;
  byAddress: Map<string, number[]>;
  all: number[];
}

/* One state for the whole server, however often this file is loaded. */
const store = globalThis as typeof globalThis & { [key: symbol]: Guard | undefined };
const KEY = Symbol.for("aethera.contact.guard");
const guard: Guard = (store[KEY] ??= { secret: randomBytes(32), byAddress: new Map(), all: [] });

const sign = (text: string) => createHmac("sha256", guard.secret).update(text).digest("base64url");

/** A stamp for a form handed out now. Only this server can make one. */
export function stamp(now = Date.now()): string {
  const at = now.toString(36);
  return `${at}.${sign(`stamp:${at}`)}`;
}

/** What a stamp says about the form it came with. */
export function readStamp(value: string, now = Date.now()): "ok" | "early" | "old" | "bad" {
  const [at, mark, ...rest] = value.split(".");
  if (!at || !mark || rest.length > 0 || at.length > 12) return "bad";
  const expected = Buffer.from(sign(`stamp:${at}`));
  const given = Buffer.from(mark);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return "bad";
  const age = now - Number.parseInt(at, 36);
  if (!Number.isFinite(age) || age < 0) return "bad";
  if (age < MIN_AGE_MS) return "early";
  if (age > MAX_AGE_MS) return "old";
  return "ok";
}

/**
 * Counts one message that is about to be sent, or refuses it. The address a
 * request claims to come from can be forged, so the count per address is a
 * hint; the count for everybody together is what holds. The address itself
 * is not kept, only a mark made from it that leads back to nothing.
 */
export function admit(address: string, now = Date.now()): "ok" | "address" | "all" {
  const recent = (times: number[], windowMs: number) => times.filter((time) => now - time < windowMs);

  guard.all = recent(guard.all, PER_DAY.windowMs);
  if (guard.all.length >= PER_DAY.max) return "all";
  if (recent(guard.all, PER_HOUR.windowMs).length >= PER_HOUR.max) return "all";

  const mark = sign(`address:${address}`).slice(0, 22);
  const own = recent(guard.byAddress.get(mark) ?? [], PER_ADDRESS.windowMs);
  if (own.length >= PER_ADDRESS.max) return "address";

  for (const [key, times] of guard.byAddress) {
    if (recent(times, PER_ADDRESS.windowMs).length === 0) guard.byAddress.delete(key);
  }
  if (guard.byAddress.size >= ADDRESSES_MAX) {
    const oldest = guard.byAddress.keys().next().value;
    if (oldest !== undefined) guard.byAddress.delete(oldest);
  }

  guard.byAddress.delete(mark);
  guard.byAddress.set(mark, [...own, now]);
  guard.all.push(now);
  // Forgotten when its time is over, also if nobody writes after it.
  setTimeout(() => {
    const left = (guard.byAddress.get(mark) ?? []).filter((time) => Date.now() - time < PER_ADDRESS.windowMs);
    if (left.length === 0) guard.byAddress.delete(mark);
    else guard.byAddress.set(mark, left);
  }, PER_ADDRESS.windowMs + 1000).unref();
  return "ok";
}
