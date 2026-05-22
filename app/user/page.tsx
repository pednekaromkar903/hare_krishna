"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "../../store/useAppStore";
import { AlertTriangle, AlertOctagon, Phone, ShieldAlert, ArrowRight, Activity, Wifi, Users, Info, X } from "lucide-react";
import { INDIA_GOA_DISASTERS } from "../../constants/disasters";
import { DisasterType } from "../../types";

export default function UserHome() {
  const router = useRouter();
  const { triggerSOS, isOnline } = useAppStore();
  const [isSubmittingSOS, setIsSubmittingSOS] = useState(false);
  const [sosStatus, setSosStatus] = useState("");

  // SOS State
  const [isSosSelectorOpen, setIsSosSelectorOpen] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [phoneError, setPhoneError] = useState("");

  const handleSOS = async (disasterType: DisasterType) => {
    if (!phoneNumber.trim() || phoneNumber.trim().length < 10) {
      setPhoneError("VALID PHONE NUMBER REQUIRED: Please enter a 10-digit mobile number to receive rescue alerts.");
      setIsSosSelectorOpen(true);
      return;
    }

    setIsSubmittingSOS(true);
    setSosStatus("DETECTING GPS COORDINATES...");
    
    // Attempt Geolocation first
    const location = {
      lat: 15.5449, // Calangute Default
      lng: 73.7551,
      address: "Calangute, North Goa",
      village: "Calangute",
      district: "North Goa",
      state: "Goa",
      country: "India",
      pincode: "403516"
    };

    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 5000
          });
        });
        
        location.lat = pos.coords.latitude;
        location.lng = pos.coords.longitude;
        location.address = `GPS Coordinates (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`;
        setSosStatus("ROUTING SQUAD SENSORS...");
      } catch {
        console.warn("Geolocation timed out or denied, using Goan default fallback coordinates.");
      }
    }

    try {
      setSosStatus("ESTABLISHING INCIDENT LINK...");
      // Trigger instant SOS with custom disaster type and phone number
      const incidentId = await triggerSOS(location, disasterType, phoneNumber.trim());
      setSosStatus("CONNECTED! DISPATCH ROUTED!");
      
      // Short delay for user to feel the secure link establish
      setTimeout(() => {
        router.push(`/user/report/status?incidentId=${incidentId}&sos=true`);
      }, 1000);
    } catch (e) {
      console.error(e);
      setSosStatus("FALLING BACK TO LOCAL QUEUE...");
      setIsSubmittingSOS(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between p-4 sm:p-8 bg-slate-950 text-slate-100 font-inter min-h-screen">
      
      {/* HEADER SECTION */}
      <header className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => router.push("/")}>
          <ShieldAlert className="w-6 h-6 text-warning-amber" />
          <span className="font-rajdhani font-black text-xl uppercase tracking-wider">
            RESQNET <span className="text-warning-amber">AI</span>
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Connection status badge */}
          <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold tracking-widest border uppercase ${
            isOnline 
              ? 'bg-safe-green/20 border-safe-green/40 text-safe-green' 
              : 'bg-warning-amber/20 border-warning-amber/40 text-warning-amber'
          }`}>
            <Wifi className="w-3.5 h-3.5" />
            {isOnline ? 'Online' : 'Offline Mode'}
          </div>
        </div>
      </header>

      {/* CORE ACTION MODULE */}
      <main className="flex-1 flex flex-col justify-center max-w-lg mx-auto w-full py-8 space-y-8">
        
        <div className="text-center space-y-2">
          <p className="text-xs uppercase font-extrabold tracking-[0.2em] text-warning-amber flex items-center justify-center gap-2">
            <Activity className="w-4 h-4 animate-pulse" /> Emergency Lifeline System
          </p>
          <h2 className="text-3xl font-black uppercase text-slate-100 font-rajdhani">
            Do You Need Assistance?
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm">
            Select an action below. In life-threatening emergencies, tap the red SOS button immediately.
          </p>
        </div>

        {/* REPORT A DISASTER CARD */}
        <div 
          onClick={() => router.push("/user/report")}
          id="btn-report-disaster"
          className="group relative cursor-pointer flex items-center justify-between p-6 rounded-2xl border border-slate-800 bg-slate-900/40 hover:bg-slate-900/80 hover:border-warning-amber/50 transition-all duration-300 shadow-lg min-h-[110px]"
        >
          <div className="flex items-start gap-4">
            <div className="p-3 bg-warning-amber/10 rounded-xl border border-warning-amber/20 group-hover:bg-warning-amber/20 transition-all">
              <AlertTriangle className="w-7 h-7 text-warning-amber" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-100 uppercase tracking-wide font-rajdhani">
                Report a Disaster
              </h3>
              <p className="mt-1 text-xs text-slate-400 max-w-[280px]">
                Report flooding, fires, accidents, tree falls, or structural risks. Get matching rescue squads routed.
              </p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-warning-amber group-hover:translate-x-1 transition-all" />
        </div>

        {/* MISSING PERSONS REGISTRY CARD */}
        <div 
          onClick={() => router.push("/missing-persons")}
          id="btn-user-missing-persons"
          className="group relative cursor-pointer flex items-center justify-between p-6 rounded-2xl border border-slate-800 bg-slate-900/40 hover:bg-slate-900/80 hover:border-safe-green/50 transition-all duration-300 shadow-lg min-h-[110px]"
        >
          <div className="flex items-start gap-4">
            <div className="p-3 bg-safe-green/10 rounded-xl border border-safe-green/20 group-hover:bg-safe-green/20 transition-all">
              <Users className="w-7 h-7 text-safe-green" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-100 uppercase tracking-wide font-rajdhani">
                Missing Persons Registry
              </h3>
              <p className="mt-1 text-xs text-slate-400 max-w-[280px]">
                Search for missing family members or file a report. Features fuzzy AI search matching based on observed features.
              </p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-safe-green group-hover:translate-x-1 transition-all" />
        </div>

        {/* ONE-TAP EMERGENCY SOS CARD */}
        <div 
          onClick={!isSubmittingSOS ? () => setIsSosSelectorOpen(true) : undefined}
          id="btn-sos-trigger"
          className={`group relative cursor-pointer p-8 rounded-3xl border ${
            isSubmittingSOS 
              ? 'border-emergency-red/80 bg-emergency-red/20' 
              : 'border-emergency-red/40 bg-gradient-to-b from-emergency-red/10 to-slate-900/60 hover:border-emergency-red hover:shadow-[0_0_40px_rgba(220,38,38,0.25)]'
          } transition-all duration-300 text-center flex flex-col items-center space-y-4`}
        >
          <div className={`p-6 rounded-full ${
            isSubmittingSOS 
              ? 'bg-emergency-red animate-ping' 
              : 'bg-emergency-red/20 border border-emergency-red/50 group-hover:bg-emergency-red/40 animate-emergency-pulse'
          } transition-all`}>
            <AlertOctagon className="w-12 h-12 text-emergency-red group-hover:scale-110 transition-all" />
          </div>
          
          <div className="space-y-1">
            <h3 className="text-2xl font-black uppercase text-slate-100 tracking-wider font-rajdhani">
              {isSubmittingSOS ? 'SOS DISTRESS CALL ACTIVE' : 'EMERGENCY SOS'}
            </h3>
            <p className="text-xs text-slate-400 uppercase font-extrabold tracking-widest text-emergency-red">
              {isSubmittingSOS ? sosStatus : 'LIFE-THREATENING DANGER — TAP NOW'}
            </p>
          </div>
          
          <p className="text-xs text-slate-500 max-w-[320px]">
            Tapping sends your immediate satellite GPS location, creates a critical incident priority tier, and routes the closest fire, flood, or medical unit.
          </p>
        </div>

      </main>

      {/* QUICK EMERGENCY DIALER DIRECT LINKS */}
      <footer className="w-full max-w-lg mx-auto bg-slate-900/30 border border-slate-800 rounded-xl p-4 space-y-3">
        <p className="text-[10px] uppercase font-bold tracking-widest text-slate-400 text-center flex items-center justify-center gap-1.5">
          <Phone className="w-3.5 h-3.5 text-emergency-red" /> Direct Indian Helpline Access Links
        </p>
        
        <div className="grid grid-cols-2 gap-2 text-xs font-bold uppercase font-rajdhani">
          <a 
            href="tel:100" 
            className="flex items-center justify-between p-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-slate-700 hover:bg-slate-900 transition-all"
          >
            <span>👮 Police Help</span>
            <span className="text-emergency-red font-extrabold text-sm">100</span>
          </a>
          <a 
            href="tel:101" 
            className="flex items-center justify-between p-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-slate-700 hover:bg-slate-900 transition-all"
          >
            <span>🚒 Fire Brigade</span>
            <span className="text-emergency-red font-extrabold text-sm">101</span>
          </a>
          <a 
            href="tel:108" 
            className="flex items-center justify-between p-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-slate-700 hover:bg-slate-900 transition-all"
          >
            <span>🚑 Ambulance</span>
            <span className="text-emergency-red font-extrabold text-sm">108</span>
          </a>
          <a 
            href="tel:1078" 
            className="flex items-center justify-between p-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-slate-700 hover:bg-slate-900 transition-all"
          >
            <span>🛡️ NDRF Relief</span>
            <span className="text-emergency-red font-extrabold text-sm">1078</span>
          </a>
        </div>
      </footer>

      {/* TACTICAL EMERGENCY SOS SELECTOR MODAL */}
      {isSosSelectorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-slate-900 border-2 border-emergency-red/50 rounded-3xl p-6 sm:p-8 flex flex-col gap-6 shadow-[0_0_50px_rgba(220,38,38,0.3)] animate-in fade-in zoom-in-95 duration-200">
            
            {/* Close button */}
            <button
              onClick={() => setIsSosSelectorOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200 z-10 transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-2 border-b border-slate-800 pb-4">
              <div className="w-12 h-12 bg-emergency-red/10 border border-emergency-red/30 rounded-full flex items-center justify-center mx-auto text-emergency-red animate-pulse">
                <AlertOctagon className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-black uppercase text-slate-100 font-rajdhani tracking-wider">
                🚨 SELECT EMERGENCY TYPE
              </h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Tap the specific disaster option below. Your satellite coordinates will immediately broadcast, dispatching the matching specialized rescue division.
              </p>
            </div>

            {/* Phone Number Input Section */}
            <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-2xl space-y-3">
              <label className="text-xs uppercase font-extrabold tracking-widest text-slate-350 flex items-center justify-between">
                <span>📱 REPORTER MOBILE NUMBER (REQUIRED FOR SMS NOTIFICATION)</span>
                <span className="text-[10px] text-emergency-red font-black">MANDATORY</span>
              </label>
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => {
                  const cleaned = e.target.value.replace(/[^0-9+]/g, '');
                  setPhoneNumber(cleaned);
                  if (cleaned.length >= 10) setPhoneError("");
                }}
                placeholder="e.g. 9876543210"
                className="w-full p-3.5 bg-slate-900 border border-slate-800 focus:border-emergency-red focus:outline-none rounded-xl text-sm text-slate-100 placeholder-slate-500 font-mono tracking-wider"
              />
              {phoneError && (
                <p className="text-[10px] text-emergency-red font-bold uppercase tracking-wider animate-pulse flex items-center gap-1.5">
                  ⚠️ {phoneError}
                </p>
              )}
              <p className="text-[9px] text-slate-500 leading-relaxed uppercase font-semibold">
                You will receive a simulated SMS containing live squad telemetry, matched dispatch units, and estimated arrival minutes.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[40vh] overflow-y-auto pr-1 scrollbar-thin">
              {INDIA_GOA_DISASTERS.map((disConfig) => (
                <button
                  key={disConfig.id}
                  onClick={() => {
                    if (!phoneNumber.trim() || phoneNumber.trim().length < 10) {
                      setPhoneError("Please enter a valid 10-digit phone number first.");
                      return;
                    }
                    setPhoneError("");
                    setIsSosSelectorOpen(false);
                    handleSOS(disConfig.id);
                  }}
                  className="group flex flex-col items-center justify-center p-4 rounded-xl border border-slate-800 bg-slate-950/40 hover:bg-emergency-red/10 hover:border-emergency-red/50 text-center transition-all duration-200"
                >
                  <span className="text-3xl select-none group-hover:scale-110 transition-all duration-150 mb-2">
                    {disConfig.emoji}
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wider font-rajdhani text-slate-300 group-hover:text-slate-100 font-rajdhani">
                    {disConfig.label}
                  </span>
                </button>
              ))}
            </div>

            <div className="text-center border-t border-slate-800 pt-3 flex justify-center items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-slate-500 animate-pulse" />
              <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">
                Warning: Firing emergency distress generates an active military-grade beacon.
              </p>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
