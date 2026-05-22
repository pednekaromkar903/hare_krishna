import { RescueTeam } from "../types";

export const GOA_RESCUE_TEAMS: RescueTeam[] = [
  {
    id: 'team-001',
    name: 'Goa Fire & Rescue — Panaji Unit',
    type: ['fire', 'general', 'flood'],
    status: 'available',
    currentLocation: { lat: 15.4909, lng: 73.8278, address: 'Panaji Fire Station, Goa' },
    members: 8,
    contactNumber: '0832-2224234',
    resources: [
      { type: 'fire_extinguisher', quantity: 6, unit: 'units' },
      { type: 'life_jacket', quantity: 10, unit: 'units' },
      { type: 'first_aid', quantity: 8, unit: 'kits' },
      { type: 'stretcher', quantity: 4, unit: 'units' },
    ]
  },
  {
    id: 'team-002',
    name: 'North Goa Flood Response Team',
    type: ['flood', 'search_rescue'],
    status: 'available',
    currentLocation: { lat: 15.5726, lng: 73.7587, address: 'Mapusa Station, North Goa' },
    members: 6,
    contactNumber: '0832-2262222',
    resources: [
      { type: 'boat', quantity: 2, unit: 'units' },
      { type: 'life_jacket', quantity: 15, unit: 'units' },
      { type: 'rope_kit', quantity: 3, unit: 'kits' },
      { type: 'food_packets', quantity: 50, unit: 'packets' },
      { type: 'water_bottles', quantity: 100, unit: 'bottles' },
    ]
  },
  {
    id: 'team-003',
    name: 'NDRF Goa Detachment',
    type: ['search_rescue', 'flood', 'general'],
    status: 'available',
    currentLocation: { lat: 15.4131, lng: 73.9980, address: 'Vasco Da Gama, South Goa' },
    members: 12,
    contactNumber: '1078',
    resources: [
      { type: 'rope_kit', quantity: 5, unit: 'kits' },
      { type: 'stretcher', quantity: 6, unit: 'units' },
      { type: 'first_aid', quantity: 10, unit: 'kits' },
      { type: 'oxygen_cylinder', quantity: 4, unit: 'cylinders' },
      { type: 'food_packets', quantity: 80, unit: 'packets' },
    ]
  },
  {
    id: 'team-004',
    name: 'Goa Medical Emergency Response',
    type: ['medical'],
    status: 'available',
    currentLocation: { lat: 15.5009, lng: 73.8278, address: 'GMC Hospital, Panaji' },
    members: 5,
    contactNumber: '108',
    resources: [
      { type: 'medicine_kit', quantity: 8, unit: 'kits' },
      { type: 'stretcher', quantity: 4, unit: 'units' },
      { type: 'oxygen_cylinder', quantity: 6, unit: 'cylinders' },
      { type: 'first_aid', quantity: 10, unit: 'kits' },
    ]
  },
  {
    id: 'team-005',
    name: 'South Goa Rescue Unit',
    type: ['general', 'search_rescue'],
    status: 'available',
    currentLocation: { lat: 15.2832, lng: 74.0134, address: 'Margao, South Goa' },
    members: 7,
    contactNumber: '0832-2715000',
    resources: [
      { type: 'food_packets', quantity: 60, unit: 'packets' },
      { type: 'water_tanker', quantity: 1, unit: 'tanker' },
      { type: 'blankets', quantity: 30, unit: 'pieces' },
      { type: 'first_aid', quantity: 6, unit: 'kits' },
    ]
  },
  {
    id: 'team-006',
    name: 'Coastal Guard Auxillary — Goa',
    type: ['flood', 'search_rescue'],
    status: 'available',
    currentLocation: { lat: 15.5200, lng: 73.7700, address: 'Calangute Coast, North Goa' },
    members: 10,
    contactNumber: '1554',
    resources: [
      { type: 'boat', quantity: 3, unit: 'units' },
      { type: 'life_jacket', quantity: 20, unit: 'units' },
      { type: 'rope_kit', quantity: 4, unit: 'kits' },
    ]
  },
  {
    id: 'team-007',
    name: 'Hazmat Response Unit — Goa',
    type: ['hazmat', 'medical'],
    status: 'available',
    currentLocation: { lat: 15.4600, lng: 73.9800, address: 'Verna Industrial Area, Goa' },
    members: 6,
    contactNumber: '0832-2783000',
    resources: [
      { type: 'hazmat_suit', quantity: 8, unit: 'suits' },
      { type: 'oxygen_cylinder', quantity: 8, unit: 'cylinders' },
      { type: 'medicine_kit', quantity: 5, unit: 'kits' },
    ]
  },
  {
    id: 'team-008',
    name: 'Ponda General Relief Team',
    type: ['general', 'medical'],
    status: 'available',
    currentLocation: { lat: 15.4010, lng: 74.0140, address: 'Ponda, Central Goa' },
    members: 5,
    contactNumber: '0832-2312300',
    resources: [
      { type: 'food_packets', quantity: 100, unit: 'packets' },
      { type: 'water_bottles', quantity: 200, unit: 'bottles' },
      { type: 'blankets', quantity: 40, unit: 'pieces' },
      { type: 'first_aid', quantity: 8, unit: 'kits' },
      { type: 'medicine_kit', quantity: 4, unit: 'kits' },
    ]
  },
];
