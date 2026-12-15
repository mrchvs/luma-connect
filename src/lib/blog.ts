import { parsePost, sortPosts, type BlogPost } from "./blog-parse";

export type { BlogPost };

const files = import.meta.glob("../content/blog/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

// Drafts are visible when running the dev server so they can be proofread,
// but never in a production build.
const all = Object.entries(files).map(([path, raw]) => parsePost(raw, path));
export const POSTS: BlogPost[] = sortPosts(all.filter((p) => !p.draft || import.meta.env.DEV));

export const getPost = (slug?: string) => POSTS.find((p) => p.slug === slug);

export const SITE_URL = "https://www.lumacircle.co";
