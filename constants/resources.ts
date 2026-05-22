import { DisasterType, Resource } from "../types";

export const DISASTER_RESOURCES: Record<DisasterType, Resource[]> = {
  flood: [
    { type: 'life_jacket', quantity: 5, unit: 'units' },
    { type: 'boat', quantity: 1, unit: 'unit' },
    { type: 'food_packets', quantity: 20, unit: 'packets' },
    { type: 'water_bottles', quantity: 30, unit: 'bottles' }
  ],
  heatwave: [
    { type: 'water_tanker', quantity: 1, unit: 'tanker' },
    { type: 'water_bottles', quantity: 50, unit: 'bottles' },
    { type: 'medicine_kit', quantity: 3, unit: 'kits' }
  ],
  earthquake: [
    { type: 'stretcher', quantity: 3, unit: 'units' },
    { type: 'first_aid', quantity: 5, unit: 'kits' },
    { type: 'rope_kit', quantity: 2, unit: 'kits' },
    { type: 'food_packets', quantity: 30, unit: 'packets' }
  ],
  drought: [
    { type: 'water_tanker', quantity: 2, unit: 'tankers' },
    { type: 'food_packets', quantity: 50, unit: 'packets' }
  ],
  fire: [
    { type: 'fire_extinguisher', quantity: 4, unit: 'units' },
    { type: 'oxygen_cylinder', quantity: 2, unit: 'cylinders' },
    { type: 'first_aid', quantity: 3, unit: 'kits' }
  ],
  landslide: [
    { type: 'chainsaw', quantity: 1, unit: 'unit' },
    { type: 'rope_kit', quantity: 3, unit: 'kits' },
    { type: 'stretcher', quantity: 2, unit: 'units' }
  ],
  building_collapse: [
    { type: 'rope_kit', quantity: 3, unit: 'kits' },
    { type: 'stretcher', quantity: 4, unit: 'units' },
    { type: 'oxygen_cylinder', quantity: 2, unit: 'cylinders' },
    { type: 'first_aid', quantity: 5, unit: 'kits' }
  ],
  chemical_spill: [
    { type: 'hazmat_suit', quantity: 4, unit: 'suits' },
    { type: 'oxygen_cylinder', quantity: 3, unit: 'cylinders' },
    { type: 'medicine_kit', quantity: 5, unit: 'kits' }
  ],
  cyclone: [
    { type: 'blankets', quantity: 20, unit: 'pieces' },
    { type: 'food_packets', quantity: 30, unit: 'packets' },
    { type: 'generator', quantity: 1, unit: 'unit' },
    { type: 'rope_kit', quantity: 2, unit: 'kits' }
  ],
  tsunami: [
    { type: 'boat', quantity: 2, unit: 'units' },
    { type: 'life_jacket', quantity: 10, unit: 'units' },
    { type: 'food_packets', quantity: 40, unit: 'packets' }
  ],
  road_accident: [
    { type: 'stretcher', quantity: 2, unit: 'units' },
    { type: 'first_aid', quantity: 3, unit: 'kits' },
    { type: 'medicine_kit', quantity: 2, unit: 'kits' }
  ],
  stampede: [
    { type: 'stretcher', quantity: 4, unit: 'units' },
    { type: 'first_aid', quantity: 5, unit: 'kits' },
    { type: 'medicine_kit', quantity: 3, unit: 'kits' }
  ],
};
