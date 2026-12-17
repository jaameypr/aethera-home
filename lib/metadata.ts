import type { Metadata } from "next";

/**
 * The picture beside a link to the site: app/opengraph-image.png, drawn by
 * scripts/make-og.mjs. Next finds that file by its name for the start page;
 * a page that describes itself has to name it again.
 */
const PREVIEW = {
  url: "/opengraph-image.png",
  width: 1200,
  height: 630,
  type: "image/png",
  alt: "Aethera. Your Minecraft servers, one command away. Pixel art: a sheep on grass under a blue sky.",
};

/**
 * What a page says about itself to search engines and to whoever shows a
 * link to it: its title, the one address it has, and the same again for the
 * preview of a link. Addresses are paths; the root layout says where the
 * site lives.
 */
export function pageMetadata(page: { title: string; description: string; path: string; locale?: string }): Metadata {
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: page.path },
    openGraph: {
      type: "website",
      siteName: "Aethera",
      locale: page.locale ?? "en_US",
      url: page.path,
      title: page.title,
      description: page.description,
      images: [PREVIEW],
    },
  };
}
