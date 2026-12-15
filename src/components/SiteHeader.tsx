import { Link, useLocation } from "react-router-dom";
import { Logo } from "@/components/Logo";
import { useAuth } from "@/lib/auth-context";
import { CONTENT } from "@/lib/content";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const { user, loading } = useAuth();
  const { pathname } = useLocation();

  const link = (to: string, label: string) => {
    const active = pathname === to || pathname.startsWith(`${to}/`);
    return (
      <Link
        to={to}
        aria-current={active ? "page" : undefined}
        className={cn(
          "lc-link lc-focus rounded-sm",
          active && "font-semibold underline decoration-luma-coral decoration-2 underline-offset-8",
        )}
      >
        {label}
      </Link>
    );
  };

  return (
    <header className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-5 sm:px-8">
      <Link to="/" aria-label="Luma Circle, home" className="lc-focus rounded-sm">
        <Logo size="md" />
      </Link>
      <nav aria-label="Main" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[15px] font-medium sm:gap-x-6">
        {link("/guides", "Guides")}
        {CONTENT.blog.length > 0 && link("/blog", "Blog")}
        {link("/tools", "Free tools")}
        {/* Hidden (not removed) while auth loads, so the header does not jump. */}
        <span className={cn("contents", loading && "invisible")}>
          {user ? (
            <Link to="/dashboard" className="lc-btn lc-btn-dark lc-focus !px-[22px] !text-[15px]">Go to Dashboard</Link>
          ) : (
            <>
              <Link to="/auth" className="lc-link lc-focus rounded-sm">Sign in</Link>
              <Link to="/auth?signup=1" className="lc-btn lc-btn-dark lc-focus !px-[22px] !text-[15px]">Join free</Link>
            </>
          )}
        </span>
      </nav>
    </header>
  );
}
