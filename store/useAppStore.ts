import { create } from "zustand";
import { Incident, RescueTeam, Resource, LocationData, DisasterType, TeamMatchResult, MissingPerson, AdminRole, HospitalInfo, Volunteer, InfrastructureItem, AuditLogEntry } from "../types";
import { GOA_RESCUE_TEAMS } from "../constants/teams";
import { findNearestTeam } from "../lib/teamMatcher";
import { queueIncident, flushQueue, getOfflineQueue } from "../lib/offlineQueue";
import { isRealFirebase, db, collection, addDoc, updateDoc, doc, onSnapshot, query, orderBy, limit, where } from "../lib/firebase";
import { scoreIncidentConfidence } from "../lib/confidenceEngine";

interface AppState {
  incidents: Incident[];
  teams: RescueTeam[];
  currentIncident: Incident | null;
  isOnline: boolean;
  isDemoMode: boolean;
  user: { uid: string; role: 'citizen' | 'admin' } | null;
  activeCount: number;
  deployedCount: number;
  resolvedTodayCount: number;

  // Missing Persons (Feature 3)
  missingPersons: MissingPerson[];
  
  // Admin Command Operations Suite State
  adminRole: AdminRole;
  killSwitchActive: boolean;
  hospitals: HospitalInfo[];
  volunteers: Volunteer[];
  infrastructure: InfrastructureItem[];
  auditLogs: AuditLogEntry[];

  // Actions
  initConnectionSync: () => any;
  setUser: (user: { uid: string; role: 'citizen' | 'admin' } | null) => void;
  setDemoMode: (enabled: boolean) => void;
  setAdminRole: (role: AdminRole) => void;
  toggleKillSwitch: () => void;
  updateHospitalInfo: (hospitalId: string, updates: Partial<HospitalInfo>) => void;
  updateInfraStatus: (infraId: string, status: InfrastructureItem['status'], healthPct?: number) => void;
  logAdminAction: (action: string, severity?: 'low' | 'medium' | 'high') => void;
  dispatchVolunteer: (volunteerId: string, status: Volunteer['status']) => void;
  
  // Incident Actions
  reportIncident: (incidentData: {
    type: DisasterType;
    severity: 'low' | 'medium' | 'high' | 'critical';
    location: LocationData;
    description: string;
    landmark: string;
    peopleAffected: number;
    phone?: string;
    originalLanguage?: string;
    translatedDescription?: string;
  }) => Promise<string>;
  
  triggerSOS: (location: LocationData, disasterType?: DisasterType, phone?: string) => Promise<string>;
  updateIncidentStatus: (incidentId: string, status: Incident['status']) => Promise<void>;
  reassignIncidentTeam: (incidentId: string, teamId: string) => Promise<void>;
  resolveIncident: (incidentId: string) => Promise<void>;
  verifyIncident: (incidentId: string, status: 'verified' | 'fake') => Promise<void>;
  fileComplaintAgainstFake: (incidentId: string) => Promise<void>;

  // Missing Persons Actions (Feature 3)
  reportMissingPerson: (data: Omit<MissingPerson, 'id' | 'reportedAt' | 'reportedBy'>) => string;
  updateMissingPersonStatus: (id: string, status: MissingPerson['status']) => void;
  
  // Simulation & Seeding
  seedDemoData: () => void;
  clearDemoData: () => void;
  startLiveStatusSimulator: (incidentId: string) => void;
}

// Initial default teams state
const initialTeams = [...GOA_RESCUE_TEAMS];

const initialHospitals: HospitalInfo[] = [
  { id: 'hosp-1', name: 'Goa Medical College (GMC), Bambolim', bedsAvailable: 45, oxygenStockPct: 92, bloodBankStock: 'Optimal', ambulancesAvailable: 8 },
  { id: 'hosp-2', name: 'Hospicio District Hospital, Margao', bedsAvailable: 12, oxygenStockPct: 78, bloodBankStock: 'Moderate', ambulancesAvailable: 3 },
  { id: 'hosp-3', name: 'Asilo District Hospital, Mapusa', bedsAvailable: 18, oxygenStockPct: 85, bloodBankStock: 'Low', ambulancesAvailable: 4 },
  { id: 'hosp-4', name: 'Sub-District Hospital, Ponda', bedsAvailable: 25, oxygenStockPct: 95, bloodBankStock: 'Optimal', ambulancesAvailable: 5 },
  { id: 'hosp-5', name: 'Manipal Hospital, Dona Paula', bedsAvailable: 30, oxygenStockPct: 88, bloodBankStock: 'Optimal', ambulancesAvailable: 6 }
];

const initialVolunteers: Volunteer[] = [
  { id: 'vol-1', name: 'Dr. Amit Naik', skill: 'Trauma Medicine', status: 'active', shift: 'Day', location: 'Panaji Rescue Hub' },
  { id: 'vol-2', name: 'Vikram Sawant', skill: 'Swift Water Rescue', status: 'dispatched', shift: 'Day', location: 'Calangute Floods' },
  { id: 'vol-3', name: 'Priya D\'Souza', skill: 'Crisis Counseling & Translation', status: 'active', shift: 'Night', location: 'Mapusa Relief Shelter' },
  { id: 'vol-4', name: 'Sanjay Gavkar', skill: 'Heavy Vehicle Operator', status: 'on_break', shift: 'Night', location: 'Margao Logistics Center' },
  { id: 'vol-5', name: 'Rohan Gonsalves', skill: 'First Aid & Communications', status: 'active', shift: 'Day', location: 'Verna Control Point' }
];

