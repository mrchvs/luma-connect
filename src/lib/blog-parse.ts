import { marked } from "marked";

export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  updated?: string;
  author: string;
  lang: string;
  draft: boolean;
  image?: string;
  html: string;
}

const FM_RE = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

/** Parses a markdown file with a simple `key: value` frontmatter block. */
export function parsePost(raw: string, fileName: string): BlogPost {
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
    html: marked.parse(markdown, { async: false }) as string,
  };
}

export function sortPosts(posts: BlogPost[]): BlogPost[] {
  return [...posts].sort((a, b) => b.date.localeCompare(a.date));
}
