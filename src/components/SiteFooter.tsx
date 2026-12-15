import { Link } from "react-router-dom";
import { CONTENT } from "@/lib/content";

const LINK = "lc-link lc-focus rounded-sm";

export function SiteFooter() {
  return (
    <footer className="mx-auto mt-auto flex w-full max-w-[1200px] flex-wrap justify-between gap-3 border-t border-luma-ink/15 px-5 pb-10 pt-7 text-sm text-luma-muted sm:px-8">
      <p>© 2026 Luma Circle. All rights reserved.</p>
      <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
        <Link to="/tools" className={LINK}>Free tools</Link>
        <Link to="/guides" className={LINK}>Guides</Link>
        {CONTENT.blog.length > 0 && <Link to="/blog" className={LINK}>Blog</Link>}
        <Link to="/privacy" className={LINK}>Privacy &amp; Cookies Policy</Link>
        <Link to="/legal" className={LINK}>Legal Notice</Link>
        <a href="https://elma-lab.co" target="_blank" rel="noopener" className={LINK}>Site by Elma Lab</a>
      </nav>
    </footer>
  );
}
