"use client";

import { useEffect, useState } from "react";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, Popup, Circle, FeatureGroup } from "react-leaflet";
import { Incident, RescueTeam } from "../../types";
import "leaflet/dist/leaflet.css";

interface DisasterMapProps {
  incidents: Incident[];
  teams: RescueTeam[];
  onSelectIncident?: (incident: Incident) => void;
  filterType?: string;
  showTeams?: boolean;
  showShelters?: boolean;
  showResolved?: boolean;
}

// Mock shelters across Goa
const GOA_SHELTERS = [
  { id: 's-1', name: 'Calangute Community shelter', lat: 15.5480, lng: 73.7630, capacity: '200 beds' },
  { id: 's-2', name: 'Panaji Municipal Indoor Stadium', lat: 15.4950, lng: 73.8150, capacity: '500 beds' },
  { id: 's-3', name: 'Margao Town Hall Shelter', lat: 15.2850, lng: 74.0080, capacity: '350 beds' },
  { id: 's-4', name: 'Mapusa Government School', lat: 15.5800, lng: 73.7650, capacity: '150 beds' }
];

export default function DisasterMap({
  incidents,
  teams,
  onSelectIncident,
  filterType = "all",
  showTeams = true,
  showShelters = true,
  showResolved = false
}: DisasterMapProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <div className="w-full h-full bg-slate-950 flex items-center justify-center border border-slate-800 rounded-2xl">
        <p className="text-xs uppercase font-extrabold tracking-widest text-slate-500 animate-pulse">
          Calibrating map sensors...
        </p>
      </div>
    );
  }

  // Create custom Tailwind HTML icons to bypass Next.js leaf icon-path crashes
  const createIncidentIcon = (severity: string, type: string) => {
    let emoji = "🌊";
    if (type === 'fire') emoji = "🔥";
    if (type === 'road_accident') emoji = "🚗";
    if (type === 'chemical_spill') emoji = "☣️";
    if (type === 'landslide') emoji = "🪨";
    if (type === 'cyclone') emoji = "🌀";
    if (type === 'building_collapse') emoji = "🏗️";
    
    const colorClass = 
      severity === 'critical' ? 'bg-red-600 animate-emergency-pulse' :
      severity === 'high' ? 'bg-orange-600 animate-pulse' : 'bg-amber-500';

    return L.divIcon({
      className: 'custom-leaflet-icon-incident',
      html: `
        <div class="relative flex items-center justify-center">
          <div class="w-8 h-8 rounded-full ${colorClass} border-2 border-slate-950 shadow-2xl flex items-center justify-center text-sm transform hover:scale-125 transition-all">
            ${emoji}
          </div>
          <div class="absolute -inset-1 rounded-full border border-red-500/20 animate-ping opacity-60 pointer-events-none"></div>
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });
  };

  const createTeamIcon = () => {
    return L.divIcon({
      className: 'custom-leaflet-icon-team',
      html: `
        <div class="w-8 h-8 rounded-xl bg-cyan-600 border-2 border-slate-950 shadow-xl flex items-center justify-center text-base animate-bounce">
          🚒
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });
  };

  const createResolvedIcon = () => {
    return L.divIcon({
      className: 'custom-leaflet-icon-resolved',
      html: `
        <div class="w-6 h-6 rounded-full bg-emerald-600 border-2 border-slate-950 shadow-md flex items-center justify-center text-xs font-black text-slate-100">
          ✓
        </div>
      `,
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });
  };

  const createShelterIcon = () => {
    return L.divIcon({
      className: 'custom-leaflet-icon-shelter',
      html: `
        <div class="w-7 h-7 rounded-lg bg-blue-600 border-2 border-slate-950 shadow-md flex items-center justify-center text-xs">
          🛡️
        </div>
      `,
      iconSize: [28, 28],
      iconAnchor: [14, 14]
    });
  };

  // Center on Goa
  const position: [number, number] = [15.4909, 73.8278];

  // Filter incidents based on status & filters
  const filteredIncidents = incidents.filter(i => {
    if (filterType !== "all" && i.type !== filterType) return false;
    if (i.status === "resolved") return showResolved;
    return true;
  });

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden border border-slate-800 shadow-2xl">
      <MapContainer 
        center={position} 
        zoom={11} 
        scrollWheelZoom={true} 
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* ACTIVE / PENDING INCIDENTS */}
        {filteredIncidents.map((incident) => {
          const isResolved = incident.status === "resolved";
          return (
            <FeatureGroup key={incident.id}>
              <Marker 
                position={[incident.location.lat, incident.location.lng]}
                icon={isResolved ? createResolvedIcon() : createIncidentIcon(incident.severity, incident.type)}
              >
                <Popup>
                  <div className="p-1 space-y-3 max-w-[280px] font-inter">
                    <div className="flex justify-between items-start border-b border-slate-700 pb-1.5">
                      <h4 className="font-extrabold uppercase font-rajdhani text-sm tracking-wide text-slate-100 flex items-center gap-1.5">
                        {incident.type === 'flood' ? '🌊' : incident.type === 'fire' ? '🔥' : '🚨'} {incident.type.replace('_', ' ')}
                      </h4>
                      <span className={`text-[9px] px-2 py-0.5 uppercase rounded-full font-bold border ${
                        incident.severity === 'critical' ? 'bg-red-950/60 border-red-500 text-red-400' :
                        incident.severity === 'high' ? 'bg-orange-950/60 border-orange-500 text-orange-400' :
                        'bg-amber-950/60 border-amber-500 text-amber-400'
                      }`}>
                        {incident.severity}
                      </span>
                    </div>

                    <div className="text-xs space-y-1 text-slate-300 leading-normal">
                      <p><span className="text-slate-500 block uppercase font-bold text-[9px] tracking-widest">Address</span> {incident.location.address}</p>
                      <p><span className="text-slate-500 block uppercase font-bold text-[9px] tracking-widest">Landmark</span> {incident.location.landmark}</p>
                      {incident.description && (
                        <p className="italic bg-slate-950/40 p-1.5 rounded border border-slate-800/80 mt-1">
                          &quot;{incident.description}&quot;
                        </p>
                      )}
                      <p className="mt-1"><span className="text-slate-500 block uppercase font-bold text-[9px] tracking-widest">Trapped Count</span> {incident.peopleAffected} persons</p>
                    </div>

                    <div className="pt-2 flex gap-1.5 border-t border-slate-850">
                      {onSelectIncident && (
                        <button
                          onClick={() => onSelectIncident(incident)}
                          className="w-full py-2 bg-gradient-to-r from-active-cyan to-blue-600 hover:from-active-cyan hover:to-blue-500 text-slate-950 text-xs font-black uppercase tracking-wider rounded-lg transition-all"
                        >
                          View Incident Control
                        </button>
                      )}
                    </div>
                  </div>
                </Popup>
              </Marker>

              {/* Red warning boundary circle for critical emergencies */}
              {incident.severity === 'critical' && !isResolved && (
                <Circle 
                  center={[incident.location.lat, incident.location.lng]}
                  radius={500} 
                  pathOptions={{ color: '#dc2626', fillColor: '#dc2626', fillOpacity: 0.1, weight: 1.5 }}
                />
              )}
            </FeatureGroup>
          );
        })}

        {/* ACTIVE RESCUE TEAMS */}
        {showTeams && teams.map((team) => (
          <Marker 
            key={team.id}
            position={[team.currentLocation.lat, team.currentLocation.lng]}
            icon={createTeamIcon()}
          >
            <Popup>
              <div className="p-1 space-y-2 max-w-[240px] font-inter">
                <div className="flex justify-between items-start border-b border-slate-700 pb-1">
                  <h4 className="font-extrabold uppercase font-rajdhani text-xs tracking-wider text-slate-100 flex items-center gap-1">
                    🚒 {team.name}
                  </h4>
                  <span className={`text-[9px] px-2 py-0.5 uppercase rounded-full font-bold ${
                    team.status === 'available' ? 'bg-emerald-950/60 border border-emerald-500 text-emerald-400' :
                    'bg-cyan-950/60 border border-cyan-500 text-cyan-400'
                  }`}>
                    {team.status}
                  </span>
                </div>
                <div className="text-xs space-y-1 text-slate-300">
                  <p><span className="text-slate-500 block uppercase font-bold text-[9px] tracking-widest">Base Hub</span> {team.currentLocation.address}</p>
                  <p><span className="text-slate-500 block uppercase font-bold text-[9px] tracking-widest">Specialties</span> {team.type.join(', ')}</p>
                  <p><span className="text-slate-500 block uppercase font-bold text-[9px] tracking-widest">Crew Size</span> {team.members} responders</p>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* SAFE COMMUNITY SHELTERS */}
        {showShelters && GOA_SHELTERS.map((shelter) => (
          <Marker 
            key={shelter.id}
            position={[shelter.lat, shelter.lng]}
            icon={createShelterIcon()}
          >
            <Popup>
              <div className="p-1 space-y-1 max-w-[200px] font-inter text-xs">
                <h4 className="font-extrabold uppercase font-rajdhani text-xs text-blue-400 flex items-center gap-1 border-b border-slate-700 pb-1">
                  🛡️ {shelter.name}
                </h4>
                <p className="mt-1 text-slate-300"><span className="text-slate-500 block uppercase font-bold text-[9px] tracking-widest">Space Cap</span> {shelter.capacity}</p>
              </div>
            </Popup>
          </Marker>
        ))}

      </MapContainer>
    </div>
  );
}
