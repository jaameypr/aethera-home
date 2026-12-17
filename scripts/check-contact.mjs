/**
 * Checks the contact form end to end, against the built site and a mail
 * server that runs only on this machine. No mail leaves it.
 *
 *   npm run build && npm run check:contact
 *
 * With `-- --serve` it checks nothing and keeps the site running with
 * example data instead, to try the form by hand: what is sent shows up in
 * this terminal.
 *
 * It posts the form the way a browser without script does, and looks at
 * what the page answers and at what arrived at the mail server. Needs
 * `openssl` on the path, for a certificate that lives as long as the run.
 */
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { SMTPServer } from "smtp-server";

const SITE = 3211;
const SMTP = 2525;
const SMTP_PLAIN = 2526;
const ORIGIN = `http://localhost:${SITE}`;
const USER = "form-user";
const PASS = "form-secret-9f2c";
const FROM = "form@example.com";
const TO = "owner@example.com";
const VISITOR = "ada@example.org";
const TEXT = "Hello, a question about nodes.\nSecond line.";
const SERVE = process.argv.includes("--serve");

if (!existsSync(".next/BUILD_ID")) {
  console.error("Build the site first: npm run build");
  process.exit(1);
}

/* ------------------------------------------------------------------ */
/* A certificate for localhost, trusted by the site for this run only   */
/* ------------------------------------------------------------------ */
const dir = mkdtempSync(join(tmpdir(), "contact-check-"));
const keyFile = join(dir, "key.pem");
const certFile = join(dir, "cert.pem");
execFileSync(
  "openssl",
  ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "1", "-subj", "/CN=localhost", "-addext", "subjectAltName=DNS:localhost", "-keyout", keyFile, "-out", certFile],
  { stdio: "ignore", env: { ...process.env, MSYS_NO_PATHCONV: "1" } },
);

/* ------------------------------------------------------------------ */
/* The mail server                                                     */
/* ------------------------------------------------------------------ */
/** Every mail that was handed over: envelope and the raw text. */
const inbox = [];
let refuseRecipients = false;

function mailServer(port, options) {
  const server = new SMTPServer({
    logger: false,
    authOptional: false,
    disabledCommands: options.tls ? [] : ["STARTTLS"],
    key: readFileSync(keyFile),
    cert: readFileSync(certFile),
    onAuth(auth, _session, done) {
      if (auth.username === USER && auth.password === PASS) done(null, { user: USER });
      else done(new Error("Invalid login"));
    },
    onRcptTo(address, _session, done) {
      if (refuseRecipients) done(Object.assign(new Error("No such user"), { responseCode: 550 }));
      else done();
    },
    onData(stream, session, done) {
      let raw = "";
      stream.on("data", (chunk) => (raw += chunk));
      stream.on("end", () => {
        inbox.push({ from: session.envelope.mailFrom.address, to: session.envelope.rcptTo.map((r) => r.address), raw });
        if (SERVE) console.log(`\n--- a mail arrived ---\n${raw}`);
        done();
      });
    },
  });
  server.on("error", () => {});
  return new Promise((resolve) => server.listen(port, "127.0.0.1", () => resolve(server)));
}

/* ------------------------------------------------------------------ */
/* The site                                                            */
/* ------------------------------------------------------------------ */
let site = null;
let siteLog = "";

const BASE_ENV = {
  IMPRINT_NAME: "Erika Musterfrau",
  IMPRINT_CARE_OF: "",
  IMPRINT_STREET: "Musterweg 12",
  IMPRINT_CITY: "12345 Musterstadt",
  IMPRINT_COUNTRY: "Deutschland",
  IMPRINT_EMAIL: "kontakt@example.com",
  IMPRINT_PHONE: "+49 30 0000000",
  CONTACT_SMTP_HOST: "localhost",
  CONTACT_SMTP_PORT: String(SMTP),
  CONTACT_SMTP_USER: USER,
  CONTACT_SMTP_PASS: PASS,
  CONTACT_FROM: FROM,
  CONTACT_TO: TO,
  PRIVACY_HOSTER: "",
  PRIVACY_PROXY: "",
  PRIVACY_MAIL: "",
  PRIVACY_LOG_DAYS: "",
  PRIVACY_TRANSFER: "",
};

