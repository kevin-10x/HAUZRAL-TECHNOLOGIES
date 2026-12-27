import { GoogleGenAI } from "@google/genai";

export const GEMINI_MODEL = "gemini-helium";

export const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    })
  : null;

export async function generateHauzralReply(userMessage) {
  if (!ai) {
    const err = new Error("GEMINI_API_KEY is not configured on the server.");
    err.statusCode = 503;
    throw err;
  }

  const interaction = await ai.interactions.create({
    model: GEMINI_MODEL,
    input: userMessage.trim(),
    system_instruction:
      "You are the Hauzral Technologies assistant. You help prospective and existing clients understand Hauzral's services (Web Development, System Development, AI Development, Data Science, Data Analysis, Cybersecurity), its portfolio (Hauzral Academy, Future Teacher, Pharmacy POS, Pharmacare, Logistics Web, Law AI, Video Showcase), its 6-stage delivery process (Discovery, Planning, Design, Development, Testing, Deployment), the Scope Estimator on /services, and how to submit inquiries on /contact or track projects in the Client Portal. Keep answers clear, concise, and helpful.",
    store: false,
  });

  const text = interaction.output_text?.trim();
  if (!text) {
    const err = new Error("AI service returned an empty response.");
    err.statusCode = 502;
    throw err;
  }

  return text;
}
