import Link from "next/link";
import { connection } from "next/server";
import Footer from "@/components/site/Footer";
import Header from "@/components/site/Header";
import { hasContactForm } from "@/lib/contact/settings";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Impressum — Aethera",
  description: "Wer diese Website betreibt und wie Sie uns erreichen.",
  path: "/imprint",
  locale: "de_DE",
});

export default async function ImprintPage() {
  // The running server's settings, not those of a build.
  await connection();

  const name = process.env.IMPRINT_NAME ?? "";
  const careOf = process.env.IMPRINT_CARE_OF ?? "";
  const street = process.env.IMPRINT_STREET ?? "";
  const city = process.env.IMPRINT_CITY ?? "";
  const country = process.env.IMPRINT_COUNTRY ?? "";
  const email = process.env.IMPRINT_EMAIL ?? "";
  const phone = (process.env.IMPRINT_PHONE ?? "").trim();
  /** What a phone dials: the digits, and a plus in front if there is one. */
  const phoneNumber = phone.replace(/(?!^\+)\D/g, "");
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

            {/* The imprint is German, as the law it answers to. */}
            <div lang="de">
              <h1 className="title-2 mt-6">Impressum</h1>

              <div className="imprint mt-10">
                <section>
                  <h2>Angaben gemäß § 5 DDG</h2>
                  <p className="text-ink">{name}</p>
                  {careOf && <p>{careOf}</p>}
                  <p>{street}</p>
                  <p>{city}</p>
                  {country && <p>{country}</p>}
                </section>

                <section>
                  <h2>Kontakt</h2>
                  {email ? (
                    <p>
                      E-Mail:{" "}
                      <a href={`mailto:${email}`} className="text-link">
                        {email}
                      </a>
                    </p>
                  ) : (
                    <p>E-Mail: –</p>
                  )}
                  {phoneNumber && (
                    <p>
                      Telefon:{" "}
                      <a href={`tel:${phoneNumber}`} className="text-link">
                        {phone}
                      </a>
                    </p>
                  )}
                  {form && (
                    <p>
                      Kontaktformular:{" "}
                      <Link href="/contact" className="text-link">
                        Nachricht schreiben
                      </Link>{" "}
                      (Formular in englischer Sprache)
                    </p>
                  )}
                </section>

                <section>
                  <h2>Haftung für Inhalte</h2>
                  <p>
                    Als Diensteanbieter sind wir gemäß § 7 Abs. 1 DDG für eigene Inhalte auf diesen Seiten nach den
                    allgemeinen Gesetzen verantwortlich. Nach §§ 8 bis 10 DDG sind wir jedoch nicht verpflichtet,
                    übermittelte oder gespeicherte fremde Informationen zu überwachen.
                  </p>
                </section>

                <section>
                  <h2>Haftung für Links</h2>
                  <p>
                    Diese Website enthält Links zu externen Websites Dritter (z. B. GitHub, Discord), auf deren
                    Inhalte wir keinen Einfluss haben. Deshalb übernehmen wir für diese fremden Inhalte keine Gewähr.
                    Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber
                    verantwortlich.
                  </p>
                </section>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
