import { Link } from "react-router-dom";
import { GuidesLayout, formatDate } from "@/components/GuidesLayout";
import { CONTENT, SITE_URL, type Guide } from "@/lib/content";
import { SECTIONS, type SectionKey } from "@/lib/sections";
import { useSeo } from "@/lib/seo";

const WRAP = "mx-auto w-full max-w-[1200px] px-5 sm:px-8";
const TINTS = ["bg-luma-lavender-soft", "bg-luma-peach", "bg-white"];

function Meta({ p, className }: { p: Guide; className?: string }) {
  return (
    <p className={className}>
      By {p.author} · {formatDate(p.date, p.lang)}
      {p.draft && <strong> · DRAFT (dev only)</strong>}
    </p>
  );
}

export default function ContentList({ section }: { section: SectionKey }) {
  const cfg = SECTIONS[section];
  const entries = CONTENT[section];
  const [featured, ...rest] = entries;
  const dark = section === "blog";

  useSeo({
    title: cfg.listTitle,
    description: cfg.listDescription,
    path: cfg.path,
    lang: "en",
    noindex: entries.length === 0,
    jsonLd: { "@context": "https://schema.org", "@type": "CollectionPage", name: cfg.collectionName, url: `${SITE_URL}${cfg.path}` },
  });

  // Accent the last word of the heading (styling only; the text is cfg.h1).
  const words = cfg.h1.split(" ");
  const lastWord = words.pop();

  return (
    <GuidesLayout>
      <main>
        <header className={`${WRAP} pb-6 pt-10 md:pt-14`}>
          <p className={`lc-pill mb-6 px-4 py-2 text-sm ${dark ? "bg-luma-lavender-soft" : "bg-luma-lavender-light"}`}>{cfg.nav}</p>
          <h1 className="lc-display mb-5 max-w-[900px] text-[clamp(36px,5vw,60px)] font-medium leading-none tracking-[-0.025em]">
            {words.join(" ")} <em className="text-primary">{lastWord}</em>
          </h1>
          <p className="m-0 max-w-[620px] text-xl text-luma-body">{cfg.intro}</p>
        </header>

        {entries.length === 0 && (
          <div className={`${WRAP} pt-10`}>
            <p className="rounded-[32px] bg-luma-lavender-soft p-8 text-lg text-luma-body">{cfg.empty}</p>
          </div>
        )}

        {featured && (
          <section className={`${WRAP} pb-6 pt-10`} aria-label={dark ? "Latest article" : "Latest guide"}>
            <Link
              to={`${cfg.path}/${featured.slug}`}
              className={`lc-card lc-focus flex flex-wrap overflow-hidden rounded-[40px] no-underline ${
                dark ? "lc-dark bg-luma-ink-soft text-luma-cream" : "bg-white shadow-lc"
              }`}
            >
              {!dark && <FeaturedArt light />}
              <div className="flex flex-[1.4_1_420px] flex-col justify-center gap-4 p-[clamp(28px,4vw,56px)]">
                <span className={`lc-pill self-start px-3.5 py-1.5 text-[13px] ${dark ? "bg-luma-lavender text-luma-ink" : "bg-luma-lavender-light text-luma-plum"}`}>
                  {dark ? "Latest article" : "Latest guide"}
                </span>
                <h2 lang={featured.lang} className="lc-display m-0 text-[clamp(26px,3vw,40px)] leading-[1.12] tracking-[-0.01em]">
                  {featured.title}
                </h2>
                <p lang={featured.lang} className={`m-0 ${dark ? "opacity-90" : "text-luma-body"}`}>{featured.description}</p>
                <Meta p={featured} className={`m-0 text-sm ${dark ? "opacity-75" : "text-luma-muted"}`} />
                <span className={`font-semibold ${dark ? "text-luma-peach-accent" : "text-luma-coral-text"}`}>{cfg.read}</span>
              </div>
              {dark && <FeaturedArt />}
            </Link>
          </section>
        )}

        {section === "blog" && entries.length === 1 && (
          <section className={`${WRAP} py-6`}>
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-[32px] bg-luma-lavender-soft px-[clamp(24px,4vw,48px)] py-8">
              <p className="lc-display m-0 text-[22px] font-normal leading-tight tracking-normal">Our next articles are on their way.</p>
              <Link to="/auth?signup=1" className="lc-btn lc-btn-white lc-focus px-6">Join free to hear first →</Link>
            </div>
          </section>
        )}

        {rest.length > 0 && (
          <section className={`${WRAP} py-6`} aria-label={`More ${cfg.nav.toLowerCase()}`}>
            <ul className="m-0 grid list-none grid-cols-1 gap-5 p-0 md:grid-cols-2">
              {rest.map((p, i) => (
                <li key={p.slug} className="flex">
                  <Link
                    to={`${cfg.path}/${p.slug}`}
                    className={`lc-card lc-focus flex w-full flex-col gap-3 rounded-[32px] p-8 no-underline ${TINTS[i % TINTS.length]}`}
                  >
                    <Meta p={p} className="m-0 text-sm text-luma-muted" />
                    <h2 lang={p.lang} className="lc-display m-0 text-[26px] leading-tight">{p.title}</h2>
                    <p lang={p.lang} className="m-0 flex-1 text-luma-body">{p.description}</p>
                    <span className="font-semibold text-luma-coral-text">{cfg.read}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Closing band */}
        <section className={`${WRAP} pb-24 pt-12`}>
          {section === "blog" && CONTENT.guides.length > 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-6 rounded-[40px] bg-luma-peach p-[clamp(28px,5vw,64px)]">
              <div className="flex-[1_1_360px]">
                <h2 className="lc-display mb-2 text-[clamp(28px,3.6vw,44px)] leading-[1.1]">Looking for step-by-step help?</h2>
                <p className="m-0 text-luma-body">Our guides come with templates and checklists you can use this week.</p>
              </div>
              <Link to="/guides" className="lc-btn lc-btn-dark lc-focus px-[30px] py-4">Browse the guides →</Link>
            </div>
          ) : (
            <div className="lc-dark flex flex-wrap items-center justify-between gap-6 rounded-[40px] bg-luma-ink-soft p-[clamp(28px,5vw,64px)] text-luma-cream">
              <div className="flex-[1_1_360px]">
                <h2 className="lc-display mb-2 text-[clamp(28px,3.6vw,44px)] leading-[1.1]">Build with a circle of women who get it</h2>
                <p className="m-0 opacity-85">Join Luma Circle free. No application.</p>
              </div>
              <Link to="/auth?signup=1" className="lc-btn lc-btn-coral lc-focus px-[30px] py-4">Join free →</Link>
            </div>
          )}
        </section>
      </main>
    </GuidesLayout>
  );
}

// Decorative panel for the featured card.
function FeaturedArt({ light }: { light?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`relative min-h-[320px] flex-[1_1_320px] overflow-hidden ${light ? "bg-luma-peach" : "bg-[#4A413D]"}`}
    >
      {light ? (
        <>
          <div className="absolute left-[12%] top-[16%] aspect-square w-[62%] rounded-full bg-luma-lavender-soft" />
          <div className="absolute bottom-[8%] right-[8%] aspect-square w-[52%] rounded-full bg-luma-peach-accent mix-blend-multiply" />
        </>
      ) : (
        <>
          <div className="absolute -right-[60px] -top-10 h-[300px] w-[300px] rounded-full bg-luma-coral opacity-75" />
          <div className="absolute -bottom-[70px] left-[14%] h-[220px] w-[220px] rounded-full bg-luma-lavender opacity-60" />
        </>
      )}
      <div
        className="lc-anim absolute left-[10%] top-[18%] animate-lc-float rounded-[18px] bg-white px-[18px] py-3 text-lg text-luma-ink shadow-lc-chip"
        style={{ fontFamily: "'Montreal Serial', serif" }}
      >
        ✦
      </div>
    </div>
  );
}
