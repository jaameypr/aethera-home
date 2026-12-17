import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import Footer from "@/components/site/Footer";
import Header from "@/components/site/Header";
import { hasContactForm } from "@/lib/contact/settings";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Datenschutz — Aethera",
  description: "Was diese Website beim Aufruf und bei einer Nachricht an uns verarbeitet, und welche Rechte Sie haben.",
  path: "/privacy",
  locale: "de_DE",
});

/**
 * A setting from the running server. Those that start with PRIVACY_ name what
 * only the operator knows (a plain name, as it would stand after "der
 * Anbieter"); empty, their sentence is left out.
 */
const setting = (name: string) => (process.env[name] ?? "").trim();

export default async function PrivacyPage() {
  // The running server's settings, not those of a build.
  await connection();

  const name = setting("IMPRINT_NAME");
  const careOf = setting("IMPRINT_CARE_OF");
  const street = setting("IMPRINT_STREET");
  const city = setting("IMPRINT_CITY");
  const country = setting("IMPRINT_COUNTRY");
  const email = setting("IMPRINT_EMAIL");

  const hoster = setting("PRIVACY_HOSTER");
  const proxy = setting("PRIVACY_PROXY");
  const mail = setting("PRIVACY_MAIL");
  const logDays = Number.parseInt(setting("PRIVACY_LOG_DAYS"), 10);
  /** Whole sentences, shown as given: where data leaves the EU and what that rests on. */
  const transfer = setting("PRIVACY_TRANSFER")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const form = hasContactForm();

  return (
    <>
      <Header />
      <main id="content" className="layer layer-stone min-h-[70vh]">
        <div className="wrap py-section">
          <div className="max-w-(--container-prose)">
            <Link href="/" className="text-link inline-flex min-h-11 items-center">
              ← Back
            </Link>

            {/* German, like the imprint: it answers to the same law. */}
            <div lang="de">
              <h1 className="title-2 mt-6">Datenschutz</h1>

              <div className="imprint mt-10">
                <section>
                  <h2>Kurz gesagt</h2>
                  <p>
                    Diese Website setzt keine Cookies und nutzt auch keinen anderen Speicher Ihres Browsers, um Sie
                    wiederzuerkennen. Sie misst und verfolgt nichts, und sie lädt nichts von fremden Servern: Schriften,
                    Bilder und Skripte kommen alle von dieser Adresse. Daten von Ihnen verarbeiten wir nur, soweit es
                    nötig ist, um die Seiten auszuliefern, und wenn Sie uns schreiben.
                  </p>
                </section>

                <section>
                  <h2>Verantwortlich</h2>
                  <p>Verantwortlich für die Verarbeitung Ihrer Daten auf dieser Website ist:</p>
                  <p className="mt-2 text-ink">{name}</p>
                  {careOf && <p>{careOf}</p>}
                  <p>{street}</p>
                  <p>{city}</p>
                  {country && <p>{country}</p>}
                  {email && (
                    <p className="mt-2">
                      E-Mail:{" "}
                      <a href={`mailto:${email}`} className="text-link">
                        {email}
                      </a>
                    </p>
                  )}
                </section>

                <section>
                  <h2>Aufruf der Website</h2>
                  <p>
                    Wenn Sie eine Seite aufrufen, überträgt Ihr Browser zwangsläufig einige Angaben: Ihre IP-Adresse,
                    Datum und Uhrzeit, die aufgerufene Adresse, Angaben zu Browser und Betriebssystem und, falls Ihr
                    Browser sie mitteilt, die Seite, von der Sie kommen. Ohne diese Angaben lässt sich keine Seite
                    ausliefern. Die Website selbst führt darüber kein Protokoll.
                  </p>
                  {hoster && (
                    <p className="mt-3">
                      Die Website läuft auf einem Server des Anbieters {hoster}. Dort kommen diese Angaben an.
                    </p>
                  )}
                  {proxy && (
                    <p className="mt-3">
                      Vor dem Server steht der Dienst {proxy}. Ihr Aufruf läuft über dessen Server, die ihn an uns
                      weiterreichen und dabei dieselben Angaben sehen.
                    </p>
                  )}
                  {Number.isInteger(logDays) && logDays > 0 && (
                    <p className="mt-3">
                      Soweit dabei Zugriffsprotokolle entstehen, werden sie nach {logDays} {logDays === 1 ? "Tag" : "Tagen"}{" "}
                      gelöscht.
                    </p>
                  )}
                  <p className="mt-3">
                    Zweck ist, die Website auszuliefern und sie vor Missbrauch und Angriffen zu schützen. Rechtsgrundlage
                    ist Art. 6 Abs. 1 Buchst. f DSGVO; unser berechtigtes Interesse ist ein sicherer und funktionierender
                    Betrieb.
                  </p>
                </section>

                <section>
                  <h2>{form ? "Kontaktformular und E-Mail" : "E-Mail"}</h2>
                  {form && (
                    <>
                      <p>
                        Wenn Sie uns über das <Link href="/contact" className="text-link">Kontaktformular</Link>{" "}
                        schreiben, verarbeiten wir Ihre E-Mail-Adresse, Ihre Nachricht und, falls Sie ihn angeben, Ihren
                        Namen. Der Server der Website setzt daraus eine E-Mail an uns zusammen und übergibt sie unserem
                        Postfach. Auf der Website selbst wird Ihre Nachricht weder gespeichert noch protokolliert.
                      </p>
                      <p className="mt-3">
                        Damit das Formular nicht missbraucht wird, zählt der Server mit, wie viele Nachrichten von einer
                        IP-Adresse kommen. Dafür hält er nach einer Nachricht rund zehn Minuten lang einen Kurzwert im
                        Arbeitsspeicher, aus dem sich die Adresse nicht zurückrechnen lässt. Auf einen Datenträger
                        geschrieben oder protokolliert wird er nicht.
                      </p>
                    </>
                  )}
                  <p className={form ? "mt-3" : undefined}>
                    {form ? "Schreiben Sie uns stattdessen eine E-Mail" : "Wenn Sie uns eine E-Mail schreiben"},
                    verarbeiten wir die Angaben, die sie enthält{form ? ", auf dieselbe Weise" : ""}.
                    {mail && <> Unser Postfach liegt beim Anbieter {mail}.</>}
                  </p>
                  <p className="mt-3">
                    Zweck ist, Ihr Anliegen zu bearbeiten und zu beantworten. Rechtsgrundlage ist Art. 6 Abs. 1 Buchst. f
                    DSGVO; unser berechtigtes Interesse ist, Anfragen beantworten zu können.
                    {form && <> Die Angaben im Formular sind freiwillig; ohne E-Mail-Adresse können wir aber nicht antworten.</>}
                  </p>
                  <p className="mt-3">
                    Wir löschen Ihre Nachricht, sobald Ihr Anliegen erledigt ist, es sei denn, ein Gesetz verpflichtet
                    uns, sie länger aufzubewahren.
                  </p>
                </section>

                {transfer.length > 0 && (
                  <section>
                    <h2>Übermittlung in Länder außerhalb der EU</h2>
                    {transfer.map((sentences, index) => (
                      <p key={index} className={index > 0 ? "mt-3" : undefined}>
                        {sentences}
                      </p>
                    ))}
                  </section>
                )}

                <section>
                  <h2>Links zu GitHub und Discord</h2>
                  <p>
                    Die Website verweist auf GitHub (Quelltext) und Discord (Community). Das sind gewöhnliche Links:
                    Solange Sie keinen anklicken, erfährt keiner der beiden Anbieter von Ihrem Besuch hier. Folgen Sie
                    einem Link, gelten dort die Datenschutzbestimmungen des jeweiligen Anbieters.
                  </p>
                </section>

                <section>
                  <h2>Ihre Rechte</h2>
                  <p>
                    Sie können von uns Auskunft über die Daten verlangen, die wir von Ihnen verarbeiten (Art. 15 DSGVO),
                    ebenso deren Berichtigung (Art. 16), deren Löschung (Art. 17) und die Einschränkung ihrer Verarbeitung
                    (Art. 18). Einer Verarbeitung, die wir auf ein berechtigtes Interesse stützen, können Sie aus Gründen
                    widersprechen, die sich aus Ihrer besonderen Situation ergeben (Art. 21). Dafür genügt eine Nachricht
                    an die oben genannte Adresse.
                  </p>
                  <p className="mt-3">
                    Außerdem können Sie sich bei einer Datenschutz-Aufsichtsbehörde beschweren (Art. 77 DSGVO), zum
                    Beispiel bei der Behörde an Ihrem Wohnort.
                  </p>
                </section>

                <p>Stand: Dezember 2026</p>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
