"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "../../../store/useAppStore";
import { HardHat, Phone, MapPin, ChevronLeft, Wifi, AlertTriangle } from "lucide-react";

export default function TeamsManagement() {
  const router = useRouter();
  const { initConnectionSync, teams } = useAppStore();

  useEffect(() => {
    const unsub = initConnectionSync();
    return () => {
      if (unsub) unsub();
    };
  }, [initConnectionSync]);

  return (
    <div className="flex-1 flex flex-col bg-slate-950 text-slate-100 font-inter min-h-screen">
      
      {/* HEADER */}
      <header className="flex items-center justify-between p-4 bg-slate-900 border-b border-slate-800">
        
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push("/admin")}
            className="p-2 rounded-lg bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200 transition-all flex items-center justify-center gap-1 text-xs uppercase font-bold font-rajdhani"
          >
            <ChevronLeft className="w-4 h-4" /> Ops Center
          </button>
          
          <div className="flex items-center gap-2">
            <HardHat className="w-6 h-6 text-active-cyan" />
            <h1 className="font-rajdhani font-black text-2xl uppercase tracking-wider">
              RESCUE UNIT REGISTRY
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold tracking-widest border uppercase bg-slate-950 border-slate-800 text-slate-400">
          <Wifi className="w-3.5 h-3.5" /> telemetry active
        </div>

      </header>

      {/* REGISTRY CONTENT */}
      <main className="flex-1 max-w-6xl mx-auto w-full p-4 sm:p-6 space-y-6">
        
        <div className="space-y-1">
          <h2 className="text-xl font-extrabold uppercase font-rajdhani text-slate-200">
            Goa Disaster Response Squad Units
          </h2>
          <p className="text-xs text-slate-400">
            Current deployment profiles, active telemetry, specializations, and loadouts for 8 rescue hubs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {teams.map((team) => {
            const isDispatched = team.status === 'dispatched';
            
            return (
              <div 
                key={team.id}
                className={`p-5 rounded-2xl border bg-slate-900/40 space-y-4 transition-all duration-300 ${
                  isDispatched 
                    ? 'border-active-cyan/40 hover:border-active-cyan shadow-[0_0_15px_rgba(8,145,178,0.05)]' 
                    : 'border-slate-900 hover:border-slate-850 hover:bg-slate-900/60'
                }`}
              >
                {/* Header */}
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <span className="text-2xl">🚒</span>
                    <h3 className="text-base font-extrabold uppercase font-rajdhani tracking-wide text-slate-100 leading-snug">
                      {team.name}
                    </h3>
                  </div>
                  
                  <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold border uppercase ${
                    isDispatched 
                      ? 'bg-active-cyan/20 border-active-cyan/40 text-active-cyan animate-pulse' 
                      : 'bg-emerald-950/20 border-emerald-500/40 text-emerald-400'
                  }`}>
                    {team.status}
                  </span>
                </div>

                {/* Logistics Info */}
                <div className="space-y-2 text-xs py-3 border-y border-slate-900">
                  <p className="flex items-start gap-1.5 leading-relaxed">
                    <MapPin className="w-4 h-4 text-warning-amber shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-slate-400 block text-[9px] uppercase font-bold tracking-widest">Base Hub Location</strong>
                      {team.currentLocation.address}
                    </span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Phone className="w-4 h-4 text-emerald-400" />
                    <span>
                      <strong className="text-slate-400 block text-[9px] uppercase font-bold tracking-widest">Radio Dispatch</strong>
                      <a href={`tel:${team.contactNumber}`} className="hover:underline font-bold text-slate-200">{team.contactNumber}</a>
                    </span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <HardHat className="w-4 h-4 text-slate-400" />
                    <span>
                      <strong className="text-slate-400 block text-[9px] uppercase font-bold tracking-widest">Active Crew Headcount</strong>
                      <span className="font-bold text-slate-200">{team.members} Registered Responders</span>
                    </span>
                  </p>
                </div>

                {/* Specialties */}
                <div>
                  <h4 className="text-[9px] uppercase font-black text-slate-500 tracking-widest mb-1.5">
                    Unit Specializations
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {team.type.map((t, idx) => (
                      <span 
                        key={idx} 
                        className="px-2 py-0.5 rounded-md bg-slate-950 border border-slate-850 text-[10px] uppercase font-bold text-slate-350 tracking-wider"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Resources */}
                <div>
                  <h4 className="text-[9px] uppercase font-black text-slate-500 tracking-widest mb-1.5">
                    Available Truck Inventory
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {team.resources.map((res, idx) => (
                      <span 
                        key={idx} 
                        className="px-2 py-0.5 rounded bg-slate-950 border border-slate-900 text-[10px] font-medium text-slate-400"
                      >
                        {res.type.replace('_', ' ')} ×{res.quantity}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Active Incident status linking */}
                {isDispatched && team.activeIncidentId && (
                  <div className="p-3 bg-active-cyan/5 rounded-xl border border-active-cyan/20 flex items-center justify-between text-xs font-rajdhani">
                    <div className="flex items-center gap-2 text-active-cyan font-bold">
                      <AlertTriangle className="w-4 h-4 animate-pulse" />
                      <span>ONGOING DISPATCH TASK</span>
                    </div>
                    <button
                      onClick={() => router.push(`/admin`)}
                      className="px-2 py-1 rounded bg-active-cyan hover:bg-cyan-500 text-slate-950 text-[10px] font-black uppercase tracking-wider"
                    >
                      Track Job
                    </button>
                  </div>
                )}

              </div>
            );
          })}
        </div>

      </main>
    </div>
  );
}
