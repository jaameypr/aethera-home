import { WORLD_CSS } from "@/components/pixel/world";

/**
 * The computed pictures of the page as one stylesheet. Written when the
 * page is built and served as a file; its address carries a version
 * (page.tsx), so it may be kept for good.
 */
export const dynamic = "force-static";

export function GET() {
  return new Response(WORLD_CSS, {
    headers: {
      "Content-Type": "text/css; charset=utf-8",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
