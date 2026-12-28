export const WHATSAPP_NUMBER = "254716606232";
export const WHATSAPP_DISPLAY = "+254 716 606 232";

export const ENQUIRY_STATUSES = ["New", "Contacted", "Quoted", "Won", "Archived"];

export const SERVICE_OPTIONS = [
  "Web Development",
  "System Development",
  "AI Development",
  "Data Science",
  "Data Analysis",
  "Cybersecurity",
];

export const BUDGET_OPTIONS = [
  "Not sure yet",
  "Under KES 25,000 (Under $200)",
  "KES 25,000 – 50,000 ($200 – $390)",
  "KES 50,000 – 100,000 ($390 – $775)",
  "KES 100,000+ ($775+)",
];

export const VALID_PROMOS = {
  HAUZRAL20: "20% off first project",
  LAUNCH15: "15% off Starter Launch",
  BUNDLE25: "25% off Web + AI bundle",
  STARTUP10: "10% off student & startup rate",
};

export function normalizePhoneForWhatsApp(raw = "") {
  const digits = String(raw).replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0") && digits.length === 10) {
    return `254${digits.slice(1)}`;
  }
  return digits;
}

export function buildWhatsAppUrl(message = "", rawPhone = WHATSAPP_NUMBER) {
  const normalized = normalizePhoneForWhatsApp(rawPhone) || WHATSAPP_NUMBER;
  const text = message.trim()
    ? `?text=${encodeURIComponent(message.trim())}`
    : "";
  return `https://wa.me/${normalized}${text}`;
}

export function serializeEnquiryMessage({
  source = "Contact Form",
  status = "New",
  phone = "",
  preferredChannel = "",
  budget = "",
  promoCode = "",
  body = "",
}) {
  const headers = [];
  if (source) headers.push(`[Source: ${source}]`);
  if (status) headers.push(`[Status: ${status}]`);
  if (phone.trim()) headers.push(`[WhatsApp: ${phone.trim()}]`);
  if (preferredChannel) headers.push(`[Preferred: ${preferredChannel}]`);
  if (budget && budget !== "Not sure yet") headers.push(`[Budget: ${budget}]`);
  if (promoCode.trim()) headers.push(`[Promo: ${promoCode.trim().toUpperCase()}]`);

  const cleanBody = body.trim();
  const joined = headers.length ? `${headers.join("\n")}\n\n${cleanBody}` : cleanBody;
  return joined.slice(0, 4000);
}

export function parseEnquiryMessage(rawMessage = "") {
  const lines = String(rawMessage || "").split("\n");
  const meta = {
    source: "Contact Form",
    status: "New",
    phone: "",
    preferredChannel: "",
    budget: "",
    promoCode: "",
  };
  const bodyLines = [];
  let inHeaderBlock = true;

  for (const line of lines) {
    const trimmed = line.trim();
    if (inHeaderBlock && trimmed === "") {
      continue;
    }
    const match = inHeaderBlock ? trimmed.match(/^\[(Source|Status|WhatsApp|Phone|Preferred|Budget|Promo):\s*(.+?)\]$/i) : null;
    if (match) {
      const key = match[1].toLowerCase();
      const val = match[2].trim();
      if (key === "source") meta.source = val;
      else if (key === "status" && ENQUIRY_STATUSES.includes(val)) meta.status = val;
      else if (key === "whatsapp" || key === "phone") meta.phone = val;
      else if (key === "preferred") meta.preferredChannel = val;
      else if (key === "budget") meta.budget = val;
      else if (key === "promo") meta.promoCode = val;
    } else {
      inHeaderBlock = false;
      bodyLines.push(line);
    }
  }

  return {
    ...meta,
    body: bodyLines.join("\n").trim(),
  };
}

export function updateMessageStatus(rawMessage, nextStatus) {
  const parsed = parseEnquiryMessage(rawMessage);
  return serializeEnquiryMessage({
    source: parsed.source,
    status: nextStatus,
    phone: parsed.phone,
    preferredChannel: parsed.preferredChannel,
    budget: parsed.budget,
    promoCode: parsed.promoCode,
    body: parsed.body || rawMessage,
  });
}
