import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { GuidesLayout, formatDate } from "@/components/GuidesLayout";
import { CONTENT, getEntry, SITE_URL } from "@/lib/content";
import { relatedEntries } from "@/lib/guide-parse";
import { SECTIONS, type SectionKey } from "@/lib/sections";
import { useSeo } from "@/lib/seo";
import NotFound from "./NotFound";

interface TocItem { id: string; text: string }

const slugify = (text: string) =>
  text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "section";

// Adds an id to every h2 of the rendered markdown and returns the outline.
function withToc(html: string): { html: string; toc: TocItem[] } {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const used = new Set<string>();
  const toc: TocItem[] = [];
  doc.body.querySelectorAll("h2").forEach((h) => {
    const text = h.textContent?.trim() ?? "";
    if (!text) return;
    let id = h.id || slugify(text);
    while (used.has(id)) id = `${id}-2`;
    used.add(id);
    h.id = id;
    toc.push({ id, text });
  });
  return { html: doc.body.innerHTML, toc };
}

// Last part of the title goes coral italic, only when it has a "(…)" ending or a colon.
function splitTitle(title: string): { head: string; accent?: string } {
  const paren = title.match(/^(.*?)\s*(\([^()]*\))$/);
  if (paren && paren[1]) return { head: paren[1], accent: paren[2] };
  const colon = title.match(/^([^:]+:)\s*(.+)$/);
  if (colon) return { head: colon[1], accent: colon[2] };
  return { head: title };
}

function Toc({ items, label }: { items: TocItem[]; label: string }) {
  return (
    <nav aria-label={label}>
      <p className="lc-eyebrow mb-2">{label}</p>
      <ul className="m-0 list-none border-t border-luma-ink/15 p-0">
        {items.map((it) => (
          <li key={it.id}>
            <a href={`#${it.id}`} className="lc-link lc-focus block rounded-sm py-2 text-[15px] text-luma-muted">{it.text}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function ContentDetail({ section }: { section: SectionKey }) {
  const cfg = SECTIONS[section];
  const { slug } = useParams<{ slug: string }>();
  const post = getEntry(section, slug);
  const body = useMemo(() => (post ? withToc(post.html) : null), [post]);
  const next = useMemo(() => (post ? relatedEntries(CONTENT[section], post) : []), [post, section]);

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

  if (!post || !body) return <NotFound />;

  const { head, accent } = splitTitle(post.title);
  const tocLabel = section === "guides" ? "In this guide" : "In this article";
  const hasToc = body.toc.length > 1;

  return (
    <GuidesLayout>
      <article lang={post.lang}>
        <header className="mx-auto w-full max-w-[1200px] px-5 pt-6 sm:px-8 sm:pt-8">
          <Link to={cfg.path} className="lc-link lc-focus rounded-sm text-[15px] font-medium text-luma-coral-text">{cfg.back}</Link>
          <div className="max-w-[840px] pt-7">
            <p className="lc-pill mb-5 bg-luma-lavender-light px-3.5 py-1.5 text-[13px] text-luma-plum">{section === "guides" ? "Guide" : "Article"}</p>
            <h1 className="lc-display mb-5 text-[clamp(34px,4.6vw,56px)] font-medium leading-[1.06]">
              {head}
              {accent && <> <em className="text-primary">{accent}</em></>}
            </h1>
            <div className="flex items-center gap-3 text-[15px] text-luma-muted">
              <span aria-hidden="true" className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-luma-lavender font-semibold text-luma-ink">
                {post.author.charAt(0).toUpperCase()}
              </span>
              <span>
                By {post.author} · <time dateTime={post.date}>{formatDate(post.date, post.lang)}</time>
                {post.draft && <strong> · DRAFT (dev only)</strong>}
              </span>
            </div>
          </div>
        </header>

        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-10 px-5 pb-12 pt-12 sm:px-8 lg:flex-row lg:items-start lg:gap-14">
          {hasToc && (
            <details className="rounded-[20px] border border-luma-ink/10 bg-white px-5 py-3 lg:hidden">
              <summary className="lc-focus cursor-pointer rounded-sm py-1 font-semibold">{tocLabel}</summary>
              <div className="pt-3"><Toc items={body.toc} label={tocLabel} /></div>
            </details>
          )}

          <div className="min-w-0 max-w-[720px] flex-1">
            <div className="guide-prose" dangerouslySetInnerHTML={{ __html: body.html }} />

            {next.length > 0 && (
              <nav aria-label="Read next" className="mt-16">
                <p className="lc-eyebrow mb-3">Read next</p>
                <ul className="m-0 grid list-none gap-3.5 p-0">
                  {next.map((n) => (
                    <li key={n.slug}>
                      <Link
                        to={`${cfg.path}/${n.slug}`}
                        className="lc-focus block rounded-[20px] border border-luma-ink/10 bg-white px-6 py-5 no-underline shadow-lc transition-colors hover:border-primary"
                      >
                        <span lang={n.lang} className="lc-display mb-1 block text-[20px] leading-[1.25]">{n.title}</span>
                        <span lang={n.lang} className="block text-[15px] leading-[1.5] text-luma-body">{n.description}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}

            <aside className="mt-16 rounded-[32px] border border-luma-ink/10 bg-white p-9 text-center shadow-lc">
              <h2 lang="en" className="lc-display mb-2 text-[28px] leading-[1.15]">Build with a circle of women who get it</h2>
              <p lang="en" className="mb-5 text-base text-luma-body">Join Luma Circle free. No application.</p>
              <Link to="/auth?signup=1" className="lc-btn lc-btn-coral lc-focus px-[30px] py-3.5">Join free →</Link>
            </aside>
          </div>

          {hasToc && (
            <aside className="hidden w-60 shrink-0 lg:sticky lg:top-6 lg:order-2 lg:block">
              <Toc items={body.toc} label={tocLabel} />
            </aside>
          )}
        </div>
      </article>
    </GuidesLayout>
  );
}
