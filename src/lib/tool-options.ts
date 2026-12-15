// Shared by the public /tools page and the admin view of the answers.
// Keep ids in sync with supabase/functions/submit-tool-interest/index.ts.
// The tools are not built yet: this page measures demand. The chosen tool is
// stored in the lead's `source` so we know which one to build first.
export const TOOLS = [
  { id: "quote_builder", name: "Quote builder", text: "A customer request comes in, a clean quote is ready to review and send." },
  { id: "inbox_sorter", name: "Inbox sorter", text: "Incoming emails sorted by type and urgency, with a draft reply waiting for you." },
  { id: "payment_reminders", name: "Payment reminders", text: "Overdue invoices followed up politely and on time, without you chasing." },
  { id: "booking_reminders", name: "Booking & reminders", text: "Appointments, suppliers and client reminders handled in one place." },
];

export const BUSINESS_TYPES = [
  { id: "services", label: "Services or consulting" },
  { id: "coaching", label: "Coaching or training" },
  { id: "creative", label: "Creative or freelance work" },
  { id: "shop", label: "Online shop or products" },
  { id: "events", label: "Events or hospitality" },
  { id: "wellness", label: "Health or wellness" },
  { id: "other", label: "Something else" },
];

export const CURRENT_TOOLS = [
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

export const labelOf = (list: { id: string; label?: string; name?: string }[], id: string) => {
  const x = list.find((i) => i.id === id);
  return x?.label ?? x?.name ?? id;
};
