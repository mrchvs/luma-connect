import { Link } from "react-router-dom";
import { BlogLayout, BLOG_DISPLAY, formatDate } from "@/components/BlogLayout";
import { POSTS, SITE_URL } from "@/lib/blog";
import { useSeo } from "@/lib/seo";

export default function Blog() {
  useSeo({
    title: "Blog | Luma Circle",
    description: "Articles for women founders on accountability, community and building a business with the right support.",
    path: "/blog",
    lang: "en",
    noindex: POSTS.length === 0,
    jsonLd: { "@context": "https://schema.org", "@type": "Blog", name: "Luma Circle Blog", url: `${SITE_URL}/blog` },
  });

  return (
    <BlogLayout>
      <main style={{ maxWidth: 760, margin: "0 auto", padding: "24px 28px 80px" }}>
        <h1 style={{ fontFamily: BLOG_DISPLAY, fontSize: 44, fontWeight: 500, color: "#2A241F", margin: "0 0 10px", lineHeight: 1.1 }}>
          The Luma Circle blog
        </h1>
        <p style={{ fontSize: 17, color: "#4A4440", margin: "0 0 40px", maxWidth: 540, lineHeight: 1.6 }}>
          Notes for women founders on accountability, community and building with the right support.
        </p>

        {POSTS.length === 0 && <p style={{ color: "#4A4440" }}>Our first articles are on their way.</p>}

        <div style={{ display: "grid", gap: 20 }}>
          {POSTS.map((p) => (
            <Link
              key={p.slug}
              to={`/blog/${p.slug}`}
              style={{ display: "block", background: "#fff", borderRadius: 20, padding: "26px 28px", textDecoration: "none", boxShadow: "0 18px 50px -28px rgba(40,30,20,0.18)" }}
            >
              <div style={{ fontSize: 13, color: "#6B635C", marginBottom: 8 }}>
                {formatDate(p.date, p.lang)} · {p.author}
                {p.draft && <strong style={{ color: "#E5602B" }}> · DRAFT (dev only)</strong>}
              </div>
              <h2 lang={p.lang} style={{ fontFamily: BLOG_DISPLAY, fontSize: 24, fontWeight: 500, color: "#2A241F", margin: "0 0 8px", lineHeight: 1.25 }}>
                {p.title}
              </h2>
              <p lang={p.lang} style={{ fontSize: 15, color: "#4A4440", margin: "0 0 12px", lineHeight: 1.6 }}>{p.description}</p>
              <span style={{ color: "#E5602B", fontSize: 15, fontWeight: 500 }}>Read →</span>
            </Link>
          ))}
        </div>
      </main>
    </BlogLayout>
  );
}
