import { Link } from "react-router-dom";
import { GuidesLayout, GUIDES_DISPLAY, formatDate } from "@/components/GuidesLayout";
import { GUIDES, SITE_URL } from "@/lib/guides";
import { useSeo } from "@/lib/seo";

export default function Guides() {
  useSeo({
    title: "Guides for women founders | Luma Circle",
    description: "Practical, step-by-step guides for women founders: templates, checklists and simple systems you can use in your own business this week.",
    path: "/guides",
    lang: "en",
    noindex: GUIDES.length === 0,
    jsonLd: { "@context": "https://schema.org", "@type": "CollectionPage", name: "Luma Circle Guides", url: `${SITE_URL}/guides` },
  });

  return (
    <GuidesLayout>
      <main style={{ maxWidth: 760, margin: "0 auto", padding: "24px 28px 80px" }}>
        <h1 style={{ fontFamily: GUIDES_DISPLAY, fontSize: 44, fontWeight: 500, color: "#2A241F", margin: "0 0 10px", lineHeight: 1.1 }}>
          Guides for women founders
        </h1>
        <p style={{ fontSize: 17, color: "#4A4440", margin: "0 0 40px", maxWidth: 540, lineHeight: 1.6 }}>
          Practical, step-by-step guides with templates and checklists you can use in your own business this week.
        </p>

        {GUIDES.length === 0 && <p style={{ color: "#4A4440" }}>Our first guides are on their way.</p>}

        <div style={{ display: "grid", gap: 20 }}>
          {GUIDES.map((p) => (
            <Link
              key={p.slug}
              to={`/guides/${p.slug}`}
              style={{ display: "block", background: "#fff", borderRadius: 20, padding: "26px 28px", textDecoration: "none", boxShadow: "0 18px 50px -28px rgba(40,30,20,0.18)" }}
            >
              <div style={{ fontSize: 13, color: "#6B635C", marginBottom: 8 }}>
                {formatDate(p.date, p.lang)} · {p.author}
                {p.draft && <strong style={{ color: "#E5602B" }}> · DRAFT (dev only)</strong>}
              </div>
              <h2 lang={p.lang} style={{ fontFamily: GUIDES_DISPLAY, fontSize: 24, fontWeight: 500, color: "#2A241F", margin: "0 0 8px", lineHeight: 1.25 }}>
                {p.title}
              </h2>
              <p lang={p.lang} style={{ fontSize: 15, color: "#4A4440", margin: "0 0 12px", lineHeight: 1.6 }}>{p.description}</p>
              <span style={{ color: "#E5602B", fontSize: 15, fontWeight: 500 }}>Read the guide →</span>
            </Link>
          ))}
        </div>
      </main>
    </GuidesLayout>
  );
}
