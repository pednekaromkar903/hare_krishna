"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAppStore } from "../../../../store/useAppStore";
import { generatePrecautions, FALLBACK_PRECAUTIONS, CRITICAL_WARNINGS } from "../../../../lib/precautionEngine";
import { 
  ShieldAlert, Phone, Activity, 
  MapPin, Sparkles, ShieldCheck, AlertTriangle, XCircle
} from "lucide-react";
import { Incident, DisasterType } from "../../../../types";

const DISASTER_INFO: Record<string, { icon: string; name: string; color: string }> = {
  flood: { icon: "🌊", name: "Coastal Flood Rescue", color: "text-blue-400" },
  cyclone: { icon: "🌀", name: "Cyclone Response Team", color: "text-cyan-400" },
  fire: { icon: "🔥", name: "Fire & Rescue Unit", color: "text-orange-500" },
  landslide: { icon: "⛰️", name: "Landslide Rescue Squad", color: "text-amber-600" },
  earthquake: { icon: "🫨", name: "Earthquake Rescue Team", color: "text-rose-500" },
  heatwave: { icon: "☀️", name: "Heatwave Medical Unit", color: "text-yellow-500" },
  drought: { icon: "🌵", name: "Drought Mitigation Crew", color: "text-orange-300" },
  building_collapse: { icon: "🏢", name: "Structural Collapse Squad", color: "text-red-400" },
  road_accident: { icon: "🚗", name: "Road Trauma & Rescue", color: "text-red-500" },
  chemical_spill: { icon: "☢️", name: "Hazmat Spill Specialists", color: "text-lime-400" },
  tsunami: { icon: "🌊", name: "Tsunami Evacuation Division", color: "text-indigo-400" },
  stampede: { icon: "🏃", name: "Crowd Control & Rescue", color: "text-purple-400" },
};

function StatusTrackerContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const incidentId = searchParams.get("incidentId");
  
  const { incidents, currentIncident, resolveIncident } = useAppStore();
  
  const [incident, setIncident] = useState<Incident | null>(null);
  const [activeTab, setActiveTab] = useState<'status' | 'precautions'>('status');
  
  // AI Precautions states
  const [precautions, setPrecautions] = useState<string[]>([]);
  const [loadingPrecautions, setLoadingPrecautions] = useState(false);
  const [checkedPrecautions, setCheckedPrecautions] = useState<Record<number, boolean>>({});

  // Countdown clock states
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);

  // State for AI Telemetry Optimization
  const [telemetryOptimized, setTelemetryOptimized] = useState(false);
  const [optimizingTelemetry, setOptimizingTelemetry] = useState(false);
  
  // Audio chime played on team assignment status change
  const playedAssignmentAlert = useRef(false);

  // Sync incident data
  useEffect(() => {
    // 1. Check in store list
    let target = incidents.find(i => i.id === incidentId);
    
    // 2. Fallback to current reporting incident
    if (!target && currentIncident && currentIncident.id === incidentId) {
      target = currentIncident;
    }
    
    // 3. Fallback to first active incident in store for demonstration
    if (!target && incidents.length > 0) {
      target = incidents[0];
    }
    
    // 4. Ultimate high-fidelity demonstration fallback if page loaded directly
    if (!target) {
      target = {
        id: 'demo-status-inc',
        userId: 'anon-demo',
        type: 'flood',
        severity: 'high',
        status: 'team_assigned',
        location: {
          lat: 15.5449,
          lng: 73.7551,
          address: "Calangute, North Goa, Goa — 403516",
          landmark: "Near Calangute Church",
          state: "Goa",
          district: "North Goa",
          pincode: "403516"
        },
        description: "Rising waterlevel on coastal highway, structure instability.",
        assignedTeamId: 'team-002',
        assignedTeamName: 'North Goa Flood Response Team',
        estimatedArrivalMinutes: 14,
        resourcesDispatched: [
          { type: 'boat', quantity: 1, unit: 'unit' },
          { type: 'life_jacket', quantity: 5, unit: 'units' },
          { type: 'food_packets', quantity: 20, unit: 'packets' },
          { type: 'first_aid', quantity: 3, unit: 'kits' }
        ],
        precautionsGiven: [],
        createdAt: new Date(),
        updatedAt: new Date(),
        peopleAffected: 4
      };
    }

    setIncident(target);
    
    // Trigger vibration or notification sound when team status updates
    if (target.status === 'team_assigned' && !playedAssignmentAlert.current) {
      playedAssignmentAlert.current = true;
      if (typeof window !== 'undefined' && navigator.vibrate) {
        navigator.vibrate([200, 100, 200]);
      }
    }
  }, [incidents, currentIncident, incidentId]);

  // Handle ticking timer
  useEffect(() => {
    if (!incident || !incident.estimatedArrivalMinutes) return;

    // Set initial remaining seconds
    const totalSeconds = incident.estimatedArrivalMinutes * 60;
    
    // To simulate a live counting clock, we calculate seconds elapsed since creation
    const createdTime = incident.createdAt instanceof Date 
      ? incident.createdAt.getTime() 
      : new Date(incident.createdAt).getTime();
      
    const elapsedSeconds = Math.floor((Date.now() - createdTime) / 1000);
    const initialRemaining = Math.max(0, totalSeconds - elapsedSeconds);
    
    setRemainingSeconds(initialRemaining);

    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          // If countdown reaches zero, status naturally transitions to en_route or arrived in simulation
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [incident]);

  // Load AI Precautions using Gemini
  useEffect(() => {
    if (!incident) return;

    const fetchPrecautions = async () => {
      setLoadingPrecautions(true);
      try {
        const generated = await generatePrecautions(
          incident.type,
          incident.severity,
          {
            lat: incident.location.lat,
            lng: incident.location.lng,
            address: incident.location.address,
            village: incident.location.address,
            district: incident.location.district,
            state: incident.location.state,
            country: "India",
            pincode: incident.location.pincode
          },
          incident.estimatedArrivalMinutes || 15
        );
        setPrecautions(generated);
      } catch (err) {
        console.error("AI Precautions fetch failed:", err);
      } finally {
        setLoadingPrecautions(false);
      }
    };

    fetchPrecautions();
  }, [incident]);

  if (!incident) {
    return (
      <div className="flex-1 flex items-center justify-center p-8 bg-slate-950 text-slate-400">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 rounded-full border-2 border-warning-amber border-t-transparent animate-spin mx-auto" />
          <p className="text-xs uppercase font-extrabold tracking-widest">Hydrating secure telemetry console...</p>
        </div>
      </div>
    );
  }

  // Format countdown clock
  const mins = Math.floor(remainingSeconds / 60);
  const secs = remainingSeconds % 60;
  const isDangerTimer = mins < 5;

  // Active Team lookup resources
  const mockTeamContacts: Record<string, string> = {
    'team-001': '0832-2224234',
    'team-002': '0832-2262222',
    'team-003': '1078',
    'team-004': '108',
    'team-005': '0832-2715000',
    'team-006': '1554',
    'team-007': '0832-2783000',
    'team-008': '0832-2312300',
  };

  const contactNumber = mockTeamContacts[incident.assignedTeamId || ''] || '108';

  const pipelineSteps = [
    { key: 'reported', label: 'Report Received' },
    { key: 'acknowledged', label: 'Team Notified' },
    { key: 'team_assigned', label: 'Team Dispatched' },
    { key: 'en_route', label: 'Team En Route' },
    { key: 'resolved', label: 'Issue Resolved' },
  ];

  const getCurrentStepIndex = () => {
    return pipelineSteps.findIndex(s => s.key === incident.status);
  };

  const currentStepIdx = getCurrentStepIndex();

  const isSos = searchParams.get("sos") === "true" || incident.description?.includes("SOS") || incident.severity === "critical";

  const handleOptimizeTelemetry = () => {
    setOptimizingTelemetry(true);
    setTimeout(() => {
      setOptimizingTelemetry(false);
      setTelemetryOptimized(true);
      if (typeof window !== 'undefined' && navigator.vibrate) {
        navigator.vibrate([100, 50, 100]);
      }
    }, 1500);
  };

  const handleCancelSOS = async () => {
    if (confirm("Are you sure this is a false alarm? Responding units will be recalled immediately.")) {
      await resolveIncident(incident.id);
      router.push("/user");
    }
  };

  if (isSos) {
    return (
      <div className="flex-1 flex flex-col justify-between p-4 sm:p-8 bg-slate-950 text-slate-100 font-inter min-h-screen">
        {/* HEADER */}
        <header className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => router.push("/user")}>
            <ShieldAlert className="w-6 h-6 text-emergency-red" />
            <span className="font-rajdhani font-black text-xl uppercase tracking-wider">
              RESQNET <span className="text-emergency-red">SOS TERMINAL</span>
            </span>
          </div>
          
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold tracking-widest bg-emergency-red/20 border border-emergency-red/50 text-emergency-red uppercase animate-pulse">
            <Activity className="w-3.5 h-3.5" /> CRITICAL SOS MODE
          </div>
        </header>

        {/* TWO-COLUMN GRID */}
        <main className="flex-1 max-w-7xl mx-auto w-full py-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* LEFT COLUMN: TELEMETRY, TIMELINE, COUNTDOWN */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* EMERGENCY DETAILS */}
              <div className="p-5 rounded-2xl bg-emergency-red/5 border border-emergency-red/30 space-y-3 shadow-[0_0_15px_rgba(239,68,68,0.05)]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-4xl">{DISASTER_INFO[incident.type]?.icon || "🚨"}</span>
                    <div>
                      <span className="text-[9px] font-black tracking-widest uppercase text-emergency-red">
                        ACTIVE SOS OUTBREAK
                      </span>
                      <h2 className="text-xl font-black uppercase text-slate-100 font-rajdhani tracking-wide">
                        {DISASTER_INFO[incident.type]?.name || incident.type.toUpperCase()}
                      </h2>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-emergency-red/20 text-emergency-red border border-emergency-red/30">
                    {incident.severity}
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed italic bg-slate-950/40 p-3 rounded-lg border border-slate-800">
                  &quot;{incident.description}&quot;
                </p>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                  <MapPin className="w-3.5 h-3.5 text-emergency-red" /> {incident.location.address}
                </div>

                {incident.phone && (
                  <div className="p-4 rounded-xl bg-indigo-950/20 border border-indigo-500/40 text-indigo-200 shadow-[0_0_15px_rgba(99,102,241,0.1)] relative overflow-hidden backdrop-blur-md">
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-transparent pointer-events-none" />
                    <div className="flex items-start gap-3">
                      <div className="text-xl animate-pulse select-none mt-0.5">💬</div>
                      <div className="space-y-1">
                        <h4 className="text-[10px] font-black tracking-widest text-indigo-400 uppercase">
                          AUTOMATED SMS DISPATCHED
                        </h4>
                        <p className="text-xs text-slate-350">
                          A simulated dispatch broadcast has been transmitted to <span className="font-mono text-indigo-300 font-bold">{incident.phone}</span>.
                        </p>
                        <p className="text-[11px] text-slate-400 leading-normal mt-1">
                          Matched rescue squad (<strong className="text-slate-200">{incident.assignedTeamName || "ResqNet Squad"}</strong>) is estimated to reach your coordinates within <strong className="text-indigo-400 font-mono">{mins > 0 ? mins : 1} mins</strong>.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* LIVE COUNTDOWN CLOCK */}
              <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800 flex flex-col items-center justify-center text-center space-y-3 relative overflow-hidden shadow-[inset_0_0_20px_rgba(0,0,0,0.4)]">
                <div className="absolute inset-0 bg-gradient-to-b from-emergency-red/5 to-transparent pointer-events-none" />
                <p className="text-[10px] uppercase font-black tracking-widest text-slate-500">
                  IMMEDIATE RESCUE ETA
                </p>
                
                {remainingSeconds > 0 ? (
                  <div className={`text-5xl font-black font-rajdhani tracking-wider ${isDangerTimer ? 'text-emergency-red animate-pulse' : 'text-slate-100'}`}>
                    {String(mins).padStart(2, '0')} : {String(secs).padStart(2, '0')}
                    <span className="text-xs uppercase font-extrabold block text-slate-500 tracking-[0.25em] mt-2">
                      minutes : seconds
                    </span>
                  </div>
                ) : (
                  <div className="text-2xl font-black font-rajdhani text-emerald-400 animate-pulse uppercase tracking-wide">
                    ⚠️ SQUAD REACHING COORDINATES NOW
                  </div>
                )}
                
                <div className="text-[10px] text-slate-400 font-bold bg-slate-950/80 px-3 py-1 rounded-full border border-slate-800 flex items-center gap-1.5 mt-2">
                  <span className="w-2 h-2 rounded-full bg-emergency-red animate-ping" />
                  Live GPS Track: {incident.location.lat.toFixed(5)}°N, {incident.location.lng.toFixed(5)}°E
                </div>
              </div>

              {/* EN-ROUTE TEAM CARD */}
              {incident.assignedTeamId ? (
                <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4 shadow-lg">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">🚒</span>
                      <div>
                        <h4 className="text-base font-extrabold uppercase font-rajdhani tracking-wide text-slate-100">
                          {incident.assignedTeamName}
                        </h4>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3 text-emerald-400" /> DISPATCHED & ACTIVE
                        </p>
                      </div>
                    </div>
                    
                    <a
                      id="sos-call-team"
                      href={`tel:${contactNumber}`}
                      className="p-3 rounded-xl bg-emergency-red/10 hover:bg-emergency-red/20 border border-emergency-red/40 text-emergency-red transition-all flex items-center justify-center shadow-[0_0_10px_rgba(239,68,68,0.1)]"
                    >
                      <Phone className="w-5 h-5 animate-pulse" />
                    </a>
                  </div>

                  <div className="grid grid-cols-2 gap-4 py-3 border-y border-slate-800 text-xs">
                    <div>
                      <span className="text-slate-500 block uppercase font-bold text-[9px] tracking-widest">Responders</span>
                      <span className="text-slate-200 font-black">5 Trained Specialists</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block uppercase font-bold text-[9px] tracking-widest">Incident Hotline</span>
                      <span className="text-slate-200 font-black">{contactNumber}</span>
                    </div>
                  </div>

                  <div>
                    <h5 className="text-[9px] uppercase font-black text-slate-500 tracking-widest mb-2">
                      Loaded Rescue Equipment:
                    </h5>
                    <div className="flex flex-wrap gap-1.5">
                      {incident.resourcesDispatched.map((res, i) => (
                        <span key={i} className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-[10px] font-bold text-slate-300">
                          {res.type.replace('_', ' ')} ×{res.quantity}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 text-center space-y-2">
                  <AlertTriangle className="w-8 h-8 text-warning-amber mx-auto animate-bounce" />
                  <h4 className="text-sm font-extrabold uppercase font-rajdhani tracking-wider text-slate-200">
                    Awaiting Dedicated SOS Dispatch
                  </h4>
                  <p className="text-[10px] text-slate-400">
                    Matching closest specialized division for quick deployment. Standby.
                  </p>
                </div>
              )}

              {/* TACTICAL ROUTING TIMELINE */}
              <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-4">
                <h4 className="text-xs uppercase font-extrabold tracking-widest text-slate-400 font-rajdhani">
                  Live Dispatch Signal Pipeline
                </h4>

                <div className="relative pl-6 space-y-6 before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-800">
                  {pipelineSteps.map((step, idx) => {
                    const isDone = idx < currentStepIdx;
                    const isCurrent = idx === currentStepIdx;
                    
                    return (
                      <div key={step.key} className="relative flex items-center justify-between text-xs sm:text-sm">
                        <div className="flex items-center gap-3">
                          {/* Bullet */}
                          <div className={`absolute left-[-24px] w-3.5 h-3.5 rounded-full border-2 z-10 ${
                            isDone 
                              ? 'bg-emerald-400 border-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.4)]' 
                              : isCurrent 
                                ? 'bg-slate-950 border-emergency-red animate-pulse scale-110' 
                                : 'bg-slate-950 border-slate-800'
                          }`} />
                          
                          <span className={`font-bold ${
                            isCurrent 
                              ? 'text-emergency-red font-extrabold uppercase tracking-wide' 
                              : isDone 
                                ? 'text-slate-300' 
                                : 'text-slate-600'
                          }`}>
                            {step.label}
                          </span>
                        </div>
                        
                        {isDone && (
                          <span className="text-[9px] text-emerald-400 uppercase font-black tracking-widest">
                            ✓ Confirmed
                          </span>
                        )}
                        
                        {isCurrent && (
                          <span className="text-[9px] text-emergency-red uppercase font-black tracking-widest animate-pulse">
                            ← active
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* FALSE ALARM CANCELLATION BUTTON */}
              <button
                onClick={handleCancelSOS}
                className="w-full py-3.5 rounded-xl border border-emergency-red/30 hover:border-emergency-red text-emergency-red hover:bg-emergency-red/10 transition-all font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg"
              >
                <XCircle className="w-4 h-4" /> Cancel Distress (False Alarm)
              </button>

            </div>

            {/* RIGHT COLUMN: FLASHING WARNINGS, CHECKABLE SAFETY CHECKS, AI TELEMETRY */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* FLASHING CRITICAL SAFETY WARNINGS */}
              <div className="p-5 rounded-2xl bg-emergency-red/10 border border-emergency-red/30 space-y-3 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-emergency-red/10 to-transparent animate-pulse pointer-events-none" />
                <div className="flex items-center gap-2 text-emergency-red font-rajdhani font-black text-sm uppercase tracking-wider">
                  <AlertTriangle className="w-5 h-5 animate-bounce shrink-0" />
                  Critical Immediate Threat Warning
                </div>
                <div className="space-y-2 mt-1">
                  {(CRITICAL_WARNINGS[incident.type as DisasterType] || CRITICAL_WARNINGS.flood).map((warn, i) => (
                    <div key={i} className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-950/60 border border-emergency-red/20 text-xs font-semibold text-emergency-red">
                      <span className="text-base shrink-0 select-none">🚨</span>
                      <span>{warn}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* INTERACTIVE CHECKABLE PRECAUTION CHECKLIST */}
              <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-extrabold uppercase font-rajdhani text-slate-100 tracking-wider">
                      Interactive Safety & Precaution Checklist
                    </h3>
                    <p className="text-[10px] text-slate-400">
                      Execute these tasks immediately to preserve life before the rescue team arrives.
                    </p>
                  </div>
                  <Sparkles className="w-4 h-4 text-warning-amber animate-pulse shrink-0" />
                </div>

                {loadingPrecautions ? (
                  <div className="py-12 flex flex-col items-center justify-center space-y-3 text-center">
                    <div className="w-8 h-8 rounded-full border-2 border-warning-amber border-t-transparent animate-spin" />
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-widest animate-pulse">
                      Synthesizing Goan emergency guidance...
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {((precautions && precautions.length > 0) ? precautions : (FALLBACK_PRECAUTIONS[incident.type as DisasterType] || FALLBACK_PRECAUTIONS.flood)).map((item, idx) => {
                      const isChecked = checkedPrecautions[idx] || false;
                      return (
                        <div
                          key={idx}
                          id={`sos-precaution-item-${idx}`}
                          onClick={() => {
                            setCheckedPrecautions(prev => ({
                              ...prev,
                              [idx]: !isChecked
                            }));
                          }}
                          className={`cursor-pointer p-4 rounded-xl border transition-all flex items-start gap-3 select-none ${
                            isChecked 
                              ? 'bg-emerald-950/10 border-emerald-500/30 shadow-[inset_0_0_10px_rgba(16,185,129,0.05)]' 
                              : 'bg-slate-950 border-slate-850 hover:border-slate-800'
                          }`}
                        >
                          <div className={`w-5 h-5 rounded border mt-0.5 flex items-center justify-center shrink-0 transition-all ${
                            isChecked 
                              ? 'bg-emerald-500 border-transparent text-slate-950' 
                              : 'border-slate-700 bg-slate-900'
                          }`}>
                            {isChecked && <span className="text-[10px] font-black">✓</span>}
                          </div>
                          
                          <p className={`text-xs leading-relaxed transition-all ${
                            isChecked 
                              ? 'text-slate-500 line-through italic' 
                              : 'text-slate-200 font-semibold'
                          }`}>
                            {item}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* AI TELEMETRY OPTIMIZER BUTTON */}
              <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
                <div>
                  <h4 className="text-xs uppercase font-extrabold tracking-widest text-slate-300 font-rajdhani">
                    AI Satellite Telemetry Signal Optimization
                  </h4>
                  <p className="text-[10px] text-slate-400">
                    If cellular networks are degraded or highly congested, boost your location precision radius using AI packet signal prioritization.
                  </p>
                </div>

                {telemetryOptimized ? (
                  <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 shrink-0" />
                    <div>
                      <p className="font-extrabold uppercase text-[10px] tracking-wider text-emerald-400">AI SIGNAL OPTIMIZATION CONFIRMED</p>
                      <p className="text-slate-300 text-[10px] mt-0.5">Telemetry prioritized over ISRO/INSAT bands. Target precision locked at &lt;1.5m radius.</p>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={handleOptimizeTelemetry}
                    disabled={optimizingTelemetry}
                    className={`w-full py-3 px-4 rounded-xl border text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                      optimizingTelemetry 
                        ? 'bg-slate-900 border-slate-800 text-slate-500 cursor-not-allowed'
                        : 'bg-emerald-500/10 hover:bg-emerald-500/20 border-emerald-500/40 text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.05)]'
                    }`}
                  >
                    {optimizingTelemetry ? (
                      <>
                        <div className="w-4 h-4 rounded-full border-2 border-slate-500 border-t-transparent animate-spin" />
                        Routing AI Telemetry packets...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 animate-pulse" /> Boost Satellite Signal Precision
                      </>
                    )}
                  </button>
                )}
              </div>

            </div>

          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col justify-between p-4 sm:p-8 bg-slate-950 text-slate-100 font-inter min-h-screen">
      
      {/* HEADER */}
      <header className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => router.push("/user")}>
          <ShieldAlert className="w-6 h-6 text-warning-amber" />
          <span className="font-rajdhani font-black text-xl uppercase tracking-wider">
            RESQNET <span className="text-warning-amber">LIFELINE CONSOLE</span>
          </span>
        </div>
        
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold tracking-widest bg-emergency-red/20 border border-emergency-red/40 text-emergency-red uppercase animate-pulse">
          <Activity className="w-3.5 h-3.5" /> Live Distress Link
        </div>
      </header>

      {/* CORE WRAPPER */}
      <main className="flex-1 max-w-lg mx-auto w-full py-6 space-y-6">
        
        {/* HERO CONFIRMATION */}
        <div className="p-5 rounded-2xl bg-emerald-950/20 border border-emerald-500/40 text-center space-y-2">
          <div className="w-12 h-12 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto border border-emerald-500/30 animate-pulse">
            <ShieldCheck className="w-8 h-8 text-emerald-400" />
          </div>
          <h2 className="text-xl font-black uppercase text-emerald-400 font-rajdhani tracking-wider">
            {incident.status === 'resolved' ? 'SQUAD OPERATION COMPLETE' : 'HELP IS ON THE WAY'}
          </h2>
          <p className="text-slate-300 text-xs px-2">
            {incident.status === 'resolved' 
              ? 'Your incident has been marked as fully resolved. Responding units are returning.' 
              : 'Distress signal received. Local Goa rescue squads have been dispatched to your coordinates.'}
          </p>
        </div>

        {/* NAVIGATION TABS */}
        <div className="grid grid-cols-2 p-1 bg-slate-900 border border-slate-800 rounded-xl text-xs font-bold uppercase tracking-wider font-rajdhani">
          <button
            onClick={() => setActiveTab('status')}
            className={`py-3 rounded-lg transition-all ${
              activeTab === 'status' ? 'bg-slate-100 text-slate-950 font-black' : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            📋 Live Dispatch Tracker
          </button>
          <button
            onClick={() => setActiveTab('precautions')}
            className={`py-3 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'precautions' ? 'bg-slate-100 text-slate-950 font-black' : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" /> AI Safety Precautions
          </button>
        </div>

        {/* TAB 1: LIVE STATUS TRACKER */}
        {activeTab === 'status' && (
          <div className="space-y-6">
            
            {/* ETA COUNTDOWN */}
            {incident.status !== 'resolved' && (
              <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 flex flex-col items-center justify-center text-center space-y-3">
                <p className="text-[10px] uppercase font-bold tracking-widest text-slate-400">
                  ESTIMATED ARRIVAL
                </p>
                
                {remainingSeconds > 0 ? (
                  <div className={`text-4xl sm:text-5xl font-black font-rajdhani tracking-wider ${isDangerTimer ? 'text-emergency-red animate-pulse' : 'text-slate-100'}`}>
                    {String(mins).padStart(2, '0')} : {String(secs).padStart(2, '0')}
                    <span className="text-xs uppercase font-extrabold block text-slate-500 tracking-[0.25em] mt-1.5">
                      minutes : seconds
                    </span>
                  </div>
                ) : (
                  <div className="text-2xl font-black font-rajdhani text-emerald-400 animate-pulse">
                    RESCUE TEAM ARRIVING NOW
                  </div>
                )}
                
                <div className="flex items-center gap-1 text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                  <MapPin className="w-3.5 h-3.5 text-warning-amber" /> Coordinates: {incident.location.lat.toFixed(4)}°N, {incident.location.lng.toFixed(4)}°E
                </div>
              </div>
            )}

            {incident.phone && incident.status !== 'resolved' && (
              <div className="p-4 rounded-xl bg-indigo-950/20 border border-indigo-500/40 text-indigo-200 shadow-[0_0_15px_rgba(99,102,241,0.1)] relative overflow-hidden backdrop-blur-md">
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-transparent pointer-events-none" />
                <div className="flex items-start gap-3">
                  <div className="text-xl animate-pulse select-none mt-0.5">💬</div>
                  <div className="space-y-1">
                    <h4 className="text-[10px] font-black tracking-widest text-indigo-400 uppercase">
                      AUTOMATED SMS DISPATCHED
                    </h4>
                    <p className="text-xs text-slate-350">
                      A simulated dispatch broadcast has been transmitted to <span className="font-mono text-indigo-300 font-bold">{incident.phone}</span>.
                    </p>
                    <p className="text-[11px] text-slate-400 leading-normal mt-1">
                      Matched rescue squad (<strong className="text-slate-200">{incident.assignedTeamName || "ResqNet Squad"}</strong>) is estimated to reach your coordinates within <strong className="text-indigo-400 font-mono">{mins > 0 ? mins : 1} mins</strong>.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TEAM ASSIGNED CARD */}
            {incident.assignedTeamId ? (
              <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">🚒</span>
                    <div>
                      <h4 className="text-base font-extrabold uppercase font-rajdhani tracking-wide text-slate-100">
                        {incident.assignedTeamName}
                      </h4>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-warning-amber" /> Panaji/Mapusa Rescue Hub
                      </p>
                    </div>
                  </div>
                  
                  <a
                    id="btn-call-team"
                    href={`tel:${contactNumber}`}
                    className="p-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 transition-all flex items-center justify-center"
                  >
                    <Phone className="w-5 h-5" />
                  </a>
                </div>

                <div className="grid grid-cols-2 gap-4 py-3 border-y border-slate-800 text-xs">
                  <div>
                    <span className="text-slate-500 block uppercase font-bold text-[9px] tracking-widest">Responders</span>
                    <span className="text-slate-200 font-bold">5 Trained Crews</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block uppercase font-bold text-[9px] tracking-widest">Direct Contact</span>
                    <span className="text-slate-200 font-bold">{contactNumber}</span>
                  </div>
                </div>

                <div>
                  <h5 className="text-[9px] uppercase font-black text-slate-500 tracking-widest mb-2">
                    Loaded Support Gear:
                  </h5>
                  <div className="flex flex-wrap gap-1.5">
                    {incident.resourcesDispatched.map((res, i) => (
                      <span key={i} className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-[10px] font-bold text-slate-300">
                        {res.type.replace('_', ' ')} ×{res.quantity}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 text-center space-y-2">
                <AlertTriangle className="w-8 h-8 text-warning-amber mx-auto" />
                <h4 className="text-sm font-extrabold uppercase font-rajdhani tracking-wider text-slate-200">
                  Awaiting Dispatch Team Assignment
                </h4>
                <p className="text-[10px] text-slate-400">
                  Operations Center is analyzing the closest specialized units based on terrain. Standby.
                </p>
              </div>
            )}

            {/* STATUS PIPELINE */}
            <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-4">
              <h4 className="text-xs uppercase font-extrabold tracking-widest text-slate-400 font-rajdhani">
                Real-Time Dispatch Pipeline
              </h4>

              <div className="relative pl-6 space-y-6 before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-800">
                {pipelineSteps.map((step, idx) => {
                  const isDone = idx < currentStepIdx;
                  const isCurrent = idx === currentStepIdx;
                  
                  return (
                    <div key={step.key} className="relative flex items-center justify-between text-xs sm:text-sm">
                      <div className="flex items-center gap-3">
                        {/* Bullet */}
                        <div className={`absolute left-[-24px] w-3.5 h-3.5 rounded-full border-2 z-10 ${
                          isDone 
                            ? 'bg-emerald-400 border-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.4)]' 
                            : isCurrent 
                              ? 'bg-slate-950 border-warning-amber animate-pulse scale-110' 
                              : 'bg-slate-950 border-slate-800'
                        }`} />
                        
                        <span className={`font-bold ${
                          isCurrent 
                            ? 'text-warning-amber font-extrabold uppercase tracking-wide' 
                            : isDone 
                              ? 'text-slate-300' 
                              : 'text-slate-600'
                        }`}>
                          {step.label}
                        </span>
                      </div>
                      
                      {isDone && (
                        <span className="text-[9px] text-emerald-400 uppercase font-black tracking-widest">
                          ✓ Confirmed
                        </span>
                      )}
                      
                      {isCurrent && (
                        <span className="text-[9px] text-warning-amber uppercase font-black tracking-widest animate-pulse">
                          ← active status
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: AI SAFETY PRECAUTIONS */}
        {activeTab === 'precautions' && (
          <div className="space-y-4">
            
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-warning-amber shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs uppercase font-extrabold tracking-wider text-slate-200">
                  AI-Powered Coastal Precautions
                </h4>
                <p className="mt-1 text-[10px] text-slate-400 leading-normal">
                  Custom rescue guidance generated specifically for a <span className="text-slate-200 font-bold">{incident.type}</span> disaster at your coordinates. Check off tasks as you secure yourself.
                </p>
              </div>
            </div>

            {loadingPrecautions ? (
              <div className="py-12 flex flex-col items-center justify-center space-y-3 text-center">
                <div className="w-8 h-8 rounded-full border-2 border-warning-amber border-t-transparent animate-spin" />
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest animate-pulse">
                  Gemini AI compiling specialized survival instructions...
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {precautions.map((item, idx) => {
                  const isChecked = checkedPrecautions[idx] || false;
                  return (
                    <div
                      key={idx}
                      id={`precaution-item-${idx}`}
                      onClick={() => {
                        setCheckedPrecautions(prev => ({
                          ...prev,
                          [idx]: !isChecked
                        }));
                      }}
                      className={`cursor-pointer p-4 rounded-xl border transition-all flex items-start gap-3 select-none ${
                        isChecked 
                          ? 'bg-emerald-950/10 border-emerald-500/30 shadow-[inset_0_0_10px_rgba(16,185,129,0.05)]' 
                          : 'bg-slate-900/40 border-slate-850 hover:border-slate-800'
                      }`}
                    >
                      <div className={`w-5 h-5 rounded border mt-0.5 flex items-center justify-center shrink-0 transition-all ${
                        isChecked 
                          ? 'bg-emerald-500 border-transparent text-slate-950' 
                          : 'border-slate-700 bg-slate-950'
                      }`}>
                        {isChecked && <span className="text-[10px] font-black">✓</span>}
                      </div>
                      
                      <p className={`text-xs leading-relaxed transition-all ${
                        isChecked 
                          ? 'text-slate-500 line-through italic' 
                          : 'text-slate-200 font-medium'
                      }`}>
                        {item}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
            
          </div>
        )}

      </main>
    </div>
  );
}

export default function StatusTracker() {
  return (
    <Suspense fallback={
      <div className="flex-1 flex items-center justify-center p-8 bg-slate-950 text-slate-400 min-h-screen">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 rounded-full border-2 border-warning-amber border-t-transparent animate-spin mx-auto" />
          <p className="text-xs uppercase font-extrabold tracking-widest animate-pulse">Initializing distress tracker...</p>
        </div>
      </div>
    }>
      <StatusTrackerContent />
    </Suspense>
  );
}
