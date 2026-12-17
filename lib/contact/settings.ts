import { isAddress } from "./rules";

export interface MailSettings {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
  to: string;
}

/**
 * Where the form's mail goes, from the environment of the running server.
 * Read at every request, never at build time. If anything is missing or
 * wrong there is no form: half a setting must not look like a working one.
 */
export function mailSettings(): MailSettings | null {
  const env = process.env;
  const host = (env.CONTACT_SMTP_HOST ?? "").trim();
  const port = Number((env.CONTACT_SMTP_PORT ?? "").trim());
  const user = env.CONTACT_SMTP_USER ?? "";
  const pass = env.CONTACT_SMTP_PASS ?? "";
  const from = (env.CONTACT_FROM ?? "").trim();
  const to = ((env.CONTACT_TO ?? "").trim() || (env.IMPRINT_EMAIL ?? "").trim());

  if (!host || /\s/.test(host)) return null;
  if (!Number.isInteger(port) || port < 1 || port > 65535) return null;
  if (!user || !pass) return null;
  if (!isAddress(from) || !isAddress(to)) return null;

  return { host, port, user, pass, from, to };
}

/** Whether the page has a contact form at all. */
export function hasContactForm(): boolean {
  return mailSettings() !== null;
}
