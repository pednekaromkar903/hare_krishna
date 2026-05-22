import { GoogleGenerativeAI } from "@google/generative-ai";
import { DisasterType, LocationData } from "../types";

// Standard fallback precautions if Gemini API is unavailable/missing
export const FALLBACK_PRECAUTIONS: Record<DisasterType, string[]> = {
  flood: [
    "Move to the highest floor of your building immediately.",
    "Do NOT walk or drive through moving water or flooded roads.",
    "Turn off all electrical switches and appliances at the main panel.",
    "Keep your phone charged and avoid unnecessary phone calls.",
    "Store fresh drinking water in clean containers right now.",
    "Stay visible by waving a bright cloth or flashlight from a window.",
    "Keep children, elderly, and pets close and safe beside you.",
    "Listen to emergency announcements on radio or mobile alerts."
  ],
  cyclone: [
    "Stay indoors and away from glass windows and doors.",
    "Disconnect all electrical plugs to prevent surge accidents.",
    "Keep a battery-operated torch and emergency kit next to you.",
    "Do not go outside even if the weather seems calm (eye of storm).",
    "Avoid taking shelter under tall trees or electric poles.",
    "Secure loose outdoor items like trash cans and flower pots.",
    "Keep important documents in sealed waterproof plastic pouches.",
    "Stay tuned to official coastal warnings and evacuation orders."
  ],
  fire: [
    "Evacuate the building immediately using stairs, never the elevator.",
    "Stay low to the floor to avoid inhaling toxic smoke.",
    "Feel doors with the back of your hand before opening them.",
    "Cover your nose and mouth with a wet cloth if possible.",
    "If clothes catch fire: Stop, Drop, and Roll immediately.",
    "Never return inside a burning building for any belongings.",
    "Close doors behind you as you escape to slow the fire.",
    "Call 101 once you are in a safe open area outside."
  ],
  landslide: [
    "Evacuate the area immediately if you hear cracking rocks or shifting mud.",
    "Stay away from steep slopes, landslide paths, and mudflows.",
    "Curl into a tight ball and protect your head if escape is impossible.",
    "Avoid taking shelter near valley floors or riverbeds.",
    "Watch out for sudden water level rises or muddy currents.",
    "Stay alert for unusual sounds like trees cracking or boulders knocking.",
    "Do not cross blocked roads until certified safe by responders.",
    "Help neighbors who may require special rescue assistance."
  ],
  earthquake: [
    "Drop, Cover, and Hold On under heavy, sturdy furniture.",
    "Stay away from windows, mirrors, outer walls, and hanging objects.",
    "Do NOT use elevators; expect power outages and fire alarms.",
    "If outdoors, move to an open area away from buildings and wires.",
    "Pull over safely to the side if you are driving.",
    "Be prepared for strong aftershocks that usually follow.",
    "Check yourself and others around you for any injuries.",
    "Use text messages instead of voice calls to keep networks free."
  ],
  heatwave: [
    "Drink plenty of water even if you do not feel thirsty.",
    "Stay indoors in cool or air-conditioned rooms as much as possible.",
    "Wear lightweight, loose-fitting, light-colored cotton clothes.",
    "Avoid strenuous physical outdoor activity during peak hot hours (11am-4pm).",
    "Cover your head with an umbrella, hat, or damp cloth outside.",
    "Never leave children or pets inside locked parked vehicles.",
    "Eat small, frequent, water-rich meals like fruits and salads.",
    "Learn to identify heat stroke signs like dizziness and nausea."
  ],
  drought: [
    "Conserve every drop of water for strictly essential purposes.",
    "Fix leaking taps, pipes, and toilets immediately.",
    "Reuse greywater from washing vegetables to water house plants.",
    "Avoid washing cars, sidewalks, or filling pools.",
    "Take shorter showers and limit faucet run times.",
    "Prioritize water allocation for drinking, cooking, and basic hygiene.",
    "Store safe drinking water in clean, covered containers.",
    "Support community rainwater harvesting and conservation drives."
  ],
  building_collapse: [
    "Evacuate immediately if you notice new wall cracks or creaking noises.",
    "Do NOT use elevators or balconies during structural movement.",
    "If trapped, cover your face and mouth to avoid dust inhalation.",
    "Tap on pipes or walls so rescue teams can locate you.",
    "Shout only as a last resort to preserve energy and oxygen.",
    "Stay calm and avoid moving around to prevent further rubble shifts.",
    "Keep ears open for search team signals and respond by tapping.",
    "Stay away from hanging concrete slabs and unstable metal beams."
  ],
  road_accident: [
    "Switch on hazard warning lights to alert oncoming vehicles.",
    "Move occupants to a safe area away from the roadway if possible.",
    "Do not move severely injured victims unless there is immediate fire risk.",
    "Check for breath and apply pressure to bleeding wounds using clean cloth.",
    "Call 108 ambulance and explain the exact location and landmark.",
    "Switch off ignitions of involved vehicles to prevent fire hazards.",
    "Keep the area clear of crowds to allow quick ambulance access.",
    "Note down vehicle license plate numbers and take photo evidence."
  ],
  chemical_spill: [
    "Move upwind and away from the spill source immediately.",
    "Cover your nose and mouth with a damp cloth or mask.",
    "Close all doors and windows and turn off ventilation systems.",
    "Seal gaps around doors and windows with damp towels.",
    "Avoid touching or stepping in any spilled liquid or powder.",
    "Remove contaminated clothing and wash exposed skin thoroughly.",
    "Do not consume any open food or water from the area.",
    "Follow local authorities' orders for evacuation or shelter-in-place."
  ],
  tsunami: [
    "Move inland to high ground (at least 100 feet above sea level) immediately.",
    "Never go to the beach to watch a tsunami wave arrive.",
    "If you see the ocean water recede suddenly, run inland instantly.",
    "Take shelter on the upper floors of reinforced concrete hotels/buildings.",
    "Avoid river channels and estuaries; waves travel far inland there.",
    "Stay away from the coast until official 'all clear' is announced.",
    "Grab your pre-packed emergency bag if you evacuate.",
    "Help children, elderly, and mobility-impaired neighbors escape first."
  ],
  stampede: [
    "Keep your hands clasped in front of your chest like a boxer.",
    "Maintain your footing and move in the direction of the crowd flow.",
    "Avoid crowd bottlenecks, walls, pillars, and sharp barriers.",
    "If you drop something, do NOT bend down to pick it up.",
    "If you fall, curl into a ball and cover your head with your arms.",
    "Stay calm and search for secondary exit doors or fire escapes.",
    "Keep your feet moving and avoid screaming to save oxygen.",
    "Help others stand up immediately if you see them stumble."
  ]
};

