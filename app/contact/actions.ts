"use server";

import { headers } from "next/headers";
import { deliver } from "@/lib/contact/deliver";
import { admit, readStamp, stamp } from "@/lib/contact/guard";
import { BODY_MAX, EMAIL_MAX, MESSAGE_MAX, NAME_MAX, check, type FieldErrors, type Fields } from "@/lib/contact/rules";
import { mailSettings } from "@/lib/contact/settings";
import { SITE_URL } from "@/lib/site";

export interface FormState {
  /** "sent" only when the mail server took the message. */
  status: "new" | "sent" | "invalid" | "failed";
  /** For "failed": what to tell the visitor. Never a detail of the failure. */
  notice?: string;
  values: Fields;
  errors: FieldErrors;
  /** The stamp of the form that is shown next. */
  stamp: string;
}

const EMPTY: Fields = { name: "", email: "", message: "" };

const NOT_SENT = "Your message was not sent.";

/** A request from this site says so in its Origin (or, in old browsers, its Referer). */
function fromThisSite(request: Headers): boolean {
  const own = new Set([new URL(SITE_URL).host]);
  for (const header of ["host", "x-forwarded-host"]) {
    const host = request.get(header)?.split(",")[0].trim().toLowerCase();
    if (host) own.add(host);
  }
  if (request.get("sec-fetch-site") === "cross-site") return false;
  const source = request.get("origin") ?? request.get("referer");
  if (!source) return false;
  try {
    return own.has(new URL(source).host.toLowerCase());
  } catch {
    return false;
  }
}

/** The address the request claims to come from: what the proxy in front passes on, as a hint only. */
function claimedAddress(request: Headers): string {
  return (
    request.get("cf-connecting-ip")?.trim() ||
    request.get("x-forwarded-for")?.split(",")[0].trim() ||
    request.get("x-real-ip")?.trim() ||
    "unknown"
  ).slice(0, 64);
}

export async function sendMessage(_previous: FormState, form: FormData): Promise<FormState> {
  const read = (name: string, max: number) => {
    const value = form.get(name);
    // One more than allowed is kept, so that "too long" can still be told; the rest is dropped unread.
    return typeof value === "string" ? value.slice(0, max + 1) : "";
  };
  const raw: Fields = {
    name: read("name", NAME_MAX),
    email: read("email", EMAIL_MAX),
    message: read("message", MESSAGE_MAX + 2000),
  };
  const given = read("stamp", 100);
  const age = readStamp(given);
  /** What was typed goes back into the form, so that nothing is lost. A stamp that still counts is kept. */
  const failed = (notice: string): FormState => ({
    status: "failed",
    notice,
    values: raw,
    errors: {},
    stamp: age === "ok" || age === "early" ? given : stamp(),
  });

  const settings = mailSettings();
  if (!settings) return failed(NOT_SENT);

  const request = await headers();
  if (!fromThisSite(request)) return failed(NOT_SENT);
  if (Number(request.get("content-length") ?? 0) > BODY_MAX) return failed(`${NOT_SENT} It is too long.`);

  // A field no person sees or reaches. Filled in, it was a program.
  if (read("topic", 200) !== "") return failed(NOT_SENT);

  if (age === "early") return failed(`${NOT_SENT} That was very quick: please press Send once more.`);
  if (age !== "ok") return failed(`${NOT_SENT} The form was open for too long. Please press Send once more.`);

  const { fields, errors } = check(raw);
  if (Object.keys(errors).length > 0) {
    return { status: "invalid", values: raw, errors, stamp: given };
  }

  if (admit(claimedAddress(request)) !== "ok") {
    return failed(`${NOT_SENT} Too many messages have come in for now. Please try again later.`);
  }

  if (!(await deliver(settings, fields))) return failed(NOT_SENT);

  return { status: "sent", values: EMPTY, errors: {}, stamp: stamp() };
}
