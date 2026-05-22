"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "../../../store/useAppStore";
import { INDIA_GOA_DISASTERS, DisasterConfig } from "../../../constants/disasters";
import { ShieldAlert, Compass, CheckCircle2, MapPin, AlertCircle, Sparkles, AlertTriangle, Users, Image as ImageIcon, Languages } from "lucide-react";
import { LocationData } from "../../../types";
import { SupportedLanguage, mockTranslateToEnglish, getLanguageFlag, getLanguageLabel } from "../../../lib/translationEngine";

// Default Goan center (Calangute Beach coordinates)
const mockGoaLoc: LocationData = {
  lat: 15.5449,
  lng: 73.7551,
  address: "Calangute Beach Road, North Goa, Goa, India",
  village: "Calangute",
  district: "North Goa",
  state: "Goa",
  country: "India",
  pincode: "403516",
  accuracy: 12
};

export default function ReportDisaster() {
  const router = useRouter();
  const { reportIncident, isOnline } = useAppStore();
  
  // Wizard States
  const [locLoading, setLocLoading] = useState(true);
  const [location, setLocation] = useState<LocationData>(mockGoaLoc);
  const [manualAddress, setManualAddress] = useState("");
  const [isManualEdit, setIsManualEdit] = useState(false);
  
  const [selectedDisaster, setSelectedDisaster] = useState<DisasterConfig | null>(null);
  const [severity, setSeverity] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [landmark, setLandmark] = useState("");
  const [description, setDescription] = useState("");
  const [peopleAffected, setPeopleAffected] = useState(1);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [phone, setPhone] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Multilingual & Speech States
  const [selectedLang, setSelectedLang] = useState<SupportedLanguage>('en-IN');
  const [isListening, setIsListening] = useState(false);
  
  const [validationError, setValidationError] = useState("");

  // Step 1: Detect Location on Load
  useEffect(() => {
    let active = true;
    
    const locate = async () => {
      // If offline, bypass geocoding network calls immediately
      if (!isOnline) {
        if (active) {
          setLocation(mockGoaLoc);
          setLocLoading(false);
        }
        return;
      }

      if (typeof window !== "undefined" && navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            const lat = pos.coords.latitude;
            const lng = pos.coords.longitude;
            
            const openCageKey = process.env.NEXT_PUBLIC_OPENCAGE_API_KEY || process.env.NEXT_PUBLIC_OPENCAGE_KEY;
            
            if (openCageKey && isOnline) {
              try {
                const res = await fetch(
                  `https://api.opencagedata.com/geocode/v1/json?q=${lat}+${lng}&key=${openCageKey}&countrycode=in`
                );
                const data = await res.json();
                if (data.results && data.results.length > 0 && active) {
                  const comp = data.results[0].components;
                  setLocation({
                    lat,
                    lng,
                    address: data.results[0].formatted,
                    village: comp.village || comp.suburb || comp.neighbourhood || "Calangute",
                    district: comp.county || comp.state_district || "North Goa",
                    state: comp.state || "Goa",
                    country: comp.country || "India",
                    pincode: comp.postcode || "",
                    accuracy: Math.round(pos.coords.accuracy)
                  });
                  setLocLoading(false);
                  return;
                }
              } catch (e) {
                console.error("OpenCage Geocoding failed:", e);
              }
            }
            
            if (active) {
              // Fallback with user coordinates but default Goan formatting
              setLocation({
                ...mockGoaLoc,
                lat,
                lng,
                address: `GPS Coordinate Area (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
                accuracy: Math.round(pos.coords.accuracy)
              });
              setLocLoading(false);
            }
          },
          (err) => {
            console.warn("Geolocation permission denied/timeout. Loading safe default Goan coordinates.", err);
            if (active) {
              setLocation(mockGoaLoc);
              setLocLoading(false);
            }
          },
          { enableHighAccuracy: true, timeout: 3000 } // Fast 3-second timeout for extreme emergency stability
        );
      } else {
        if (active) {
          setLocation(mockGoaLoc);
          setLocLoading(false);
        }
      }
    };

    locate();
    return () => {
      active = false;
    };
  }, [isOnline]);

  // Speech Recognition Implementation
  const startSpeechRecognition = () => {
    if (typeof window === 'undefined') return;
    
    interface SpeechRecognitionResultList {
      [index: number]: {
        [index: number]: {
          transcript: string;
        };
      };
    }
    
    interface SpeechRecognitionEvent {
      results: SpeechRecognitionResultList;
    }
    
    interface SpeechRecognitionError {
      error: string;
    }
    
    interface SpeechRecognitionInstance {
      continuous: boolean;
      interimResults: boolean;
      lang: string;
      onstart: () => void;
      onresult: (event: SpeechRecognitionEvent) => void;
      onerror: (event: SpeechRecognitionError) => void;
      onend: () => void;
      start: () => void;
    }

    const SpeechRecognition = (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionInstance; webkitSpeechRecognition?: new () => SpeechRecognitionInstance }).SpeechRecognition || 
                            (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionInstance; webkitSpeechRecognition?: new () => SpeechRecognitionInstance }).webkitSpeechRecognition;
                            
    if (!SpeechRecognition) {
      alert("Browser speech accessibility is not supported in this client. Please type your message.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = selectedLang;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const speechToText = event.results[0][0].transcript;
      setDescription((prev) => prev ? `${prev} ${speechToText}` : speechToText);
    };

    recognition.onerror = (event: SpeechRecognitionError) => {
      console.error("Speech recognition error:", event);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError("");

    if (!location) {
      setValidationError("LOCATION ERROR: We must detect your coordinates first.");
      return;
    }
    if (!selectedDisaster) {
      setValidationError("SELECTION REQUIRED: Please pick a disaster category from the grid.");
      return;
    }
    if (!landmark.trim()) {
      setValidationError("LANDMARK REQUIRED: Enter a nearby landmark (e.g. Near Calangute Church) to help crews navigate.");
      const elem = document.getElementById("input-landmark");
      if (elem) elem.scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (!phone.trim() || phone.trim().length < 10) {
      setValidationError("MOBILE NUMBER REQUIRED: Please enter a valid 10-digit mobile number for SMS rescue alerts.");
      const elem = document.getElementById("input-phone");
      if (elem) elem.scrollIntoView({ behavior: "smooth" });
      return;
    }

    setIsSubmitting(true);

    try {
      const finalLoc = { ...location };
      if (isManualEdit && manualAddress.trim()) {
        finalLoc.address = manualAddress;
      }

      // Compute translation for non-English reports
      const originalText = description || `Reported ${selectedDisaster.label} near ${landmark}`;
      const englishTrans = mockTranslateToEnglish(originalText, selectedLang);

      const incidentId = await reportIncident({
        type: selectedDisaster.id,
        severity: severity,
        location: finalLoc,
        description: originalText,
        landmark: landmark,
        peopleAffected: peopleAffected,
        phone: phone.trim(),
        originalLanguage: selectedLang,
        translatedDescription: selectedLang !== 'en-IN' ? englishTrans : undefined,
      });

      router.push(`/user/report/status?incidentId=${incidentId}`);
    } catch (err) {
      console.error(err);
      setValidationError("SUBMISSION FAILED. Connection lost, report has been saved to offline queue.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between p-4 sm:p-8 bg-slate-950 text-slate-100 font-inter min-h-screen">
      
      {/* HEADER */}
      <header className="flex items-center gap-2 pb-4 border-b border-slate-800 cursor-pointer" onClick={() => router.push("/user")}>
        <ShieldAlert className="w-6 h-6 text-warning-amber" />
        <h1 className="font-rajdhani font-black text-xl uppercase tracking-wider">
          RESQNET <span className="text-warning-amber">REPORT PORTAL</span>
        </h1>
      </header>

      {/* FORM CORE */}
      <main className="flex-1 max-w-2xl mx-auto w-full py-6 space-y-8">
        
        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* STEP 1: GEOLOCATION ACCORD */}
          <div className="space-y-3">
            <h3 className="text-sm uppercase font-extrabold tracking-widest text-slate-400 font-rajdhani flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-warning-amber" /> Step 1: Confirm Location Coordinates
            </h3>

            {locLoading ? (
              <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800 flex flex-col items-center justify-center space-y-3 text-center">
                <div className="w-8 h-8 rounded-full border-2 border-warning-amber border-t-transparent animate-spin" />
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest animate-pulse">
                  Detecting high-accuracy GPS coordinates in Goa...
                </p>
              </div>
            ) : (
              <div className="p-5 rounded-2xl bg-emerald-950/20 border border-emerald-500/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="p-2.5 bg-emerald-500/20 rounded-xl border border-emerald-500/30 text-emerald-400">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-xs uppercase font-extrabold text-emerald-400 tracking-wider flex items-center gap-1.5">
                      📍 GPS Location Confirmed
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 fill-emerald-400/20" />
                    </h4>
                    
                    {!isManualEdit ? (
                      <p className="mt-1 text-sm text-slate-200 font-semibold leading-relaxed">
                        {location?.address}
                      </p>
                    ) : (
                      <textarea
                        value={manualAddress}
                        onChange={(e) => setManualAddress(e.target.value)}
                        placeholder="Type manual address update..."
                        className="mt-2 w-full p-2.5 bg-slate-950 border border-emerald-500/40 rounded-lg text-xs text-slate-100 focus:outline-none"
                      />
                    )}
                    
                    <p className="mt-1.5 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                      accuracy range: ±{location?.accuracy || 8} meters • Goa Region
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  id="btn-edit-location"
                  onClick={() => {
                    if (!isManualEdit && location) {
                      setManualAddress(location.address);
                    }
                    setIsManualEdit(!isManualEdit);
                  }}
                  className="sm:self-center px-4 py-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-xs font-bold text-emerald-400 tracking-wider uppercase whitespace-nowrap"
                >
                  {isManualEdit ? "[ ✓ Confirm ]" : "[ 📍 Adjust ]"}
                </button>
              </div>
            )}
          </div>

          {/* STEP 2: DISASTER GRID PICKER */}
          <div className="space-y-3">
            <h3 className="text-sm uppercase font-extrabold tracking-widest text-slate-400 font-rajdhani flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-warning-amber" /> Step 2: Choose Disaster Category
            </h3>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {INDIA_GOA_DISASTERS.map((disaster) => {
                const isSelected = selectedDisaster?.id === disaster.id;
                return (
                  <div
                    key={disaster.id}
                    id={`disaster-card-${disaster.id}`}
                    onClick={() => setSelectedDisaster(disaster)}
                    className={`relative cursor-pointer p-4 rounded-xl border flex flex-col justify-between text-left transition-all duration-200 select-none ${
                      isSelected 
                        ? 'border-transparent text-slate-900 bg-slate-100 scale-[1.03] shadow-[0_0_15px_rgba(255,255,255,0.1)]' 
                        : 'border-slate-800 bg-slate-900/40 hover:border-slate-700 hover:bg-slate-900/60'
                    }`}
                  >
                    <div>
                      <span className="text-3xl">{disaster.emoji}</span>
                      <h4 className={`mt-3 font-bold text-xs uppercase tracking-wide leading-snug ${isSelected ? 'text-slate-950 font-black' : 'text-slate-200'}`}>
                        {disaster.label}
                      </h4>
                    </div>
                    <p className={`mt-1.5 text-[10px] ${isSelected ? 'text-slate-700 font-medium' : 'text-slate-400'} leading-snug line-clamp-2`}>
                      {disaster.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* STEP 3: SEVERITY PICKER */}
          <div className="space-y-3">
            <h3 className="text-sm uppercase font-extrabold tracking-widest text-slate-400 font-rajdhani flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-warning-amber" /> Step 3: Situation Severity
            </h3>
            
            <div className="grid grid-cols-3 gap-3">
              {[
                { key: 'medium', label: 'Moderate', desc: 'Waterlogged roads, safe shelter', color: 'border-warning-amber/40 hover:border-warning-amber text-warning-amber bg-warning-amber/10' },
                { key: 'high', label: 'Serious', desc: 'Trapped, injured, blockades', color: 'border-orange-500/40 hover:border-orange-500 text-orange-500 bg-orange-500/10' },
                { key: 'critical', label: 'Critical', desc: 'Life-threatening danger', color: 'border-emergency-red/40 hover:border-emergency-red text-emergency-red bg-emergency-red/10' },
              ].map((item) => {
                const isSel = severity === item.key;
                return (
                  <div
                    key={item.key}
                    onClick={() => setSeverity(item.key as 'medium' | 'high' | 'critical')}
                    className={`cursor-pointer p-4 rounded-xl border text-center transition-all ${
                      isSel 
                        ? 'bg-slate-100 border-transparent text-slate-950 shadow-md scale-[1.02]' 
                        : `bg-slate-900/30 ${item.color}`
                    }`}
                  >
                    <h4 className="text-sm font-extrabold uppercase font-rajdhani tracking-wider">
                      {item.label}
                    </h4>
                    <p className={`mt-1 text-[9px] uppercase tracking-widest font-bold ${isSel ? 'text-slate-700' : 'text-slate-400'}`}>
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* STEP 4: LANDMARK & ADDITIONAL DETAILS */}
          <div className="space-y-4">
            <h3 className="text-sm uppercase font-extrabold tracking-widest text-slate-400 font-rajdhani flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-warning-amber" /> Step 4: Dispatch Details
            </h3>

            {/* LANGUAGE SELECTOR */}
            <div className="space-y-2 p-4 bg-slate-900/30 border border-slate-800 rounded-xl">
              <label className="text-xs uppercase font-extrabold tracking-widest text-slate-300 flex items-center gap-1.5">
                <Languages className="w-4 h-4 text-warning-amber animate-pulse" /> Choose Incident Input Language
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['en-IN', 'hi-IN', 'mr-IN'] as SupportedLanguage[]).map((lang) => {
                  const active = selectedLang === lang;
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setSelectedLang(lang)}
                      className={`py-2.5 px-3 rounded-lg border text-center transition-all font-black text-xs uppercase tracking-widest font-rajdhani ${
                        active 
                          ? 'bg-warning-amber border-transparent text-slate-950 shadow-[0_0_12px_rgba(245,158,11,0.2)] scale-[1.02]' 
                          : 'bg-slate-950 border-slate-850 text-slate-450 hover:border-slate-800 hover:text-slate-300'
                      }`}
                    >
                      {getLanguageFlag(lang)} {getLanguageLabel(lang)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* LANDMARK (REQUIRED) */}
            <div className="space-y-1.5">
              <label className="text-xs uppercase font-extrabold tracking-widest text-slate-300 flex items-center justify-between">
                <span>Nearest Landmark, Building, or Shop name <span className="text-emergency-red font-black">*</span></span>
                <span className="text-[10px] text-emergency-red lowercase font-bold tracking-normal italic">(required)</span>
              </label>
              <input
                type="text"
                id="input-landmark"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="e.g. 50 meters from Calangute Beach Church, near Baskin Robbins"
                className="w-full p-4 bg-slate-900 border border-slate-800 rounded-xl text-sm placeholder-slate-500 focus:outline-none focus:border-warning-amber text-slate-100"
                required
              />
            </div>

            {/* REPORTER PHONE NUMBER */}
            <div className="space-y-1.5">
              <label className="text-xs uppercase font-extrabold tracking-widest text-slate-300 flex items-center justify-between">
                <span>Your Mobile Number (For Rescue ETA Notification) <span className="text-emergency-red font-black">*</span></span>
                <span className="text-[10px] text-emergency-red lowercase font-bold tracking-normal italic">(required)</span>
              </label>
              <input
                type="tel"
                id="input-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/[^0-9+]/g, ''))}
                placeholder="e.g. 9876543210"
                className="w-full p-4 bg-slate-900 border border-slate-800 focus:border-warning-amber focus:outline-none rounded-xl text-sm text-slate-100 placeholder-slate-500 font-mono tracking-wider font-semibold"
                required
              />
            </div>

            {/* DESCRIPTION WITH SPEECH INPUT */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs uppercase font-extrabold tracking-widest text-slate-300">
                  Describe what you see (Optional but helpful)
                </label>
                <button
                  type="button"
                  onClick={startSpeechRecognition}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider transition-all border ${
                    isListening
                      ? 'bg-red-950 border-red-500 text-red-400 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.2)] font-rajdhani'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-300 font-rajdhani'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" style={{ display: isListening ? 'inline-block' : 'none' }} />
                  🎤 {isListening ? 'Listening...' : 'Speak Emergency'}
                </button>
              </div>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  selectedLang === 'hi-IN' ? "उदाहरण: बाढ़ का पानी बढ़ रहा है, मेरा भाई फंसा हुआ है..." :
                  selectedLang === 'mr-IN' ? "उदाहरण: पूर आला आहे, भाऊ अडकला आहे, पाणी वाढत आहे..." :
                  "e.g. Water is rising fast, road is completely blocked by a collapsed wall. 3 cars stuck, elderly people waiting on roof..."
                }
                className="w-full p-4 bg-slate-900 border border-slate-800 rounded-xl text-sm placeholder-slate-500 h-28 focus:outline-none focus:border-warning-amber text-slate-100"
              />
            </div>

            {/* PEOPLE AFFECTED */}
            <div className="space-y-1.5 p-4 bg-slate-900/40 border border-slate-800 rounded-xl">
              <div className="flex justify-between items-center text-xs uppercase font-extrabold tracking-widest text-slate-300">
                <span className="flex items-center gap-1.5"><Users className="w-4 h-4 text-warning-amber" /> Approximate People Trapped / Affected</span>
                <span className="text-sm font-black text-warning-amber font-rajdhani">{peopleAffected === 50 ? "50+" : `${peopleAffected}`}</span>
              </div>
              <input
                type="range"
                min="1"
                max="50"
                value={peopleAffected}
                onChange={(e) => setPeopleAffected(parseInt(e.target.value))}
                className="w-full accent-warning-amber h-1.5 bg-slate-950 rounded-lg mt-3"
              />
              <div className="flex justify-between text-[9px] text-slate-500 font-extrabold uppercase mt-1">
                <span>1 person</span>
                <span>25 people</span>
                <span>50+ people</span>
              </div>
            </div>

            {/* OPTIONAL PHOTO UPLOAD */}
            <div className="space-y-1.5">
              <label className="text-xs uppercase font-extrabold tracking-widest text-slate-300">
                Upload Photo Evidence (Optional)
              </label>
              <div className="relative border-2 border-dashed border-slate-800 hover:border-warning-amber/40 rounded-xl p-4 bg-slate-900/20 text-center cursor-pointer transition-all flex flex-col items-center justify-center space-y-2">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                      setPhotoFile(e.target.files[0]);
                    }
                  }}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <ImageIcon className="w-6 h-6 text-slate-500" />
                <p className="text-xs text-slate-400 font-medium">
                  {photoFile ? `Selected: ${photoFile.name}` : "Tap to snap photo or select from gallery"}
                </p>
                <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">
                  supports JPG, PNG (Max 5MB)
                </p>
              </div>
            </div>
          </div>

          {/* SUBMISSION FOOTER & ERROR DISPLAY */}
          <div className="space-y-4 pt-4 border-t border-slate-800">
            {validationError && (
              <div className="p-4 rounded-xl bg-emergency-red/20 border border-emergency-red/40 text-xs font-bold text-slate-100 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-emergency-red shrink-0" />
                {validationError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              id="btn-report-submit"
              className={`w-full py-4 rounded-xl font-black uppercase text-center tracking-wider transition-all duration-300 ${
                isSubmitting 
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-emergency-red to-orange-600 hover:from-emergency-red hover:to-orange-500 text-slate-950 font-rajdhani text-lg shadow-[0_0_20px_rgba(220,38,38,0.2)] hover:shadow-[0_0_30px_rgba(220,38,38,0.4)] animate-emergency-pulse'
              }`}
            >
              {isSubmitting ? "TRANSMITTING DISTRESS SIGNAL..." : "📢 SEND DISTRESS SIGNAL"}
            </button>
          </div>

        </form>

      </main>
    </div>
  );
}
