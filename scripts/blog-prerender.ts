import fs from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";
import { parsePost, sortPosts, type BlogPost } from "../src/lib/blog-parse";

const SITE = "https://www.lumacircle.co";
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Public pages worth listing in the sitemap (app pages behind login are left out).
const STATIC_PAGES = ["/", "/momentum", "/workshops", "/tools", "/blog"];

function loadPosts(root: string): BlogPost[] {
  const dir = path.join(root, "src/content/blog");
  if (!fs.existsSync(dir)) return [];
  const posts = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => parsePost(fs.readFileSync(path.join(dir, f), "utf8"), f))
    .filter((p) => !p.draft);
  return sortPosts(posts);
}

/** Swaps the SEO tags of the built index.html and puts real content in #root. */
function render(template: string, o: { title: string; description: string; url: string; lang: string; type: string; image?: string; jsonLd: object; body: string }) {
  const img = o.image ?? `${SITE}/og-image.png`;
  let html = template
    .replace(/<html lang="[^"]*"/, `<html lang="${o.lang}"`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(o.title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${esc(o.description)}$2`)
    .replace(/(<meta property="og:type" content=")[^"]*(")/, `$1${o.type}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${o.url}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(o.title)}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(o.description)}$2`)
    .replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${img}$2`)
    .replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${esc(o.title)}$2`)
    .replace(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${esc(o.description)}$2`)
    .replace(/(<meta name="twitter:image" content=")[^"]*(")/, `$1${img}$2`);
  const head = `<link rel="canonical" href="${o.url}" />\n<script type="application/ld+json">${JSON.stringify(o.jsonLd).replace(/</g, "\\u003c")}</script>\n</head>`;
  html = html.replace("</head>", head);
  return html.replace('<div id="root"></div>', `<div id="root">${o.body}</div>`);
}

export function blogPrerender(): Plugin {
  let root = process.cwd();
  let outDir = "dist";
  return {
    name: "blog-prerender",
    apply: "build",
    configResolved(cfg) {
      root = cfg.root;
      outDir = path.resolve(cfg.root, cfg.build.outDir);
    },
    closeBundle() {
      const indexPath = path.join(outDir, "index.html");
      if (!fs.existsSync(indexPath)) return;
      const template = fs.readFileSync(indexPath, "utf8");
      const posts = loadPosts(root);

      const write = (rel: string, html: string) => {
        const file = path.join(outDir, rel, "index.html");
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, html);
      };

      if (posts.length > 0) {
        const list = posts
          .map((p) => `<li><a href="/blog/${p.slug}">${esc(p.title)}</a><p>${esc(p.description)}</p></li>`)
          .join("");
        write(
          "blog",
          render(template, {
            title: "Blog | Luma Circle",
            description: "Articles for women founders on accountability, community and building a business with the right support.",
            url: `${SITE}/blog`,
            lang: "en",
            type: "website",
            jsonLd: { "@context": "https://schema.org", "@type": "Blog", name: "Luma Circle Blog", url: `${SITE}/blog` },
            body: `<h1>The Luma Circle blog</h1><ul>${list}</ul>`,
          }),
        );
      }

      write(
        "tools",
        render(template, {
          title: "Free automation tools for women-led businesses | Luma Circle",
          description: "Simple automation tools that take repetitive admin off your plate, free for women-led businesses. Tell us which one you need first. Built by Elma Lab.",
          url: `${SITE}/tools`,
          lang: "en",
          type: "website",
          jsonLd: { "@context": "https://schema.org", "@type": "WebPage", name: "Free automation tools for women-led businesses", url: `${SITE}/tools` },
          body: "<h1>Less admin, more of the work you started your business for.</h1><p>Simple automation tools for women-led businesses, free, built by Elma Lab.</p>",
        }),
      );

      for (const p of posts) {
        const url = `${SITE}/blog/${p.slug}`;
        write(
          `blog/${p.slug}`,
          render(template, {
            title: `${p.title} | Luma Circle`,
            description: p.description,
            url,
            lang: p.lang,
            type: "article",
            image: p.image,
            jsonLd: {
              "@context": "https://schema.org",
              "@type": "BlogPosting",
              headline: p.title,
              description: p.description,
              datePublished: p.date,
              dateModified: p.updated ?? p.date,
              inLanguage: p.lang,
              author: { "@type": "Person", name: p.author },
              publisher: { "@type": "Organization", name: "Luma Circle", url: SITE },
              mainEntityOfPage: url,
            },
            body: `<article><h1>${esc(p.title)}</h1>${p.html}</article>`,
          }),
        );
      }

      const urls = [
        ...STATIC_PAGES.filter((u) => u !== "/blog" || posts.length > 0).map((u) => ({ loc: `${SITE}${u === "/" ? "/" : u}` })),
        ...posts.map((p) => ({ loc: `${SITE}/blog/${p.slug}`, lastmod: p.updated ?? p.date })),
      ];
      const xml =
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
        urls.map((u) => `  <url><loc>${u.loc}</loc>${"lastmod" in u && u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}</url>`).join("\n") +
        `\n</urlset>\n`;
      fs.writeFileSync(path.join(outDir, "sitemap.xml"), xml);
    },
  };
}
