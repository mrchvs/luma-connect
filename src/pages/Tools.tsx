import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Check } from "lucide-react";
import { GuidesLayout } from "@/components/GuidesLayout";
import { useSeo } from "@/lib/seo";
import { TOOLS, BUSINESS_TYPES, CURRENT_TOOLS } from "@/lib/tool-options";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const TITLE = "Free automation tools for women-led businesses | Luma Circle";
const DESCRIPTION =
  "Simple automation tools that take repetitive admin off your plate, free for women-led businesses. Tell us which one you need first. Built by Elma Lab.";

export default function Tools() {
  useSeo({
    title: TITLE,
    description: DESCRIPTION,
    path: "/tools",
    lang: "en",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: TITLE,
      description: DESCRIPTION,
      url: "https://www.lumacircle.co/tools",
      publisher: { "@type": "Organization", name: "Luma Circle", url: "https://www.lumacircle.co" },
    },
  });

  const [picked, setPicked] = useState<string[]>([]);
  const [businessType, setBusinessType] = useState("");
  const [currentTools, setCurrentTools] = useState<string[]>([]);
  const [painPoint, setPainPoint] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [error, setError] = useState("");

  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const toggleCurrent = (id: string) => setCurrentTools((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (picked.length === 0) { setStatus("error"); setError("Pick at least one tool."); return; }
    if (!businessType) { setStatus("error"); setError("Tell us what kind of business you run."); return; }
    if (!EMAIL_RE.test(email.trim())) { setStatus("error"); setError("Please enter a valid email address."); return; }
    setStatus("submitting"); setError("");
    const { error: fnError } = await supabase.functions.invoke("submit-tool-interest", {
      body: { email: email.trim().toLowerCase(), tools: picked, businessType, currentTools, painPoint: painPoint.trim() },
    });
    if (fnError) { setStatus("error"); setError("Something went wrong. Please try again."); return; }
    setStatus("success");
  };

  const WRAP = "mx-auto w-full max-w-[1200px] px-5 sm:px-8";
  const LABEL = "mb-2.5 block font-semibold";
  const SUBTITLE = "mb-6 text-[13px] font-semibold uppercase tracking-[.14em] text-luma-plum";

  return (
    <GuidesLayout>
      <main>
        {/* HERO */}
        <section className={`${WRAP} flex flex-wrap items-center gap-12 pb-4 pt-10 md:pt-14`}>
          <div className="min-w-0 flex-[1_1_520px]">
            <p className="lc-pill mb-6 bg-luma-lavender-light px-4 py-2 text-sm">Free for women-led businesses</p>
            <h1 className="lc-display mb-5 text-[clamp(34px,4.4vw,54px)] font-medium leading-[1.02] tracking-[-0.025em]">
              Less admin, more of the work <em className="text-primary">you started your business for.</em>
            </h1>
            <p className="m-0 max-w-[580px] text-xl text-luma-body">
              We are building simple automation tools for women running small businesses, and offering them for free. Tell us which one would give you your week back, and we will build that one first.
            </p>
          </div>
          <div aria-hidden="true" className="flex flex-[1_1_300px] justify-center">
            <div className="relative aspect-square w-[min(100%,340px)]">
              <div className="lc-anim absolute inset-0 animate-lc-spin rounded-full border border-dashed border-luma-ink opacity-20" />
              <div className="absolute left-[10%] top-[10%] aspect-square w-[60%] rounded-full bg-luma-lavender-soft" />
              <div className="absolute bottom-[8%] right-[6%] aspect-square w-[52%] rounded-full bg-luma-peach-accent mix-blend-multiply" />
              <div className="lc-anim absolute left-0 top-[18%] animate-lc-float rounded-2xl bg-white px-4 py-2.5 text-[17px] shadow-lc-chip" style={{ fontFamily: "'Montreal Serial', serif", animationDuration: "5.5s" }}>Quote ready ✓</div>
              <div className="lc-anim absolute bottom-[30%] right-0 animate-lc-float rounded-2xl bg-white px-4 py-2.5 text-[17px] shadow-lc-chip" style={{ fontFamily: "'Montreal Serial', serif", animationDuration: "6.5s", animationDelay: "-2s" }}>Reminder sent ✓</div>
            </div>
          </div>
        </section>

        <section className={`${WRAP} pb-6 pt-10`}>
          {status === "success" ? (
            <div className="rounded-[32px] border border-luma-ink/10 bg-white p-8 text-center shadow-lc md:p-12" role="status">
              <h2 className="lc-display mb-2.5 text-4xl">You're on the list.</h2>
              <p className="mx-auto m-0 max-w-[520px] text-luma-body">
                We will email you as soon as the first tool is ready to try. In the meantime, <Link to="/" className="font-semibold text-luma-coral-text underline underline-offset-4">join the Luma Circle community</Link>.
              </p>
            </div>
          ) : (
            <form onSubmit={submit}>
              <h2 className={`${SUBTITLE} !mb-5`}>Which would help you most? Pick one or more</h2>
              <div className="mb-9 flex flex-wrap gap-5">
                {TOOLS.map((t) => {
                  const on = picked.includes(t.id);
                  return (
                    <button
                      type="button"
                      key={t.id}
                      onClick={() => toggle(t.id)}
                      aria-pressed={on}
                      className={`lc-card lc-focus flex-[1_1_240px] cursor-pointer rounded-[28px] border p-7 text-left ${on ? "border-luma-coral bg-luma-peach" : "border-luma-ink/10 bg-white"}`}
                    >
                      <span aria-hidden="true" className={`mb-[18px] flex h-7 w-7 items-center justify-center rounded-full border-[1.5px] ${on ? "border-luma-coral bg-luma-coral" : "border-luma-ink/30"}`}>
                        {on && <Check className="h-4 w-4 text-luma-ink" strokeWidth={3} />}
                      </span>
                      <span className="lc-display mb-2 block text-2xl leading-[1.15]">{t.name}</span>
                      <span className="block text-base leading-[1.55] text-luma-body">{t.text}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mb-9 rounded-[32px] border border-luma-ink/10 bg-white p-[clamp(24px,3.5vw,40px)] shadow-lc">
                <h2 className={SUBTITLE}>Two quick questions so we build the right thing</h2>

                <label htmlFor="tools-business" className={LABEL}>1. What does your business do?</label>
                <select
                  id="tools-business" value={businessType} onChange={(e) => setBusinessType(e.target.value)}
                  className="lc-field lc-focus mb-7 w-full max-w-[400px]"
                >
                  <option value="">Choose one…</option>
                  {BUSINESS_TYPES.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
                </select>

                <div id="tools-current-label" className="mb-3 font-semibold">
                  2. Which tools do you use day to day? <span className="font-normal text-luma-muted">(optional)</span>
                </div>
                <div role="group" aria-labelledby="tools-current-label" className="mb-7 flex flex-wrap gap-2.5">
                  {CURRENT_TOOLS.map((t) => {
                    const on = currentTools.includes(t.id);
                    return (
                      <button
                        type="button" key={t.id} onClick={() => toggleCurrent(t.id)} aria-pressed={on}
                        className={`lc-focus min-h-[44px] cursor-pointer rounded-full border px-[18px] text-[15px] font-medium text-luma-ink ${on ? "border-luma-coral bg-luma-peach" : "border-luma-ink/20 bg-luma-cream"}`}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>

                <label htmlFor="tools-pain" className={LABEL}>
                  Which task would you most like off your plate? <span className="font-normal text-luma-muted">(optional)</span>
                </label>
                <textarea
                  id="tools-pain" value={painPoint} onChange={(e) => setPainPoint(e.target.value)} maxLength={1000} rows={3}
                  placeholder="For example: I copy client details from emails into a spreadsheet every Monday."
                  className="lc-focus w-full resize-y rounded-[20px] border border-luma-ink/20 bg-luma-cream px-[18px] py-3.5 text-base text-luma-ink placeholder:text-luma-muted"
                />
              </div>

              <label htmlFor="tools-email" className={LABEL}>Where should we tell you when it is ready?</label>
              <div className="flex max-w-[620px] flex-wrap gap-3">
                <input
                  id="tools-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@yourbusiness.com" autoComplete="email"
                  className="lc-focus min-h-[54px] min-w-0 flex-[1_1_260px] rounded-full border border-luma-ink/20 bg-white px-[22px] text-base font-medium text-luma-ink placeholder:text-luma-muted"
                />
                <button type="submit" disabled={status === "submitting"} className="lc-btn lc-btn-coral lc-focus min-h-[54px] px-[30px]">
                  {status === "submitting" ? "Sending…" : "Get early access"}
                </button>
              </div>
              {status === "error" && <p role="alert" className="mt-3 text-[15px] text-[#B42318]">{error}</p>}
              <p className="mt-3.5 text-sm text-luma-muted">
                Free. No spam. See our <Link to="/privacy" className="underline underline-offset-4">privacy policy</Link>.
              </p>
            </form>
          )}
        </section>

        <section className={`${WRAP} pb-24 pt-16`}>
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-[40px] bg-luma-lavender-soft p-[clamp(28px,5vw,56px)]">
            <div className="max-w-[680px] flex-[1_1_380px]">
              <h2 className="lc-display mb-2.5 text-[clamp(26px,3vw,36px)] leading-[1.15]">Built by Elma Lab</h2>
              <p className="m-0 text-luma-body">
                These tools are developed by <a href="https://elma-lab.co/en" target="_blank" rel="noopener" className="font-semibold text-luma-coral-text underline underline-offset-4">Elma Lab</a>, an automation and AI agency for small businesses, founded by the same team behind Luma Circle. Every tool keeps a person in charge: nothing is sent without your approval.
              </p>
            </div>
            <Link to="/" className="lc-btn lc-btn-dark lc-focus px-[30px] py-4">Join Luma Circle →</Link>
          </div>
        </section>
      </main>
    </GuidesLayout>
  );
}