const initialInfrastructure: InfrastructureItem[] = [
  { id: 'infra-1', name: 'Mandovi River Bridge Sensor Grid', type: 'bridge', status: 'operational', healthPct: 98 },
  { id: 'infra-2', name: 'Verna Power Substation 220KV', type: 'power', status: 'degraded', healthPct: 65 },
  { id: 'infra-3', name: 'Opa Water Treatment Plant, Khandepar', type: 'water', status: 'operational', healthPct: 92 },
  { id: 'infra-4', name: 'Panaji Telecom Tower Grid', type: 'telecom', status: 'degraded', healthPct: 74 },
  { id: 'infra-5', name: 'Zuari River Bridge Sensor Grid', type: 'bridge', status: 'operational', healthPct: 95 }
];

const initialAuditLogs: AuditLogEntry[] = [
  { timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(), user: 'Cmdr. Sawant', action: 'Authorized dispatch of Team-002 to Calangute Floods', ip: '10.12.88.42', severity: 'medium' },
  { timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(), user: 'System AI', action: 'Confidence score computed: mock-inc-fake-tsunami evaluated as SPAM (Score 8%)', ip: 'localhost', severity: 'high' },
  { timestamp: new Date(Date.now() - 20 * 60 * 1000).toISOString(), user: 'Logistics Officer', action: 'Diverted 50 blankets and oxygen supply from Mapusa shelter to GMC', ip: '10.12.88.45', severity: 'low' },
  { timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(), user: 'Cmdr. Sawant', action: 'Initiated broadcast alert: Warning advisory for Saligao flood sectors', ip: '10.12.88.42', severity: 'high' }
];

