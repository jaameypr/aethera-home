import nodemailer from "nodemailer";
import type { Fields } from "./rules";
import type { MailSettings } from "./settings";

/**
 * Hands one message to the mail server. True only if the server took it for
 * the one recipient there is.
 *
 * The recipient and the sender come from the settings, never from the
 * request. What the visitor typed is the text of the mail and its Reply-To,
 * nothing else: the subject is fixed, and there is no copy to the visitor,
 * or the form could send mail to strangers.
 */
export async function deliver(settings: MailSettings, fields: Fields): Promise<boolean> {
  const transport = nodemailer.createTransport({
    host: settings.host,
    port: settings.port,
    // Port 465 speaks TLS from the first byte; every other port must upgrade before anything is said.
    secure: settings.port === 465,
    requireTLS: true,
    auth: { user: settings.user, pass: settings.pass },
    tls: { rejectUnauthorized: true, minVersion: "TLSv1.2" },
    dnsTimeout: 10_000,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
    disableFileAccess: true,
    disableUrlAccess: true,
  });

  const text = [
    "A message from the contact form of the Aethera homepage.",
    "",
    `Name: ${fields.name || "(not given)"}`,
    `E-mail: ${fields.email}`,
    "",
    fields.message,
    "",
    "-- ",
    "The address was typed into the form and is not verified. A reply to this mail goes to it.",
  ].join("\n");

  try {
    const info = await transport.sendMail({
      from: settings.from,
      to: settings.to,
      replyTo: fields.email,
      subject: "Message from the Aethera homepage",
      text,
    });
    return info.accepted.length === 1 && info.rejected.length === 0;
  } catch (error) {
    // The kind of failure only: no address, no text, nothing the mail server said.
    const code = (error as { code?: unknown }).code;
    const kind = typeof code === "string" && /^[A-Z0-9_]{3,40}$/.test(code) ? code : "unknown";
    console.error(`contact: the mail server did not take the message (${kind})`);
    return false;
  } finally {
    transport.close();
  }
}
