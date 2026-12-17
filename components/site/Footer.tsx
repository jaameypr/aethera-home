import Link from "next/link";
import { connection } from "next/server";
import { Mark } from "@/components/pixel/sprites";
import { hasContactForm } from "@/lib/contact/settings";
import { DISCORD_URL, GITHUB_HOME_URL, GITHUB_URL } from "@/lib/site";

const links = [
  { label: "GitHub", href: GITHUB_URL },
  { label: "Discord", href: DISCORD_URL },
  { label: "Source of this page", href: GITHUB_HOME_URL },
];

export default async function Footer() {
  // Whether there is a contact form is a setting of the running server, not of a build.
  await connection();
  const contact = hasContactForm();

  return (
    <footer className="layer layer-bedrock site-footer">
      <div className="wrap flex flex-col gap-8 py-10 md:flex-row md:items-start md:justify-between">
        <div className="max-w-xl">
          <Link href="/" className="inline-flex min-h-11 items-center gap-2.5">
            <Mark className="[--px:2px]" />
            <span className="font-pixel text-[1.875rem] leading-none">Aethera</span>
          </Link>
          <p className="mt-3 text-small text-quiet">
            Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.
          </p>
        </div>

        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-1">
            {links.map((link) => (
              <li key={link.label}>
                <a href={link.href} className="footer-link" rel="noopener noreferrer" target="_blank">
                  {link.label}
                </a>
              </li>
            ))}
            {contact && (
              <li>
                <Link href="/contact" className="footer-link">
                  Contact
                </Link>
              </li>
            )}
            <li>
              <Link href="/privacy" className="footer-link">
                Privacy
              </Link>
            </li>
            <li>
              <Link href="/imprint" className="footer-link">
                Imprint
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
