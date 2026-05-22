export type ResourceType =
  | 'food_packets'
  | 'water_bottles'
  | 'water_tanker'
  | 'medicine_kit'
  | 'stretcher'
  | 'life_jacket'
  | 'rope_kit'
  | 'generator'
  | 'blankets'
  | 'sandbags'
  | 'fire_extinguisher'
  | 'hazmat_suit'
  | 'oxygen_cylinder'
  | 'boat'
  | 'chainsaw'
  | 'first_aid';

export type DisasterType =
  | 'flood'
  | 'cyclone'
  | 'earthquake'
  | 'landslide'
  | 'fire'
  | 'heatwave'
  | 'drought'
  | 'tsunami'
  | 'building_collapse'
  | 'chemical_spill'
  | 'road_accident'
  | 'stampede';

export type TeamType = 'flood' | 'fire' | 'medical' | 'search_rescue' | 'hazmat' | 'general';

export interface Resource {
  type: ResourceType;
  quantity: number;
  unit: string;
}

export interface Incident {
  id: string;
  userId: string;
  type: DisasterType;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'reported' | 'acknowledged' | 'team_assigned' | 'en_route' | 'resolved';
  location: {
    lat: number;
    lng: number;
    address: string;
    landmark: string;
    state: string;
    district: string;
    pincode: string;
  };
  description: string;
  photoURL?: string;
  assignedTeamId?: string;
  assignedTeamName?: string;
  estimatedArrivalMinutes?: number;
  resourcesDispatched: Resource[];
  precautionsGiven: string[];
  createdAt: any;
  updatedAt: any;
  resolvedAt?: any;
  peopleAffected: number;

  // AI Confidence Scoring (Feature 1)
  confidenceScore?: number;          // 0-100, AI rumour filter
  aiConfidenceReason?: string;       // Why the score was given

  // Multilingual Support (Feature 2)
  originalLanguage?: string;         // e.g. 'mr-IN', 'hi-IN', 'en-IN'
  translatedDescription?: string;    // English translation if original is non-English

  // Incident Verification & Cyber Cell Complaint tracking
  phone?: string;
  verificationStatus?: 'pending' | 'verified' | 'fake';
  complaintFiled?: boolean;
  complaintReference?: string;
}

export interface RescueTeam {
  id: string;
  name: string;
  type: TeamType[];
  status: 'available' | 'dispatched' | 'returning';
  currentLocation: {
    lat: number;
    lng: number;
    address: string;
  };
  members: number;
  resources: Resource[];
  contactNumber: string;
  activeIncidentId?: string;
}

export interface LocationData {
  lat: number;
  lng: number;
  address: string;
  village: string;
  district: string;
  state: string;
  country: string;
  pincode: string;
  accuracy?: number;
}

export interface TeamMatchResult {
  team: RescueTeam;
  distanceKm: number;
  etaMinutes: number;
  resourcesToDispatch: Resource[];
  assignedAt: Date;
}

// Missing Persons Registry (Feature 3)
export interface MissingPerson {
  id: string;
  name: string;
  age: number;
  lastSeen: string;
  features: string;
  medical: string;
  status: 'missing' | 'found_unidentified' | 'reunited';
  reportedAt: Date;
  reportedBy: string;
  photo?: string; // Base64 representation of compressed user image
  shortDescription?: string; // Short context summary
}

export type AdminRole = 'super_admin' | 'city_commander' | 'logistics' | 'medical' | 'volunteer' | 'analyst';

export interface HospitalInfo {
  id: string;
  name: string;
  bedsAvailable: number;
  oxygenStockPct: number;
  bloodBankStock: string;
  ambulancesAvailable: number;
}

export interface Volunteer {
  id: string;
  name: string;
  skill: string;
  status: 'active' | 'on_break' | 'dispatched';
  shift: string;
  location: string;
}

export interface InfrastructureItem {
  id: string;
  name: string;
  type: 'power' | 'water' | 'telecom' | 'bridge';
  status: 'operational' | 'degraded' | 'offline';
  healthPct: number;
}

export interface AuditLogEntry {
  timestamp: string;
  user: string;
  action: string;
  ip: string;
  severity: 'low' | 'medium' | 'high';
}

