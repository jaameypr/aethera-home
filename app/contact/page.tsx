import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import Footer from "@/components/site/Footer";
import Header from "@/components/site/Header";
import { stamp } from "@/lib/contact/guard";
import { hasContactForm } from "@/lib/contact/settings";
import { pageMetadata } from "@/lib/metadata";
import { DISCORD_URL, GITHUB_URL } from "@/lib/site";
import ContactForm from "./ContactForm";

export const metadata: Metadata = pageMetadata({
  title: "Contact — Aethera",
  description: "Write to the people behind Aethera.",
  path: "/contact",
});

export default async function ContactPage() {
  // The settings of the running server decide whether there is a form, not those of a build.
  await connection();
  if (!hasContactForm()) notFound();

  const email = (process.env.IMPRINT_EMAIL ?? "").trim();

  return (
    <>
      <Header />
      <main id="content" className="layer layer-stone min-h-[70vh]">
        <div className="wrap py-section">
          <div className="max-w-(--container-prose)">
            <Link href="/" className="text-link inline-flex min-h-11 items-center">
              ← Back
            </Link>

            <h1 className="title-2 mt-6">Contact</h1>
            <p className="mt-6 text-lead text-quiet">
              Write to us here; the answer comes by e-mail. Questions about the panel itself are answered faster on{" "}
              <a href={DISCORD_URL} className="text-link" rel="noopener noreferrer" target="_blank">
                Discord
              </a>{" "}
              or{" "}
              <a href={`${GITHUB_URL}/issues`} className="text-link" rel="noopener noreferrer" target="_blank">
                GitHub
              </a>
              .
            </p>

            <div className="mt-10">
              <ContactForm stamp={stamp()} email={email} />
            </div>

            <p className="mt-8 text-small text-quiet">
              Your message goes to us as an e-mail. This site keeps no copy of it.{" "}
              <Link href="/privacy" className="text-link">
                Privacy notice (in German)
              </Link>
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
