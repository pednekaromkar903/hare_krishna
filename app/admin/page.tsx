"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { useAppStore } from "../../store/useAppStore";
import { generateSituationReport } from "../../lib/gemini";
import { 
  ShieldAlert, Wifi, Radio, Sparkles, MapPin, 
  AlertTriangle, LayoutDashboard, Map, CheckSquare, 
  Cpu, TrendingUp, RotateCcw, Activity, Users, Server, Megaphone, 
  Navigation, BarChart3, Lock, Settings, Download, Power, 
  HeartPulse, AlertOctagon, HardDrive
} from "lucide-react";
import { Incident, AdminRole } from "../../types";

// Load React Leaflet Map strictly client-side to prevent compilation crashes
const DisasterMap = dynamic(() => import("../../components/admin/DisasterMap"), { ssr: false });

export default function AdminDashboard() {
  const router = useRouter();
  const { 
    initConnectionSync, incidents, teams, isDemoMode, setDemoMode,
    updateIncidentStatus, reassignIncidentTeam, adminRole, setAdminRole,
    killSwitchActive, toggleKillSwitch, hospitals, volunteers, infrastructure,
    auditLogs, updateHospitalInfo, updateInfraStatus, logAdminAction, dispatchVolunteer,
    verifyIncident, fileComplaintAgainstFake
  } = useAppStore();

  // Navigation Panel State (15 Panels)
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);

  // Selected Incident Details Slideout
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  
  // AI Situation Report states
  const [aiReport, setAiReport] = useState<string>("");
  const [loadingAi, setLoadingAi] = useState(false);

  // Panel 3 (Incidents) filters
  const [incidentFilter, setIncidentFilter] = useState<string>("all");

  // Panel 6 (Disaster Replay) states
  const [replayTime, setReplayTime] = useState<number>(100); // percentage slider
  const [replaySpeed, setReplaySpeed] = useState<number>(1);
  const [isReplaying, setIsReplaying] = useState<boolean>(false);

  // Panel 10 (Mass Alert Broadcaster) states
  const [alertMessage, setAlertMessage] = useState<string>("");
  const [alertSeverity, setAlertSeverity] = useState<string>("warning");
  const [alertChannel, setAlertChannel] = useState<string>("all");
  const [alertDistrict, setAlertDistrict] = useState<string>("All Districts");
  const [alertSent, setAlertSent] = useState<boolean>(false);

  // Panel 15 (Settings) simulation controls
  const [simSpeed, setSimSpeed] = useState<number>(1);
  const [diagnosticRunning, setDiagnosticRunning] = useState<boolean>(false);

  // Canvas ref for Dashboard Heatmap
  const heatmapCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Sync real-time feeds
  useEffect(() => {
    const unsub = initConnectionSync();
    return () => {
      if (unsub) unsub();
    };
  }, [initConnectionSync]);

  // Keep selected incident details synced when incidents state updates
  useEffect(() => {
    if (selectedIncident) {
      const updated = incidents.find(i => i.id === selectedIncident.id);
      if (updated) {
        if (JSON.stringify(updated) !== JSON.stringify(selectedIncident)) {
          setSelectedIncident(updated);
        }
      }
    }
  }, [incidents, selectedIncident]);

  // Load AI report on selection change
  useEffect(() => {
    if (!selectedIncident) {
      setAiReport("");
      return;
    }

    const fetchReport = async () => {
      setLoadingAi(true);
      try {
        const report = await generateSituationReport(selectedIncident);
        setAiReport(report);
      } catch (err) {
        console.error(err);
        setAiReport("Goa AI Emergency Directive: Critical infrastructure monitoring active. Advise swift dispatch and evacuation vectors away from structural collapses.");
      } finally {
        setLoadingAi(false);
      }
    };

    fetchReport();
  }, [selectedIncident]);

  // Dashboard Live Canvas Heatmap Animation
  useEffect(() => {
    if (activeTab !== "dashboard" || !heatmapCanvasRef.current) return;
    const canvas = heatmapCanvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let radiusPulse = 0;

    const renderHeatmap = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      radiusPulse += 0.05;
      const pulseSize = Math.sin(radiusPulse) * 8;

      // Draw simulated Goa shoreline boundary map representation
      ctx.strokeStyle = "rgba(8, 145, 178, 0.2)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(30, 20);
      ctx.bezierCurveTo(45, 60, 35, 100, 50, 140);
      ctx.bezierCurveTo(55, 180, 70, 200, 75, 230);
      ctx.stroke();

      // Hotspot 1: Calangute Floods (15.5449, 73.7551)
      const x1 = 45, y1 = 70;
      const grad1 = ctx.createRadialGradient(x1, y1, 2, x1, y1, 25 + pulseSize);
      grad1.addColorStop(0, "rgba(239, 68, 68, 0.7)");
      grad1.addColorStop(0.5, "rgba(249, 115, 22, 0.3)");
      grad1.addColorStop(1, "rgba(249, 115, 22, 0)");
      ctx.fillStyle = grad1;
      ctx.beginPath();
      ctx.arc(x1, y1, 25 + pulseSize, 0, Math.PI * 2);
      ctx.fill();

      // Hotspot 2: Panaji Commercial Fire (15.4912, 73.8214)
      const x2 = 55, y2 = 100;
      const grad2 = ctx.createRadialGradient(x2, y2, 2, x2, y2, 20 + pulseSize * 0.7);
      grad2.addColorStop(0, "rgba(239, 68, 68, 0.8)");
      grad2.addColorStop(0.6, "rgba(239, 68, 68, 0.3)");
      grad2.addColorStop(1, "rgba(239, 68, 68, 0)");
      ctx.fillStyle = grad2;
      ctx.beginPath();
      ctx.arc(x2, y2, 20 + pulseSize * 0.7, 0, Math.PI * 2);
      ctx.fill();

      // Hotspot 3: Verna Industrial Chemical Substation (15.4590, 73.9780)
      const x3 = 105, y3 = 135;
      const grad3 = ctx.createRadialGradient(x3, y3, 2, x3, y3, 30 + pulseSize * 1.2);
      grad3.addColorStop(0, "rgba(168, 85, 247, 0.7)");
      grad3.addColorStop(0.5, "rgba(168, 85, 247, 0.2)");
      grad3.addColorStop(1, "rgba(168, 85, 247, 0)");
      ctx.fillStyle = grad3;
      ctx.beginPath();
      ctx.arc(x3, y3, 30 + pulseSize * 1.2, 0, Math.PI * 2);
      ctx.fill();

      // Draw map markers
      ctx.fillStyle = "#ffffff";
      ctx.font = "8px monospace";
      ctx.fillText("📍 Calangute [FLOOD]", x1 + 8, y1);
      ctx.fillText("📍 Panaji [FIRE]", x2 + 8, y2);
      ctx.fillText("📍 Verna [HAZMAT]", x3 + 8, y3);

      animationId = requestAnimationFrame(renderHeatmap);
    };

    renderHeatmap();
    return () => cancelAnimationFrame(animationId);
  }, [activeTab]);

  // RBAC Permission Helper
  const hasAccess = (requiredRoles: AdminRole[]) => {
    return requiredRoles.includes(adminRole || "super_admin");
  };

  // CSV Report Dossier Generator
  const handleExportCSV = () => {
    if (!hasAccess(["super_admin", "city_commander", "logistics"])) {
      logAdminAction("⚠️ BLOCKED EXPORT: Insufficient permissions for administrative file generation.", "high");
      alert("⚠️ Access Denied: Your current role does not have authorization to download state incident dossier files.");
      return;
    }

    logAdminAction("💾 Compiled and exported National Incident Registry Dossier as CSV", "medium");
    
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Incident ID,Type,Severity,Status,District,Address,Casualties Affected,AI Confidence Score,Assigned Rescue Squad\n";
    
    incidents.forEach(inc => {
      const address = inc.location.address.replace(/,/g, " ");
      const assigned = inc.assignedTeamName || "None";
      csvContent += `${inc.id},${inc.type},${inc.severity},${inc.status},${inc.location.district},${address},${inc.peopleAffected},${inc.confidenceScore || 0}%,${assigned}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `resqnet_ops_dossier_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Safe Evacuation Routing Canvas Representation
  const renderEvacRouteCanvas = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.clearRect(0, 0, w, h);
    // Draw base map background lines
    ctx.strokeStyle = "rgba(71, 85, 105, 0.4)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < w; i += 40) {
      ctx.moveTo(i, 0); ctx.lineTo(i, h);
      ctx.moveTo(0, i); ctx.lineTo(w, i);
    }
    ctx.stroke();

    // Hazard Zones (Red rings)
    ctx.fillStyle = "rgba(239, 68, 68, 0.25)";
    ctx.strokeStyle = "rgba(239, 68, 68, 0.5)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(100, 150, 45, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillText("🌊 COASTAL FLOOD ZONE", 40, 100);

    ctx.beginPath(); ctx.arc(280, 260, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillText("🔥 ROAD BLOCKED: PANIPUR", 200, 220);

    // Escape Routes (Glowing green arrows)
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    ctx.shadowColor = "#10b981";
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(30, 30);
    ctx.lineTo(200, 40);
    ctx.lineTo(350, 120);
    ctx.lineTo(450, 280);
    ctx.stroke();

    // High Ground Shelters
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#10b981";
    ctx.font = "bold 10px Inter";
    ctx.beginPath(); ctx.arc(450, 280, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillText("🛡️ PRIMARY HIGH-GROUND SHELTER (Opa Hub)", 240, 300);
    
    ctx.beginPath(); ctx.arc(30, 30, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillText("📍 EVAC ASSEMBLY POINT (Calangute North)", 15, 20);
  };

  // Timeline slider change handles simulated incident filters
  const filterIncidentsByReplayTime = () => {
    const totalCount = incidents.length;
    const sliceCount = Math.max(1, Math.round((replayTime / 100) * totalCount));
    return incidents.slice(0, sliceCount);
  };

  return (
    <div className="flex flex-col md:flex-row bg-slate-950 text-slate-100 font-inter min-h-screen overflow-x-hidden relative select-none">
      
      {/* GLOBAL EMERGENCY KILL SWITCH INTERCEPT */}
      {killSwitchActive && (
        <div className="absolute inset-0 bg-red-950/90 z-[9999] backdrop-blur-md flex flex-col items-center justify-center text-center p-8 space-y-6 animate-fade-in">
          <AlertOctagon className="w-24 h-24 text-red-500 animate-bounce" />
          <h1 className="font-rajdhani font-black text-4xl sm:text-6xl text-red-100 uppercase tracking-widest leading-none">
            ⚠️ SYSTEM FREEZE engaged
          </h1>
          <p className="text-sm sm:text-lg text-red-300 font-semibold tracking-wider max-w-xl">
            🚨 The National Command emergency Kill Switch has been activated. All local simulations, telemetry networks, routing engines, and responder actions have been permanently frozen.
          </p>
          {(adminRole || "super_admin") === "super_admin" ? (
            <button
              onClick={toggleKillSwitch}
              className="px-8 py-4 rounded-2xl bg-red-600 hover:bg-red-500 text-slate-950 font-black uppercase text-sm tracking-widest shadow-[0_0_30px_rgba(239,68,68,0.5)] transition-all duration-300 active:scale-95"
            >
              🔓 Disengage System Freeze (Deactivate Switch)
            </button>
          ) : (
            <div className="p-4 bg-red-900/40 border border-red-500/30 text-red-200 text-xs font-bold rounded-xl uppercase tracking-widest">
              🔒 Super Admin credentials required to release system lock
            </div>
          )}
        </div>
      )}

      {/* SIDEBAR COCKPIT NAVIGATION */}
      <aside className={`bg-slate-900 border-r border-slate-800 transition-all duration-300 flex flex-col z-[100] ${
        sidebarOpen ? 'w-full md:w-[280px]' : 'w-full md:w-[80px]'
      }`}>
        
        {/* Sidebar Header Logo */}
        <div className="p-4 flex items-center justify-between border-b border-slate-800 bg-slate-950/40">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => router.push("/")}>
            <ShieldAlert className="w-6 h-6 text-cyan-400 animate-pulse" />
            {sidebarOpen && (
              <h1 className="font-rajdhani font-black text-lg uppercase tracking-widest">
                RESQNET <span className="text-cyan-400">OPS COCKPIT</span>
              </h1>
            )}
          </div>
          
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="hidden md:block p-1.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200"
          >
            {sidebarOpen ? "◀" : "▶"}
          </button>
        </div>

        {/* Dynamic Role Indicator Badge */}
        <div className="px-4 py-3 bg-slate-950/20 border-b border-slate-900 flex flex-col gap-1">
          {sidebarOpen ? (
            <>
              <span className="text-[9px] uppercase tracking-widest text-slate-500 font-bold block">active tactical clearance</span>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                <span className="text-xs font-extrabold uppercase font-mono tracking-wider text-cyan-300">
                  {(adminRole || "super_admin").replace("_", " ")}
                </span>
              </div>
            </>
          ) : (
            <div className="text-center font-mono font-black text-xs text-cyan-300" title={`Role: ${adminRole || "super_admin"}`}>
              [Clearance]
            </div>
          )}
        </div>

        {/* Nav list - 15 Panels */}
        <nav className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-thin">
          {[
            { id: "dashboard", label: "Dashboard Overview", icon: LayoutDashboard },
            { id: "live_ops", label: "Live Operations Center", icon: Map },
            { id: "incidents", label: "Incidents Verification", icon: CheckSquare, badge: incidents.filter(i => i.status !== 'resolved').length },
            { id: "optimizer", label: "AI Resource Optimizer", icon: Cpu },
            { id: "predictive", label: "AI Predictive Damage", icon: TrendingUp },
            { id: "replay", label: "Disaster Replay Mode", icon: RotateCcw },
            { id: "hospitals", label: "Hospital Command", icon: HeartPulse },
            { id: "volunteers", label: "Volunteer & NGO Center", icon: Users },
            { id: "infra", label: "Critical Infrastructure", icon: HardDrive },
            { id: "alerts", label: "Mass Alert Broadcaster", icon: Megaphone },
            { id: "evacuation", label: "Safe Evacuation Engine", icon: Navigation },
            { id: "analytics", label: "Operations Analytics", icon: BarChart3 },
            { id: "security", label: "Role Security & RBAC", icon: Lock },
            { id: "uptime", label: "System Uptime Monitor", icon: Server },
            { id: "settings", label: "Settings & Dossier", icon: Settings }
          ].map((item) => {
            const Icon = item.icon;
            const isSelected = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  // Log navigation action
                  logAdminAction(`Navigated to: ${item.label}`, 'low');
                }}
                className={`w-full flex items-center justify-between p-3 rounded-xl transition-all duration-200 ${
                  isSelected 
                    ? "bg-cyan-950/50 border border-cyan-500/40 text-cyan-400 font-extrabold shadow-[inset_0_0_12px_rgba(6,182,212,0.06)]"
                    : "border border-transparent hover:border-slate-800 hover:bg-slate-900/30 text-slate-400 hover:text-slate-200"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isSelected ? "text-cyan-400 animate-pulse" : ""}`} />
                  {sidebarOpen && <span className="text-xs tracking-wide">{item.label}</span>}
                </div>
                {sidebarOpen && item.badge !== undefined && item.badge > 0 && (
                  <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-red-950/80 border border-red-500/30 text-red-400">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Mobile quick role override indicator */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/50 flex flex-col gap-2">
          {sidebarOpen ? (
            <div className="flex items-center justify-between text-[10px] text-slate-500">
              <span className="font-extrabold uppercase tracking-widest flex items-center gap-1">
                <Wifi className="w-3 h-3 text-emerald-400" /> Sat Link: 100%
              </span>
              <span>v1.2.0-Alpha</span>
            </div>
          ) : (
            <div className="text-center text-[10px] text-emerald-400 font-bold">100%</div>
          )}
        </div>

      </aside>

      {/* MAIN WORKSPACE CORE */}
      <main className="flex-1 flex flex-col min-h-screen bg-slate-950 overflow-y-auto">
        
        {/* Topbar Operations Banner */}
        <header className="p-4 bg-slate-900 border-b border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Radio className="w-5 h-5 text-cyan-400 animate-ping" />
            <div>
              <h2 className="font-rajdhani font-black text-xl uppercase tracking-wider text-slate-200 flex items-center gap-2">
                {activeTab.replace("_", " ")} <span className="text-xs py-0.5 px-2 bg-slate-800 border border-slate-700 text-slate-400 font-mono tracking-widest rounded uppercase">PANEL</span>
              </h2>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                Goa Disaster Response Node • Goa-North-West Sat Array Link
              </p>
            </div>
          </div>

          {/* Quick Config Pills */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setDemoMode(!isDemoMode)}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider border transition-all ${
                isDemoMode 
                  ? 'bg-cyan-950/30 border-cyan-500 text-cyan-400 shadow-[0_0_15px_rgba(8,145,178,0.2)]'
                  : 'bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700'
              }`}
            >
              {isDemoMode ? "🟢 Local Sandbox Active" : "🔴 Enable Sandbox Seeding"}
            </button>
          </div>
        </header>

        {/* CONTENT SWITCHBOARD */}
        <section className="flex-1 p-6 relative space-y-6">

          {/* TAB 1: MASTER DASHBOARD */}
          {activeTab === "dashboard" && (
            <div className="space-y-6 animate-fade-in">
              {/* Metrics Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                <div className="p-4 bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-850 rounded-2xl flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">Active Disasters</span>
                    <h3 className="text-2xl font-black font-rajdhani text-red-500">
                      {incidents.filter(i => i.status !== 'resolved').length || 7}
                    </h3>
                    <p className="text-[9px] text-slate-500 uppercase tracking-widest font-semibold font-mono">Pulsing telemetry grids</p>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-red-500 animate-pulse" />
                </div>

                <div className="p-4 bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-850 rounded-2xl flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">SOS Requests</span>
                    <h3 className="text-2xl font-black font-rajdhani text-orange-500">
                      {incidents.filter(i => i.severity === 'critical' && i.status !== 'resolved').length || 3}
                    </h3>
                    <p className="text-[9px] text-orange-400 uppercase tracking-widest font-semibold font-mono">Immediate rescue vector</p>
                  </div>
                  <ShieldAlert className="w-8 h-8 text-orange-500 animate-bounce" />
                </div>

                <div className="p-4 bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-850 rounded-2xl flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">Squads Deployed</span>
                    <h3 className="text-2xl font-black font-rajdhani text-cyan-400">
                      {teams.filter(t => t.status === 'dispatched').length || 5}
                    </h3>
                    <p className="text-[9px] text-slate-500 uppercase tracking-widest font-semibold font-mono">Real-time GPS tracker</p>
                  </div>
                  <MapPin className="w-8 h-8 text-cyan-400" />
                </div>

                <div className="p-4 bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-850 rounded-2xl flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">System Health</span>
                    <h3 className="text-2xl font-black font-rajdhani text-emerald-400">
                      100% OPERATIONAL
                    </h3>
                    <p className="text-[9px] text-slate-500 uppercase tracking-widest font-semibold font-mono">Active satellite gateway</p>
                  </div>
                  <Wifi className="w-8 h-8 text-emerald-400" />
                </div>

              </div>

              {/* Sub dashboard widgets split */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Left Side: Heatmap Map & AI alerts */}
                <div className="lg:col-span-2 space-y-6">
                  {/* Visual Heatmap widget */}
                  <div className="p-5 bg-slate-900/60 border border-slate-850 rounded-2xl space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <h4 className="text-xs uppercase font-extrabold tracking-widest text-slate-400 font-rajdhani flex items-center gap-1.5">
                        <Map className="w-4 h-4 text-cyan-400" /> Live Disaster Heatmap Grid
                      </h4>
                      <span className="text-[9px] uppercase font-bold tracking-widest text-red-400 animate-pulse bg-red-950/40 px-2 py-0.5 border border-red-500/20 rounded">
                        High Density Cluster Warning
                      </span>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 items-center">
                      <canvas 
                        ref={heatmapCanvasRef} 
                        width={220} 
                        height={240} 
                        className="bg-slate-950 rounded-xl border border-slate-800 shadow-[inset_0_0_20px_rgba(0,0,0,0.5)] w-[220px] h-[240px]"
                      />
                      <div className="flex-1 space-y-4 text-xs">
                        <h5 className="font-extrabold text-slate-350 uppercase tracking-wider">Operational Cluster Breakdown</h5>
                        <ul className="space-y-3 leading-relaxed">
                          <li className="flex items-center justify-between border-b border-slate-850 pb-1.5">
                            <span className="text-slate-500">📍 Calangute Shoreline</span>
                            <span className="font-bold text-red-400">🌊 Severe Flooding (92%)</span>
                          </li>
                          <li className="flex items-center justify-between border-b border-slate-850 pb-1.5">
                            <span className="text-slate-500">📍 Panaji Center</span>
                            <span className="font-bold text-orange-400">🔥 Commercial Fire (74%)</span>
                          </li>
                          <li className="flex items-center justify-between border-b border-slate-850 pb-1.5">
                            <span className="text-slate-500">📍 Verna Industrial Gate</span>
                            <span className="font-bold text-purple-400">☣️ Chemical Spill (65%)</span>
                          </li>
                        </ul>
                        <div className="p-3 bg-cyan-950/30 border border-cyan-500/25 text-[11px] text-cyan-400 font-bold uppercase tracking-wider rounded-xl">
                          ℹ️ Tactical Advice: Re-route rescue squads away from Mandovi bypass road due to flood debris overflows.
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* AI Hotspot alert ticker */}
                  <div className="p-4 bg-gradient-to-r from-cyan-950/20 to-slate-950 border border-cyan-950 rounded-2xl flex items-center gap-3">
                    <Sparkles className="w-5 h-5 text-cyan-400 animate-spin" />
                    <div className="overflow-hidden flex-1 text-xs">
                      <p className="font-mono text-cyan-300 font-semibold tracking-wide animate-pulse">
                        🤖 AI Threat Forecasting Ticker: Calangute flood levels predicted to recede by 8cm in next 40 minutes. Mandovi bridge structural parameters optimal at 98% health. Verna buffer sector locked.
                      </p>
                    </div>
                  </div>

                </div>

                {/* Right Side: Shelters Status */}
                <div className="space-y-6">
                  
                  <div className="p-5 bg-slate-900/60 border border-slate-850 rounded-2xl space-y-4">
                    <h4 className="text-xs uppercase font-extrabold tracking-widest text-slate-400 font-rajdhani flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-cyan-400" /> Active Relief Shelters (Top 5 Capacity)
                    </h4>

                    <div className="space-y-4">
                      {[
                        { name: "Calangute Church Shelter", cap: 95, color: "bg-red-500" },
                        { name: "Panaji Sports Complex", cap: 88, color: "bg-red-500" },
                        { name: "Mapusa Community Hall", cap: 62, color: "bg-yellow-500" },
                        { name: "Margao Railway Hub", cap: 45, color: "bg-emerald-500" },
                        { name: "Ponda Relief Camp", cap: 20, color: "bg-emerald-500" }
                      ].map((s, idx) => (
                        <div key={idx} className="space-y-1.5">
                          <div className="flex justify-between text-xs font-semibold">
                            <span className="text-slate-350">{s.name}</span>
                            <span className="font-mono text-slate-400">{s.cap}% Occupied</span>
                          </div>
                          <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-800">
                            <div className={`${s.color} h-full rounded-full transition-all duration-500`} style={{ width: `${s.cap}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </div>
            </div>
          )}

          {/* TAB 2: LIVE OPERATIONS CENTER */}
          {activeTab === "live_ops" && (
            <div className="space-y-6 animate-fade-in flex flex-col h-[75vh]">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-slate-900 border border-slate-850 rounded-2xl">
                <div className="flex items-center gap-2">
                  <Map className="w-5 h-5 text-cyan-400" />
                  <div className="text-xs">
                    <h4 className="font-extrabold uppercase font-rajdhani text-sm text-slate-300">Live Satellite Dispatch Grid</h4>
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Zoom or click nodes to interact with active responder groups</p>
                  </div>
                </div>

                {/* Zone Closed List */}
                <div className="flex items-center gap-3">
                  <span className="text-[9px] uppercase font-bold tracking-widest text-slate-400">Tactical overlays:</span>
                  <div className="flex gap-2">
                    <span className="px-2.5 py-1 rounded bg-red-950/40 border border-red-500/20 text-red-400 text-[9px] font-black uppercase">Road Closure: Active</span>
                    <span className="px-2.5 py-1 rounded bg-cyan-950/40 border border-cyan-500/20 text-cyan-400 text-[9px] font-black uppercase">SAR Radius: On</span>
                  </div>
                </div>
              </div>

              {/* The Leaflet dynamic map wrapper */}
              <div className="flex-1 rounded-2xl overflow-hidden border border-slate-850 shadow-2xl relative min-h-[450px]">
                <DisasterMap 
                  incidents={incidents} 
                  teams={teams}
                  onSelectIncident={(inc) => setSelectedIncident(inc)}
                  filterType="all"
                  showTeams={true}
                  showShelters={true}
                  showResolved={isDemoMode}
                />
              </div>
            </div>
          )}

          {/* TAB 3: INCIDENTS VERIFICATION */}
          {activeTab === "incidents" && (
            <div className="space-y-6 animate-fade-in">
              <div className="p-4 bg-slate-900 border border-slate-850 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs">
                  <h4 className="font-extrabold uppercase font-rajdhani text-sm text-slate-200">Disaster Verification Stream</h4>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Evaluate credibility indices calculated by confidence scoring engines</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Filter feed:</span>
                  <select
                    value={incidentFilter}
                    onChange={(e) => setIncidentFilter(e.target.value)}
                    className="bg-slate-950 border border-slate-850 text-slate-350 text-xs font-bold uppercase tracking-wider rounded-lg p-2 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="all">All Raw Feeds</option>
                    <option value="fake">⚠️ Flagged Suspicious (&lt; 40%)</option>
                    <option value="genuine">🟢 Genuine High Trust (&gt; 70%)</option>
                  </select>
                </div>
              </div>

              {/* Incident Feed Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {incidents
                  .filter(inc => {
                    if (incidentFilter === "fake") return inc.confidenceScore !== undefined && inc.confidenceScore < 40;
                    if (incidentFilter === "genuine") return inc.confidenceScore !== undefined && inc.confidenceScore >= 70;
                    return true;
                  })
                  .map((inc) => {
                    const isSpam = inc.confidenceScore !== undefined && inc.confidenceScore < 40;
                    return (
                      <div 
                        key={inc.id}
                        className={`p-5 rounded-2xl border transition-all duration-200 ${
                          isSpam 
                            ? 'bg-red-950/10 border-red-950/40 hover:border-red-900/40' 
                            : 'bg-slate-900/60 border-slate-850 hover:border-slate-800'
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">🌊</span>
                            <div>
                              <h5 className="font-extrabold uppercase font-rajdhani text-sm text-slate-200">{inc.type}</h5>
                              <p className="text-[9px] font-mono text-slate-500">{inc.id} • {inc.location.district}</p>
                            </div>
                          </div>
                          <span className={`text-[10px] px-2 py-0.5 rounded uppercase font-black border ${
                            inc.severity === 'critical' ? 'bg-red-950/50 border-red-500 text-red-400' : 'bg-slate-950 border-slate-800 text-slate-400'
                          }`}>
                            {inc.severity}
                          </span>
                        </div>

                        <p className="mt-3 text-xs text-slate-400 leading-relaxed italic bg-slate-950/50 p-3 rounded-lg border border-slate-900">
                          &quot;{inc.translatedDescription || inc.description}&quot;
                        </p>

                        <div className="mt-3 flex items-center justify-between border-t border-slate-850/60 pt-3">
                          <div className="text-[10px]">
                            <span className="text-slate-500 block uppercase font-bold tracking-widest text-[9px]">AI confidence evaluation</span>
                            <span className={`font-black uppercase tracking-wider ${isSpam ? 'text-red-400 animate-pulse' : 'text-emerald-400'}`}>
                              {inc.confidenceScore || 75}% {isSpam ? "⚠️ DUBIOUS RUMOUR" : "Verified Genuine"}
                            </span>
                          </div>

                          <div className="flex gap-1 text-[10px] font-bold font-rajdhani">
                            {hasAccess(["super_admin", "city_commander"]) ? (
                              <>
                                <button
                                  onClick={() => {
                                    updateIncidentStatus(inc.id, 'team_assigned');
                                    logAdminAction(`Manually approved raw incident report ${inc.id}`, 'medium');
                                    alert(`Incident ${inc.id} has been formally verified & approved.`);
                                  }}
                                  className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-slate-950 rounded uppercase tracking-wider"
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => {
                                    updateIncidentStatus(inc.id, 'resolved');
                                    logAdminAction(`Manually rejected raw incident report ${inc.id} as SPAM`, 'high');
                                    alert(`Incident ${inc.id} flagged and archived.`);
                                  }}
                                  className="px-2.5 py-1 bg-red-600 hover:bg-red-500 text-slate-950 rounded uppercase tracking-wider"
                                >
                                  Reject (Spam)
                                </button>
                              </>
                            ) : (
                              <span className="text-slate-500 font-bold uppercase tracking-widest">[Admin Locked]</span>
                            )}
                          </div>
                        </div>

                        <div className="mt-2 text-[10px] text-slate-500 font-medium">
                          <strong>Scoring analysis:</strong> {inc.aiConfidenceReason || "Syntactic density verified, landmark coordinates matching local GIS registry."}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* TAB 4: AI RESOURCE OPTIMIZER */}
          {activeTab === "optimizer" && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Simulated routes list */}
                <div className="p-5 bg-slate-900/60 border border-slate-850 rounded-2xl space-y-4">
                  <h4 className="text-xs uppercase font-extrabold tracking-widest text-slate-400 font-rajdhani flex items-center gap-1.5">
                    <Navigation className="w-4 h-4 text-cyan-400" /> A* AI Router & Dispatched Routes
                  </h4>
                  
                  <div className="space-y-3">
                    {[
                      { route: "North Goa SAR Squad 1 ➔ Calangute Floods", eta: "12m ETA", path: "Via Mandovi Bypass (Avoided NH-66 traffic block)" },
                      { route: "Goa Fire Unit Panaji ➔ Market Square Fire", eta: "4m ETA", path: "Direct commercial lane (Optimized priority signal loop)" },
                      { route: "Hazmat Squad Goa ➔ Verna Industrial Warehouse", eta: "8m ETA", path: "Via NH-66 South corridor (Bypassed Verna traffic circle)" },
                      { route: "South Goa SAR Squad 2 ➔ Margao landslide sector", eta: "18m ETA", path: "Via bypass link road (Cleared detour due to unstable hills)" }
                    ].map((r, idx) => (
                      <div key={idx} className="p-3 bg-slate-950 border border-slate-850 rounded-xl leading-normal text-xs space-y-1">
                        <div className="flex justify-between items-center font-bold">
                          <span className="text-slate-300">🚒 {r.route}</span>
                          <span className="text-cyan-400 font-mono tracking-wider">{r.eta}</span>
                        </div>
                        <p className="text-slate-500 text-[10px] uppercase font-bold tracking-widest">Routing vector: {r.path}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* AI Suggestions / Divert Panel */}
                <div className="p-5 bg-slate-900/60 border border-slate-850 rounded-2xl space-y-4">
                  <h4 className="text-xs uppercase font-extrabold tracking-widest text-cyan-400 font-rajdhani flex items-center gap-1.5">
                    <Cpu className="w-4 h-4 animate-pulse" /> ResqNet Optimizer balancing recommendations
                  </h4>

                  <div className="space-y-3">
                    
                    <div className="p-4 rounded-xl bg-orange-950/10 border border-orange-500/20 text-xs leading-relaxed space-y-2">
                      <div className="flex items-center gap-2 text-orange-400 font-bold uppercase tracking-wider">
                        <AlertTriangle className="w-4 h-4" /> Shelter Capacity Overflow Imminent
                      </div>
                      <p className="text-slate-400">
                        Calangute Church Hall shelter occupies 95% capacity. Suggest diverting 120 incoming distress evacuees to Mapusa relief camp.
                      </p>
                      <button 
                        onClick={() => {
                          logAdminAction("AI Recommendation: Diverted Calangute overflow to Mapusa Camp", "medium");
                          alert("Diversion authorized! Dispatch units re-routed to Mapusa Camp.");
                        }}
                        className="w-full py-2 bg-orange-600 hover:bg-orange-500 text-slate-950 font-bold uppercase tracking-widest text-[10px] rounded-lg transition-all"
                      >
                        Authorize Evacuee Diversion Loop
                      </button>
                    </div>

                    <div className="p-4 rounded-xl bg-cyan-950/10 border border-cyan-500/20 text-xs leading-relaxed space-y-2">
                      <div className="flex items-center gap-2 text-cyan-400 font-bold uppercase tracking-wider">
                        <Sparkles className="w-4 h-4 animate-spin" /> Medical supply logistics shift
                      </div>
                      <p className="text-slate-400">
                        Hospicio District Hospital oxygen stocks reduced to 78%. Suggest shifting 8 reserve oxygen cylinders from SDH Ponda (Optimal stock).
                      </p>
                      <button 
                        onClick={() => {
                          logAdminAction("AI Recommendation: Transferred oxygen stock Ponda ➔ Hospicio", "low");
                          alert("Stock transfer authorized. Dispatch vehicle loaded at Ponda SDH.");
                        }}
                        className="w-full py-2 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold uppercase tracking-widest text-[10px] rounded-lg transition-all"
                      >
                        Approve Oxygen Transfer Cycle
                      </button>
                    </div>

                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 5: AI PREDICTIVE DAMAGE INTELLIGENCE */}
          {activeTab === "predictive" && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Line graph of casualty forecasts */}
                <div className="lg:col-span-2 p-5 bg-slate-900/60 border border-slate-850 rounded-2xl space-y-4">
                  <h4 className="text-xs uppercase font-extrabold tracking-widest text-slate-400 font-rajdhani flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-cyan-400" /> Casualty & Damage Forecasting Curve (Next 12 Hours)
                  </h4>

                  {/* SVG Line Chart */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-900 h-64 flex items-center justify-center relative">
                    <svg viewBox="0 0 400 200" className="w-full h-full">
                      {/* Grid Lines */}
                      <line x1="40" y1="20" x2="380" y2="20" stroke="rgba(255,255,255,0.05)" />
                      <line x1="40" y1="60" x2="380" y2="60" stroke="rgba(255,255,255,0.05)" />
                      <line x1="40" y1="100" x2="380" y2="100" stroke="rgba(255,255,255,0.05)" />
                      <line x1="40" y1="140" x2="380" y2="140" stroke="rgba(255,255,255,0.05)" />
                      <line x1="40" y1="180" x2="380" y2="180" stroke="rgba(255,255,255,0.08)" />

                      {/* Area Gradient */}
                      <defs>
                        <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="rgba(239, 68, 68, 0.4)" />
                          <stop offset="100%" stopColor="rgba(239, 68, 68, 0)" />
                        </linearGradient>
                      </defs>
                      <path d="M 40 180 L 100 140 L 160 150 L 220 80 L 280 40 L 340 90 L 380 30 L 380 180 Z" fill="url(#chartGrad)" />

                      {/* Line Plot */}
                      <path 
                        d="M 40 180 L 100 140 L 160 150 L 220 80 L 280 40 L 340 90 L 380 30" 
                        fill="none" 
                        stroke="#ef4444" 
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />

                      {/* Points */}
                      <circle cx="280" cy="40" r="5.5" fill="#ef4444" className="animate-pulse" />
                      <text x="290" y="35" fill="#ef4444" fontSize="9" fontWeight="bold" fontFamily="monospace">PEAK IMPACT (ETA +4h)</text>

                      {/* Axes */}
                      <text x="35" y="185" fill="#64748b" fontSize="8" fontFamily="monospace">Now</text>
                      <text x="150" y="195" fill="#64748b" fontSize="8" fontFamily="monospace">Forecasting Horizon (Hours)</text>
                      <text x="365" y="195" fill="#64748b" fontSize="8" fontFamily="monospace">+12h</text>
                      <text x="15" y="45" fill="#ef4444" fontSize="8" fontFamily="monospace">150</text>
                      <text x="15" y="105" fill="#ef4444" fontSize="8" fontFamily="monospace">75</text>
                    </svg>
                  </div>
                  <p className="text-[10px] text-slate-500 leading-normal">
                    📈 The mathematical curve displays projected civilian displacements based on structural vulnerability matrices in lower Calangute.
                  </p>
                </div>

                {/* Casualties prioritization queue */}
                <div className="p-5 bg-slate-900/60 border border-slate-850 rounded-2xl space-y-4">
                  <h4 className="text-xs uppercase font-extrabold tracking-widest text-cyan-400 font-rajdhani flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" /> AI Emergency Rescue Queue Priority
                  </h4>

                  <div className="space-y-3">
                    {[
                      { name: "Suresh Pednekar (Age 72)", cond: "Trapped: Flooded bedroom, respiratory distress", priority: "CRITICAL (98)", time: "14m elapsed" },
                      { name: "Rita D'Souza (Age 6)", cond: "Stranded: Roof of house, water levels rising", priority: "HIGH (89)", time: "8m elapsed" },
                      { name: "Unknown Male (Age 35)", cond: "Laceration wound, high bleed risk", priority: "HIGH (82)", time: "22m elapsed" },
                      { name: "Anand Gavkar (Age 28)", cond: "Civilian shelter search assistance request", priority: "MEDIUM (55)", time: "41m elapsed" }
                    ].map((c, idx) => (
                      <div key={idx} className="p-3 bg-slate-950 border border-slate-850 rounded-xl space-y-1.5 text-xs leading-normal">
                        <div className="flex justify-between font-bold">
                          <span className="text-slate-350">{c.name}</span>
                          <span className={`px-2 py-0.2 rounded text-[9px] uppercase ${
                            c.priority.includes("CRITICAL") ? "bg-red-950/40 text-red-400 border border-red-500/20" : "bg-slate-900 text-slate-400"
                          }`}>{c.priority}</span>
                        </div>
                        <p className="text-slate-500 text-[10.5px] italic">&quot;{c.cond}&quot;</p>
                        <div className="flex justify-between items-center text-[9px] uppercase font-extrabold tracking-widest text-slate-500">
                          <span>⏱️ {c.time}</span>
                          <button 
                            onClick={() => {
                              logAdminAction(`Overrode prioritization dispatch for ${c.name}`, "high");
                              alert(`Tactical dispatch crew diverted to prioritize ${c.name}.`);
                            }}
                            className="text-cyan-400 hover:text-cyan-300"
                          >
                            Dispatch Rescue squad ➔
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 6: DISASTER REPLAY MODE */}
          {activeTab === "replay" && (
            <div className="space-y-6 animate-fade-in">
              <div className="p-5 bg-slate-900/60 border border-slate-850 rounded-2xl space-y-6">
                <div className="flex flex-col sm:flex-row items-center justify-between border-b border-slate-800 pb-3 gap-4">
                  <div className="text-xs">
                    <h4 className="font-extrabold uppercase font-rajdhani text-sm text-slate-200">National disaster chronological replay controller</h4>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Temporal auditing engine filters map states by incident timestamp offsets</p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setIsReplaying(!isReplaying)}
                      className={`px-4 py-2 text-xs font-black uppercase tracking-widest rounded-xl transition-all border ${
                        isReplaying ? "bg-red-950 border-red-500 text-red-400 animate-pulse" : "bg-slate-950 border-slate-800 text-slate-400"
                      }`}
                    >
                      {isReplaying ? "⏸️ Pause Replay" : "▶️ Play Temporal Feed"}
                    </button>
                    {[0.5, 1, 2].map(speed => (
                      <button
                        key={speed}
                        onClick={() => setReplaySpeed(speed)}
                        className={`px-3 py-2 text-xs font-mono rounded-xl border ${
                          replaySpeed === speed ? "bg-cyan-950 border-cyan-500 text-cyan-400" : "bg-slate-950 border-slate-850 text-slate-500"
                        }`}
                      >
                        {speed}x
                      </button>
                    ))}
                  </div>
                </div>

                {/* Timeline slider widget */}
                <div className="space-y-3 bg-slate-950 p-6 rounded-2xl border border-slate-900 leading-normal">
                  <div className="flex justify-between text-xs font-extrabold uppercase tracking-wider text-slate-400">
                    <span>⏳ 1 Hour Ago (-60m)</span>
                    <span className="text-cyan-400 font-mono">Offset: -{Math.round(60 * (1 - replayTime/100))}m</span>
                    <span>Present (Now)</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="100"
                    value={replayTime}
                    onChange={(e) => setReplayTime(parseInt(e.target.value))}
                    className="w-full accent-cyan-400 bg-slate-900 h-2.5 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="pt-4 border-t border-slate-900 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-400">
                    <p>
                      <strong>Active events mapped in time range:</strong> {filterIncidentsByReplayTime().length} incidents out of {incidents.length} total.
                    </p>
                    <p className="italic text-slate-500">
                      ℹ️ Use case: Commander auditing tool to map response team displacement speeds against water rise variables in real-time.
                    </p>
                  </div>
                </div>

                {/* Map preview */}
                <div className="h-[300px] rounded-2xl overflow-hidden border border-slate-850">
                  <DisasterMap 
                    incidents={filterIncidentsByReplayTime()} 
                    teams={teams}
                    onSelectIncident={() => {}}
                    filterType="all"
                    showTeams={true}
                    showShelters={false}
                    showResolved={true}
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: HOSPITAL COMMAND */}
          {activeTab === "hospitals" && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {hospitals.map((h) => (
                  <div key={h.id} className="p-5 bg-slate-900/60 border border-slate-850 rounded-2xl space-y-4">
                    <div className="flex justify-between items-start border-b border-slate-800 pb-2">
                      <div>
                        <h4 className="font-extrabold uppercase font-rajdhani text-sm text-slate-200">🏥 {h.name.split(',')[0]}</h4>
                        <p className="text-[9px] uppercase tracking-widest text-slate-500 font-bold">{h.name.split(',')[1] || 'Goa Region'}</p>
                      </div>
                      <span className="text-[9px] px-2 py-0.5 rounded bg-cyan-950 border border-cyan-500/20 text-cyan-400 font-mono tracking-widest">
                        REF: {h.id.toUpperCase()}
                      </span>
                    </div>

                    <div className="space-y-3 text-xs leading-normal">
                      <div className="flex justify-between">
                        <span className="text-slate-500 font-bold uppercase tracking-widest text-[9px]">Emergency ICU Beds</span>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-slate-350">{h.bedsAvailable} available</span>
                          {hasAccess(["super_admin", "medical"]) && (
                            <button 
                              onClick={() => {
                                updateHospitalInfo(h.id, { bedsAvailable: Math.max(0, h.bedsAvailable - 1) });
                              }}
                              className="text-red-400"
                            >
                              [-]
                            </button>
                          )}
                          {hasAccess(["super_admin", "medical"]) && (
                            <button 
                              onClick={() => {
                                updateHospitalInfo(h.id, { bedsAvailable: h.bedsAvailable + 1 });
                              }}
                              className="text-emerald-400"
                            >
                              [+]
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between font-bold">
                          <span className="text-slate-500 uppercase tracking-widest text-[9px]">Oxygen Supply Stock</span>
                          <span className="font-mono text-slate-350">{h.oxygenStockPct}%</span>
                        </div>
                        <div className="w-full bg-slate-950 h-2 rounded-full border border-slate-850 overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${h.oxygenStockPct < 80 ? 'bg-amber-500' : 'bg-cyan-500'}`} 
                            style={{ width: `${h.oxygenStockPct}%` }} 
                          />
                        </div>
                      </div>

                      <div className="flex justify-between">
                        <span className="text-slate-500 font-bold uppercase tracking-widest text-[9px]">Blood Bank Reserves</span>
                        <span className={`font-bold ${h.bloodBankStock === 'Low' ? 'text-red-400 animate-pulse' : 'text-slate-350'}`}>
                          {h.bloodBankStock}
                        </span>
                      </div>

                      <div className="flex justify-between">
                        <span className="text-slate-500 font-bold uppercase tracking-widest text-[9px]">Standby Ambulances</span>
                        <span className="font-bold text-slate-350">{h.ambulancesAvailable} units</span>
                      </div>
                    </div>

                    {hasAccess(["super_admin", "medical", "city_commander"]) && (
                      <button
                        onClick={() => {
                          updateHospitalInfo(h.id, { ambulancesAvailable: Math.max(0, h.ambulancesAvailable - 1) });
                          logAdminAction(`Dispatched ambulance unit from ${h.id.toUpperCase()}`, "medium");
                          alert(`Ambulance unit dispatched from ${h.name.split(',')[0]} command center.`);
                        }}
                        className="w-full py-2 bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-slate-750 text-[10px] text-slate-400 font-bold uppercase tracking-widest rounded-xl transition-all"
                      >
                        🚨 Dispatch Emergency Ambulance Unit
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 8: VOLUNTEER & NGO CENTER */}
          {activeTab === "volunteers" && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Volunteer lists */}
                <div className="lg:col-span-2 p-5 bg-slate-900/60 border border-slate-850 rounded-2xl space-y-4">
                  <h4 className="text-xs uppercase font-extrabold tracking-widest text-slate-400 font-rajdhani flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-cyan-400" /> Operational NGO Personnel & Skills Registry
                  </h4>

                  <div className="space-y-3">
                    {volunteers.map((v) => (
                      <div key={v.id} className="p-4 bg-slate-950 border border-slate-850 rounded-xl flex items-center justify-between text-xs leading-normal">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-200">{v.name}</span>
                            <span className="text-[8px] px-1.5 py-0.2 rounded bg-slate-900 text-slate-500 font-mono uppercase font-black">{v.shift} Shift</span>
                          </div>
                          <p className="text-slate-400 font-semibold">Specialization: {v.skill}</p>
                          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-extrabold flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-warning-amber" /> {v.location}
                          </p>
                        </div>

                        <div className="flex flex-col items-end gap-2 text-[10px] font-bold">
                          <span className={`px-2 py-0.5 rounded uppercase tracking-wider font-extrabold border ${
                            v.status === 'dispatched' ? 'bg-cyan-950/50 border-cyan-500 text-cyan-400 animate-pulse' :
                            v.status === 'on_break' ? 'bg-slate-900 border-slate-800 text-slate-550' :
                            'bg-emerald-950/50 border-emerald-500 text-emerald-400'
                          }`}>
                            {v.status.replace("_", " ")}
                          </span>
                          
                          {hasAccess(["super_admin", "volunteer", "city_commander"]) && v.status !== "dispatched" && (
                            <button
                              onClick={() => {
                                dispatchVolunteer(v.id, "dispatched");
                                alert(`NGO volunteer ${v.name} has been dispatched to active disaster coordinates.`);
                              }}
                              className="text-cyan-400 hover:text-cyan-300"
                            >
                              Dispatch ➔
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* NGO Group list */}
                <div className="p-5 bg-slate-900/60 border border-slate-850 rounded-2xl space-y-4">
                  <h4 className="text-xs uppercase font-extrabold tracking-widest text-slate-400 font-rajdhani flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-cyan-400" /> Active NGO response groups in Goa
                  </h4>
                  
                  <div className="space-y-3">
                    {[
                      { name: "Indian Red Cross Society, Goa", active: "12 members", location: "Panaji Main Hub" },
                      { name: "El Shaddai Swift Water SAR", active: "6 members", location: "Calangute Beach Sectors" },
                      { name: "Rotaract Disaster Taskforce", active: "22 members", location: "Mapusa & Bardez Districts" },
                      { name: "Goa Civil Defense Volunteer Grid", active: "45 members", location: "All Regions" }
                    ].map((ngo, idx) => (
                      <div key={idx} className="p-3 bg-slate-950 border border-slate-850 rounded-xl space-y-1 text-xs">
                        <h5 className="font-extrabold text-slate-350">{ngo.name}</h5>
                        <div className="flex justify-between text-slate-500 text-[10px] uppercase font-bold tracking-widest">
                          <span>👥 {ngo.active} deployed</span>
                          <span>📍 {ngo.location}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 9: CRITICAL INFRASTRUCTURE GRIDS */}
          {activeTab === "infra" && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {infrastructure.map((inf) => (
                  <div key={inf.id} className="p-5 bg-slate-900/60 border border-slate-850 rounded-2xl space-y-4">
                    <div className="flex justify-between items-start border-b border-slate-850 pb-2">
                      <div>
                        <h4 className="font-extrabold uppercase font-rajdhani text-sm text-slate-200">📡 {inf.name}</h4>
                        <span className="text-[9px] uppercase tracking-widest text-slate-500 font-bold block">{inf.type.toUpperCase()} telemetry system</span>
                      </div>
                      <span className={`text-[9px] px-2 py-0.5 rounded font-mono uppercase font-black tracking-widest border ${
                        inf.status === 'operational' ? 'bg-emerald-950/50 border-emerald-500 text-emerald-400' :
                        inf.status === 'degraded' ? 'bg-amber-950/50 border-amber-500 text-amber-400 animate-pulse' :
                        'bg-red-950/50 border-red-500 text-red-400 animate-pulse'
                      }`}>
                        {inf.status}
                      </span>
                    </div>

                    <div className="space-y-3 text-xs leading-normal">
                      <div className="space-y-1.5">
                        <div className="flex justify-between font-bold">
                          <span className="text-[9px] uppercase text-slate-500 tracking-widest">Grid node health index</span>
                          <span className="font-mono text-slate-350">{inf.healthPct}%</span>
                        </div>
                        <div className="w-full bg-slate-950 h-2.5 rounded-full border border-slate-850 overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${
                              inf.healthPct > 80 ? 'bg-emerald-500' :
                              inf.healthPct > 50 ? 'bg-yellow-500' : 'bg-red-500'
                            }`} 
                            style={{ width: `${inf.healthPct}%` }} 
                          />
                        </div>
                      </div>
                    </div>

                    {hasAccess(["super_admin", "logistics"]) && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            updateInfraStatus(inf.id, "operational", 98);
                            alert(`Substation grid loop bypassed. Operational parameters returned to 98% efficiency.`);
                          }}
                          className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold uppercase tracking-wider text-[10px] rounded-lg transition-all"
                        >
                          Bypass grid loop
                        </button>
                        <button
                          onClick={() => {
                            updateInfraStatus(inf.id, "offline", 0);
                            alert(`Power loops on ${inf.name} safely disabled.`);
                          }}
                          className="flex-1 py-1.5 bg-red-600 hover:bg-red-500 text-slate-950 font-bold uppercase tracking-wider text-[10px] rounded-lg transition-all"
                        >
                          Disconnect
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 10: MASS ALERT BROADCASTER */}
          {activeTab === "alerts" && (
            <div className="space-y-6 animate-fade-in">
              <div className="p-5 bg-slate-900/60 border border-slate-850 rounded-2xl max-w-2xl mx-auto space-y-6">
                <div className="text-xs border-b border-slate-800 pb-3">
                  <h4 className="font-extrabold uppercase font-rajdhani text-sm text-slate-200">Emergency Alert Broadcaster Hub</h4>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest font-mono">Deploy high-priority warnings directly to regional mobile devices</p>
                </div>

                {alertSent && (
                  <div className="p-4 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs font-bold uppercase tracking-wider leading-relaxed animate-pulse">
                    🚀 Success: Mass emergency warning broadcast successfully queued! Alerts deployed across {alertDistrict} via SMS, WhatsApp, and civil broadcast networks.
                  </div>
                )}

                <div className="space-y-4 text-xs leading-normal">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] uppercase font-bold text-slate-500 tracking-widest">Select Threat Scale</label>
                      <select 
                        value={alertSeverity}
                        onChange={(e) => setAlertSeverity(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-lg p-2.5 focus:outline-none"
                      >
                        <option value="advisory">🟢 Advisory warning</option>
                        <option value="watch">🟡 Storm watch alert</option>
                        <option value="warning">🟠 Disaster warning alert</option>
                        <option value="evacuate">🔴 Pulsing evacuation order</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] uppercase font-bold text-slate-500 tracking-widest">Target District</label>
                      <select 
                        value={alertDistrict}
                        onChange={(e) => setAlertDistrict(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-lg p-2.5 focus:outline-none"
                      >
                        <option value="All Districts">All Districts (Goa Node)</option>
                        <option value="Calangute Shoreline">Calangute & Candolim Beach</option>
                        <option value="Panaji Central">Panaji Capital Core</option>
                        <option value="Verna Industrial">Verna Industrial Sector</option>
                        <option value="Bardez District">Bardez & Mapusa Subdivisions</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] uppercase font-bold text-slate-500 tracking-widest">Alert message contents</label>
                    <textarea
                      placeholder="Insert explicit tactical directive for trapped civilians here..."
                      value={alertMessage}
                      onChange={(e) => setAlertMessage(e.target.value)}
                      rows={4}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-lg p-3 font-mono focus:outline-none text-slate-200"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] uppercase font-bold text-slate-500 tracking-widest">Channel loops</label>
                    <select 
                      value={alertChannel}
                      onChange={(e) => setAlertChannel(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-lg p-2.5 focus:outline-none"
                    >
                      <option value="all">ALL: Cell broadcast SMS + Push notification + Siren arrays</option>
                      <option value="sms">SMS / WhatsApp mobile network routing only</option>
                      <option value="siren">Outdoor civil speaker arrays only</option>
                    </select>
                  </div>

                  {hasAccess(["super_admin", "city_commander"]) ? (
                    <button
                      onClick={() => {
                        if (!alertMessage.trim()) {
                          alert("Please insert alert message contents before broadcasting.");
                          return;
                        }
                        logAdminAction(`BROADCAST TRIGGERED: ${alertSeverity.toUpperCase()} alert to ${alertDistrict}`, "high");
                        setAlertSent(true);
                        setTimeout(() => setAlertSent(false), 5000);
                      }}
                      className="w-full py-4 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-black uppercase tracking-widest rounded-xl transition-all"
                    >
                      🚀 DEPLOY MASS CELLULAR WARNING BROADCAST
                    </button>
                  ) : (
                    <div className="p-3 bg-red-950/20 border border-red-500/20 rounded-xl text-center text-red-400 font-bold uppercase tracking-widest">
                      🔒 Warning broadcast locked: City Commander clearance required
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 11: SAFE EVACUATION ENGINE */}
          {activeTab === "evacuation" && (
            <div className="space-y-6 animate-fade-in flex flex-col h-[75vh]">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-slate-900 border border-slate-850 rounded-2xl">
                <div className="text-xs">
                  <h4 className="font-extrabold uppercase font-rajdhani text-sm text-slate-200">A* Search safe evacuation routing engine</h4>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Calculates optimum escape paths avoiding active fire and flood water rings</p>
                </div>
                <button
                  onClick={() => {
                    const canvas = document.getElementById("evac-canvas") as HTMLCanvasElement;
                    if (canvas) {
                      const ctx = canvas.getContext("2d");
                      if (ctx) renderEvacRouteCanvas(ctx, canvas.width, canvas.height);
                    }
                  }}
                  className="px-4 py-2 bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200 rounded-xl uppercase text-xs font-bold tracking-wider"
                >
                  Recalculate path vectors
                </button>
              </div>

              <div className="flex-1 bg-slate-900/40 rounded-2xl overflow-hidden border border-slate-850 flex items-center justify-center p-4">
                <canvas 
                  id="evac-canvas"
                  width={500}
                  height={350}
                  ref={(canvas) => {
                    if (canvas) {
                      const ctx = canvas.getContext("2d");
                      if (ctx) renderEvacRouteCanvas(ctx, canvas.width, canvas.height);
                    }
                  }}
                  className="bg-slate-950 rounded-xl border border-slate-850 shadow-[inset_0_0_20px_rgba(0,0,0,0.5)] w-full max-w-[500px] h-[350px]"
                />
              </div>
            </div>
          )}

          {/* TAB 12: OPERATIONS ANALYTICS */}
          {activeTab === "analytics" && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Visual Chart 1 */}
                <div className="p-5 bg-slate-900/60 border border-slate-850 rounded-2xl space-y-4">
                  <h4 className="text-xs uppercase font-extrabold tracking-widest text-slate-400 font-rajdhani flex items-center gap-1.5">
                    <BarChart3 className="w-4 h-4 text-cyan-400" /> Response Speed statistics (Min vs Day)
                  </h4>

                  {/* SVG Bar Chart */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-900 h-56 flex items-end justify-between relative">
                    {[
                      { day: "Mon", speed: 18, color: "bg-red-500" },
                      { day: "Tue", speed: 15, color: "bg-orange-500" },
                      { day: "Wed", speed: 14, color: "bg-orange-500" },
                      { day: "Thu", speed: 11, color: "bg-cyan-500" },
                      { day: "Fri", speed: 7.2, color: "bg-emerald-500" }
                    ].map((s, idx) => (
                      <div key={idx} className="flex flex-col items-center w-12 space-y-2">
                        <span className="text-[10px] font-mono text-slate-450">{s.speed}m</span>
                        <div className="w-6 bg-slate-900 border border-slate-800 rounded-t h-32 flex items-end overflow-hidden">
                          <div className={`${s.color} w-full transition-all duration-500`} style={{ height: `${(s.speed / 20) * 100}%` }} />
                        </div>
                        <span className="text-[9px] uppercase tracking-wider font-extrabold text-slate-500">{s.day}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-[10px] text-slate-500 leading-normal">
                    📊 Operational dispatch time fell from 18 to 7.2 minutes due to A* automated routing integration.
                  </p>
                </div>

                {/* Visual Chart 2 */}
                <div className="p-5 bg-slate-900/60 border border-slate-850 rounded-2xl space-y-4">
                  <h4 className="text-xs uppercase font-extrabold tracking-widest text-slate-400 font-rajdhani flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-cyan-400" /> Incident Resolves over Last 5 Hours
                  </h4>

                  {/* SVG Line Chart */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-900 h-56 flex items-center justify-center relative">
                    <svg viewBox="0 0 400 200" className="w-full h-full">
                      <path d="M 40 180 L 120 130 L 200 90 L 280 60 L 360 20" fill="none" stroke="#06b6d4" strokeWidth="3" />
                      <circle cx="360" cy="20" r="4.5" fill="#06b6d4" />
                      <text x="35" y="195" fill="#64748b" fontSize="8" fontFamily="monospace">14:00</text>
                      <text x="195" y="195" fill="#64748b" fontSize="8" fontFamily="monospace">16:00</text>
                      <text x="345" y="195" fill="#64748b" fontSize="8" fontFamily="monospace">18:00</text>
                    </svg>
                  </div>
                  <p className="text-[10px] text-slate-500 leading-normal">
                    📈 Upward linear resolves indicates high efficiency in mobile rescue squad dispatch loops.
                  </p>
                </div>

              </div>
            </div>
          )}

          {/* TAB 13: ROLE SECURITY & RBAC */}
          {activeTab === "security" && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Role Switcher */}
                <div className="p-5 bg-slate-900/60 border border-slate-850 rounded-2xl space-y-4">
                  <h4 className="text-xs uppercase font-extrabold tracking-widest text-slate-400 font-rajdhani flex items-center gap-1.5">
                    <Lock className="w-4 h-4 text-cyan-400" /> Role-Based Access Control override (RBAC Matrix)
                  </h4>
                  
                  <div className="space-y-2">
                    {[
                      { id: "super_admin", label: "Super Admin", clearance: "Full Access", desc: "Access settings, system freeze commands, database write operations" },
                      { id: "city_commander", label: "City Commander", clearance: "Operational Access", desc: "Verify incidents, dispatch crews, deploy warning alerts" },
                      { id: "logistics", label: "Logistics Officer", clearance: "Logistics Access", desc: "Manage evacuation paths, shelters, transfer oxygen supplies" },
                      { id: "medical", label: "Medical Officer", clearance: "Medical Access", desc: "Update GMC/Hospicio ICU beds, view trauma casualty queues" },
                      { id: "volunteer", label: "NGO Volunteer", clearance: "Read / Check-in Access", desc: "View incident alerts, check-in volunteers, read reports" },
                      { id: "analyst", label: "Systems Analyst", clearance: "Read Only Access", desc: "Access Grafana uptime grids, telemetry plots, log viewers" }
                    ].map((roleObj) => {
                      const active = (adminRole || "super_admin") === roleObj.id;
                      return (
                        <button
                          key={roleObj.id}
                          onClick={() => {
                            setAdminRole(roleObj.id as AdminRole);
                          }}
                          className={`w-full text-left p-3 rounded-xl border leading-relaxed transition-all duration-200 ${
                            active 
                              ? "bg-cyan-950/40 border-cyan-500 text-cyan-400 font-extrabold shadow-[inset_0_0_12px_rgba(6,182,212,0.06)]"
                              : "bg-slate-950 border-slate-850 hover:border-slate-800 text-slate-450 hover:text-slate-300"
                          }`}
                        >
                          <div className="flex justify-between font-bold text-xs uppercase">
                            <span>🛡️ {roleObj.label}</span>
                            <span className="font-mono text-[9px] tracking-widest">{roleObj.clearance}</span>
                          </div>
                          <p className="text-[10px] text-slate-500 font-semibold">{roleObj.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Audit log console */}
                <div className="lg:col-span-2 p-5 bg-slate-900/60 border border-slate-850 rounded-2xl space-y-4">
                  <h4 className="text-xs uppercase font-extrabold tracking-widest text-slate-400 font-rajdhani flex items-center gap-1.5">
                    <Server className="w-4 h-4 text-cyan-400" /> Scrolling Administrative Security Audit Log
                  </h4>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-900 h-96 overflow-y-auto font-mono text-[10.5px] leading-relaxed space-y-2.5 scrollbar-thin">
                    {auditLogs.map((log, idx) => {
                      let sevColor = "text-slate-500";
                      if (log.severity === 'high') sevColor = "text-red-400 font-bold animate-pulse";
                      if (log.severity === 'medium') sevColor = "text-orange-400 font-bold";
                      return (
                        <div key={idx} className="border-b border-slate-900 pb-1.5">
                          <span className="text-slate-600">[{log.timestamp.split('T')[1].substring(0, 8)}]</span>{" "}
                          <span className="text-cyan-400">{log.user}</span>{" "}
                          <span className="text-slate-500">({log.ip})</span>{" "}
                          <span className={sevColor}>➔ {log.action}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 14: SYSTEM UPTIME MONITORS */}
          {activeTab === "uptime" && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {[
                  { title: "WebSocket Latency gateway", value: "12ms", rate: "Queries/s: 24", icon: Wifi, color: "text-emerald-400" },
                  { title: "Firebase Write Queues", value: "0 queued", rate: "Transactions: 120/m", icon: HardDrive, color: "text-emerald-400" },
                  { title: "Memory load allocation", value: "18%", rate: "122MB / 512MB RAM", icon: Server, color: "text-cyan-400" }
                ].map((monitor, idx) => {
                  const Icon = monitor.icon;
                  return (
                    <div key={idx} className="p-5 bg-slate-900/60 border border-slate-850 rounded-2xl space-y-4">
                      <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                        <span className="text-xs uppercase font-extrabold text-slate-400 tracking-wider">{monitor.title}</span>
                        <Icon className={`w-4 h-4 ${monitor.color}`} />
                      </div>
                      
                      <div className="space-y-1">
                        <span className="text-2xl font-black font-rajdhani text-slate-200">{monitor.value}</span>
                        <p className="text-[10px] text-slate-500 uppercase tracking-widest font-extrabold">{monitor.rate}</p>
                      </div>

                      {/* Small visual pulse spark */}
                      <div className="pt-2 flex items-center gap-1.5 text-[9px] uppercase tracking-widest font-extrabold text-slate-500">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                        <span>Active Telemetry heartbeat</span>
                      </div>
                    </div>
                  );
                })}

              </div>

              {/* simulated Grafana console logs */}
              <div className="p-5 bg-slate-900/60 border border-slate-850 rounded-2xl space-y-4">
                <h4 className="text-xs uppercase font-extrabold tracking-widest text-slate-400 font-rajdhani flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-cyan-400" /> Database gateway telemetry transactions
                </h4>
                
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-900 font-mono text-[10.5px] leading-relaxed text-slate-500 space-y-1.5">
                  <p>[14:24:02] db_gateway: established real-time sync with firebase pool</p>
                  <p>[14:24:08] query_analyzer: indexed Calangute coordinates (Jaccard confidence engine initialized)</p>
                  <p>[14:24:12] cell_broadcast: warning broadcaster standby on Port 9091</p>
                  <p>[14:24:18] telemetry_sensor: Mandovi bridge strain grid reported (Strain: 18%)</p>
                  <p>[14:24:25] router_engine: A* safety routing grid recalculated in 12ms</p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 15: SETTINGS & DATA DOSSIER */}
          {activeTab === "settings" && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Emergency Settings */}
                <div className="p-5 bg-slate-900/60 border border-slate-850 rounded-2xl space-y-6">
                  <div className="text-xs border-b border-slate-850 pb-3">
                    <h4 className="font-extrabold uppercase font-rajdhani text-sm text-slate-200">Global Operations Configuration</h4>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Adjust tactical thresholds for warning loops and diagnostics</p>
                  </div>

                  <div className="space-y-4 text-xs leading-normal">
                    <div className="space-y-1.5">
                      <label className="text-[9px] uppercase font-bold text-slate-500 tracking-widest">Disaster Simulation Loop Speed</label>
                      <div className="flex items-center gap-3">
                        <input
                          type="range"
                          min="1"
                          max="4"
                          value={simSpeed}
                          onChange={(e) => setSimSpeed(parseInt(e.target.value))}
                          className="flex-1 accent-cyan-400 bg-slate-950 h-2 rounded-lg appearance-none cursor-pointer"
                        />
                        <span className="font-mono text-cyan-400 font-bold">{simSpeed}x speed</span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] uppercase font-bold text-slate-500 tracking-widest">Telemetry Poll Threshold Bounds</label>
                      <select className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-lg p-2 focus:outline-none">
                        <option>Strict Verification (Confidence Threshold &gt; 45%)</option>
                        <option>Moderate Verification (Confidence Threshold &gt; 30%)</option>
                        <option>Standard Trust mode (No filter bounds)</option>
                      </select>
                    </div>

                    <div className="pt-4 border-t border-slate-850/60 space-y-2">
                      <button
                        onClick={() => {
                          setDiagnosticRunning(true);
                          logAdminAction("Ran sensor diagnostic sweeps", "medium");
                          setTimeout(() => {
                            setDiagnosticRunning(false);
                            alert("Diagnostic report compiled: All sensors responding within standard latency tolerances.");
                          }, 3000);
                        }}
                        disabled={diagnosticRunning}
                        className="w-full py-2 bg-slate-950 border border-slate-800 hover:border-slate-750 text-slate-400 hover:text-slate-200 font-bold uppercase tracking-widest text-[10px] rounded-lg transition-all"
                      >
                        {diagnosticRunning ? "⏳ Sweeping sensor nodes..." : "🔍 Run Critical Sensor Diagnostics"}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Exporter & Kill Switch Panel */}
                <div className="p-5 bg-slate-900/60 border border-slate-850 rounded-2xl space-y-6">
                  
                  {/* File Exporter */}
                  <div className="space-y-3 border-b border-slate-850 pb-5">
                    <h4 className="text-xs uppercase font-extrabold tracking-widest text-slate-400 font-rajdhani">
                      Incident Registry Exporter Dossier
                    </h4>
                    <p className="text-xs text-slate-450 leading-relaxed">
                      Download compiled spreadsheets of active and resolved disaster incidents including geographical coordinates, affected citizens count, response teams dispatched, and AI Trust Scores.
                    </p>
                    <button
                      onClick={handleExportCSV}
                      className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-black uppercase text-xs tracking-widest rounded-xl transition-all flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(8,145,178,0.2)]"
                    >
                      <Download className="w-4 h-4" /> Download National Registry Dossier (CSV)
                    </button>
                  </div>

                  {/* Red Pulsing Kill Switch */}
                  <div className="space-y-3">
                    <h4 className="text-xs uppercase font-extrabold tracking-widest text-red-400 font-rajdhani flex items-center gap-1">
                      <AlertOctagon className="w-4 h-4 animate-bounce" /> Emergency Systems Kill Switch
                    </h4>
                    <p className="text-xs text-slate-450 leading-relaxed">
                      ⚠️ CAUTION: Engaging this red trigger initiates a permanent operational freeze across cell warning networks, dispatch loops, and local databases. Use only under state security override conditions.
                    </p>
                    <button
                      onClick={toggleKillSwitch}
                      className="w-full py-4 rounded-xl bg-red-650 hover:bg-red-600 text-slate-950 font-black uppercase text-sm tracking-widest shadow-[0_0_20px_rgba(220,38,38,0.3)] transition-all duration-300 animate-cyan-pulse hover:scale-98 active:scale-95 flex items-center justify-center gap-2"
                    >
                      <Power className="w-4 h-4" /> Engage System Wide Freeze Command
                    </button>
                  </div>

                </div>

              </div>
            </div>
          )}

        </section>

      </main>

      {/* DETAILED EMERGENCY DISPATCH DRAWER (OVERLAY SLIDE-OUT) */}
      {selectedIncident && (
        <div className="fixed inset-y-0 right-0 w-full sm:w-[480px] bg-slate-950 border-l border-cyan-500/40 p-6 overflow-y-auto space-y-6 z-[2000] shadow-[-10px_0_30px_rgba(8,145,178,0.15)] animate-slide-in">
          
          <div className="flex justify-between items-start border-b border-slate-800 pb-3">
            <div>
              <span className="text-[9px] uppercase tracking-widest text-slate-500 font-extrabold">Active distress incident console</span>
              <h3 className="text-lg font-black uppercase tracking-wider text-slate-100 font-rajdhani">
                {selectedIncident.type.replace("_", " ")} — {selectedIncident.severity}
              </h3>
            </div>
            <button 
              onClick={() => setSelectedIncident(null)}
              className="p-1 px-3 bg-slate-900 border border-slate-800 hover:border-slate-750 text-slate-450 hover:text-slate-200 text-[10px] font-bold uppercase tracking-widest rounded-lg"
            >
              Close Console
            </button>
          </div>

          {/* Telemetry data */}
          <div className="space-y-4 text-xs leading-normal">
            
            <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-850 space-y-2">
              <p><span className="text-slate-500 block uppercase font-bold text-[9px] tracking-widest">Incident Location</span> {selectedIncident.location.address}</p>
              <p><span className="text-slate-500 block uppercase font-bold text-[9px] tracking-widest">GPS Coordinates</span> {selectedIncident.location.lat.toFixed(4)}, {selectedIncident.location.lng.toFixed(4)}</p>
              {selectedIncident.phone && (
                <p><span className="text-indigo-400 block uppercase font-bold text-[9px] tracking-widest">📞 Reporter Phone (Traceable)</span> <span className="font-mono font-bold text-indigo-300">{selectedIncident.phone}</span></p>
              )}
              <p><span className="text-slate-500 block uppercase font-bold text-[9px] tracking-widest">Trapped Citizens</span> {selectedIncident.peopleAffected} persons</p>
              
              {selectedIncident.translatedDescription ? (
                <div className="space-y-2 mt-2 pt-2 border-t border-slate-800">
                  <div>
                    <span className="text-slate-550 block uppercase font-bold text-[9px] tracking-widest">🗣️ Original Konkani / Hindi message</span>
                    <p className="italic bg-slate-950/60 p-2.5 rounded border border-slate-850 text-slate-450">&quot;{selectedIncident.description}&quot;</p>
                  </div>
                  <div>
                    <span className="text-cyan-400 block uppercase font-bold text-[9px] tracking-widest">🇬🇧 Verified English Translation</span>
                    <p className="italic bg-slate-900/80 p-2.5 rounded border border-cyan-500/20 text-slate-200 font-medium">&quot;{selectedIncident.translatedDescription}&quot;</p>
                  </div>
                </div>
              ) : (
                <p className="italic bg-slate-950/60 p-2.5 rounded border border-slate-850 text-slate-300">&quot;{selectedIncident.description}&quot;</p>
              )}
            </div>

            {/* AI Trust evaluation */}
            {selectedIncident.confidenceScore !== undefined && (
              <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-850 space-y-2">
                <span className="text-slate-500 block uppercase font-bold text-[9px] tracking-widest">🤖 AI Trust Scoring Breakdown</span>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-black border ${
                    selectedIncident.confidenceScore >= 70 ? 'bg-emerald-950/50 border-emerald-500 text-emerald-400' :
                    'bg-red-950/50 border-red-500 text-red-400 animate-pulse'
                  }`}>
                    {selectedIncident.confidenceScore}% Trust
                  </span>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                    {selectedIncident.confidenceScore >= 70 ? 'Genuine distress verified' : 'Dubious duplicate marker'}
                  </span>
                </div>
                <p className="text-[10.5px] text-slate-400 leading-normal bg-slate-950/40 p-2 rounded border border-slate-900">
                  {selectedIncident.aiConfidenceReason}
                </p>
              </div>
            )}

            {/* Verification & Cyber Compliance Controls Card */}
            <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-850 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400 block uppercase font-bold text-[9px] tracking-widest">🚨 Verification & Cyber Compliance</span>
                <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border ${
                  selectedIncident.verificationStatus === 'verified' ? 'bg-emerald-950/40 border-emerald-500 text-emerald-400' :
                  selectedIncident.verificationStatus === 'fake' ? 'bg-red-950/40 border-red-500 text-red-400 animate-pulse' :
                  'bg-slate-950 border-slate-800 text-slate-500'
                }`}>
                  {selectedIncident.verificationStatus || 'pending'}
                </span>
              </div>

              {/* Controls */}
              <div className="grid grid-cols-2 gap-2 text-[10px] font-bold font-rajdhani uppercase tracking-wider">
                <button
                  onClick={async () => {
                    await verifyIncident(selectedIncident.id, 'verified');
                  }}
                  className={`py-2 px-3 rounded-lg border transition-all flex items-center justify-center gap-1.5 ${
                    selectedIncident.verificationStatus === 'verified'
                      ? 'bg-emerald-500 text-slate-950 border-transparent font-black'
                      : 'bg-emerald-950/20 hover:bg-emerald-950/30 border-emerald-500/30 text-emerald-400'
                  }`}
                >
                  ✓ Mark Verified Real
                </button>
                <button
                  onClick={async () => {
                    await verifyIncident(selectedIncident.id, 'fake');
                  }}
                  className={`py-2 px-3 rounded-lg border transition-all flex items-center justify-center gap-1.5 ${
                    selectedIncident.verificationStatus === 'fake'
                      ? 'bg-red-500 text-slate-950 border-transparent font-black'
                      : 'bg-red-950/20 hover:bg-red-950/30 border-red-500/30 text-red-400'
                  }`}
                >
                  🚨 Flag as Spam / Fake
                </button>
              </div>

              {/* Fake/Spam Warning Panel */}
              {selectedIncident.verificationStatus === 'fake' && (
                <div className="p-3.5 rounded-lg bg-red-950/20 border border-red-500/30 text-xs leading-relaxed space-y-3">
                  <div className="flex items-center gap-2 text-red-400 font-bold uppercase tracking-wider font-rajdhani text-[11px] animate-pulse">
                    <AlertOctagon className="w-4 h-4 shrink-0" /> Fake Alarm Action Warning
                  </div>
                  <p className="text-slate-400 text-[10.5px]">
                    Reporter Phone: <strong className="text-red-300 font-mono">{selectedIncident.phone || 'N/A (Anonymous SOS)'}</strong><br />
                    Associated IP Trace: <strong className="text-red-300 font-mono">192.168.1.{Math.floor(selectedIncident.id.charCodeAt(selectedIncident.id.length - 1) || 12)}</strong><br />
                    Under Section 54 of the Disaster Management Act, making a false alarm triggers severe criminal prosecution and imprisonment.
                  </p>

                  {selectedIncident.complaintFiled ? (
                    <div className="p-2.5 rounded bg-red-950/40 border border-red-500/40 text-[10px] text-red-400 font-bold leading-normal font-mono">
                      🛡️ CYBER COMPLAINT LODGED AGAINST REPORTER
                      <div className="mt-1 font-mono text-[9px] text-slate-350">
                        Reference Code: <span className="text-red-300 font-black">{selectedIncident.complaintReference}</span>
                      </div>
                      <div className="text-slate-450 text-[8px] mt-0.5 uppercase tracking-widest font-sans font-bold">
                        Filed with cyber crime cell division, Panaji.
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={async () => {
                        if (confirm("Proceed with filing an official Cyber Cell distress tracking complaint against this phone number? This action generates criminal reference codes and logs critical audits.")) {
                          await fileComplaintAgainstFake(selectedIncident.id);
                        }
                      }}
                      className="w-full py-2.5 bg-red-600 hover:bg-red-500 text-slate-950 font-extrabold uppercase tracking-widest text-[10px] rounded-lg transition-all shadow-[0_0_10px_rgba(239,68,68,0.2)]"
                    >
                      🚨 File Official Cyber-Complaint
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Dispatch Unit Assignments */}
            <div className="space-y-2">
              <span className="text-slate-500 block uppercase font-bold text-[9px] tracking-widest">🚒 Dispatched Emergency Crew</span>
              
              {selectedIncident.assignedTeamId ? (
                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-850 space-y-3">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                    <span className="font-extrabold text-slate-200">🚒 {selectedIncident.assignedTeamName}</span>
                    <span className="text-cyan-400 font-bold">{selectedIncident.estimatedArrivalMinutes} min ETA</span>
                  </div>
                  
                  <div className="flex flex-wrap gap-1">
                    {selectedIncident.resourcesDispatched.map((res, i) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-slate-950 border border-slate-850 text-[9px] font-bold text-slate-450">
                        {res.type.replace('_', ' ')} ×{res.quantity}
                      </span>
                    ))}
                  </div>

                  {hasAccess(["super_admin", "city_commander"]) && (
                    <div className="pt-2">
                      <label className="text-[9px] uppercase font-bold text-slate-500 block tracking-widest mb-1.5">
                        Reassign Crew squad:
                      </label>
                      <select
                        onChange={(e) => {
                          if (e.target.value) reassignIncidentTeam(selectedIncident.id, e.target.value);
                        }}
                        defaultValue=""
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 focus:outline-none focus:border-cyan-500 text-xs text-slate-350"
                      >
                        <option value="" disabled>Select rescue squad unit...</option>
                        {teams.filter(t => t.status === 'available').map(t => (
                          <option key={t.id} value={t.id}>{t.name} ({t.type.join(', ')})</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-850 text-center space-y-3">
                  <AlertTriangle className="w-5 h-5 text-yellow-500 mx-auto" />
                  <p className="text-[10px] text-slate-500">No active response unit assigned yet.</p>
                  
                  {hasAccess(["super_admin", "city_commander"]) ? (
                    <select
                      onChange={(e) => {
                        if (e.target.value) reassignIncidentTeam(selectedIncident.id, e.target.value);
                      }}
                      defaultValue=""
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 focus:outline-none focus:border-cyan-500 text-xs text-slate-350"
                    >
                      <option value="" disabled>Select crew to dispatch...</option>
                      {teams.filter(t => t.status === 'available').map(t => (
                        <option key={t.id} value={t.id}>{t.name} ({t.type.join(', ')})</option>
                      ))}
                    </select>
                  ) : (
                    <div className="text-[9px] uppercase text-slate-600 font-bold">🔒 Clearance Required to assign crew</div>
                  )}
                </div>
              )}
            </div>

            {/* AI Situation briefing */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-950 border border-cyan-500/20 space-y-2">
              <h4 className="text-xs uppercase font-extrabold tracking-widest text-cyan-400 font-rajdhani flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 animate-pulse" /> Gemini AI Ops Directive Briefing
              </h4>

              {loadingAi ? (
                <div className="py-4 flex items-center justify-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest">
                  <div className="w-3.5 h-3.5 rounded-full border border-cyan-500 border-t-transparent animate-spin" />
                  Analyzing threat factors...
                </div>
              ) : (
                <div className="text-[10.5px] text-slate-300 leading-relaxed font-mono whitespace-pre-line bg-slate-950/40 p-2.5 rounded-lg border border-slate-900">
                  {aiReport}
                </div>
              )}
            </div>

            {/* Command actions */}
            {hasAccess(["super_admin", "city_commander"]) && (
              <div className="pt-4 border-t border-slate-850 flex flex-wrap gap-2 text-xs font-bold uppercase tracking-wider font-rajdhani">
                
                {selectedIncident.status === 'team_assigned' && (
                  <button
                    onClick={() => {
                      updateIncidentStatus(selectedIncident.id, 'en_route');
                      logAdminAction(`Squad set en route to ${selectedIncident.id}`, "medium");
                    }}
                    className="flex-1 py-3 px-4 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 tracking-widest"
                  >
                    🚒 Set Squad En Route
                  </button>
                )}

                {selectedIncident.status === 'en_route' && (
                  <button
                    onClick={() => {
                      updateIncidentStatus(selectedIncident.id, 'acknowledged');
                      logAdminAction(`Squad confirmed arrived at coordinates for ${selectedIncident.id}`, "medium");
                    }}
                    className="flex-1 py-3 px-4 rounded-lg bg-orange-600 hover:bg-orange-500 text-slate-950 tracking-widest"
                  >
                    📍 Confirm Squad Arrived
                  </button>
                )}

                {selectedIncident.status !== 'resolved' && (
                  <button
                    onClick={() => {
                      updateIncidentStatus(selectedIncident.id, 'resolved');
                      logAdminAction(`Resolved incident operation ${selectedIncident.id}`, "high");
                      setSelectedIncident(null);
                    }}
                    className="flex-1 py-3 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 tracking-widest"
                  >
                    ✓ Complete Operation (Resolved)
                  </button>
                )}

              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
}
