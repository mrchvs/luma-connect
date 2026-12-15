import { Link, useParams } from "react-router-dom";
import { GuidesLayout, GUIDES_DISPLAY, formatDate } from "@/components/GuidesLayout";
import { getEntry, SITE_URL } from "@/lib/content";
import { SECTIONS, type SectionKey } from "@/lib/sections";
import { useSeo } from "@/lib/seo";
import NotFound from "./NotFound";

export default function ContentDetail({ section }: { section: SectionKey }) {
  const cfg = SECTIONS[section];
  const { slug } = useParams<{ slug: string }>();
  const post = getEntry(section, slug);

  useSeo({
    title: post ? `${post.title} | Luma Circle` : "Not found | Luma Circle",
    description: post?.description ?? "",
    path: `${cfg.path}/${slug ?? ""}`,
    lang: post?.lang,
    type: "article",
    noindex: !post || post.draft,
    image: post?.image,
    jsonLd: post && {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: post.title,
      description: post.description,
      datePublished: post.date,
      dateModified: post.updated ?? post.date,
      inLanguage: post.lang,
      author: { "@type": "Person", name: post.author },
      publisher: { "@type": "Organization", name: "Luma Circle", url: SITE_URL },
      mainEntityOfPage: `${SITE_URL}${cfg.path}/${post.slug}`,
    },
  });

  if (!post) return <NotFound />;

  return (
    <GuidesLayout>
      <article lang={post.lang} style={{ maxWidth: 720, margin: "0 auto", padding: "24px 28px 60px" }}>
        <Link to={cfg.path} style={{ color: "#E5602B", fontSize: 14, textDecoration: "none" }}>{cfg.back}</Link>
        <h1 style={{ fontFamily: GUIDES_DISPLAY, fontSize: 42, fontWeight: 500, color: "#2A241F", margin: "16px 0 12px", lineHeight: 1.15 }}>
          {post.title}
        </h1>
        <p style={{ fontSize: 14, color: "#6B635C", margin: "0 0 36px" }}>
          By {post.author} · <time dateTime={post.date}>{formatDate(post.date, post.lang)}</time>
          {post.draft && <strong style={{ color: "#E5602B" }}> · DRAFT (dev only)</strong>}
        </p>
        <div className="guide-prose" dangerouslySetInnerHTML={{ __html: post.html }} />

        <aside style={{ marginTop: 56, background: "#fff", borderRadius: 20, padding: "28px", textAlign: "center" }}>
          <h2 lang="en" style={{ fontFamily: GUIDES_DISPLAY, fontSize: 24, fontWeight: 500, color: "#2A241F", margin: "0 0 8px" }}>
            Build with a circle of women who get it
          </h2>
          <p lang="en" style={{ fontSize: 15, color: "#4A4440", margin: "0 0 18px" }}>Join Luma Circle free. No application.</p>
          <Link to="/auth?signup=1" style={{ display: "inline-block", background: "#E5602B", color: "#fff", borderRadius: 999, padding: "12px 26px", fontWeight: 500, textDecoration: "none" }}>
            Join free
          </Link>
        </aside>
      </article>
    </GuidesLayout>
  );
}
