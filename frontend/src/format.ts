import type { Plant } from "./types";

// Trees and many flowers have no "days to harvest", so never print "null days".
// Returns null when there is nothing sensible to show.
export function harvestStat(plant: Plant): { label: string; value: string } | null {
  const noun = plant.category === "flower" ? "bloom" : "harvest";
  if (plant.yearsToFirstHarvest) {
    const n = plant.yearsToFirstHarvest;
    return { label: `Time to first ${noun}`, value: `${n} ${n === 1 ? "year" : "years"}` };
  }
  if (plant.daysToHarvest) {
    return { label: `Time to ${noun}`, value: `${plant.daysToHarvest} days` };
  }
  return null;
}

export function harvestLabel(plant: Plant): string | null {
  const stat = harvestStat(plant);
  if (!stat) return null;
  return stat.label.startsWith("Time to first")
    ? `${stat.value} to first ${plant.category === "flower" ? "bloom" : "harvest"}`
    : `${stat.value} to ${plant.category === "flower" ? "bloom" : "harvest"}`;
}
