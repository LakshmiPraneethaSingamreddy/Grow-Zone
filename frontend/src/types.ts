export type PlantCategory = "vegetable" | "fruit" | "herb" | "tree" | "flower";

export interface Location {
  zip: string;
  city: string;
  state: string;
  lat: number;
  lon: number;
}

export interface Plant {
  id: string;
  name: string;
  scientificName: string;
  category: PlantCategory;
  plantingWindow: string;
  plantingStart: string;
  plantingEnd: string;
  daysToHarvest: number | null;
  yearsToFirstHarvest: number | null;
  plantNow: boolean;
  notes: string;
}

export interface NativePlant {
  id: string;
  name: string;
  scientificName: string;
  category: "native";
  type: "wildflower" | "forb" | "shrub" | "tree" | "grass" | "aquatic";
  bloomSeason: string;
  notes: string;
  habitats?: string[];
  hardinessZoneMin?: string | null;
  hardinessZoneMax?: string | null;
  zoneFit?: "in-range" | "outside-range" | "unknown";
}

export interface LookupResponse {
  location: Location;
  zone: string;
  zoneSource?: "usda" | "estimated";
  frost: {
    lastSpring: string | null; // null where it never freezes
    firstFall: string | null;
    growingSeasonDays: number;
    frostFree: boolean;
  };
  plants: Plant[];
}

export interface NativesResponse {
  natives: NativePlant[];
}

export interface HistoryItem {
  id: string;
  query: string;
  city: string;
  state: string;
  zip?: string;
  lat?: number;
  lon?: number;
  zone: string;
  createdAt: string;
}

export interface PlaceSuggestion {
  id: number;
  city: string;
  state: string;
  county?: string;
  zip?: string;
  lat: number;
  lon: number;
}

export interface HistoryResponse {
  searches: HistoryItem[];
}

export type DisplayPlant = Plant | NativePlant;

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatContext {
  location: Pick<Location, "city" | "state">;
  zone: string;
  frost: LookupResponse["frost"];
  plants: DisplayPlant[];
  selectedPlant: DisplayPlant | null;
}

export interface GardenPlanContext {
  location: Pick<Location, "city" | "state">;
  zone: string;
  frost: LookupResponse["frost"];
}