export async function generatePrecautions(
  disasterType: DisasterType,
  severity: string,
  location: LocationData,
  etaMinutes: number
): Promise<string[]> {
  const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_KEY;

  if (!apiKey) {
    console.log(`⚠️ Gemini API Key not found. Using high-quality mock precautions for ${disasterType}.`);
    return FALLBACK_PRECAUTIONS[disasterType] || FALLBACK_PRECAUTIONS.flood;
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    // Use gemini-1.5-flash as it is much faster and highly capable for structuring simple guidelines
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
You are an expert emergency response advisor. A person in ${location.village || 'Goa'}, ${location.district || 'Goa'}, ${location.state || 'Goa'}, India has reported a ${disasterType} disaster (severity level: ${severity}).

The rescue team will arrive in approximately ${etaMinutes} minutes.

Generate exactly 8 clear, specific, life-saving precautions this person must follow RIGHT NOW while waiting for help. 

Format the response strictly as a JSON array of strings. Each precaution must:
1. Be action-oriented (start with a strong imperative verb)
2. Be specific to ${disasterType} in a coastal/Indian/Goan context (e.g. mention coastal high tides for tsunami/floods, heavy monsoon terrain for landslides)
3. Be easily understandable by an average citizen in panic
4. Be concise and short (maximum 15 words per precaution)

Respond ONLY with a valid JSON array of strings. Absolutely no markdown fences, no formatting prefixes, and no extra conversational text.
Example response: ["Move to higher ground immediately", "Keep your phone charged and with you"]
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text().trim();

    // Clean up potential markdown blocks if AI ignored constraints
    if (text.startsWith("```json")) {
      text = text.substring(7, text.lastIndexOf("```")).trim();
    } else if (text.startsWith("```")) {
      text = text.substring(3, text.lastIndexOf("```")).trim();
    }

    const precautions = JSON.parse(text);
    if (Array.isArray(precautions) && precautions.length > 0) {
      return precautions.slice(0, 8);
    }
    
    return FALLBACK_PRECAUTIONS[disasterType] || FALLBACK_PRECAUTIONS.flood;
  } catch (error) {
    console.error("❌ Error in Gemini Precautions Generator:", error);
    return FALLBACK_PRECAUTIONS[disasterType] || FALLBACK_PRECAUTIONS.flood;
  }
}

