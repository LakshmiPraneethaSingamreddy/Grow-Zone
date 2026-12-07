import cropData from "@/data/crops.json";
import { loadNativePlants } from "@/lib/nativeData";
import { CHAT_MAX_PLAN_CROPS } from "@/lib/config";
import { recommend, type Crop, type Plant } from "@/lib/plan";
import type { ChatContext } from "@/lib/chat";
import type { Tool } from "openai/resources/responses/responses";

const crops = cropData as unknown as Crop[];
const cropsById = new Map(crops.map((crop) => [crop.id, crop]));

export const CHAT_TOOLS: Tool[] = [
  {
    type: "function",
    name: "get_crop",
    description:
      "Look up any crop in GrowZone's complete crop catalog by ID, common name, or scientific name. This includes unverified crops; always report their verification status and source.",
    strict: true,
    parameters: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Crop ID, common name, or scientific name to look up",
        },
      },
      required: ["query"],
      additionalProperties: false,
    },
  },
  {
    type: "function",
    name: "get_planting_plan",
    description:
      "Get location-specific planting recommendations computed from the complete crop catalog, including unverified crop records. Results are ordered by what is plantable now and what opens soonest; check each record's verified flag.",
    strict: true,
    parameters: {
      type: "object",
      properties: {},
      required: [],
      additionalProperties: false,
    },
  },
  {
    type: "function",
    name: "get_natives",
    description:
      "Look up native plant candidates for the user's state and hardiness zone using Flora data. Results include habitat and hardiness-zone fit when available; they do not include planting dates.",
    strict: true,
    parameters: {
      type: "object",
      properties: {},
      required: [],
      additionalProperties: false,
    },
  },
];

function normalizedName(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function recommendationsFor(context: ChatContext): Plant[] {
  return recommend(crops, {
    zone: context.zone,
    frost: context.frost,
    today: new Date(),
  });
}

function findCrop(query: string, context: ChatContext): unknown {
  const key = normalizedName(query);
  if (key.length < 2 || key.length > 120) return { error: "Enter a crop ID or name" };

  const exactMatches = crops.filter((crop) =>
    [crop.id, crop.name, crop.scientificName].some((value) => normalizedName(value) === key),
  );
  const matches =
    exactMatches.length > 0
      ? exactMatches
      : crops.filter((crop) =>
          [crop.id, crop.name, crop.scientificName].some((value) =>
            normalizedName(value).includes(key) || key.includes(normalizedName(value)),
          ),
        );

  if (matches.length === 0) return { found: false, query };
  if (matches.length > 1) {
    return {
      found: false,
      ambiguous: true,
      totalMatches: matches.length,
      matches: matches.slice(0, 10).map(({ id, name, scientificName, verified }) => ({
        id,
        name,
        scientificName,
        verified,
      })),
    };
  }

  const crop = matches[0];
  if (!crop) return { found: false, query };
  const recommendation = recommendationsFor(context).find((plant) => plant.id === crop.id) ?? null;
  return {
    found: true,
    crop,
    dataStatus: crop.verified ? "verified" : "unverified; treat as provisional",
    localRecommendation: recommendation,
  };
}

function plantingPlan(context: ChatContext): unknown {
  const recommendations = recommendationsFor(context);
  const plants = recommendations.slice(0, CHAT_MAX_PLAN_CROPS).map((plant) => {
    const crop = cropsById.get(plant.id);
    if (!crop) throw new Error(`Missing crop catalog record for ${plant.id}`);
    return { ...plant, verified: crop.verified };
  });
  return {
    location: context.location,
    zone: context.zone,
    totalCatalogCrops: crops.length,
    eligibleCropCount: recommendations.length,
    returnedCropCount: plants.length,
    truncated: recommendations.length > plants.length,
    plants,
  };
}

export async function executeChatTool(
  name: string,
  argumentsJson: string,
  context: ChatContext,
): Promise<unknown> {
  let args: unknown;
  try {
    args = JSON.parse(argumentsJson);
  } catch {
    return { error: "Tool arguments were not valid JSON" };
  }

  if (!isRecord(args)) {
    return { error: "Tool arguments must be an object" };
  }

  if (name === "get_crop") {
    const query = args.query;
    if (typeof query !== "string" || query.length > 120) {
      return { error: "Provide a crop ID or name under 120 characters" };
    }
    return findCrop(query, context);
  }
  if (name === "get_planting_plan") return plantingPlan(context);
  if (name === "get_natives") {
    const natives = await loadNativePlants(context.location.state, context.zone);
    return {
      source: "Flora",
      location: context.location,
      zone: context.zone,
      plantingTimingAvailable: false,
      note: "Flora does not provide planting dates. Use habitat and zone fit as context, not as proof that a plant is suitable for every garden.",
      plants: natives,
    };
  }
  return { error: "Unknown GrowZone data tool" };
}
