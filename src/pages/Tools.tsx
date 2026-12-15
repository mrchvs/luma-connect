import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { GuidesLayout, GUIDES_DISPLAY } from "@/components/GuidesLayout";
import { useSeo } from "@/lib/seo";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// The tools are not built yet: this page measures demand. The chosen tool is
// stored in the lead's `source` so we know which one to build first.
const TOOLS = [
  { id: "quote_builder", name: "Quote builder", text: "A customer request comes in, a clean quote is ready to review and send." },
  { id: "inbox_sorter", name: "Inbox sorter", text: "Incoming emails sorted by type and urgency, with a draft reply waiting for you." },
  { id: "payment_reminders", name: "Payment reminders", text: "Overdue invoices followed up politely and on time, without you chasing." },
  { id: "booking_reminders", name: "Booking & reminders", text: "Appointments, suppliers and client reminders handled in one place." },
];

// Keep these ids in sync with supabase/functions/submit-tool-interest/index.ts.
const BUSINESS_TYPES = [
  { id: "services", label: "Services or consulting" },
  { id: "coaching", label: "Coaching or training" },
  { id: "creative", label: "Creative or freelance work" },
  { id: "shop", label: "Online shop or products" },
  { id: "events", label: "Events or hospitality" },
  { id: "wellness", label: "Health or wellness" },
  { id: "other", label: "Something else" },
];

