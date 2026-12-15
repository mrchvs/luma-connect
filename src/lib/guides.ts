import { parseGuide, sortGuides, type Guide } from "./guide-parse";

export type { Guide };

const files = import.meta.glob("../content/guides/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

// Drafts are visible when running the dev server so they can be proofread,
// but never in a production build.
const all = Object.entries(files).map(([path, raw]) => parseGuide(raw, path));
export const GUIDES: Guide[] = sortGuides(all.filter((p) => !p.draft || import.meta.env.DEV));

export const getGuide = (slug?: string) => GUIDES.find((p) => p.slug === slug);

export const SITE_URL = "https://www.lumacircle.co";