export const CRITICAL_WARNINGS: Record<DisasterType, string[]> = {
  flood: [
    "Do NOT walk or drive through flowing water.",
    "Do NOT touch electrical panels or wet switches.",
    "Do NOT consume contaminated tap water."
  ],
  cyclone: [
    "Do NOT step outside if the wind stops (the storm eye is passing).",
    "Do NOT seek shelter under trees, signs, or power lines.",
    "Do NOT use candles; use torches to avoid fire risks."
  ],
  fire: [
    "Do NOT use elevators under any circumstances.",
    "Do NOT open hot doors (feel them first).",
    "Do NOT go back inside for any reason."
  ],
  landslide: [
    "Do NOT stay in low-lying riverbeds or valley floors.",
    "Do NOT attempt to cross active mudslides.",
    "Do NOT ignore rumbling or crackling sounds."
  ],
  earthquake: [
    "Do NOT stand in doorways; drop under sturdy desks instead.",
    "Do NOT use elevators during or after the tremors.",
    "Do NOT stand near glass windows or heavy shelves."
  ],
  heatwave: [
    "Do NOT drink alcohol, caffeine, or carbonated sugary drinks.",
    "Do NOT leave anyone, especially children, inside parked vehicles.",
    "Do NOT engage in heavy outdoor tasks during peak hours."
  ],
  drought: [
    "Do NOT waste running water under any circumstances.",
    "Do NOT water lawns, wash vehicles, or fill pools.",
    "Do NOT ignore pipe leaks."
  ],
  building_collapse: [
    "Do NOT panic or thrash about (prevents debris shifts).",
    "Do NOT light matches or lighters (potential gas leaks).",
    "Do NOT shout excessively; save your breath and oxygen."
  ],
  road_accident: [
    "Do NOT move injured people unless there is fire risk.",
    "Do NOT crowd the accident scene (blocks emergency vehicles).",
    "Do NOT forget to pull hazard brakes on crashed cars."
  ],
  chemical_spill: [
    "Do NOT walk downwind of the gas leak/spill.",
    "Do NOT use household fans to disperse the gas.",
    "Do NOT touch or smell the chemicals directly."
  ],
  tsunami: [
    "Do NOT go to the beach to watch the waves.",
    "Do NOT ignore receding ocean water; run inland immediately.",
    "Do NOT return to coastal zones until official clearance."
  ],
  stampede: [
    "Do NOT move against the crowd flow; walk diagonally.",
    "Do NOT bend down to retrieve dropped items.",
    "Do NOT scream (conserves energy and avoids panic)."
  ]
};

