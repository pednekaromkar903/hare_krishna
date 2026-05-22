import { DisasterType, TeamType } from "../types";

export interface DisasterConfig {
  id: DisasterType;
  label: string;
  emoji: string;
  description: string;
  color: string;
  resources: string[];
  teamTypes: TeamType[];
  precautionCategory: string;
}

export const INDIA_GOA_DISASTERS: DisasterConfig[] = [
  {
    id: 'flood',
    label: 'Flood / Waterlogging',
    emoji: '🌊',
    description: 'Rising water, submerged roads, waterlogging',
    color: '#0891B2',
    resources: ['life_jacket', 'boat', 'water_tanker', 'food_packets', 'blankets'],
    teamTypes: ['flood', 'general'],
    precautionCategory: 'flood'
  },
  {
    id: 'cyclone',
    label: 'Cyclone / Strong Winds',
    emoji: '🌀',
    description: 'High-speed winds, storm surge, flying debris',
    color: '#7C3AED',
    resources: ['blankets', 'food_packets', 'generator', 'rope_kit', 'first_aid'],
    teamTypes: ['search_rescue', 'general'],
    precautionCategory: 'cyclone'
  },
  {
    id: 'fire',
    label: 'Fire / Wildfire',
    emoji: '🔥',
    description: 'Building fire, forest fire, gas leak fire',
    color: '#DC2626',
    resources: ['fire_extinguisher', 'oxygen_cylinder', 'first_aid', 'medicine_kit'],
    teamTypes: ['fire', 'medical'],
    precautionCategory: 'fire'
  },
  {
    id: 'landslide',
    label: 'Landslide',
    emoji: '🪨',
    description: 'Mudslide, hill collapse, road blockage',
    color: '#92400E',
    resources: ['chainsaw', 'rope_kit', 'stretcher', 'first_aid', 'food_packets'],
    teamTypes: ['search_rescue', 'general'],
    precautionCategory: 'landslide'
  },
  {
    id: 'earthquake',
    label: 'Earthquake',
    emoji: '🏚️',
    description: 'Ground shaking, building damage, collapse risk',
    color: '#B45309',
    resources: ['stretcher', 'first_aid', 'medicine_kit', 'food_packets', 'water_bottles'],
    teamTypes: ['search_rescue', 'medical'],
    precautionCategory: 'earthquake'
  },
  {
    id: 'heatwave',
    label: 'Heatwave / Heat Stroke',
    emoji: '☀️',
    description: 'Extreme heat, dehydration, heat stroke',
    color: '#F59E0B',
    resources: ['water_bottles', 'water_tanker', 'medicine_kit', 'first_aid'],
    teamTypes: ['medical', 'general'],
    precautionCategory: 'heatwave'
  },
  {
    id: 'drought',
    label: 'Drought / Water Scarcity',
    emoji: '🏜️',
    description: 'No drinking water, crop failure, famine risk',
    color: '#D97706',
    resources: ['water_tanker', 'water_bottles', 'food_packets'],
    teamTypes: ['general'],
    precautionCategory: 'drought'
  },
  {
    id: 'building_collapse',
    label: 'Building Collapse',
    emoji: '🏗️',
    description: 'Structure collapse, people trapped inside',
    color: '#64748B',
    resources: ['stretcher', 'rope_kit', 'first_aid', 'medicine_kit', 'oxygen_cylinder'],
    teamTypes: ['search_rescue', 'medical'],
    precautionCategory: 'building_collapse'
  },
  {
    id: 'road_accident',
    label: 'Road Accident',
    emoji: '🚗',
    description: 'Vehicle crash, injuries, road blockage',
    color: '#EF4444',
    resources: ['stretcher', 'first_aid', 'medicine_kit', 'blankets'],
    teamTypes: ['medical', 'general'],
    precautionCategory: 'road_accident'
  },
  {
    id: 'chemical_spill',
    label: 'Chemical / Gas Leak',
    emoji: '☣️',
    description: 'Toxic spill, gas leak, industrial accident',
    color: '#10B981',
    resources: ['hazmat_suit', 'oxygen_cylinder', 'medicine_kit', 'first_aid'],
    teamTypes: ['hazmat', 'medical'],
    precautionCategory: 'chemical_spill'
  },
  {
    id: 'tsunami',
    label: 'Tsunami',
    emoji: '🌊',
    description: 'Coastal wave surge, mass evacuation needed',
    color: '#1D4ED8',
    resources: ['boat', 'life_jacket', 'food_packets', 'water_bottles', 'blankets'],
    teamTypes: ['flood', 'search_rescue'],
    precautionCategory: 'tsunami'
  },
  {
    id: 'stampede',
    label: 'Stampede / Crowd Crush',
    emoji: '👥',
    description: 'Festival, market, or public place crush',
    color: '#BE123C',
    resources: ['stretcher', 'first_aid', 'medicine_kit'],
    teamTypes: ['medical', 'general'],
    precautionCategory: 'stampede'
  },
];
