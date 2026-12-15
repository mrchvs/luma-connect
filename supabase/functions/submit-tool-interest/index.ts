import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Keep these lists in sync with src/pages/Tools.tsx.
const TOOL_IDS = ["quote_builder", "inbox_sorter", "payment_reminders", "booking_reminders"];
const BUSINESS_TYPES = ["services", "coaching", "creative", "shop", "events", "wellness", "other"];
const CURRENT_TOOL_IDS = [
  "google_workspace", "microsoft_365", "spreadsheets", "notion_airtable", "slack", "whatsapp",
  "accounting", "payments", "canva", "website", "crm", "booking", "paper", "other",
];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_PAIN_POINT = 1000;

interface Payload {
  email?: unknown;
  tools?: unknown;
  businessType?: unknown;
  currentTools?: unknown;
  painPoint?: unknown;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...corsHeaders } });

// Returns the unique values of `value` that are in `allowed`, or null if it is not a string array.
function pickAllowed(value: unknown, allowed: string[]): string[] | null {
  if (!Array.isArray(value)) return null;
  return [...new Set(value.filter((v): v is string => typeof v === "string" && allowed.includes(v)))];
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const p: Payload = await req.json();

    const email = typeof p.email === "string" ? p.email.trim().toLowerCase() : "";
    if (!EMAIL_RE.test(email) || email.length > 254) return json({ error: "Invalid email address" }, 400);

    const tools = pickAllowed(p.tools, TOOL_IDS);
    if (!tools || tools.length === 0) return json({ error: "Pick at least one tool" }, 400);

    if (typeof p.businessType !== "string" || !BUSINESS_TYPES.includes(p.businessType)) {
      return json({ error: "Invalid business type" }, 400);
    }

    const currentTools = pickAllowed(p.currentTools ?? [], CURRENT_TOOL_IDS) ?? [];
    const painPoint = typeof p.painPoint === "string" ? p.painPoint.trim().slice(0, MAX_PAIN_POINT) : "";

    // Service-role client: bypasses RLS for the inserts.
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    const { error: insertError } = await supabase.from("tool_requests").insert({
      email,
      tools,
      business_type: p.businessType,
      current_tools: currentTools,
      pain_point: painPoint || null,
    });
    if (insertError) throw insertError;

    // Also register the email as a lead so it shows up in Admin Leads.
    // A duplicate email just means they are already known: ignore it.
    const { error: leadError } = await supabase
      .from("applicants")
      .insert({ email, source: `tools_${tools.join("+")}` });
    if (leadError && leadError.code !== "23505") console.error("applicants insert failed:", leadError);

    return json({ success: true });
  } catch (error) {
    console.error("Error in submit-tool-interest:", error);
    return json({ error: "Something went wrong" }, 500);
  }
};

serve(handler);