export const useAppStore = create<AppState>((set, get) => {
  // Helpers for real-time aggregation
  const recalculateCounts = (incidentsList: Incident[], teamsList: RescueTeam[]) => {
    const active = incidentsList.filter(i => i.status !== 'resolved').length;
    const deployed = teamsList.filter(t => t.status === 'dispatched').length;
    const resolvedToday = incidentsList.filter(i => i.status === 'resolved').length;
    return { active, deployed, resolvedToday };
  };

  return {
    incidents: [],
    teams: initialTeams,
    currentIncident: null,
    isOnline: typeof window !== 'undefined' ? navigator.onLine : true,
    isDemoMode: false,
    user: null,
    activeCount: 0,
    deployedCount: 0,
    resolvedTodayCount: 0,
    missingPersons: (() => {
      if (typeof window === 'undefined') return [];
      try {
        const stored = localStorage.getItem('resqnet_missing_persons');
        return stored ? JSON.parse(stored) : [];
      } catch {
        return [];
      }
    })(),

    // Admin Command Operations Suite State
    adminRole: 'super_admin',
    killSwitchActive: false,
    hospitals: initialHospitals,
    volunteers: initialVolunteers,
    infrastructure: initialInfrastructure,
    auditLogs: initialAuditLogs,

    setUser: (user) => set({ user }),

    setAdminRole: (role) => {
      set({ adminRole: role });
      get().logAdminAction(`Changed active tester role to: ${role}`, 'low');
    },

    toggleKillSwitch: () => {
      const active = !get().killSwitchActive;
      set({ killSwitchActive: active });
      get().logAdminAction(
        active 
          ? '🚨 EMERGENCY SYSTEM KILL SWITCH TRIGGERED! Freezing operations & simulations.' 
          : '⚠️ EMERGENCY KILL SWITCH RESET. Resuming normal operations.',
        'high'
      );
    },

    updateHospitalInfo: (hospitalId, updates) => {
      set((state) => {
        const updated = state.hospitals.map(h => 
          h.id === hospitalId ? { ...h, ...updates } : h
        );
        return { hospitals: updated };
      });
      get().logAdminAction(`Updated telemetry metrics for hospital ${hospitalId}`, 'low');
    },

    updateInfraStatus: (infraId, status, healthPct) => {
      set((state) => {
        const updated = state.infrastructure.map(inf => {
          if (inf.id === infraId) {
            return {
              ...inf,
              status,
              ...(healthPct !== undefined ? { healthPct } : {})
            };
          }
          return inf;
        });
        return { infrastructure: updated };
      });
      get().logAdminAction(`Infrastructure node ${infraId} status set to ${status.toUpperCase()}`, 'medium');
    },

    logAdminAction: (action, severity = 'low') => {
      const newEntry: AuditLogEntry = {
        timestamp: new Date().toISOString(),
        user: get().adminRole === 'super_admin' ? 'Super Admin' : `Role: ${get().adminRole}`,
        action,
        ip: '192.168.1.' + Math.floor(Math.random() * 254 + 1),
        severity
      };
      set((state) => ({
        auditLogs: [newEntry, ...state.auditLogs].slice(0, 100) // Keep last 100 entries
      }));
    },

    dispatchVolunteer: (volunteerId, status) => {
      set((state) => {
        const updated = state.volunteers.map(v => 
          v.id === volunteerId ? { ...v, status } : v
        );
        return { volunteers: updated };
      });
      get().logAdminAction(`Dispatched volunteer/NGO personnel ${volunteerId} (Status: ${status.toUpperCase()})`, 'medium');
    },
    
    setDemoMode: (enabled) => {
      set({ isDemoMode: enabled });
      if (enabled) {
        get().seedDemoData();
      } else {
        get().clearDemoData();
      }
    },

    initConnectionSync: () => {
      if (typeof window === 'undefined') return;

      const handleOnline = async () => {
        set({ isOnline: true });
        // Flush offline queue when reconnected
        await flushQueue(async (queued) => {
          await get().reportIncident({
            type: queued.type!,
            severity: queued.severity!,
            location: queued.location as unknown as LocationData,
            description: queued.description || '',
            landmark: queued.location?.landmark || '',
            peopleAffected: queued.peopleAffected || 1,
          });
        });
      };

      const handleOffline = () => {
        set({ isOnline: false });
      };

      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);

      // Initialize real-time listeners if Firebase is configured
      if (isRealFirebase && db) {
        // Listen to all incidents
        const incidentsQuery = query(collection(db, "incidents"), orderBy("createdAt", "desc"), limit(50));
        const unsubscribeIncidents = onSnapshot(incidentsQuery, (snapshot) => {
          const incidentsList = snapshot.docs.map(d => ({
            id: d.id,
            ...d.data(),
            createdAt: d.data().createdAt?.toDate() || new Date(d.data().createdAt),
            updatedAt: d.data().updatedAt?.toDate() || new Date(d.data().updatedAt),
          })) as Incident[];

          set((state) => {
            const counts = recalculateCounts(incidentsList, state.teams);
            const current = state.currentIncident 
              ? (incidentsList.find(i => i.id === state.currentIncident!.id) || state.currentIncident) 
              : null;
            return { 
              incidents: incidentsList, 
              currentIncident: current,
              activeCount: counts.active,
              resolvedTodayCount: counts.resolvedToday
            };
          });
        });

        // Listen to teams
        const teamsQuery = collection(db, "teams");
        const unsubscribeTeams = onSnapshot(teamsQuery, (snapshot) => {
          if (!snapshot.empty) {
            const teamsList = snapshot.docs.map(d => ({
              id: d.id,
              ...d.data()
            })) as RescueTeam[];
            
            set((state) => {
              const counts = recalculateCounts(state.incidents, teamsList);
              return { 
                teams: teamsList,
                deployedCount: counts.deployed
              };
            });
          }
        });

        return () => {
          unsubscribeIncidents();
          unsubscribeTeams();
          window.removeEventListener('online', handleOnline);
          window.removeEventListener('offline', handleOffline);
        };
      } else {
        // Local simulation listener
        console.log("ℹ️ Real-time local database simulations active.");
        return () => {
          window.removeEventListener('online', handleOnline);
          window.removeEventListener('offline', handleOffline);
        };
      }
    },

    reportIncident: async (incidentData) => {
      const { isOnline, teams, incidents } = get();
      
      const newIncidentId = `inc-${Date.now()}`;
      const newIncident: Incident = {
        id: newIncidentId,
        userId: get().user?.uid || 'anon-citizen',
        type: incidentData.type,
        severity: incidentData.severity,
        status: 'reported',
        location: {
          lat: incidentData.location.lat,
          lng: incidentData.location.lng,
          address: incidentData.location.address,
          landmark: incidentData.landmark,
          state: incidentData.location.state || 'Goa',
          district: incidentData.location.district || 'North Goa',
          pincode: incidentData.location.pincode || '',
        },
        description: incidentData.description,
        resourcesDispatched: [],
        precautionsGiven: [],
        createdAt: new Date(),
        updatedAt: new Date(),
        peopleAffected: incidentData.peopleAffected,
        // Multilingual fields
        originalLanguage: incidentData.originalLanguage || 'en-IN',
        translatedDescription: incidentData.translatedDescription,
        // Verification & Phone tracking
        phone: incidentData.phone,
        verificationStatus: 'pending',
      };

      // AI Confidence Scoring (Feature 1)
      try {
        const confidenceResult = scoreIncidentConfidence(
          {
            type: newIncident.type,
            severity: newIncident.severity,
            location: newIncident.location,
            description: newIncident.description,
          },
          incidents.map(i => ({
            type: i.type,
            description: i.description,
            location: i.location,
            createdAt: i.createdAt,
          }))
        );
        newIncident.confidenceScore = confidenceResult.score;
        newIncident.aiConfidenceReason = confidenceResult.reason;
      } catch (err) {
        console.warn("Confidence scoring failed, defaulting to 75:", err);
        newIncident.confidenceScore = 75;
        newIncident.aiConfidenceReason = "Scoring engine unavailable — default trust.";
      }

      // If offline, queue and return
      if (!isOnline) {
        queueIncident(newIncident);
        set({ currentIncident: newIncident });
        return newIncidentId;
      }

      // Match closest team
      let matchResult: TeamMatchResult | null = null;
      try {
        matchResult = await findNearestTeam(newIncident, teams);
        newIncident.status = 'team_assigned';
        newIncident.assignedTeamId = matchResult.team.id;
        newIncident.assignedTeamName = matchResult.team.name;
        newIncident.estimatedArrivalMinutes = matchResult.etaMinutes;
        newIncident.resourcesDispatched = matchResult.resourcesToDispatch;
      } catch (err) {
        console.warn("Could not match a specialized team immediately, defaulting to Reported.", err);
      }

      if (isRealFirebase && db) {
        try {
          const docRef = await addDoc(collection(db, "incidents"), {
            ...newIncident,
            createdAt: newIncident.createdAt.toISOString(),
            updatedAt: newIncident.updatedAt.toISOString(),
          });
          
          if (matchResult) {
            // Update team status in firebase
            const teamDocRef = doc(db, "teams", matchResult.team.id);
            await updateDoc(teamDocRef, {
              status: 'dispatched',
              activeIncidentId: docRef.id
            });
          }

          const updatedIncident = { ...newIncident, id: docRef.id };
          set({ currentIncident: updatedIncident });
          return docRef.id;
        } catch (firebaseError) {
          console.error("Firebase save failed, falling back to local Zustand store:", firebaseError);
        }
      }

      // Simulated local database write
      const updatedTeams = teams.map(t => {
        if (matchResult && t.id === matchResult.team.id) {
          return { ...t, status: 'dispatched' as const, activeIncidentId: newIncidentId };
        }
        return t;
      });

      const updatedIncidents = [newIncident, ...incidents];
      const counts = recalculateCounts(updatedIncidents, updatedTeams);

      set({
        incidents: updatedIncidents,
        teams: updatedTeams,
        currentIncident: newIncident,
        activeCount: counts.active,
        deployedCount: counts.deployed,
        resolvedTodayCount: counts.resolvedToday
      });

      // Start automatic live dispatch simulation in simulation mode!
      if (!isRealFirebase) {
        get().startLiveStatusSimulator(newIncidentId);
      }

      return newIncidentId;
    },

    triggerSOS: async (location, disasterType?: DisasterType, phone?: string) => {
      const type = disasterType || 'flood';
      return get().reportIncident({
        type,
        severity: 'critical',
        location,
        description: `🚨 IMMEDIATE EMERGENCY ${type.toUpperCase()} SOS OUTBREAK! Life-threatening danger, urgent rescue required.`,
        landmark: 'Immediate GPS SOS Signal',
        peopleAffected: 3,
        phone,
      });
    },

    updateIncidentStatus: async (incidentId, status) => {
      const { incidents, teams } = get();
      
      const targetIncident = incidents.find(i => i.id === incidentId);
      if (!targetIncident) return;

      const now = new Date();

      if (isRealFirebase && db) {
        const docRef = doc(db, "incidents", incidentId);
        await updateDoc(docRef, {
          status,
          updatedAt: now.toISOString(),
          ...(status === 'resolved' ? { resolvedAt: now.toISOString() } : {})
        });

        // Sync local team status if resolved
        if (status === 'resolved' && targetIncident.assignedTeamId) {
          const teamDocRef = doc(db, "teams", targetIncident.assignedTeamId);
          await updateDoc(teamDocRef, {
            status: 'available',
            activeIncidentId: ""
          });
        }
        return;
      }

      // Zustand local simulation
      const updatedIncidents = incidents.map(i => {
        if (i.id === incidentId) {
          return {
            ...i,
            status,
            updatedAt: now,
            ...(status === 'resolved' ? { resolvedAt: now } : {})
          };
        }
        return i;
      });

      let updatedTeams = [...teams];
      if (status === 'resolved' && targetIncident.assignedTeamId) {
        updatedTeams = teams.map(t => {
          if (t.id === targetIncident.assignedTeamId) {
            return { ...t, status: 'available' as const, activeIncidentId: undefined };
          }
          return t;
        });
      }

      const counts = recalculateCounts(updatedIncidents, updatedTeams);
      const current = get().currentIncident?.id === incidentId 
        ? updatedIncidents.find(i => i.id === incidentId)! 
        : get().currentIncident;

      set({
        incidents: updatedIncidents,
        teams: updatedTeams,
        currentIncident: current,
        activeCount: counts.active,
        deployedCount: counts.deployed,
        resolvedTodayCount: counts.resolvedToday
      });
    },

    reassignIncidentTeam: async (incidentId, teamId) => {
      const { incidents, teams } = get();
      const targetIncident = incidents.find(i => i.id === incidentId);
      const targetTeam = teams.find(t => t.id === teamId);
      
      if (!targetIncident || !targetTeam) return;

      const now = new Date();
      const oldTeamId = targetIncident.assignedTeamId;

      if (isRealFirebase && db) {
        const incidentDocRef = doc(db, "incidents", incidentId);
        await updateDoc(incidentDocRef, {
          assignedTeamId: teamId,
          assignedTeamName: targetTeam.name,
          status: 'team_assigned',
          updatedAt: now.toISOString()
        });

        if (oldTeamId) {
          const oldTeamDocRef = doc(db, "teams", oldTeamId);
          await updateDoc(oldTeamDocRef, { status: 'available', activeIncidentId: "" });
        }

        const newTeamDocRef = doc(db, "teams", teamId);
        await updateDoc(newTeamDocRef, { status: 'dispatched', activeIncidentId: incidentId });
        return;
      }

      // Zustand local simulation
      const updatedTeams = teams.map(t => {
        if (t.id === teamId) {
          return { ...t, status: 'dispatched' as const, activeIncidentId: incidentId };
        }
        if (oldTeamId && t.id === oldTeamId) {
          return { ...t, status: 'available' as const, activeIncidentId: undefined };
        }
        return t;
      });

      const updatedIncidents = incidents.map(i => {
        if (i.id === incidentId) {
          return {
            ...i,
            assignedTeamId: teamId,
            assignedTeamName: targetTeam.name,
            status: 'team_assigned' as const,
            updatedAt: now
          };
        }
        return i;
      });

      const counts = recalculateCounts(updatedIncidents, updatedTeams);
      const current = get().currentIncident?.id === incidentId 
        ? updatedIncidents.find(i => i.id === incidentId)! 
        : get().currentIncident;

      set({
        incidents: updatedIncidents,
        teams: updatedTeams,
        currentIncident: current,
        activeCount: counts.active,
        deployedCount: counts.deployed,
        resolvedTodayCount: counts.resolvedToday
      });
    },

    resolveIncident: async (incidentId) => {
      await get().updateIncidentStatus(incidentId, 'resolved');
    },

    verifyIncident: async (incidentId, status) => {
      const { incidents } = get();
      const now = new Date();

      if (isRealFirebase && db) {
        const docRef = doc(db, "incidents", incidentId);
        await updateDoc(docRef, {
          verificationStatus: status,
          updatedAt: now.toISOString()
        });
        return;
      }

      // Zustand local simulation
      const updatedIncidents = incidents.map(i => {
        if (i.id === incidentId) {
          return {
            ...i,
            verificationStatus: status,
            updatedAt: now
          };
        }
        return i;
      });

      set({
        incidents: updatedIncidents,
        currentIncident: get().currentIncident?.id === incidentId 
          ? updatedIncidents.find(i => i.id === incidentId)! 
          : get().currentIncident
      });

      get().logAdminAction(
        `INCIDENT VERIFICATION: Incident ${incidentId} marked as ${status.toUpperCase()}`,
        status === 'fake' ? 'high' : 'medium'
      );
    },

    fileComplaintAgainstFake: async (incidentId) => {
      const { incidents } = get();
      const targetIncident = incidents.find(i => i.id === incidentId);
      if (!targetIncident) return;

      const refCode = `CR-GOA-CYBER-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const now = new Date();

      if (isRealFirebase && db) {
        const docRef = doc(db, "incidents", incidentId);
        await updateDoc(docRef, {
          complaintFiled: true,
          complaintReference: refCode,
          updatedAt: now.toISOString()
        });
        return;
      }

      // Zustand local simulation
      const updatedIncidents = incidents.map(i => {
        if (i.id === incidentId) {
          return {
            ...i,
            complaintFiled: true,
            complaintReference: refCode,
            updatedAt: now
          };
        }
        return i;
      });

      set({
        incidents: updatedIncidents,
        currentIncident: get().currentIncident?.id === incidentId 
          ? updatedIncidents.find(i => i.id === incidentId)! 
          : get().currentIncident
      });

      get().logAdminAction(
        `🚨 COMPLAINT FILED: Cyber distress complaint lodged with Goa Police against fake caller: ${targetIncident.phone || 'Unknown Phone'} (IP: 192.168.1.${Math.floor(Math.random() * 254 + 1)}). Ref Code: ${refCode}`,
        'high'
      );
    },

    // Missing Persons Actions (Feature 3)
    reportMissingPerson: (data) => {
      const id = `mp-${Date.now()}`;
      const newPerson: MissingPerson = {
        ...data,
        id,
        reportedAt: new Date(),
        reportedBy: get().user?.uid || 'anon-citizen',
      };
      set((state) => {
        const updated = [newPerson, ...state.missingPersons];
        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem('resqnet_missing_persons', JSON.stringify(updated));
          } catch (e) {
            console.error("Failed to persist missing person offline:", e);
          }
        }
        return { missingPersons: updated };
      });
      return id;
    },

    updateMissingPersonStatus: (id, status) => {
      set((state) => {
        const updated = state.missingPersons.map(p =>
          p.id === id ? { ...p, status } : p
        );
        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem('resqnet_missing_persons', JSON.stringify(updated));
          } catch (e) {
            console.error("Failed to persist missing person status update offline:", e);
          }
        }
        return { missingPersons: updated };
      });
    },

    seedDemoData: () => {
      const now = new Date();
      const mockIncidents: Incident[] = [
        // --- ORIGINAL 5 DEMO INCIDENTS ---
        {
          id: 'mock-inc-1',
          userId: 'anon-1',
          type: 'flood',
          severity: 'high',
          status: 'team_assigned',
          location: {
            lat: 15.5449,
            lng: 73.7551,
            address: 'Calangute Beach Road, North Goa',
            landmark: 'Near Calangute Church',
            state: 'Goa',
            district: 'North Goa',
            pincode: '403516',
          },
          description: 'Water flooding roads up to waist level. Strong ocean currents drawing inland. Need evacuation help.',
          assignedTeamId: 'team-002',
          assignedTeamName: 'North Goa Flood Response Team',
          estimatedArrivalMinutes: 12,
          resourcesDispatched: [
            { type: 'boat', quantity: 1, unit: 'unit' },
            { type: 'life_jacket', quantity: 5, unit: 'units' },
            { type: 'food_packets', quantity: 15, unit: 'packets' }
          ],
          precautionsGiven: [
            "Move to high ground immediately.",
            "Stay clear of waterlogging circuits.",
            "Avoid touch with metallic railings."
          ],
          createdAt: new Date(now.getTime() - 15 * 60 * 1000),
          updatedAt: new Date(now.getTime() - 15 * 60 * 1000),
          peopleAffected: 8,
          confidenceScore: 92,
          aiConfidenceReason: 'Highly specific coastal flood report with detailed description and realistic severity.',
          originalLanguage: 'en-IN',
        },
        {
          id: 'mock-inc-2',
          userId: 'anon-2',
          type: 'fire',
          severity: 'critical',
          status: 'en_route',
          location: {
            lat: 15.4912,
            lng: 73.8214,
            address: 'Panaji Market Square, Panaji',
            landmark: 'Opposite State Bank building',
            state: 'Goa',
            district: 'North Goa',
            pincode: '403001',
          },
          description: 'Commercial shop fire rapidly spreading towards electrical transformer. Thick dark smoke billowing.',
          assignedTeamId: 'team-001',
          assignedTeamName: 'Goa Fire & Rescue — Panaji Unit',
          estimatedArrivalMinutes: 4,
          resourcesDispatched: [
            { type: 'fire_extinguisher', quantity: 4, unit: 'units' },
            { type: 'oxygen_cylinder', quantity: 2, unit: 'cylinders' }
          ],
          precautionsGiven: [],
          createdAt: new Date(now.getTime() - 5 * 60 * 1000),
          updatedAt: new Date(now.getTime() - 5 * 60 * 1000),
          peopleAffected: 15,
          confidenceScore: 88,
          aiConfidenceReason: 'Detailed fire report with specific location and structural risk indicators.',
          originalLanguage: 'en-IN',
        },
        {
          id: 'mock-inc-3',
          userId: 'anon-3',
          type: 'road_accident',
          severity: 'medium',
          status: 'reported',
          location: {
            lat: 15.3995,
            lng: 74.0135,
            address: 'Ponda Bypass Highway, Central Goa',
            landmark: 'Near Safa Masjid Turn',
            state: 'Goa',
            district: 'North Goa',
            pincode: '403401',
          },
          description: 'Two-car head-on collision. Drivers are conscious but trapped in vehicles due to frame distortion.',
          resourcesDispatched: [],
          precautionsGiven: [],
          createdAt: new Date(now.getTime() - 25 * 60 * 1000),
          updatedAt: new Date(now.getTime() - 25 * 60 * 1000),
          peopleAffected: 3,
          confidenceScore: 78,
          aiConfidenceReason: 'Standard road accident report with adequate detail.',
          originalLanguage: 'en-IN',
        },
        {
          id: 'mock-inc-4',
          userId: 'anon-4',
          type: 'chemical_spill',
          severity: 'critical',
          status: 'team_assigned',
          location: {
            lat: 15.4590,
            lng: 73.9780,
            address: 'Verna Industrial Estate, South Goa',
            landmark: 'Phase II Gate',
            state: 'Goa',
            district: 'South Goa',
            pincode: '403722',
          },
          description: 'Acid container leak in warehouse. Pungent yellow fumes triggering respiratory irritation in staff.',
          assignedTeamId: 'team-007',
          assignedTeamName: 'Hazmat Response Unit — Goa',
          estimatedArrivalMinutes: 8,
          resourcesDispatched: [
            { type: 'hazmat_suit', quantity: 4, unit: 'suits' },
            { type: 'oxygen_cylinder', quantity: 3, unit: 'cylinders' }
          ],
          precautionsGiven: [],
          createdAt: new Date(now.getTime() - 8 * 60 * 1000),
          updatedAt: new Date(now.getTime() - 8 * 60 * 1000),
          peopleAffected: 12,
          confidenceScore: 91,
          aiConfidenceReason: 'Specific industrial hazmat incident with detailed chemical description.',
          originalLanguage: 'en-IN',
        },
        {
          id: 'mock-inc-5',
          userId: 'anon-5',
          type: 'landslide',
          severity: 'high',
          status: 'team_assigned',
          location: {
            lat: 15.2815,
            lng: 74.0110,
            address: 'Margao Hill Side road, South Goa',
            landmark: 'Near Margao Railway quarters',
            state: 'Goa',
            district: 'South Goa',
            pincode: '403601',
          },
          description: 'Heavy rainfall triggered mud slip blocking main entrance to housing colony. Soil unstable.',
          assignedTeamId: 'team-005',
          assignedTeamName: 'South Goa Rescue Unit',
          estimatedArrivalMinutes: 18,
          resourcesDispatched: [
            { type: 'rope_kit', quantity: 2, unit: 'kits' },
            { type: 'stretcher', quantity: 2, unit: 'units' }
          ],
          precautionsGiven: [],
          createdAt: new Date(now.getTime() - 30 * 60 * 1000),
          updatedAt: new Date(now.getTime() - 30 * 60 * 1000),
          peopleAffected: 25,
          confidenceScore: 85,
          aiConfidenceReason: 'Rainfall-induced landslide with specific residential impact.',
          originalLanguage: 'en-IN',
        },

        // --- NEW EDGE-CASE DEMO INCIDENTS ---

        // 1. THE IMPOSSIBLE FAKE (< 10% confidence)
        {
          id: 'mock-inc-fake-tsunami',
          userId: 'anon-fake-1',
          type: 'tsunami',
          severity: 'critical',
          status: 'reported',
          location: {
            lat: 15.5926,
            lng: 73.8087,
            address: 'Mapusa Market Centre, Bardez, Goa',
            landmark: 'Near Friday Market Entrance',
            state: 'Goa',
            district: 'North Goa',
            pincode: '403507',
          },
          description: '100ft Tsunami destroying everything. Massive ocean waves hitting the inland market.',
          resourcesDispatched: [],
          precautionsGiven: [],
          createdAt: new Date(now.getTime() - 2 * 60 * 1000),
          updatedAt: new Date(now.getTime() - 2 * 60 * 1000),
          peopleAffected: 500,
          confidenceScore: 8,
          aiConfidenceReason: 'Geographical mismatch: Mapusa is inland, tsunami impossible. Exaggerated casualty count.',
          originalLanguage: 'en-IN',
        },

        // 2. MULTILINGUAL REAL THREAT (> 90% confidence)
        {
          id: 'mock-inc-marathi-flood',
          userId: 'anon-marathi-1',
          type: 'flood',
          severity: 'high',
          status: 'team_assigned',
          location: {
            lat: 15.4989,
            lng: 73.8278,
            address: 'Panaji Bus Stand, Panaji',
            landmark: 'Near KTC Bus Terminal',
            state: 'Goa',
            district: 'North Goa',
            pincode: '403001',
          },
          description: 'माझा भाऊ पुरात अडकला आहे, पाणी छातीपर्यंत वाढत आहे. लवकर या.',
          translatedDescription: 'My brother is trapped in the flood, water is rising up to the chest. Come fast.',
          assignedTeamId: 'team-006',
          assignedTeamName: 'Coastal Guard Auxillary — Goa',
          estimatedArrivalMinutes: 9,
          resourcesDispatched: [
            { type: 'boat', quantity: 1, unit: 'unit' },
            { type: 'life_jacket', quantity: 4, unit: 'units' },
          ],
          precautionsGiven: [],
          createdAt: new Date(now.getTime() - 6 * 60 * 1000),
          updatedAt: new Date(now.getTime() - 6 * 60 * 1000),
          peopleAffected: 2,
          confidenceScore: 94,
          aiConfidenceReason: 'Highly specific, realistic local distress syntax. Verified Marathi language input.',
          originalLanguage: 'mr-IN',
        },

        // 3. DUPLICATE SPAM (< 40% confidence)
        {
          id: 'mock-inc-spam-fire',
          userId: 'anon-spam-1',
          type: 'fire',
          severity: 'medium',
          status: 'reported',
          location: {
            lat: 15.2832,
            lng: 74.0134,
            address: 'Margao Station, South Goa',
            landmark: 'Near Railway Platform 1',
            state: 'Goa',
            district: 'South Goa',
            pincode: '403601',
          },
          description: 'Building is on fire help',
          resourcesDispatched: [],
          precautionsGiven: [],
          createdAt: new Date(now.getTime() - 1 * 60 * 1000),
          updatedAt: new Date(now.getTime() - 1 * 60 * 1000),
          peopleAffected: 1,
          confidenceScore: 35,
          aiConfidenceReason: 'Exact duplicate of 4 other reports from different IPs in the last minute. Vague description.',
          originalLanguage: 'en-IN',
        },
      ];

      // Demo Missing Persons (Feature 3)
      const mockMissingPersons: MissingPerson[] = [
        {
          id: 'mp-1',
          name: 'Ramesh Kumar',
          age: 62,
          lastSeen: 'Tivim Village near the old bridge',
          features: 'Wearing a green checked shirt, walks with a cane',
          medical: 'Requires daily insulin',
          status: 'missing',
          reportedAt: new Date(now.getTime() - 3 * 60 * 60 * 1000), // 3 hours ago
          reportedBy: 'family-contact-1',
          shortDescription: 'Local village senior citizen who went missing near the river during heavy downpours.',
          photo: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><rect width="100" height="100" fill="%230f172a"/><circle cx="50" cy="35" r="20" fill="%231e293b" stroke="%23ef4444" stroke-width="2"/><path d="M20 80c0-15 15-20 30-20s30 5 30 20z" fill="%231e293b" stroke="%23ef4444" stroke-width="2"/><circle cx="50" cy="30" r="4" fill="%23475569"/><path d="M45 45h10M40 52l10-2 10 2" stroke="%23475569" stroke-width="2" stroke-linecap="round"/><text x="50" y="90" font-family="monospace" font-size="8" fill="%23ef4444" text-anchor="middle" font-weight="bold">REF: MP-001</text></svg>'
        },
        {
          id: 'mp-2',
          name: 'Aarohi Desai',
          age: 8,
          lastSeen: 'Kochi railway station platform 2',
          features: 'Red backpack, blue jeans, hair in twin braids',
          medical: 'None',
          status: 'found_unidentified',
          reportedAt: new Date(now.getTime() - 5 * 60 * 60 * 1000), // 5 hours ago
          reportedBy: 'volunteer-2',
          shortDescription: 'Young child found by local rescue volunteers walking alone near the railway platform. Speaks only regional Konkani.',
          photo: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><rect width="100" height="100" fill="%230f172a"/><circle cx="50" cy="35" r="20" fill="%231e293b" stroke="%2306b6d4" stroke-width="2"/><path d="M20 80c0-15 15-20 30-20s30 5 30 20z" fill="%231e293b" stroke="%2306b6d4" stroke-width="2"/><circle cx="30" cy="35" r="5" fill="%2306b6d4"/><circle cx="70" cy="35" r="5" fill="%2306b6d4"/><path d="M48 48c1 2 3 2 4 0" stroke="%2306b6d4" stroke-width="2" fill="none"/><text x="50" y="90" font-family="monospace" font-size="8" fill="%2306b6d4" text-anchor="middle" font-weight="bold">REF: MP-002</text></svg>'
        },
      ];

      // Update mock statuses on teams
      const updatedTeams = get().teams.map(team => {
        if (team.id === 'team-002') return { ...team, status: 'dispatched' as const, activeIncidentId: 'mock-inc-1' };
        if (team.id === 'team-001') return { ...team, status: 'dispatched' as const, activeIncidentId: 'mock-inc-2' };
        if (team.id === 'team-007') return { ...team, status: 'dispatched' as const, activeIncidentId: 'mock-inc-4' };
        if (team.id === 'team-005') return { ...team, status: 'dispatched' as const, activeIncidentId: 'mock-inc-5' };
        if (team.id === 'team-006') return { ...team, status: 'dispatched' as const, activeIncidentId: 'mock-inc-marathi-flood' };
        return team;
      });

      const counts = recalculateCounts(mockIncidents, updatedTeams);

      set({
        incidents: mockIncidents,
        teams: updatedTeams,
        missingPersons: mockMissingPersons,
        activeCount: counts.active,
        deployedCount: counts.deployed,
        resolvedTodayCount: counts.resolvedToday,
        hospitals: initialHospitals,
        volunteers: initialVolunteers,
        infrastructure: initialInfrastructure,
        auditLogs: initialAuditLogs
      });
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('resqnet_missing_persons', JSON.stringify(mockMissingPersons));
        } catch (e) {
          console.error("Failed to persist seeded missing persons offline:", e);
        }
      }
      console.log("🚀 Seeded 8 mock incidents (incl. 3 edge-cases) + 2 missing persons across Goa.");
    },

    clearDemoData: () => {
      set({
        incidents: [],
        teams: initialTeams,
        currentIncident: null,
        missingPersons: [],
        activeCount: 0,
        deployedCount: 0,
        resolvedTodayCount: 0,
        hospitals: initialHospitals,
        volunteers: initialVolunteers,
        infrastructure: initialInfrastructure,
        auditLogs: initialAuditLogs
      });
      if (typeof window !== 'undefined') {
        try {
          localStorage.removeItem('resqnet_missing_persons');
        } catch {}
      }
    },

    startLiveStatusSimulator: (incidentId) => {
      // Automatically advance status steps over time to simulate a real dispatcher pipeline
      // reported -> team_assigned (instant) -> en_route (after 10s) -> resolved (after 40s)
      const advanceSimulation = (status: Incident['status'], waitMs: number) => {
        setTimeout(() => {
          const { incidents } = get();
          const target = incidents.find(i => i.id === incidentId);
          
          if (target && target.status !== 'resolved') {
            get().updateIncidentStatus(incidentId, status);
            
            if (status === 'en_route') {
              advanceSimulation('resolved', 35000);
            }
          }
        }, waitMs);
      };

      // Transition to 'en_route' in 12 seconds
      advanceSimulation('en_route', 12000);
    }
  };
});
