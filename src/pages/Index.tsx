import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/integrations/supabase/client";
import { GuidesLayout } from "@/components/GuidesLayout";
import { CheckCircle2, ArrowRight } from "lucide-react";

// ── Monday Momentum facts (the optional, paid deeper step) ──────────
// Edit these to confirm the public-facing details in one place.
const COHORT_SIZE = 8;                  // women per cohort
const FORMAT = "Online";
const TIME_COMMITMENT = "~1 hr per week";
const PRICING_LABEL = "€50/month";
const COHORT = "2026 cohort";           // generic attribution for anonymous quotes
// ────────────────────────────────────────────────────────────────

// Decorative need/offer examples (hero cards and marquee).
const MARQUEE = [
  "Eyes on my pricing", "My Notion systems", "An intro to my network",
  "A warm intro to a designer", "10 yrs in brand strategy", "An accountability buddy",
];

const TESTIMONIALS = [
  {
    quote: "The moment that really sold it for me was a week I was sick. Normally that would've meant a slow, reluctant crawl back to my to-do list. Instead, the group gave me just enough pull to step right back in — without the usual resistance. That alone was worth it.",
    author: "Gina",
    cohort: "May cohort",
  },
  {
    quote: "The combination of accountability, support, and honest reflection helped me realize my goals weren't quite aligned with what I actually wanted to achieve. That insight alone was worth it. The structure kept me moving forward each week, and the consistency of the group made it much easier to stay committed.",
    author: "Ebba",
    cohort: "June cohort",
  },
  {
    quote: "It was incredibly helpful to meet other women in the same position, building their businesses — and to seek support together to achieve our goals.",
    author: "Member",
    cohort: COHORT,
  },
  {
    quote: "Monday Momentum helped me get clarity on my tasks and celebrate smaller wins — so I could build my business with confidence.",
    author: "Member",
    cohort: COHORT,
  },
];

const STEPS = [
  { n: 1, title: "Join free", desc: "Create your profile in 3 minutes. No application, no fee.", tone: "bg-luma-peach", num: "" },
  { n: 2, title: "Share needs & offers", desc: "Say what you're looking for, and what you can give back.", tone: "bg-luma-lavender-soft", num: "" },
  { n: 3, title: "Get connected", desc: "Meet founders who fit — and start helping each other.", tone: "bg-luma-ink-soft text-luma-cream border-luma-ink/10", num: "text-luma-lavender" },
];

const FOR_YOU = [
  "You're a female solo founder building without a team",
  "You miss having peers who get the daily juggle",
  "You believe the best help is mutual — you give as much as you get",
  "You want to grow alongside other women, not in isolation",
];

const WRAP = "mx-auto w-full max-w-[1200px] px-5 sm:px-8";
const H2 = "lc-display text-[clamp(32px,4vw,46px)] leading-[1.08]";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Persists a lead's email before sending them into sign-up. Backed by the
// `capture-applicant` edge function, which inserts into the `applicants`
// table with the service role.
async function persistApplicantEmail(email: string): Promise<void> {
  const { error } = await supabase.functions.invoke("capture-applicant", {
    body: { email, source: "landing_hero" },
  });
  if (error) throw error;
}