/** What only the operator knows, made up. */
const PRIVACY = {
  PRIVACY_HOSTER: "Beispiel Hosting GmbH, Musterstadt",
  PRIVACY_PROXY: "Beispiel-CDN (Beispiel Inc., USA)",
  PRIVACY_MAIL: "Beispiel Mail GmbH, Musterstadt",
  PRIVACY_LOG_DAYS: "7",
  PRIVACY_TRANSFER:
    "Der Dienst Beispiel-CDN wird von einem Unternehmen mit Sitz in den USA betrieben. Die Übermittlung dorthin stützt sich auf den Angemessenheitsbeschluss der EU-Kommission, unter dem der Anbieter zertifiziert ist.",
};
/** A piece of each sentence those settings bring to the privacy page. */
const PRIVACY_SENTENCES = ["des Anbieters Beispiel Hosting", "der Dienst Beispiel-CDN", "beim Anbieter Beispiel Mail", "nach 7 Tagen", "außerhalb der EU", "Angemessenheitsbeschluss"];

async function startSite(overrides = {}, trustCertificate = true) {
  await stopSite();
  const env = { ...process.env, ...BASE_ENV, ...overrides, NODE_ENV: "production" };
  if (trustCertificate) env.NODE_EXTRA_CA_CERTS = certFile;
  else delete env.NODE_EXTRA_CA_CERTS;
  site = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(SITE)], { env });
  site.stdout.on("data", (chunk) => (siteLog += chunk));
  site.stderr.on("data", (chunk) => (siteLog += chunk));
  for (let i = 0; i < 80; i += 1) {
    try {
      await fetch(`${ORIGIN}/imprint`);
      return;
    } catch {
      await wait(250);
    }
  }
  throw new Error("The site did not start");
}

async function stopSite() {
  if (!site) return;
  const gone = new Promise((resolve) => site.once("exit", resolve));
  if (process.platform === "win32") {
    try {
      execFileSync("taskkill", ["/PID", String(site.pid), "/T", "/F"], { stdio: "ignore" });
    } catch {}
  } else site.kill();
  await gone;
  site = null;
}

const decode = (text) =>
  text
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

/** A page's text as a reader gets it: without the marks React leaves between two pieces of a sentence. */
async function readText(path) {
  return (await (await fetch(`${ORIGIN}${path}`)).text()).replaceAll("<!-- -->", "");
}

/** The form as a browser gets it: its hidden fields, the stamp among them. */
async function openForm() {
  const response = await fetch(`${ORIGIN}/contact`);
  const html = await response.text();
  const form = html.match(/<form[\s\S]*?<\/form>/)?.[0] ?? "";
  const hidden = {};
  for (const tag of form.match(/<input[^>]*type="hidden"[^>]*>/g) ?? []) {
    const name = tag.match(/name="([^"]*)"/)?.[1];
    if (name) hidden[decode(name)] = decode(tag.match(/value="([^"]*)"/)?.[1] ?? "");
  }
  return { status: response.status, html, hidden };
}

let visitorNumber = 0;
/** An address no other test has used, so that the limit per address does not get in the way. */
const freshAddress = () => `198.51.100.${(visitorNumber += 1)}`;

/** Posts the form as a browser without script would. */
async function post(form, fields, headers = {}) {
  const body = new FormData();
  for (const [name, value] of Object.entries({ ...form.hidden, name: "", email: VISITOR, message: TEXT, topic: "", ...fields })) {
    body.append(name, value);
  }
  const before = inbox.length;
  const response = await fetch(`${ORIGIN}/contact`, {
    method: "POST",
    body,
    // A header set to null is left out.
    headers: Object.fromEntries(Object.entries({ origin: ORIGIN, "x-forwarded-for": freshAddress(), ...headers }).filter(([, value]) => value !== null)),
  }).catch(() => null);
  const html = response ? await response.text() : "";
  const result = html.includes("Your message was sent.")
    ? "sent"
    : html.includes("was not sent yet")
      ? "invalid"
      : html.includes("Your message was not sent.")
        ? "failed"
        : `no answer from the form (${response?.status ?? "no response"})`;
  return { result, html, status: response?.status, arrived: inbox.length - before };
}

