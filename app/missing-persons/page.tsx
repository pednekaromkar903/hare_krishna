"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "../../store/useAppStore";
import { findFuzzyMatches, MatchResult } from "../../lib/fuzzyMatcher";
import { 
  ShieldAlert, UserPlus, Search, Users, MapPin, 
  AlertCircle, ShieldCheck, HeartPulse, Sparkles, SlidersHorizontal, ArrowLeft
} from "lucide-react";

export default function MissingPersonsRegistry() {
  const router = useRouter();
  const { missingPersons, reportMissingPerson, updateMissingPersonStatus } = useAppStore();

  // Tab State: 'registry' | 'report' | 'matcher'
  const [activeTab, setActiveTab] = useState<'registry' | 'report' | 'matcher'>('registry');

  // Form States
  const [name, setName] = useState("");
  const [age, setAge] = useState<number | "">("");
  const [lastSeen, setLastSeen] = useState("");
  const [features, setFeatures] = useState("");
  const [medical, setMedical] = useState("");
  const [reporterStatus, setReporterStatus] = useState<'missing' | 'found_unidentified'>('missing');
  const [formSuccess, setFormSuccess] = useState(false);
  const [photo, setPhoto] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  // Matcher State
  const [matchQuery, setMatchQuery] = useState("");
  const [matcherResults, setMatcherResults] = useState<MatchResult[]>([]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("File is too large. Please upload an image under 5MB.");
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          setPhoto(event.target?.result as string);
          setIsUploading(false);
          return;
        }

        const MAX_WIDTH = 300;
        const MAX_HEIGHT = 300;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0, width, height);

        const compressedBase64 = canvas.toDataURL("image/jpeg", 0.7);
        setPhoto(compressedBase64);
        setIsUploading(false);
      };
      img.onerror = () => {
        setIsUploading(false);
        alert("Invalid image file.");
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !age || !lastSeen || !features) {
      alert("Please fill all mandatory fields.");
      return;
    }

    reportMissingPerson({
      name,
      age: Number(age),
      lastSeen,
      features,
      medical: medical || "None",
      status: reporterStatus,
      shortDescription: shortDescription || undefined,
      photo: photo || undefined,
    });

    setFormSuccess(true);
    setName("");
    setAge("");
    setLastSeen("");
    setFeatures("");
    setMedical("");
    setShortDescription("");
    setPhoto("");
    
    setTimeout(() => {
      setFormSuccess(false);
      setActiveTab('registry');
    }, 2000);
  };

  const handleMatchSearch = (queryStr: string) => {
    setMatchQuery(queryStr);
    const candidates = missingPersons.map(p => ({
      id: p.id,
      name: p.name,
      features: p.features,
      lastSeen: p.lastSeen,
      medical: p.medical,
      shortDescription: p.shortDescription,
      photo: p.photo
    }));
    const matches = findFuzzyMatches(queryStr, candidates, 5);
    setMatcherResults(matches);
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-950 text-slate-100 font-inter min-h-screen">
      
      {/* OPERATIONS HEADER BAR */}
      <header className="flex items-center justify-between p-4 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => router.push("/")}
            className="p-2 rounded-lg bg-slate-950 hover:bg-slate-850 border border-slate-800 text-slate-400 hover:text-slate-200 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => router.push("/")}>
            <ShieldAlert className="w-7 h-7 text-active-cyan animate-pulse" />
            <h1 className="font-rajdhani font-black text-2xl uppercase tracking-wider">
              RESQNET <span className="text-active-cyan">MISSING REGISTRY</span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Active Registry status badge */}
          <div className="bg-active-cyan/10 border border-active-cyan/30 text-active-cyan px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase flex items-center gap-1.5 font-rajdhani">
            <Users className="w-3.5 h-3.5" />
            {missingPersons.length} Active Records
          </div>
        </div>
      </header>

      {/* SUB NAV BAR */}
      <nav className="flex bg-slate-950 border-b border-slate-900 p-2 gap-2 text-xs font-bold uppercase tracking-wider font-rajdhani">
        <button
          onClick={() => setActiveTab('registry')}
          className={`flex-1 py-3 px-4 rounded-xl border transition-all text-center ${
            activeTab === 'registry' 
              ? 'bg-active-cyan/20 border-active-cyan text-active-cyan shadow-[0_0_12px_rgba(8,145,178,0.15)] font-black'
              : 'bg-slate-900/35 border-slate-900 text-slate-450 hover:border-slate-800 hover:text-slate-200'
          }`}
        >
          🗂️ Active Registry Feed
        </button>
        <button
          onClick={() => setActiveTab('report')}
          className={`flex-1 py-3 px-4 rounded-xl border transition-all text-center ${
            activeTab === 'report' 
              ? 'bg-active-cyan/20 border-active-cyan text-active-cyan shadow-[0_0_12px_rgba(8,145,178,0.15)] font-black'
              : 'bg-slate-900/35 border-slate-900 text-slate-450 hover:border-slate-800 hover:text-slate-200'
          }`}
        >
          ➕ File Missing/Found Report
        </button>
        <button
          onClick={() => {
            setActiveTab('matcher');
            handleMatchSearch(matchQuery);
          }}
          className={`flex-1 py-3 px-4 rounded-xl border transition-all text-center ${
            activeTab === 'matcher' 
              ? 'bg-active-cyan/20 border-active-cyan text-active-cyan shadow-[0_0_12px_rgba(8,145,178,0.15)] font-black'
              : 'bg-slate-900/35 border-slate-900 text-slate-450 hover:border-slate-800 hover:text-slate-200'
          }`}
        >
          ⚡ Fuzzy AI Matcher
        </button>
      </nav>

      {/* CORE WORKSPACE */}
      <main className="flex-1 max-w-4xl mx-auto w-full p-4 sm:p-6">
        
        {/* TAB 1: REGISTRY FEED */}
        {activeTab === 'registry' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center pb-2 border-b border-slate-900">
              <h3 className="text-xs uppercase font-extrabold tracking-widest text-slate-400 font-rajdhani flex items-center gap-1.5">
                <SlidersHorizontal className="w-4 h-4 text-active-cyan" /> Registered Missing & Found Persons
              </h3>
              {missingPersons.length === 0 && (
                <span className="text-[10px] text-slate-500 italic">Toggle Demo Mode on Admin Panel to load test cases.</span>
              )}
            </div>

            {missingPersons.length === 0 ? (
              <div className="py-32 text-center text-slate-500 space-y-2 border border-slate-900 rounded-2xl bg-slate-900/10">
                <Users className="w-8 h-8 text-slate-850 mx-auto" />
                <p className="text-xs uppercase font-bold tracking-widest text-slate-400">Registry is empty</p>
                <p className="text-[10px] text-slate-600 max-w-[280px] mx-auto">Use the buttons above to submit a new citizen missing person report, or activate Demo Mode in the admin panel to seed records.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {missingPersons.map((p) => (
                  <div key={p.id} className={`p-5 rounded-2xl border transition-all ${
                    p.status === 'reunited'
                      ? 'border-emerald-950 bg-emerald-950/10'
                      : p.status === 'found_unidentified'
                        ? 'border-active-cyan/40 bg-active-cyan/5'
                        : 'border-red-950 bg-red-950/10 animate-[pulse_6s_infinite]'
                  }`}>
                    <div className="flex gap-4 items-start flex-col sm:flex-row">
                      {/* Photo Thumbnail */}
                      <div className={`w-20 h-20 rounded-xl overflow-hidden border shrink-0 bg-slate-900/60 shadow-lg ${
                        p.status === 'reunited' ? 'border-emerald-500/40' :
                        p.status === 'found_unidentified' ? 'border-cyan-500/40' : 'border-red-500/40'
                      }`}>
                        {p.photo ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={p.photo} alt={p.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center text-slate-600 select-none">
                            <span className="text-xl">👤</span>
                            <span className="text-[7.5px] uppercase font-bold tracking-wider mt-0.5">No Photo</span>
                          </div>
                        )}
                      </div>

                      {/* Info Body */}
                      <div className="flex-1 min-w-0 w-full">
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <span className={`text-[9px] px-2 py-0.5 uppercase rounded font-bold tracking-wider border ${
                              p.status === 'reunited' ? 'bg-emerald-950 border-emerald-500 text-emerald-400' :
                              p.status === 'found_unidentified' ? 'bg-cyan-950 border-cyan-500 text-cyan-400' :
                              'bg-red-950 border-red-500 text-red-400'
                            }`}>
                              {p.status.replace('_', ' ')}
                            </span>
                            <h4 className="mt-2 font-extrabold uppercase font-rajdhani text-lg text-slate-100 tracking-wide">
                              {p.name} <span className="text-sm font-normal text-slate-405">({p.age} Yrs)</span>
                            </h4>
                          </div>
                          
                          {/* Interactive toggle to mark reunited/resolved in Demo Mode */}
                          {p.status !== 'reunited' && (
                            <button
                              onClick={() => updateMissingPersonStatus(p.id, 'reunited')}
                              className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-[9px] font-black uppercase text-active-cyan tracking-widest border border-slate-800 transition-all font-rajdhani shrink-0"
                            >
                              ✓ Reunited
                            </button>
                          )}
                        </div>

                        {/* Short Description */}
                        {p.shortDescription && (
                          <p className="mt-2 text-xs text-slate-300 italic bg-slate-950/45 p-2 rounded border border-slate-900 leading-normal font-medium">
                            &quot;{p.shortDescription}&quot;
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 space-y-2 text-xs border-t border-slate-905/30 pt-3">
                      <p className="leading-relaxed"><span className="text-slate-500 block uppercase font-bold text-[9px] tracking-widest">Last Seen Location</span> <MapPin className="w-3.5 h-3.5 inline text-warning-amber" /> {p.lastSeen}</p>
                      <p className="leading-relaxed"><span className="text-slate-500 block uppercase font-bold text-[9px] tracking-widest">Physical Description / Features</span> {p.features}</p>
                      <p className="leading-relaxed"><span className="text-slate-500 block uppercase font-bold text-[9px] tracking-widest">Medical Support Requirements</span> <span className={p.medical.toLowerCase() !== 'none' ? 'text-orange-400 font-bold' : 'text-slate-400'}>{p.medical}</span></p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-900/60 flex justify-between items-center text-[9px] text-slate-500 font-bold uppercase tracking-widest">
                      <span>Ref ID: {p.id}</span>
                      <span>{new Date(p.reportedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(p.reportedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: SUBMIT REPORT FORM */}
        {activeTab === 'report' && (
          <div className="max-w-xl mx-auto space-y-6">
            <div className="pb-2 border-b border-slate-900">
              <h3 className="text-sm uppercase font-extrabold tracking-widest text-slate-300 font-rajdhani flex items-center gap-1.5">
                <UserPlus className="w-4 h-4 text-active-cyan" /> Submit Missing / Unidentified Report
              </h3>
            </div>

            {formSuccess ? (
              <div className="p-8 rounded-2xl bg-emerald-950/20 border border-emerald-500/40 text-center space-y-3">
                <ShieldCheck className="w-12 h-12 text-emerald-400 mx-auto animate-bounce" />
                <h4 className="text-lg font-bold uppercase text-emerald-400 tracking-wider">Report Filed Successfully</h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">Distress query has been registered into ResqNet live database. Returning to feed streams...</p>
              </div>
            ) : (
              <form onSubmit={handleReportSubmit} className="space-y-4 p-5 rounded-2xl bg-slate-900/25 border border-slate-900">
                
                {/* Status Switcher */}
                <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-950 border border-slate-900 rounded-xl mb-2">
                  <button
                    type="button"
                    onClick={() => setReporterStatus('missing')}
                    className={`py-2 px-3 rounded-lg text-center transition-all font-black text-xs uppercase tracking-widest font-rajdhani ${
                      reporterStatus === 'missing' 
                        ? 'bg-red-600 border-transparent text-slate-950 shadow-[0_0_10px_rgba(220,38,38,0.2)]' 
                        : 'bg-slate-950 border-slate-850 text-slate-400 hover:border-slate-800'
                    }`}
                  >
                    🔴 Person is Missing
                  </button>
                  <button
                    type="button"
                    onClick={() => setReporterStatus('found_unidentified')}
                    className={`py-2 px-3 rounded-lg text-center transition-all font-black text-xs uppercase tracking-widest font-rajdhani ${
                      reporterStatus === 'found_unidentified' 
                        ? 'bg-active-cyan border-transparent text-slate-950 shadow-[0_0_10px_rgba(8,145,178,0.2)]' 
                        : 'bg-slate-950 border-slate-850 text-slate-400 hover:border-slate-800'
                    }`}
                  >
                    🔵 Person is Found Unidentified
                  </button>
                </div>

                {/* Name */}
                <div className="space-y-1.5">
                  <label className="text-xs uppercase font-extrabold tracking-widest text-slate-350">
                    Full Name <span className="text-emergency-red font-black">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ramesh Kumar (Type 'Unidentified Male/Female' if unknown)"
                    className="w-full p-3 bg-slate-950 border border-slate-850 rounded-xl text-xs focus:outline-none focus:border-active-cyan text-slate-100"
                  />
                </div>

                {/* Age */}
                <div className="space-y-1.5">
                  <label className="text-xs uppercase font-extrabold tracking-widest text-slate-350">
                    Approximate Age <span className="text-emergency-red font-black">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="110"
                    value={age}
                    onChange={(e) => setAge(e.target.value ? Number(e.target.value) : "")}
                    placeholder="e.g. 62"
                    className="w-full p-3 bg-slate-950 border border-slate-850 rounded-xl text-xs focus:outline-none focus:border-active-cyan text-slate-100"
                  />
                </div>

                {/* Last Seen */}
                <div className="space-y-1.5">
                  <label className="text-xs uppercase font-extrabold tracking-widest text-slate-350">
                    Last Seen Location & Landmark <span className="text-emergency-red font-black">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={lastSeen}
                    onChange={(e) => setLastSeen(e.target.value)}
                    placeholder="e.g. Near Tivim Bridge, Mapusa Sector, Goa"
                    className="w-full p-3 bg-slate-950 border border-slate-850 rounded-xl text-xs focus:outline-none focus:border-active-cyan text-slate-100"
                  />
                </div>

                {/* Distinguishing Features */}
                <div className="space-y-1.5">
                  <label className="text-xs uppercase font-extrabold tracking-widest text-slate-350 flex justify-between">
                    <span>Physical Clothing & Features <span className="text-emergency-red font-black">*</span></span>
                    <span className="text-[9px] text-active-cyan font-bold tracking-normal italic">(Critical for AI Fuzzy Matcher)</span>
                  </label>
                  <textarea
                    required
                    value={features}
                    onChange={(e) => setFeatures(e.target.value)}
                    placeholder="Describe clothing color, heights, hair braids, spectacles, scars, tattoos, or carried luggage/cane..."
                    className="w-full p-3 bg-slate-950 border border-slate-850 rounded-xl text-xs h-20 focus:outline-none focus:border-active-cyan text-slate-100"
                  />
                </div>

                {/* Medical */}
                <div className="space-y-1.5">
                  <label className="text-xs uppercase font-extrabold tracking-widest text-slate-350">
                    Critical Medical Needs / Support (Optional)
                  </label>
                  <input
                    type="text"
                    value={medical}
                    onChange={(e) => setMedical(e.target.value)}
                    placeholder="e.g. Needs daily insulin, asthmatic inhaler, visually impaired, none..."
                    className="w-full p-3 bg-slate-950 border border-slate-850 rounded-xl text-xs focus:outline-none focus:border-active-cyan text-slate-100"
                  />
                </div>

                {/* Photo Upload Option */}
                <div className="space-y-1.5">
                  <label className="text-xs uppercase font-extrabold tracking-widest text-slate-350 flex justify-between">
                    <span>Upload Photo (Optional)</span>
                    <span className="text-[9px] text-active-cyan font-bold tracking-normal italic">(Stores base64 for complete offline mode)</span>
                  </label>
                  <div className="flex gap-4 items-center">
                    <div className="flex-1">
                      <label className="flex flex-col items-center justify-center border border-dashed border-slate-800 rounded-xl p-4 bg-slate-950/60 hover:bg-slate-900/40 cursor-pointer hover:border-active-cyan transition-all">
                        <div className="flex flex-col items-center justify-center space-y-1.5 text-center">
                          <span className="text-xl">📷</span>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                            {isUploading ? "Compressing image..." : photo ? "Change Identification Photo" : "Upload identification image"}
                          </span>
                          <span className="text-[9px] text-slate-600 font-mono">PNG, JPG under 5MB</span>
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handlePhotoUpload}
                          disabled={isUploading}
                        />
                      </label>
                    </div>
                    {photo && (
                      <div className="w-20 h-20 rounded-xl overflow-hidden border-2 border-active-cyan bg-slate-900 relative group shrink-0 shadow-2xl">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={photo} alt="Preview" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setPhoto("")}
                          className="absolute inset-0 bg-red-950/95 flex items-center justify-center text-[9px] font-black text-red-400 opacity-0 group-hover:opacity-100 transition-all uppercase tracking-wider"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Short Description */}
                <div className="space-y-1.5">
                  <label className="text-xs uppercase font-extrabold tracking-widest text-slate-350">
                    Short Description about him/her
                  </label>
                  <input
                    type="text"
                    value={shortDescription}
                    onChange={(e) => setShortDescription(e.target.value)}
                    placeholder="e.g. Elderly grandmother suffering from mild dementia, wearing red saree."
                    className="w-full p-3 bg-slate-950 border border-slate-850 rounded-xl text-xs focus:outline-none focus:border-active-cyan text-slate-100"
                  />
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  className="w-full py-3.5 bg-gradient-to-r from-active-cyan to-cyan-600 hover:from-active-cyan hover:to-cyan-500 rounded-xl text-slate-950 text-xs font-black uppercase tracking-wider transition-all font-rajdhani mt-2"
                >
                  🚀 TRANSMIT REPORT SIGNAL
                </button>
              </form>
            )}
          </div>
        )}

        {/* TAB 3: FUZZY AI MATCHER */}
        {activeTab === 'matcher' && (
          <div className="space-y-6">
            
            {/* Explanatory Callout */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-slate-900 to-slate-950 border border-active-cyan/20 space-y-2">
              <h4 className="text-xs uppercase font-extrabold tracking-widest text-active-cyan font-rajdhani flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 animate-pulse" /> ResqNet Jaccard Fuzzy-Matching Engine
              </h4>
              <p className="text-[11px] text-slate-400 leading-relaxed font-mono">
                Rescue teams find a person but don&apos;t know who they are. Type their observed clothing, features, or location below. The engine calculates intersection tokens against the missing registry and ranks matches with matching keyword highlights.
              </p>
            </div>

            {/* Matcher Input Control */}
            <div className="space-y-2">
              <label className="text-xs uppercase font-extrabold tracking-widest text-slate-350 flex items-center gap-1.5">
                <Search className="w-4 h-4 text-active-cyan" /> Input Observed Features / Apparel / Location details:
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={matchQuery}
                  onChange={(e) => handleMatchSearch(e.target.value)}
                  placeholder="e.g. wearing green shirt Tivim bridge cane insulin braids..."
                  className="w-full p-4 bg-slate-900 border border-slate-800 rounded-xl text-sm placeholder-slate-500 focus:outline-none focus:border-active-cyan text-slate-100 pr-12 font-mono"
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                  <Search className="w-5 h-5 text-slate-500" />
                </div>
              </div>
            </div>

            {/* Results Grid */}
            <div className="space-y-4">
              <h4 className="text-xs uppercase font-extrabold tracking-widest text-slate-400 font-rajdhani">
                Matched Registry Results ({matcherResults.length})
              </h4>

              {matchQuery.trim() === "" ? (
                <div className="py-20 text-center text-slate-600 text-xs italic uppercase tracking-widest border border-dashed border-slate-900 rounded-2xl bg-slate-900/5">
                  Type query words above to trigger real-time search logic...
                </div>
              ) : matcherResults.length === 0 ? (
                <div className="py-20 text-center text-slate-500 border border-slate-900 rounded-2xl bg-slate-900/10 space-y-1">
                  <AlertCircle className="w-6 h-6 text-warning-amber mx-auto" />
                  <p className="text-xs uppercase font-bold tracking-widest text-slate-400">No similarity matches found</p>
                  <p className="text-[10px] text-slate-600">Try checking spelling or matching other key features.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {matcherResults.map(({ candidate, similarityScore, matchedTerms }) => (
                    <div 
                      key={candidate.id} 
                      className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 transition-all ${
                        similarityScore >= 50 
                          ? 'bg-emerald-950/20 border-emerald-500/40 shadow-[0_0_12px_rgba(16,185,129,0.05)]' 
                          : similarityScore >= 20
                            ? 'bg-cyan-950/20 border-cyan-500/30'
                            : 'bg-slate-900/40 border-slate-900'
                      }`}
                    >
                      <div className="flex gap-3 items-start flex-1 min-w-0">
                        {/* Candidate Avatar */}
                        <div className="w-14 h-14 rounded-lg overflow-hidden border border-slate-800 shrink-0 bg-slate-950 shadow">
                          {candidate.photo ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={candidate.photo} alt={candidate.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-700 select-none">
                              <span className="text-lg">👤</span>
                            </div>
                          )}
                        </div>

                        {/* Info details */}
                        <div className="space-y-1.5 flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h5 className="font-extrabold uppercase font-rajdhani text-base text-slate-200 truncate">
                              {candidate.name}
                            </h5>
                            <span className="text-[10px] text-slate-500 font-mono shrink-0">ID: {candidate.id}</span>
                          </div>

                          {candidate.shortDescription && (
                            <p className="text-[11px] text-slate-350 italic font-medium leading-normal bg-slate-950/40 p-1.5 rounded border border-slate-900">
                              &quot;{candidate.shortDescription}&quot;
                            </p>
                          )}

                          <div className="text-[11px] text-slate-400 space-y-1 font-mono">
                            <p><strong className="text-slate-500 font-bold uppercase tracking-wider text-[9px] block">Apparel / Observed features</strong> {candidate.features}</p>
                            <p><strong className="text-slate-500 font-bold uppercase tracking-wider text-[9px] block">Last Seen / Found Coordinates</strong> {candidate.lastSeen}</p>
                            {candidate.medical.toLowerCase() !== 'none' && (
                              <p className="flex items-center gap-1"><HeartPulse className="w-3 h-3 text-orange-500" /> <span className="text-orange-400 font-bold">Medical Alert: {candidate.medical}</span></p>
                            )}
                          </div>

                          {/* Highlight matching keywords */}
                          <div className="flex flex-wrap gap-1 mt-2">
                            <span className="text-[8px] text-slate-500 uppercase tracking-widest font-black flex items-center">Matched terms:</span>
                            {matchedTerms.map((term, i) => (
                              <span key={i} className="px-1.5 py-0.2 rounded bg-active-cyan/20 border border-active-cyan/30 text-[8.5px] font-bold text-active-cyan uppercase tracking-wider">
                                {term}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Score Badge */}
                      <div className="sm:self-center flex flex-col items-center justify-center p-3 rounded-xl bg-slate-950 border border-slate-850 w-24 text-center shrink-0">
                        <span className="text-2xl font-black font-rajdhani text-active-cyan leading-none">{similarityScore}%</span>
                        <span className="text-[8px] text-slate-500 uppercase font-black tracking-widest mt-1">Match Index</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

      </main>
    </div>
  );
}
