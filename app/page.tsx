"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "../store/useAppStore";
import { ShieldAlert, Lock, AlertTriangle, KeyRound } from "lucide-react";

export default function Home() {
  const router = useRouter();
  const { initConnectionSync, incidents, teams } = useAppStore();
  const [isAdminFormOpen, setIsAdminFormOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // Start listeners
  useEffect(() => {
    const unsub = initConnectionSync();
    return () => {
      if (unsub) unsub();
    };
  }, [initConnectionSync]);

  const handleAdminAccess = (e?: React.FormEvent | React.MouseEvent) => {
    if (e) e.preventDefault();
    if (password === "resqnet2024") {
      router.push("/admin");
    } else {
      setError("AUTHENTICATION FAILED: INVALID SECURITY CREDENTIALS");
      setPassword("");
      setTimeout(() => setError(""), 3000);
    }
  };

  return (
    <div className="relative flex-1 flex flex-col justify-between p-6 sm:p-12 min-h-screen bg-slate-950 overflow-hidden">
      {/* Animated subtle grid pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-40 pointer-events-none" />

      {/* Pulsing red/cyan ambient lighting dots */}
      <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-emergency-red/10 blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-active-cyan/10 blur-[120px] pointer-events-none" />

      {/* HEADER LOGO */}
      <div className="relative z-10 flex flex-col items-center mt-12 text-center">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-emergency-red/20 rounded-xl border border-emergency-red/50 animate-emergency-pulse">
            <ShieldAlert className="w-8 h-8 text-emergency-red" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-black uppercase text-slate-100 tracking-wider">
            RESQNET <span className="text-emergency-red">AI</span>
          </h1>
        </div>
        <p className="mt-3 text-slate-400 font-medium max-w-md text-sm sm:text-base">
          Goa Emergency Dispatch & Precautions Network
        </p>

        {/* Heartbeat Telemetry line */}
        <div className="relative mt-6 w-64 h-8 flex items-center justify-center opacity-60">
          <svg className="w-full h-full stroke-emergency-red stroke-[2.5] fill-none" viewBox="0 0 100 20">
            <path d="M 0,10 L 35,10 L 40,3 L 45,17 L 50,10 L 53,10 L 56,5 L 59,15 L 62,10 L 100,10" className="path" />
          </svg>
          <style jsx>{`
            .path {
              stroke-dasharray: 100;
              animation: dash 2.5s linear infinite;
            }
            @keyframes dash {
              to {
                stroke-dashoffset: -200;
              }
            }
          `}</style>
        </div>
        <p className="text-[10px] tracking-[0.2em] uppercase font-bold text-emergency-red mt-1 animate-pulse">
          ⚡ telemetry feed active ⚡
        </p>
      </div>

      {/* TWO ENORMOUS CARDS */}
      <div className="relative z-10 max-w-5xl mx-auto w-full my-12 grid grid-cols-1 md:grid-cols-2 gap-8 px-4">
        
        {/* CITIZEN PORTAL */}
        <div 
          onClick={() => router.push("/user")}
          id="btn-citizen-enter"
          className="group relative cursor-pointer flex flex-col justify-between p-8 min-h-[320px] rounded-2xl border border-warning-amber/30 bg-slate-900/60 backdrop-blur-md transition-all duration-300 hover:border-warning-amber hover:shadow-[0_0_30px_rgba(217,119,6,0.15)] overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-warning-amber/20 to-transparent rounded-bl-3xl opacity-50 group-hover:scale-110 transition-all" />
          
          <div>
            <div className="flex items-center justify-between">
              <span className="text-4xl select-none">👤</span>
              <span className="text-xs px-3 py-1 uppercase rounded-full font-bold bg-warning-amber/20 border border-warning-amber/30 text-warning-amber">
                Distress Portal
              </span>
            </div>
            <h2 className="mt-8 text-3xl font-extrabold uppercase tracking-wide text-slate-100 font-rajdhani">
              I Need Help
            </h2>
            <ul className="mt-4 space-y-2 text-slate-400 text-sm">
              <li className="flex items-center gap-2">🚨 Report Active Natural/Urban Disasters</li>
              <li className="flex items-center gap-2">🚒 Immediate GPS Location Rescue Routing</li>
              <li className="flex items-center gap-2">🧠 AI Precautions Engine & Missing Registry</li>
            </ul>
          </div>
          
          <button 
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              router.push("/user");
            }}
            className="mt-8 w-full py-4 text-center font-bold tracking-wider uppercase rounded-xl bg-gradient-to-r from-warning-amber to-orange-600 hover:from-warning-amber hover:to-orange-500 text-slate-950 transition-all shadow-[0_4px_12px_rgba(217,119,6,0.3)]"
          >
            Enter as Citizen
          </button>
        </div>

        {/* RESPONDER PORTAL */}
        <div 
          className="group relative flex flex-col justify-between p-8 min-h-[320px] rounded-2xl border border-active-cyan/30 bg-slate-900/60 backdrop-blur-md transition-all duration-300 hover:border-active-cyan hover:shadow-[0_0_30px_rgba(8,145,178,0.15)] overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-active-cyan/20 to-transparent rounded-bl-3xl opacity-50 group-hover:scale-110 transition-all" />
          
          <div>
            <div className="flex items-center justify-between">
              <span className="text-4xl select-none">🛡️</span>
              <span className="text-xs px-3 py-1 uppercase rounded-full font-bold bg-active-cyan/20 border border-active-cyan/30 text-active-cyan">
                Operations Center
              </span>
            </div>
            <h2 className="mt-8 text-3xl font-extrabold uppercase tracking-wide text-slate-100 font-rajdhani">
              Responder / Admin
            </h2>
            
            {!isAdminFormOpen ? (
              <ul className="mt-4 space-y-2 text-slate-400 text-sm">
                <li className="flex items-center gap-2">🚒 Real-time Live Dispatch & Map Tracking</li>
                <li className="flex items-center gap-2">📊 Interactive Operations Control Panels</li>
                <li className="flex items-center gap-2">⚡ Multi-squad coordination & resource seeds</li>
              </ul>
            ) : (
              <form onSubmit={handleAdminAccess} className="mt-4 space-y-3">
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-active-cyan" />
                  </span>
                  <input
                    type="password"
                    id="admin-password-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter Security Authorization Passphrase"
                    className="w-full pl-9 pr-4 py-3 bg-slate-950/80 border border-active-cyan/40 rounded-lg text-slate-100 placeholder-slate-500 text-xs focus:ring-1 focus:ring-active-cyan focus:border-active-cyan focus:outline-none"
                    autoFocus
                  />
                </div>
                {error && (
                  <p className="text-[10px] text-emergency-red font-bold flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> {error}
                  </p>
                )}
              </form>
            )}
          </div>

          {!isAdminFormOpen ? (
            <button 
              id="btn-admin-gate"
              type="button"
              onClick={() => setIsAdminFormOpen(true)}
              className="mt-8 w-full py-4 text-center font-bold tracking-wider uppercase rounded-xl bg-gradient-to-r from-active-cyan to-blue-600 hover:from-active-cyan hover:to-blue-500 text-slate-950 transition-all shadow-[0_4px_12px_rgba(8,145,178,0.3)] flex items-center justify-center gap-2"
            >
              <KeyRound className="w-4 h-4" /> Enter Operations
            </button>
          ) : (
            <div className="mt-8 flex gap-2">
              <button 
                type="button"
                onClick={() => {
                  setIsAdminFormOpen(false);
                  setPassword("");
                  setError("");
                }}
                className="w-1/3 py-4 text-center font-bold tracking-wider uppercase rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 transition-all border border-slate-700 text-xs"
              >
                Back
              </button>
              <button 
                id="btn-admin-submit"
                type="button"
                onClick={(e) => handleAdminAccess(e)}
                className="w-2/3 py-4 text-center font-bold tracking-wider uppercase rounded-xl bg-gradient-to-r from-active-cyan to-blue-600 hover:from-active-cyan hover:to-blue-500 text-slate-950 transition-all shadow-[0_4px_12px_rgba(8,145,178,0.3)] text-xs"
              >
                Verify & Enter
              </button>
            </div>
          )}
        </div>

      </div>

      {/* STATS TICKER FOOTER */}
      <div className="relative z-10 w-full max-w-6xl mx-auto py-4 bg-slate-900/40 backdrop-blur-sm border-y border-slate-800 rounded-lg flex items-center justify-center overflow-hidden">
        <div className="whitespace-nowrap flex items-center gap-12 text-xs font-bold tracking-widest text-slate-400 uppercase font-rajdhani">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emergency-red animate-ping" />
            <span className="text-slate-100">{incidents.filter(i => i.status !== 'resolved').length || 7}</span> Active Incidents in Goa
          </div>
          <div>•</div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-active-cyan animate-ping" />
            <span className="text-slate-100">{teams.filter(t => t.status === 'dispatched').length || 4}</span> Response Teams Deployed
          </div>
          <div>•</div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-safe-green animate-ping" />
            <span className="text-slate-100">{incidents.filter(i => i.status === 'resolved').length || 23}</span> Saved Operations Resolved
          </div>
          <div>•</div>
          <div className="text-active-cyan">
            8 Municipal Fire & Rescue Hubs Connected
          </div>
        </div>
      </div>
    </div>
  );
}
