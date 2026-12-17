import Link from "next/link";
import { Mark } from "@/components/pixel/sprites";
import { GITHUB_URL } from "@/lib/site";

const sections = [
  { href: "/#setup", label: "Setup" },
  { href: "/#servers", label: "Servers" },
  { href: "/#nodes", label: "Nodes" },
  { href: "/#networks", label: "Networks" },
];

/** `depth`: show the Y level, which only means something on the page that digs. */
export default function Header({ depth = false }: { depth?: boolean }) {
  return (
    <header className="site-header">
      <div className="wrap flex h-16 items-center gap-2">
        <Link href="/" className="mr-auto flex min-h-11 items-center gap-3" aria-label="Aethera, to the start">
          <Mark className="[--px:2px]" />
          <span className="font-pixel text-[1.875rem] leading-none">Aethera</span>
        </Link>

        <nav aria-label="Sections" className="hidden lg:flex">
          {sections.map((section) => (
            <Link key={section.href} href={section.href} className="nav-link">
              {section.label}
            </Link>
          ))}
        </nav>

        {depth && <span className="y-level mx-3" aria-hidden="true" />}

        {/* Below 360 px there is room for one of the two; GitHub is linked in the hero and the footer as well. */}
        <a href={GITHUB_URL} className="nav-link" data-roomy="" rel="noopener noreferrer" target="_blank">
          GitHub
        </a>
        <Link href="/#install" className="cube-btn" data-size="small">
          Install
        </Link>
      </div>
    </header>
  );
}