/* ------------------------------------------------------------------ */
/* The checks                                                          */
/* ------------------------------------------------------------------ */
let failures = 0;
function check(name, passed, detail = "") {
  if (!passed) failures += 1;
  console.log(`${passed ? "ok  " : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
}

const smtp = await mailServer(SMTP, { tls: true });
const smtpPlain = await mailServer(SMTP_PLAIN, { tls: false });

if (SERVE) {
  await startSite(PRIVACY);
  console.log(`The site runs at ${ORIGIN} with example data. Mail stays on this machine. Stop with Ctrl+C.`);
  await new Promise((resolve) => process.once("SIGINT", resolve));
  await stopSite();
  rmSync(dir, { recursive: true, force: true });
  process.exit(0);
}

try {
  /* --- Complete settings ------------------------------------------ */
  await startSite();
  let form = await openForm();
  check("with settings: the contact page has a form", form.status === 200 && Boolean(form.hidden.stamp));
  const home = await (await fetch(ORIGIN)).text();
  check("with settings: the footer links to it", home.includes('href="/contact"'));
  const imprint = await (await fetch(`${ORIGIN}/imprint`)).text();
  check("with settings: the imprint links to it", imprint.includes('href="/contact"'));
  check("imprint: phone line with a tel: link", imprint.includes('href="tel:+49300000000"') && imprint.includes("+49 30 0000000"));

  let answer = await post(form, {});
  check("sent at once (under 3 s): not sent", answer.result === "failed" && answer.arrived === 0, answer.result);

  await wait(3300);

  answer = await post(form, { name: "Ada Example" });
  const mail = inbox.at(-1);
  check("normal message: sent, and one mail arrived", answer.result === "sent" && answer.arrived === 1, answer.result);
  if (mail) {
    const [head, ...rest] = mail.raw.split("\r\n\r\n");
    const text = rest.join("\r\n\r\n");
    const header = (name) => head.match(new RegExp(`^${name}: (.*)$`, "im"))?.[1];
    check("  envelope: from the fixed sender to the fixed recipient only", mail.from === FROM && mail.to.join() === TO, `${mail.from} -> ${mail.to}`);
    check("  From is the fixed sender, not the visitor", header("From") === FROM, header("From"));
    check("  To is the fixed recipient", header("To") === TO, header("To"));
    check("  Reply-To is the visitor", header("Reply-To") === VISITOR, header("Reply-To"));
    check("  the subject is fixed", header("Subject") === "Message from the Aethera homepage", header("Subject"));
    check("  no Cc, no Bcc", !/^(cc|bcc):/im.test(head));
    check("  plain text only", /^Content-Type: text\/plain/im.test(head) && !/multipart|text\/html/i.test(head));
    check("  the text carries name, address and message", text.includes("Ada Example") && text.includes(VISITOR) && text.includes("Second line."));
  }

  answer = await post(form, { to: "victim@example.net", from: "boss@example.net", cc: "victim@example.net", bcc: "victim@example.net", subject: "Buy now", replyTo: "x@example.net" });
  check("extra fields (to, from, cc, bcc, subject) change nothing", answer.result === "sent" && inbox.at(-1)?.to.join() === TO && !/victim|boss|Buy now/.test(inbox.at(-1)?.raw.split("\r\n\r\n")[0] ?? ""), answer.result);

  answer = await post(form, { name: "Eve\r\nBcc: victim@example.net" });
  check("line break in the name: refused at the field, nothing sent", answer.result === "invalid" && answer.arrived === 0 && answer.html.includes("contact-name-error"), answer.result);

  answer = await post(form, { email: "eve@example.com\r\nBcc: victim@example.net" });
  check("line break in the address: refused at the field, nothing sent", answer.result === "invalid" && answer.arrived === 0 && answer.html.includes("contact-email-error"), answer.result);

  answer = await post(form, { email: "Eve <eve@example.com>, victim@example.net" });
  check("two addresses in the address field: refused, nothing sent", answer.result === "invalid" && answer.arrived === 0, answer.result);

  answer = await post(form, { message: "   " });
  check("empty message: refused at the field", answer.result === "invalid" && answer.arrived === 0 && answer.html.includes("contact-message-error"), answer.result);

  answer = await post(form, { message: "x".repeat(5001) });
  check("message of 5001 characters: refused at the field, nothing sent", answer.result === "invalid" && answer.arrived === 0, answer.result);

  answer = await post(form, { name: "n".repeat(101) });
  check("name of 101 characters: refused at the field, nothing sent", answer.result === "invalid" && answer.arrived === 0, answer.result);

  answer = await post(form, { message: "x".repeat(200_000) });
  check("request of 200 KB: not taken, nothing sent", answer.result !== "sent" && answer.arrived === 0, `${answer.result}, status ${answer.status}`);

  answer = await post(form, { topic: "https://spam.example" });
  check("honeypot filled: not sent", answer.result === "failed" && answer.arrived === 0, answer.result);

  answer = await post(form, {}, { origin: "https://evil.example" });
  check("origin of another site: not sent", answer.result !== "sent" && answer.arrived === 0, `${answer.result}, status ${answer.status}`);

  answer = await post(form, {}, { origin: null });
  check("no origin and no referer: not sent", answer.result !== "sent" && answer.arrived === 0, `${answer.result}, status ${answer.status}`);

  answer = await post(form, {}, { origin: null, referer: `${ORIGIN}/contact` });
  check("no origin, but a referer of this site: sent", answer.result === "sent", answer.result);

  answer = await post(form, { stamp: "zzzzzzzz.forged" });
  check("forged stamp: not sent", answer.result === "failed" && answer.arrived === 0, answer.result);

  refuseRecipients = true;
  answer = await post(form, { message: "Kept text 4711" });
  check("mail server refuses the recipient: says not sent", answer.result === "failed" && answer.arrived === 0, answer.result);
  check("  what was typed is still in the form", answer.html.includes("Kept text 4711") && answer.html.includes(VISITOR));
  check("  the e-mail address is shown instead", answer.html.includes("mailto:kontakt@example.com"));
  check("  the answer says nothing of the mail server's reason", !/No such user|550|EENVELOPE|smtp/i.test(answer.html.replace(/<script[\s\S]*?<\/script>/g, "")));
  refuseRecipients = false;

  await new Promise((resolve) => smtp.close(resolve));
  answer = await post(form, { message: "Kept text 4712" });
  check("mail server away: says not sent, keeps the text", answer.result === "failed" && answer.html.includes("Kept text 4712"), answer.result);
  const smtpAgain = await mailServer(SMTP, { tls: true });

  /* --- Limits ------------------------------------------------------ */
  const sameAddress = { "x-forwarded-for": "203.0.113.7" };
  const three = [];
  for (let i = 0; i < 3; i += 1) three.push((await post(form, {}, sameAddress)).result);
  answer = await post(form, {}, sameAddress);
  check("one address: three messages go, the fourth does not", three.join() === "sent,sent,sent" && answer.result === "failed" && answer.arrived === 0 && answer.html.includes("Too many messages"), `${three.join()} then ${answer.result}`);

  answer = await post(form, {}, { "x-forwarded-for": "203.0.113.7", "cf-connecting-ip": "203.0.113.8" });
  check("the address the proxy passes on counts, not the forwarded list", answer.result === "sent", answer.result);

  // Counted so far: 3 sent, 2 that failed at the mail server, 3 + 1 from the limit per address = 9.
  let passed = 0;
  let refusedAt = 0;
  for (let i = 10; i <= 22 && !refusedAt; i += 1) {
    answer = await post(form, {});
    if (answer.result === "sent") passed += 1;
    else refusedAt = i;
  }
  check("everybody together: the 21st message of the hour does not go, from a new address either", refusedAt === 21 && passed === 11 && answer.html.includes("Too many messages"), `refused at ${refusedAt}, ${passed} more went`);

  const bare = await readText("/privacy");
  check("privacy page, settings empty: none of their sentences", !PRIVACY_SENTENCES.some((piece) => bare.includes(piece)), PRIVACY_SENTENCES.filter((piece) => bare.includes(piece)).join(", "));

  /* --- A stamp from before a restart -------------------------------- */
  await startSite(PRIVACY);
  const told = await readText("/privacy");
  check("privacy page, settings given: host, proxy, mail provider, log days and transfer are said", PRIVACY_SENTENCES.every((piece) => told.includes(piece)), PRIVACY_SENTENCES.filter((piece) => !told.includes(piece)).join(", "));
  answer = await post(form, {});
  check("stamp from before a restart: not sent, asks to send again", answer.result === "failed" && answer.arrived === 0 && answer.html.includes("open for too long"), answer.result);

  /* --- A certificate nobody vouches for ---------------------------- */
  await startSite({}, false);
  form = await openForm();
  await wait(3300);
  answer = await post(form, {});
  check("mail server's certificate not trusted: not sent, nothing handed over", answer.result === "failed" && answer.arrived === 0, answer.result);

  /* --- A mail server without TLS ----------------------------------- */
  await startSite({ CONTACT_SMTP_PORT: String(SMTP_PLAIN) });
  form = await openForm();
  await wait(3300);
  answer = await post(form, {});
  check("mail server offers no TLS: not sent, nothing handed over", answer.result === "failed" && answer.arrived === 0, answer.result);

  /* --- Settings missing -------------------------------------------- */
  const complete = form;
  for (const [missing, overrides] of [
    ["no password", { CONTACT_SMTP_PASS: "" }],
    ["no host", { CONTACT_SMTP_HOST: "" }],
    ["sender is not an address", { CONTACT_FROM: "Aethera" }],
    ["no recipient and no imprint address", { CONTACT_TO: "", IMPRINT_EMAIL: "" }],
  ]) {
    await startSite(overrides);
    const page = await fetch(`${ORIGIN}/contact`);
    const start = await (await fetch(ORIGIN)).text();
    const legal = await (await fetch(`${ORIGIN}/imprint`)).text();
    const privacy = await (await fetch(`${ORIGIN}/privacy`)).text();
    answer = await post(complete, {});
    check(
      `settings incomplete (${missing}): no form, no link to it, nothing sent`,
      page.status === 404 && !start.includes('href="/contact"') && !legal.includes('href="/contact"') && !privacy.includes('href="/contact"') && answer.result !== "sent" && answer.arrived === 0,
      `page ${page.status}`,
    );
    if (missing === "no password") check("  the imprint still shows the e-mail address", legal.includes("mailto:kontakt@example.com"));
  }

  await startSite({ CONTACT_TO: "" });
  form = await openForm();
  await wait(3300);
  answer = await post(form, {});
  check("no CONTACT_TO: the mail goes to the imprint's address", answer.result === "sent" && inbox.at(-1)?.to.join() === "kontakt@example.com", answer.result);

  /* --- What the site wrote down ------------------------------------ */
  await stopSite();
  const secrets = [VISITOR, "Ada Example", "Second line", "Kept text", PASS, "victim@example.net", "No such user", "203.0.113", "198.51.100"];
  const found = secrets.filter((secret) => siteLog.includes(secret));
  check("the site's log holds no address, name, text, password or mail server answer", found.length === 0, found.join(", "));
  const lines = [...new Set(siteLog.split(/\r?\n/).filter((line) => line.startsWith("contact:")))];
  console.log(`\nWhat the site logged about the form (${lines.length} kinds of line):`);
  for (const line of lines) console.log(`  ${line}`);

  await new Promise((resolve) => smtpAgain.close(resolve));
} finally {
  await stopSite();
  await new Promise((resolve) => smtpPlain.close(resolve));
  rmSync(dir, { recursive: true, force: true });
}

console.log(failures === 0 ? "\nAll checks passed." : `\n${failures} check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
