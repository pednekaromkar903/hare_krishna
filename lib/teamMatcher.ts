import { Incident, RescueTeam, TeamMatchResult, DisasterType, TeamType } from "../types";
import { DISASTER_RESOURCES } from "../constants/resources";

const DISASTER_TEAM_MAP: Record<DisasterType, TeamType[]> = {
  flood: ['flood', 'general'],
  cyclone: ['search_rescue', 'general'],
  fire: ['fire', 'medical'],
  landslide: ['search_rescue', 'general'],
  earthquake: ['search_rescue', 'medical'],
  heatwave: ['medical', 'general'],
  drought: ['general'],
  building_collapse: ['search_rescue', 'medical'],
  road_accident: ['medical', 'general'],
  chemical_spill: ['hazmat', 'medical'],
  tsunami: ['flood', 'search_rescue'],
  stampede: ['medical', 'general']
};

export async function findNearestTeam(
  incident: Incident,
  teams: RescueTeam[]
): Promise<TeamMatchResult> {
  const neededTeamTypes = DISASTER_TEAM_MAP[incident.type] || ['general'];

  // Filter available teams that match required specializations
  let availableTeams = teams.filter(team =>
    team.status === 'available' &&
    team.type.some(t => neededTeamTypes.includes(t))
  );

  if (availableTeams.length === 0) {
    // Fallback 1: Find ANY available team regardless of specialization
    availableTeams = teams.filter(t => t.status === 'available');
  }

  if (availableTeams.length === 0) {
    // Fallback 2: Grab the first team available
    if (teams.length === 0) {
      throw new Error('NO_TEAMS_AVAILABLE');
    }
    availableTeams = [teams[0]];
  }

  // Calculate Haversine distance for each team
  const teamsWithDistance = availableTeams.map(team => {
    const distance = haversineDistance(
      incident.location.lat,
      incident.location.lng,
      team.currentLocation.lat,
      team.currentLocation.lng
    );
    return {
      ...team,
      distanceKm: distance
    };
  });

  // Sort by distance ascending
  teamsWithDistance.sort((a, b) => a.distanceKm - b.distanceKm);

  const nearest = teamsWithDistance[0];

  // ETA: assume average speed of 40 km/h in Goa traffic (Math.ceil to avoid 0 mins)
  const etaMinutes = Math.max(2, Math.ceil((nearest.distanceKm / 40) * 60));

  // Get resources to dispatch based on disaster type
  const resourcesToDispatch = DISASTER_RESOURCES[incident.type] || [];

  return {
    team: nearest,
    distanceKm: parseFloat(nearest.distanceKm.toFixed(1)),
    etaMinutes,
    resourcesToDispatch,
    assignedAt: new Date()
  };
}

function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
      
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
