import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import Toaster from "@/components/site/Toaster";
import "./globals.css";

/**
 * The headline face: Jersey 10, a pixel typeface drawn on a grid ten pixels
 * high. Like the two Geist cuts it is OFL-1.1 and comes from its npm package
 * into the build: nothing is fetched from anyone when the page loads.
 */
const jersey = localFont({
  src: "../node_modules/@fontsource/jersey-10/files/jersey-10-latin-400-normal.woff2",
  variable: "--font-jersey",
  weight: "400",
  display: "swap",
});

const title = "Aethera: your Minecraft servers, one command away";
const description =
  "Aethera is a free, open-source panel for Minecraft servers that you host yourself. One command sets it up. Paper, Fabric, Forge, modpacks, several machines and whole networks, run from the browser.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website" },
};

export const viewport: Viewport = {
  themeColor: "#0b0c10",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable} ${jersey.variable}`}>
      <body className="antialiased">
        <a href="#content" className="skip-link">
          Skip to the content
        </a>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