const CURRENT_TOOLS = [
  { id: "google_workspace", label: "Gmail / Google Workspace" },
  { id: "microsoft_365", label: "Outlook / Microsoft 365" },
  { id: "spreadsheets", label: "Excel / Google Sheets" },
  { id: "notion_airtable", label: "Notion / Airtable" },
  { id: "slack", label: "Slack" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "accounting", label: "Accounting (QuickBooks, Xero…)" },
  { id: "payments", label: "Payments (Stripe, PayPal…)" },
  { id: "canva", label: "Canva" },
  { id: "website", label: "Website / shop platform" },
  { id: "crm", label: "A CRM (HubSpot…)" },
  { id: "booking", label: "Booking (Calendly…)" },
  { id: "paper", label: "Mostly paper or nothing" },
  { id: "other", label: "Other" },
];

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

  return (
    <GuidesLayout>
      <main style={{ maxWidth: 820, margin: "0 auto", padding: "24px 28px 80px" }}>
        <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase", color: "#E5602B", margin: "0 0 12px" }}>
          Free for women-led businesses
        </p>
        <h1 style={{ fontFamily: GUIDES_DISPLAY, fontSize: 44, fontWeight: 500, color: "#2A241F", margin: "0 0 14px", lineHeight: 1.1 }}>
          Less admin, more of the work you started your business for.
        </h1>
        <p style={{ fontSize: 18, color: "#4A4440", margin: "0 0 36px", maxWidth: 620, lineHeight: 1.6 }}>
          We are building simple automation tools for women running small businesses, and offering them for free. Tell us which one would give you your week back, and we will build that one first.
        </p>

        {status === "success" ? (
          <div style={{ background: "#fff", borderRadius: 20, padding: "32px 28px" }}>
            <h2 style={{ fontFamily: GUIDES_DISPLAY, fontSize: 26, fontWeight: 500, color: "#2A241F", margin: "0 0 8px" }}>You're on the list.</h2>
            <p style={{ fontSize: 16, color: "#4A4440", lineHeight: 1.6, margin: 0 }}>
              We will email you as soon as the first tool is ready to try. In the meantime, <Link to="/" style={{ color: "#E5602B" }}>join the Luma Circle community</Link>.
            </p>
          </div>
        ) : (
          <form onSubmit={submit}>
            <h2 style={{ fontSize: 12, fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase", color: "#7C3AED", margin: "0 0 14px" }}>
              Which would help you most? Pick one or more
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16, marginBottom: 28 }}>
              {TOOLS.map((t) => {
                const on = picked.includes(t.id);
                return (
                  <button
                    type="button"
                    key={t.id}
                    onClick={() => toggle(t.id)}
                    aria-pressed={on}
                    style={{
                      textAlign: "left", cursor: "pointer", background: "#fff", borderRadius: 18, padding: "20px 22px",
                      border: on ? "2px solid #E5602B" : "2px solid transparent", boxShadow: "0 18px 50px -28px rgba(40,30,20,0.18)",
                    }}
                  >
                    <div style={{ fontFamily: GUIDES_DISPLAY, fontSize: 20, fontWeight: 500, color: "#2A241F", marginBottom: 6 }}>{t.name}</div>
                    <div style={{ fontSize: 14.5, color: "#4A4440", lineHeight: 1.5 }}>{t.text}</div>
                  </button>
                );
              })}
            </div>

            <div style={{ background: "#fff", borderRadius: 18, padding: "22px 24px", marginBottom: 28, boxShadow: "0 18px 50px -28px rgba(40,30,20,0.18)" }}>
              <h2 style={{ fontSize: 12, fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase", color: "#7C3AED", margin: "0 0 16px" }}>
                Two quick questions so we build the right thing
              </h2>

              <label htmlFor="tools-business" style={{ fontSize: 14, color: "#2A241F", fontWeight: 500, display: "block", marginBottom: 8 }}>
                1. What does your business do?
              </label>
              <select
                id="tools-business" value={businessType} onChange={(e) => setBusinessType(e.target.value)}
                style={{ width: "100%", maxWidth: 380, border: "none", outline: "none", background: "#EFE9DC", borderRadius: 999, padding: "12px 18px", fontSize: 15, color: "#2A241F", marginBottom: 22 }}
              >
                <option value="">Choose one…</option>
                {BUSINESS_TYPES.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
              </select>

              <div style={{ fontSize: 14, color: "#2A241F", fontWeight: 500, marginBottom: 8 }}>
                2. Which tools do you use day to day? <span style={{ color: "#6B635C", fontWeight: 400 }}>(optional)</span>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 22 }}>
                {CURRENT_TOOLS.map((t) => {
                  const on = currentTools.includes(t.id);
                  return (
                    <button
                      type="button" key={t.id} onClick={() => toggleCurrent(t.id)} aria-pressed={on}
                      style={{
                        cursor: "pointer", borderRadius: 999, padding: "8px 14px", fontSize: 13.5,
                        background: on ? "#E5602B" : "#EFE9DC", color: on ? "#fff" : "#2A241F", border: "none",
                      }}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>

              <label htmlFor="tools-pain" style={{ fontSize: 14, color: "#2A241F", fontWeight: 500, display: "block", marginBottom: 8 }}>
                Which task would you most like off your plate? <span style={{ color: "#6B635C", fontWeight: 400 }}>(optional)</span>
              </label>
              <textarea
                id="tools-pain" value={painPoint} onChange={(e) => setPainPoint(e.target.value)} maxLength={1000} rows={3}
                placeholder="For example: I copy client details from emails into a spreadsheet every Monday."
                style={{ width: "100%", border: "none", outline: "none", background: "#EFE9DC", borderRadius: 16, padding: "12px 16px", fontSize: 15, color: "#2A241F", resize: "vertical" }}
              />
            </div>

            <label htmlFor="tools-email" style={{ fontSize: 14, color: "#2A241F", fontWeight: 500, display: "block", marginBottom: 8 }}>
              Where should we tell you when it is ready?
            </label>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <input
                id="tools-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@yourbusiness.com" autoComplete="email"
                style={{ flex: "1 1 260px", border: "none", outline: "none", background: "#fff", borderRadius: 999, padding: "14px 20px", fontSize: 15, color: "#2A241F" }}
              />
              <button
                type="submit" disabled={status === "submitting"}
                style={{ background: "#E5602B", color: "#fff", border: "none", borderRadius: 999, padding: "14px 28px", fontSize: 15, fontWeight: 500, cursor: "pointer" }}
              >
                {status === "submitting" ? "Sending…" : "Get early access"}
              </button>
            </div>
            {status === "error" && <p role="alert" style={{ color: "#B42318", fontSize: 14, margin: "10px 0 0" }}>{error}</p>}
            <p style={{ fontSize: 13, color: "#6B635C", margin: "12px 0 0" }}>
              Free. No spam. See our <Link to="/privacy" style={{ color: "inherit" }}>privacy policy</Link>.
            </p>
          </form>
        )}

        <section style={{ marginTop: 56, borderTop: "1px solid rgba(42,36,31,.15)", paddingTop: 28 }}>
          <h2 style={{ fontFamily: GUIDES_DISPLAY, fontSize: 24, fontWeight: 500, color: "#2A241F", margin: "0 0 8px" }}>Built by Elma Lab</h2>
          <p style={{ fontSize: 16, color: "#4A4440", lineHeight: 1.7, margin: 0, maxWidth: 640 }}>
            These tools are developed by <a href="https://elma-lab.co/en" target="_blank" rel="noopener" style={{ color: "#E5602B" }}>Elma Lab</a>, an automation and AI agency for small businesses, founded by the same team behind Luma Circle. Every tool keeps a person in charge: nothing is sent without your approval.
          </p>
        </section>
      </main>
    </GuidesLayout>
  );
}
