import { Link } from "react-router-dom";
import { Logo } from "@/components/Logo";

export const BLOG_BG = "#EDE4D3";
const DISPLAY = "'Montreal Serial', Newsreader, Georgia, serif";

const PROSE_CSS = `
.blog-prose { font-size: 18px; line-height: 1.75; color: #3A332D; }
.blog-prose h2 { font-family: ${DISPLAY}; font-size: 28px; font-weight: 500; color: #2A241F; margin: 2.2em 0 .6em; line-height: 1.25; }
.blog-prose h3 { font-family: ${DISPLAY}; font-size: 22px; font-weight: 500; color: #2A241F; margin: 1.8em 0 .5em; }
.blog-prose p { margin: 0 0 1.2em; }
.blog-prose ul, .blog-prose ol { margin: 0 0 1.2em; padding-left: 1.4em; }
.blog-prose li { margin-bottom: .4em; }
.blog-prose a { color: #E5602B; text-underline-offset: 3px; }
.blog-prose blockquote { border-left: 3px solid #E5602B; margin: 1.5em 0; padding: .2em 0 .2em 1.2em; color: #4A4440; font-style: italic; }
.blog-prose hr { border: none; border-top: 1px solid rgba(42,36,31,.15); margin: 2.5em 0; }
.blog-prose img { max-width: 100%; border-radius: 12px; }
.blog-prose strong { color: #2A241F; }
`;

export function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: "100vh", background: BLOG_BG, display: "flex", flexDirection: "column" }}>
      <style>{PROSE_CSS}</style>
      <header style={{ padding: "20px 28px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
        <Link to="/"><Logo size="sm" /></Link>
        <nav style={{ display: "flex", gap: 20, fontSize: 14 }}>
          <Link to="/blog" style={{ color: "#2A241F", textDecoration: "none", fontWeight: 500 }}>Blog</Link>
          <Link to="/tools" style={{ color: "#2A241F", textDecoration: "none" }}>Free tools</Link>
          <Link to="/workshops" style={{ color: "#2A241F", textDecoration: "none" }}>Workshops</Link>
        </nav>
      </header>
      <div style={{ flex: 1 }}>{children}</div>
      <footer style={{ padding: "28px", textAlign: "center", fontSize: 13, color: "#6B635C" }}>
        © 2026 Luma Circle ·{" "}
        <Link to="/privacy" style={{ color: "inherit" }}>Privacy</Link> ·{" "}
        <Link to="/legal" style={{ color: "inherit" }}>Legal</Link>
      </footer>
    </div>
  );
}

export { DISPLAY as BLOG_DISPLAY };

export function formatDate(date: string, lang: string) {
  const d = new Date(`${date}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString(lang, { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}
