import { GoogleGenerativeAI } from "@google/generative-ai";
import { Incident } from "../types";

export async function generateSituationReport(incident: Incident): Promise<string> {
  const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_KEY;

  const fallbackReport = `
1. SITUATION ASSESSMENT: Active ${incident.severity.toUpperCase()} incident of type ${incident.type.toUpperCase()} in ${incident.location.district} sector. High danger profile reported.
2. REGIONAL RISKS: Threat of secondary hazards spreading past ${incident.location.landmark}. Structures nearby may be compromised.
3. COMMAND DIRECTIVE: Evacuate local trapped occupants (${incident.peopleAffected} persons) and lock perimeter coordinates immediately.
  `.trim();

  if (!apiKey) {
    return fallbackReport;
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    // Flash model provides sub-second latency for dispatch dashboards
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
You are a senior disaster management operations expert in India. Generate a brief 3-sentence situation report for an emergency responder panel.

Incident details:
Type: ${incident.type}
Severity: ${incident.severity}
Location: ${incident.location.address}
Landmark: ${incident.location.landmark}
Reporter notes: "${incident.description}"
Trapped occupants: ${incident.peopleAffected}

Format exactly as 3 brief bullet points (no markdown asterisks, plain text only):
1. SITUATION ASSESSMENT: (brief 1-sentence current hazard summary)
2. REGIONAL RISKS: (brief 1-sentence physical/geographic threat at this Goan landmark)
3. COMMAND DIRECTIVE: (brief 1-sentence rescue crew priority order)

Keep the entire output factual, concise, and under 80 words total.
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text().trim();
  } catch (error) {
    console.error("❌ Gemini Situation Report compilation failed:", error);
    return fallbackReport;
  }
}