export default function Index() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [formError, setFormError] = useState("");
  const [quoteIdx, setQuoteIdx] = useState(0);

  useEffect(() => {
    if (window.location.hash.includes("access_token") || window.location.hash.includes("error_description")) {
      navigate("/auth" + window.location.hash, { replace: true });
    }
  }, [navigate]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!EMAIL_RE.test(value)) {
      setStatus("error");
      setFormError("Please enter a valid email address.");
      return;
    }
    setStatus("submitting");
    setFormError("");
    // Persist immediately (best-effort — a capture failure must never block a
    // real sign-up), then continue to free sign-up with the email pre-filled.
    try {
      await persistApplicantEmail(value);
      // Notify admins of the new lead — fire-and-forget, never blocks the flow.
      supabase.functions
        .invoke("notify-admin-workshop-lead", {
          body: { email: value, source: "Join free (hero)" },
        })
        .catch((err) => console.error("[join] admin notification failed:", err));
    } catch (err) {
      console.error("[join] email capture failed, continuing anyway:", err);
    }
    setStatus("success");
    navigate(`/auth?email=${encodeURIComponent(value)}`);
  };

  const t = TESTIMONIALS[quoteIdx];

  return (
    <GuidesLayout>
      <main>

        {/* HERO */}
        <section className={`${WRAP} flex flex-wrap items-center gap-14 pb-24 pt-10 md:pt-14`}>
          <div className="min-w-0 flex-[1.4_1_480px]">
            <p className="lc-pill mb-7 bg-luma-lavender-light px-4 py-2 text-sm">A community for female solo founders</p>
            <h1 className="lc-display text-[clamp(38px,4.8vw,64px)] font-medium leading-none tracking-[-0.025em]">
              You're building solo.<br />
              You don't have to figure it out{" "}
              <em className="text-primary">alone.</em>
            </h1>
            <p className="mb-8 mt-7 max-w-[540px] text-xl text-luma-body">
              Say what you need, share what you can offer, and get connected to other women building on their own. Real help — given and received.
            </p>

            <div className="max-w-[520px]">
              <form onSubmit={handleApply} className="flex flex-wrap gap-3" aria-label="Join Luma Circle">
                <label htmlFor="hero-email" className="sr-only">Email address</label>
                <input
                  id="hero-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="you@yourbusiness.com"
                  aria-invalid={status === "error"}
                  aria-describedby="hero-email-status"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status === "error") { setStatus("idle"); setFormError(""); }
                  }}
                  className="lc-focus min-h-[54px] min-w-0 flex-[1_1_220px] rounded-full border border-luma-ink/15 bg-white px-[22px] text-base font-medium text-luma-ink placeholder:text-luma-muted"
                />
                <button type="submit" disabled={status === "submitting"} className="lc-btn lc-btn-coral lc-focus min-h-[54px] px-[30px]">
                  {status === "submitting" ? "Joining…" : <>Join free <ArrowRight className="h-4 w-4" aria-hidden="true" /></>}
                </button>
              </form>
              <div id="hero-email-status" aria-live="polite" className="min-h-[1.25rem] pt-2">
                {status === "error" && <p className="text-sm text-destructive">{formError}</p>}
                {status === "success" && <p className="text-sm text-luma-coral-text">Thanks — taking you to set up your profile…</p>}
              </div>
              <p className="mt-1 text-sm text-luma-muted">Free forever · No application · Set up your profile in 3 minutes</p>
            </div>

            {user && (
              <div className="mt-6">
                <Link to="/dashboard" className="lc-btn lc-btn-white lc-focus border border-luma-ink/15">Go to Dashboard</Link>
              </div>
            )}
          </div>

          {/* Decorative circles with floating need/offer cards */}
          <div aria-hidden="true" className="flex flex-[1_1_380px] justify-center">
            <div className="relative aspect-square w-[min(100%,460px)]">
              <div className="lc-anim absolute inset-0 animate-lc-spin rounded-full border border-dashed border-luma-ink opacity-20" />
              <div className="absolute left-[12%] top-[12%] aspect-square w-[58%] rounded-full bg-[#E6D5F7]" />
              <div className="absolute bottom-[10%] right-[8%] aspect-square w-[52%] rounded-full bg-luma-peach-accent mix-blend-multiply" />
              <div className="lc-anim absolute left-[-3%] top-[8%] max-w-[60%] animate-lc-float rounded-[20px] border border-luma-ink/10 bg-white px-[18px] py-3.5 shadow-lc" style={{ animationDuration: "5.5s" }}>
                <div className="text-xs font-semibold uppercase tracking-[.08em] text-luma-coral-text">I need</div>
                <div className="lc-display text-[19px] font-normal leading-tight tracking-normal">A warm intro to a designer</div>
              </div>
              <div className="lc-anim absolute right-[-3%] top-[40%] max-w-[58%] animate-lc-float rounded-[20px] border border-luma-ink/10 bg-luma-lavender-light px-[18px] py-3.5" style={{ animationDuration: "6.5s", animationDelay: "-2s" }}>
                <div className="text-xs font-semibold uppercase tracking-[.08em] text-luma-plum">I offer</div>
                <div className="lc-display text-[19px] font-normal leading-tight tracking-normal">10 yrs in brand strategy</div>
              </div>
              <div className="lc-anim absolute bottom-[2%] left-[4%] max-w-[56%] animate-lc-float rounded-[20px] border border-luma-ink/10 bg-white px-[18px] py-3.5 shadow-lc" style={{ animationDuration: "6s", animationDelay: "-4s" }}>
                <div className="text-xs font-semibold uppercase tracking-[.08em] text-luma-coral-text">I need</div>
                <div className="lc-display text-[19px] font-normal leading-tight tracking-normal">An accountability buddy</div>
              </div>
            </div>
          </div>
        </section>

        {/* MARQUEE (decorative) */}
        <div aria-hidden="true" className="-mx-5 overflow-hidden bg-luma-ink-soft py-5 text-luma-cream" style={{ transform: "rotate(-1deg)" }}>
          <div className="lc-anim flex w-max animate-lc-slide whitespace-nowrap text-[28px] hover:[animation-play-state:paused]" style={{ fontFamily: "'Montreal Serial', serif", fontWeight: 500 }}>
            {[0, 1].map((copy) => (
              <span key={copy} className="pr-10">
                {[...MARQUEE, ...MARQUEE.slice(0, 3)].map((chip, i) => <span key={i}>{chip} ✦ </span>)}
              </span>
            ))}
          </div>
        </div>

        {/* HOW IT WORKS */}
        <section className={`${WRAP} pb-8 pt-20 md:pt-28`}>
          <p className="lc-eyebrow mb-3">How it works</p>
          <h2 className={`${H2} mb-4 max-w-[760px]`}>Connect by what you need — and what you can offer</h2>
          <p className="mb-12 max-w-[560px] text-luma-body">
            The circle works both ways. Ask for what would move you forward, and give from what you already know.
          </p>
          <h3 className="sr-only">Three steps to your circle</h3>
          <ol className="flex list-none flex-wrap gap-5 p-0">
            {STEPS.map(({ n, title, desc, tone, num }) => (
              <li key={n} className={`lc-card flex min-h-[290px] flex-[1_1_300px] flex-col justify-between rounded-[32px] border p-[34px] ${tone}`}>
                <div className={`lc-display text-6xl font-normal leading-none tracking-normal ${num}`} aria-hidden="true">{n}</div>
                <div>
                  <h3 className="lc-display mb-2 mt-4 text-[30px] leading-[1.1]">{title}</h3>
                  <p className="m-0">{desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* TESTIMONIALS */}
        <section className={`${WRAP} pb-8 pt-20 md:pt-28`}>
          <div className="flex flex-wrap items-center gap-10 rounded-[48px] bg-luma-lavender-light p-[clamp(28px,5vw,72px)]">
            <div className="min-w-0 flex-[1_1_200px]">
              <p className="lc-eyebrow mb-3">What members say</p>
              <div className="flex gap-2.5" role="group" aria-label="Choose a testimonial">
                {TESTIMONIALS.map((_, k) => {
                  const on = quoteIdx === k;
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setQuoteIdx(k)}
                      aria-label={`Testimonial ${k + 1}`}
                      aria-pressed={on}
                      className={`lc-focus h-11 w-11 rounded-full border border-luma-ink/25 text-[15px] font-semibold transition-colors ${on ? "bg-luma-ink-soft text-luma-cream" : "bg-transparent text-luma-ink hover:bg-white/60"}`}
                    >
                      {k + 1}
                    </button>
                  );
                })}
              </div>
            </div>
            <figure className="m-0 min-w-0 flex-[3_1_420px]" aria-live="polite">
              <blockquote className="m-0">
                <p className="lc-display mb-6 text-[clamp(21px,2.4vw,30px)] font-normal italic leading-[1.35] tracking-normal">“{t.quote}”</p>
              </blockquote>
              <figcaption className="font-semibold">
                {t.author} <span className="font-normal text-luma-muted">· {t.cohort}</span>
              </figcaption>
            </figure>
          </div>
        </section>

        {/* IS THIS FOR YOU */}
        <section className={`${WRAP} flex flex-wrap gap-12 pb-8 pt-20 md:pt-28`}>
          <div className="flex-[1_1_360px]"><h2 className={H2}>This circle is for you if…</h2></div>
          <ul className="m-0 flex flex-[1_1_420px] list-none flex-col gap-3.5 p-0">
            {FOR_YOU.map((item) => (
              <li key={item} className="lc-card flex items-start gap-4 rounded-[20px] bg-white px-[22px] py-[18px] shadow-lc">
                <CheckCircle2 className="mt-0.5 h-[26px] w-[26px] shrink-0 text-luma-coral-text" strokeWidth={2.5} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* MONDAY MOMENTUM — optional deeper step */}
        <section className={`${WRAP} pb-8 pt-20 md:pt-28`}>
          <div className="lc-dark relative overflow-hidden rounded-[48px] bg-luma-ink-soft p-[clamp(28px,5vw,72px)] text-luma-cream">
            <div aria-hidden="true" className="absolute -right-[90px] -top-[90px] hidden h-[300px] w-[300px] rounded-full bg-luma-coral opacity-75 lg:block" />
            <div aria-hidden="true" className="absolute -bottom-[110px] right-[120px] hidden h-[200px] w-[200px] rounded-full bg-luma-lavender opacity-60 lg:block" />
            <div className="relative max-w-[640px]">
              <p className="lc-pill mb-6 bg-luma-lavender px-4 py-2 text-sm text-luma-ink">Want to go deeper?</p>
              <h2 className="lc-display mb-5 text-[clamp(34px,4vw,52px)] leading-[1.02]">Monday Momentum</h2>
              <p className="mb-7 text-[19px]">
                When you're ready for structure, not just connection: four weeks, one goal, and a weekly live Monday session with a small group that holds you to it. Application-based.
              </p>
              <ul className="mb-8 flex list-none flex-wrap gap-2.5 p-0 text-[15px] font-medium">
                {[FORMAT, TIME_COMMITMENT, PRICING_LABEL, `${COHORT_SIZE} women per cohort`].map((fact) => (
                  <li key={fact} className="rounded-full border border-luma-lavender/45 px-4 py-2">{fact}</li>
                ))}
              </ul>
              <Link to="/auth?apply=1" className="lc-btn lc-btn-coral lc-focus px-[30px] py-4">
                Apply to Monday Momentum <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <p className="mt-4 text-sm opacity-85">Applications reviewed within 24 hours</p>
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className={`${WRAP} py-24 text-center md:py-28`}>
          <h2 className="lc-display mb-4 text-[clamp(36px,5vw,60px)] leading-none tracking-[-0.025em]">
            Your circle is <em className="text-primary">waiting.</em>
          </h2>
          <p className="mx-auto mb-8 max-w-[460px] text-luma-body">
            Join free, set up your profile, and start connecting with women who get it.
          </p>
          <Link to="/auth?signup=1" className="lc-btn lc-btn-coral lc-focus px-[38px] py-[18px] text-lg">
            Join free <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <p className="mt-4 text-sm text-luma-muted">Free forever · No application · Set up your profile in 3 minutes</p>
        </section>

      </main>
    </GuidesLayout>
  );
}
