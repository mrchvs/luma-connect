import { marked } from "marked";

export interface Guide {
  slug: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  updated?: string;
  author: string;
  lang: string;
  draft: boolean;
  image?: string;
  related: string[]; // optional slugs to show under "Read next"
  html: string;
}

const FM_RE = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

/** Parses a markdown file with a simple `key: value` frontmatter block. */
export function parseGuide(raw: string, fileName: string): Guide {
  const match = raw.match(FM_RE);
  const meta: Record<string, string> = {};
  if (match) {
    for (const line of match[1].split(/\r?\n/)) {
      const idx = line.indexOf(":");
      if (idx === -1) continue;
      const key = line.slice(0, idx).trim();
      let value = line.slice(idx + 1).trim();
      if (/^".*"$/.test(value) || /^'.*'$/.test(value)) value = value.slice(1, -1);
      meta[key] = value;
    }
  }
  const markdown = match ? raw.slice(match[0].length) : raw;
  const slug = meta.slug || fileName.replace(/^.*\//, "").replace(/\.md$/, "");
  return {
    slug,
    title: meta.title || slug,
    description: meta.description || "",
    date: meta.date || "",
    updated: meta.updated || undefined,
    author: meta.author || "Luma Circle",
    lang: meta.lang || "en",
    draft: meta.draft === "true",
    image: meta.image || undefined,
    related: (meta.related || "").split(",").map((x) => x.trim()).filter(Boolean),
    html: marked.parse(markdown, { async: false }) as string,
  };
}

export function sortGuides(posts: Guide[]): Guide[] {
  return [...posts].sort((a, b) => b.date.localeCompare(a.date));
}

/** Entries to suggest after `current`: its `related` slugs first, then the newest others. */
export function relatedEntries(all: Guide[], current: Guide, limit = 3): Guide[] {
  const others = all.filter((g) => g.slug !== current.slug);
  const picked = current.related.map((slug) => others.find((g) => g.slug === slug)).filter((g): g is Guide => !!g);
  for (const g of others) {
    if (picked.length >= limit) break;
    if (!picked.includes(g)) picked.push(g);
  }
  return picked.slice(0, limit);
}
