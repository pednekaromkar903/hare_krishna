export function scoreIncidentConfidence(
  incident: {
    type: string;
    severity: string;
    location: { lat: number; lng: number; address: string; landmark: string };
    description: string;
  },
  existingIncidents: Array<{
    type: string;
    description: string;
    location: { lat: number; lng: number };
    createdAt: Date | string | number;
  }>
): { score: number; reason: string } {
  let score = 80;
  let reason = "Reliable report: Details are consistent and realistic.";

  // 1. Geographical impossibility check
  // Coastal features vs Inland (e.g. Mapusa, Ponda, Verna are generally inland or far from immediate open beach coast)
  const isCoastalDisaster = incident.type === 'tsunami' || incident.type === 'cyclone';
  const addressLower = incident.location.address.toLowerCase();
  const landmarkLower = incident.location.landmark.toLowerCase();
  const isInlandKeyword = 
    addressLower.includes('mapusa') || 
    addressLower.includes('ponda') || 
    addressLower.includes('verna') || 
    addressLower.includes('industrial') ||
    landmarkLower.includes('market') ||
    landmarkLower.includes('temple') ||
    landmarkLower.includes('church') && !addressLower.includes('beach');

  if (isCoastalDisaster && isInlandKeyword) {
    score -= 70;
    reason = `Geographical mismatch: Inland location (${incident.location.address}) reported with ocean-specific hazard (${incident.type}).`;
    return { score: Math.max(0, Math.min(100, score)), reason };
  }

  // 2. Description quality check
  const wordCount = incident.description.trim().split(/\s+/).length;
  if (incident.description.length < 15 || wordCount < 4) {
    score -= 25;
    reason = "Vague/minimal description provided. Lacks critical situational context.";
  } else if (incident.description.length > 60) {
    score += 10;
    reason = "Detailed situation report containing substantial operational details.";
  }

  // 3. Duplicate/Spam detection
  const now = new Date().getTime();
  let duplicateCount = 0;
  for (const ext of existingIncidents) {
    if (ext.type === incident.type) {
      const dist = getHaversineDistance(
        incident.location.lat,
        incident.location.lng,
        ext.location.lat,
        ext.location.lng
      );
      // Under 500m
      if (dist < 0.5) {
        const extTime = new Date(ext.createdAt).getTime();
        // Reported in last 5 minutes
        if (Math.abs(now - extTime) < 5 * 60 * 1000) {
          duplicateCount++;
        }
      }
    }
  }

  if (duplicateCount > 0) {
    score -= 45;
    reason = `Duplicate warnings: ${duplicateCount} similar report(s) flagged from this block coordinates in the last 5 minutes.`;
  }

  // 4. Critical Severity Plausibility
  if (incident.severity === 'critical' && incident.description.length < 20) {
    score -= 15;
    reason = "Critical severity requested with minimal verification description details.";
  }

  // 5. Keyword Boost
  const criticalKeywords = ['trapped', 'rising', 'collapsed', 'smoke', 'injured', 'bleeding', 'hospital', 'fire', 'ambulance'];
  let keywordMatch = false;
  for (const kw of criticalKeywords) {
    if (incident.description.toLowerCase().includes(kw)) {
      keywordMatch = true;
      break;
    }
  }

  if (keywordMatch && score > 50) {
    score += 10;
    // Don't overwrite reason if we already have duplicate/fake flags
  }

  return {
    score: Math.max(0, Math.min(100, score)),
    reason,
  };
}

// Helper: Haversine distance in KM
function getHaversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c; // Distance in km
  return d;
}

function deg2rad(deg: number): number {
  return deg * (Math.PI / 180);
}
