import { parseGuide, sortGuides, type Guide } from "./guide-parse";
import type { SectionKey } from "./sections";

export type { Guide };

export const SITE_URL = "https://www.lumacircle.co";

// import.meta.glob needs literal patterns, so each section has its own call.
const raw: Record<SectionKey, Record<string, string>> = {
  guides: import.meta.glob("../content/guides/*.md", { query: "?raw", import: "default", eager: true }) as Record<string, string>,
  blog: import.meta.glob("../content/blog/*.md", { query: "?raw", import: "default", eager: true }) as Record<string, string>,
};

// Drafts are visible when running the dev server so they can be proofread,
// but never in a production build.
const load = (key: SectionKey): Guide[] =>
  sortGuides(
    Object.entries(raw[key])
      .map(([path, text]) => parseGuide(text, path))
      .filter((p) => !p.draft || import.meta.env.DEV),
  );

export const CONTENT: Record<SectionKey, Guide[]> = { guides: load("guides"), blog: load("blog") };

export const getEntry = (key: SectionKey, slug?: string) => CONTENT[key].find((p) => p.slug === slug);
