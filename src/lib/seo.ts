import { useEffect } from "react";

interface SeoOptions {
  title: string;
  description: string;
  path: string; // e.g. /guides/my-post
  lang?: string;
  type?: "website" | "article";
  noindex?: boolean;
  image?: string;
  jsonLd?: object;
}

const SITE = "https://www.lumacircle.co";

function setMeta(selector: string, attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

/** Sets title, description, canonical, social tags and JSON-LD for the current page; restores them on unmount. */
export function useSeo({ title, description, path, lang, type = "website", noindex, image, jsonLd }: SeoOptions) {
  useEffect(() => {
    const prevTitle = document.title;
    const prevLang = document.documentElement.lang;
    const metas = ["description", "robots"].map((n) => document.head.querySelector<HTMLMetaElement>(`meta[name="${n}"]`));
    const prevMeta = metas.map((m) => m?.getAttribute("content") ?? null);
    const url = `${SITE}${path}`;
    const img = image ?? `${SITE}/og-image.png`;

    document.title = title;
    if (lang) document.documentElement.lang = lang;
    setMeta('meta[name="description"]', "name", "description", description);
    setMeta('meta[name="robots"]', "name", "robots", noindex ? "noindex, follow" : "index, follow");
    setMeta('meta[property="og:type"]', "property", "og:type", type);
    setMeta('meta[property="og:url"]', "property", "og:url", url);
    setMeta('meta[property="og:title"]', "property", "og:title", title);
    setMeta('meta[property="og:description"]', "property", "og:description", description);
    setMeta('meta[property="og:image"]', "property", "og:image", img);
    setMeta('meta[name="twitter:title"]', "name", "twitter:title", title);
    setMeta('meta[name="twitter:description"]', "name", "twitter:description", description);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    const createdCanonical = !canonical;
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = url;

    let ld: HTMLScriptElement | null = null;
    if (jsonLd) {
      ld = document.createElement("script");
      ld.type = "application/ld+json";
      ld.text = JSON.stringify(jsonLd);
      document.head.appendChild(ld);
    }

    return () => {
      document.title = prevTitle;
      document.documentElement.lang = prevLang;
      metas.forEach((m, i) => {
        if (m && prevMeta[i] !== null) m.setAttribute("content", prevMeta[i]!);
        else if (m) m.setAttribute("content", i === 1 ? "index, follow" : "");
      });
      if (createdCanonical) canonical?.remove();
      ld?.remove();
    };
  }, [title, description, path, lang, type, noindex, image, jsonLd]);
}
