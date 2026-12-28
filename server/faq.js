// Intentionally fixed content; never invokes any paid third-party model.
export function faqReply(text) {
  const q = text.toLowerCase();
  if (/price|cost|budget|quote|discount|promo/.test(q)) return "Use the scope estimator on /services or request a quote through /contact. HAUZRAL20 offers 20% off a first project (subject to the stated offer).";
  if (/service|build|solution|develop|web|system|automation|cyber/.test(q)) return "Hauzral Technologies offers website and system development, AI automation, data services and cybersecurity. Visit /services to explore options.";
  if (/portfolio|project|work|demo/.test(q)) return "Explore the portfolio at /work and the public Zral AI and Hauzral ERP demos. For a new project, visit /contact.";
  if (/contact|whatsapp|email|start|hello|hi\b/.test(q)) return "You can start with a free quote through /contact or chat with Hauzral on WhatsApp at +254 716 606 232.";
  return "I’m Hauzral’s automated FAQ guide. Ask about services, the portfolio, pricing or starting a project. For a tailored answer, contact the team on WhatsApp at +254 716 606 232.";
}
