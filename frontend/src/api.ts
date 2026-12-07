import type {
  HistoryResponse,
  LookupResponse,
  NativesResponse,
  PlaceSuggestion,
  Plant,
  ChatContext,
  ChatMessage,
  GardenPlanContext,
} from "./types";
import {
  API_BASE_URL,
  API_CHAT_PATH,
  API_HISTORY_PATH,
  API_GARDEN_PLAN_PATH,
  API_LOOKUP_PATH,
  API_NATIVES_PATH,
  API_SUGGEST_PATH,
  CHAT_MAX_CONTEXT_PLANTS,
  CHAT_MAX_INPUT_CHARS,
  CHAT_MAX_MESSAGES,
  MOCK_CHAT_DELAY_MS,
  MOCK_PLAN_DELAY_MS,
  MOCK_HISTORY_DELAY_MS,
  MOCK_LOOKUP_DELAY_MS,
  MOCK_NATIVES_DELAY_MS,
  MIN_SUGGESTION_QUERY_LENGTH,
  USE_MOCK,
} from "./config";

export class ApiError extends Error {
  constructor(
    message: string,
    public kind: "invalid" | "not-found" | "api" = "api",
  ) {
    super(message);
  }
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const plants: Plant[] = [
  {
    id: "tomato",
    name: "Tomato",
    scientificName: "Solanum lycopersicum",
    category: "vegetable",
    plantingWindow: "2 weeks after last frost",
    plantingStart: "2027-05-12",
    plantingEnd: "2027-06-15",
    daysToHarvest: 70,
    yearsToFirstHarvest: null,
    plantNow: true,
    notes: "Needs full sun and warm soil. Plant deeply and provide a sturdy cage or trellis.",
  },
  {
    id: "kale",
    name: "Lacinato Kale",
    scientificName: "Brassica oleracea var. palmifolia",
    category: "vegetable",
    plantingWindow: "4–6 weeks before last frost",
    plantingStart: "2027-03-17",
    plantingEnd: "2027-04-21",
    daysToHarvest: 60,
    yearsToFirstHarvest: null,
    plantNow: true,
    notes: "A cold-hardy leafy green. Harvest outside leaves first for a longer season.",
  },
  {
    id: "pepper",
    name: "Sweet Pepper",
    scientificName: "Capsicum annuum",
    category: "vegetable",
    plantingWindow: "2–3 weeks after last frost",
    plantingStart: "2027-05-14",
    plantingEnd: "2027-06-05",
    daysToHarvest: 75,
    yearsToFirstHarvest: null,
    plantNow: false,
    notes: "Start indoors 8–10 weeks before transplanting. Wait for consistently warm nights.",
  },
  {
    id: "strawberry",
    name: "Strawberry",
    scientificName: "Fragaria × ananassa",
    category: "fruit",
    plantingWindow: "Early spring, as soil becomes workable",
    plantingStart: "2027-04-05",
    plantingEnd: "2027-05-10",
    daysToHarvest: 90,
    yearsToFirstHarvest: null,
    plantNow: true,
    notes: "Choose a sunny, well-drained site and keep the crown just above soil level.",
  },
  {
    id: "raspberry",
    name: "Red Raspberry",
    scientificName: "Rubus idaeus",
    category: "fruit",
    plantingWindow: "Early spring while dormant",
    plantingStart: "2027-03-28",
    plantingEnd: "2027-05-01",
    daysToHarvest: 120,
    yearsToFirstHarvest: null,
    plantNow: false,
    notes: "Give canes room to spread and support them with a simple wire trellis.",
  },
  {
    id: "basil",
    name: "Genovese Basil",
    scientificName: "Ocimum basilicum",
    category: "herb",
    plantingWindow: "After soil warms above 50°F",
    plantingStart: "2027-05-18",
    plantingEnd: "2027-07-01",
    daysToHarvest: 50,
    yearsToFirstHarvest: null,
    plantNow: true,
    notes: "Pinch flower buds to encourage bushy growth and a longer leaf harvest.",
  },
  {
    id: "thyme",
    name: "Garden Thyme",
    scientificName: "Thymus vulgaris",
    category: "herb",
    plantingWindow: "2–3 weeks before last frost",
    plantingStart: "2027-04-07",
    plantingEnd: "2027-05-15",
    daysToHarvest: 90,
    yearsToFirstHarvest: null,
    plantNow: false,
    notes: "Prefers lean, sharply drained soil. Avoid overwatering established plants.",
  },
  {
    id: "honeycrisp",
    name: "Honeycrisp Apple",
    scientificName: "Malus domestica “Honeycrisp”",
    category: "tree",
    plantingWindow: "Early spring while tree is dormant",
    plantingStart: "2027-03-25",
    plantingEnd: "2027-05-05",
    daysToHarvest: null,
    yearsToFirstHarvest: 3,
    plantNow: false,
    notes: "Plant with a compatible pollinator nearby. Choose a disease-resistant rootstock.",
  },
  {
    id: "serviceberry",
    name: "Serviceberry",
    scientificName: "Amelanchier laevis",
    category: "tree",
    plantingWindow: "Spring or early fall",
    plantingStart: "2027-04-01",
    plantingEnd: "2027-05-20",
    daysToHarvest: null,
    yearsToFirstHarvest: 2,
    plantNow: true,
    notes: "A compact four-season tree with edible berries and excellent wildlife value.",
  },
  {
    id: "zinnia",
    name: "Zinnia",
    scientificName: "Zinnia elegans",
    category: "flower",
    plantingWindow: "After all danger of frost",
    plantingStart: "2027-05-12",
    plantingEnd: "2027-07-01",
    daysToHarvest: 60,
    yearsToFirstHarvest: null,
    plantNow: true,
    notes: "Direct sow in full sun. Cut flowers often to encourage continuous blooms.",
  },
  {
    id: "peony",
    name: "Garden Peony",
    scientificName: "Paeonia lactiflora",
    category: "flower",
    plantingWindow: "Early fall, 6 weeks before freeze",
    plantingStart: "2027-09-01",
    plantingEnd: "2027-10-05",
    daysToHarvest: 365,
    yearsToFirstHarvest: null,
    plantNow: false,
    notes: "Plant eyes no more than two inches deep. Peonies prefer not to be moved.",
  },
  {
    id: "carrot",
    name: "Nantes Carrot",
    scientificName: "Daucus carota subsp. sativus",
    category: "vegetable",
    plantingWindow: "3–5 weeks before last frost",
    plantingStart: "2027-03-24",
    plantingEnd: "2027-05-12",
    daysToHarvest: 65,
    yearsToFirstHarvest: null,
    plantNow: true,
    notes: "Direct sow into loose, stone-free soil and keep the seed bed evenly moist.",
  },
];

const locationVariants: Record<string, Pick<LookupResponse, "location" | "zone" | "frost">> = {
  default: {
    location: { zip: "55401", city: "Minneapolis", state: "MN", lat: 44.98, lon: -93.27 },
    zone: "4b",
    frost: {
      lastSpring: "2027-04-28",
      firstFall: "2027-10-28",
      growingSeasonDays: 183,
      frostFree: false,
    },
  },
  boulder: {
    location: { zip: "80302", city: "Boulder", state: "CO", lat: 40.02, lon: -105.27 },
    zone: "6a",
    frost: {
      lastSpring: "2027-05-04",
      firstFall: "2027-10-07",
      growingSeasonDays: 156,
      frostFree: false,
    },
  },
  portland: {
    location: { zip: "97205", city: "Portland", state: "OR", lat: 45.52, lon: -122.68 },
    zone: "8b",
    frost: {
      lastSpring: "2027-03-15",
      firstFall: "2027-11-15",
      growingSeasonDays: 245,
      frostFree: false,
    },
  },
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, init);
  } catch {
    throw new ApiError("Can't reach the GrowZone server. Check your connection and try again.");
  }
  if (!response.ok) {
    // The backend sends { error: "..." } with a friendly message. Prefer it.
    let serverMessage: string | undefined;
    try {
      serverMessage = ((await response.json()) as { error?: string }).error;
    } catch {
      // not JSON (for example an HTML error page), use the defaults below
    }
    if (response.status === 400)
      throw new ApiError(serverMessage ?? "Enter a valid US ZIP code or city", "invalid");
    if (response.status === 404)
      throw new ApiError(serverMessage ?? "We couldn’t find that US location", "not-found");
    throw new ApiError(serverMessage ?? "Something went wrong while loading your garden guide");
  }
  return response.json() as Promise<T>;
}

// Pass sessionId to have the server save this search to the visitor's history.
export async function lookupLocation(
  query: string,
  sessionId?: string,
  place?: PlaceSuggestion,
): Promise<LookupResponse> {
  const clean = query.trim();
  if (!USE_MOCK) {
    const params = new URLSearchParams({ q: clean });
    if (sessionId) params.set("sessionId", sessionId);
    if (place) params.set("place", JSON.stringify(place));
    return request(`${API_LOOKUP_PATH}?${params}`);
  }
  await wait(MOCK_LOOKUP_DELAY_MS);
  if (!clean || (/^\d+$/.test(clean) && !/^\d{5}$/.test(clean))) {
    throw new ApiError("Enter a valid US ZIP code or city", "invalid");
  }
  if (/london|paris|toronto|canada|uk/i.test(clean)) {
    throw new ApiError("We couldn’t find that location in the United States", "not-found");
  }
  if (/error/i.test(clean))
    throw new ApiError("The garden data service is temporarily unavailable");

  const key = /boulder|80302/i.test(clean)
    ? "boulder"
    : /portland|97205/i.test(clean)
      ? "portland"
      : "default";
  return { ...locationVariants[key], plants };
}

export async function getPlaceSuggestions(
  query: string,
  signal?: AbortSignal,
): Promise<PlaceSuggestion[]> {
  const clean = query.trim();
  if (clean.length < MIN_SUGGESTION_QUERY_LENGTH) return [];
  if (USE_MOCK) {
    return Object.values(locationVariants)
      .map(({ location }, index) => ({
        id: index + 1,
        city: location.city,
        state: location.state,
        zip: location.zip,
        lat: location.lat,
        lon: location.lon,
      }))
      .filter((place) =>
        `${place.city} ${place.state} ${place.zip}`.toLowerCase().includes(clean.toLowerCase()),
      );
  }
  const response = await request<{ suggestions: PlaceSuggestion[] }>(
    `${API_SUGGEST_PATH}?q=${encodeURIComponent(clean)}`,
    { signal },
  );
  return response.suggestions;
}

export async function getNativePlants(state: string, zone: string): Promise<NativesResponse> {
  if (!USE_MOCK) {
    return request(
      `${API_NATIVES_PATH}?state=${encodeURIComponent(state)}&zone=${encodeURIComponent(zone)}`,
    );
  }
  await wait(MOCK_NATIVES_DELAY_MS);
  return {
    natives: [
      {
        id: "butterfly-weed",
        name: "Butterfly Weed",
        scientificName: "Asclepias tuberosa",
        category: "native",
        type: "wildflower",
        bloomSeason: "Early to late summer",
        notes:
          "A drought-tolerant milkweed that supports monarch caterpillars and native pollinators.",
      },
      {
        id: "little-bluestem",
        name: "Little Bluestem",
        scientificName: "Schizachyrium scoparium",
        category: "native",
        type: "grass",
        bloomSeason: "Late summer",
        notes: "A clumping prairie grass with copper fall color and excellent winter structure.",
      },
      {
        id: "wild-bergamot",
        name: "Wild Bergamot",
        scientificName: "Monarda fistulosa",
        category: "native",
        type: "wildflower",
        bloomSeason: "Mid to late summer",
        notes:
          "Lavender blooms attract bees and butterflies. Thrives in average, well-drained soil.",
      },
      {
        id: "ninebark",
        name: "Common Ninebark",
        scientificName: "Physocarpus opulifolius",
        category: "native",
        type: "shrub",
        bloomSeason: "Late spring",
        notes:
          "A durable flowering shrub with peeling bark, seed heads, and strong wildlife value.",
      },
      {
        id: "red-oak",
        name: "Northern Red Oak",
        scientificName: "Quercus rubra",
        category: "native",
        type: "tree",
        bloomSeason: "Spring",
        notes: "A long-lived canopy tree supporting hundreds of species of moths and butterflies.",
      },
      {
        id: "new-england-aster",
        name: "New England Aster",
        scientificName: "Symphyotrichum novae-angliae",
        category: "native",
        type: "wildflower",
        bloomSeason: "Late summer to fall",
        notes:
          "Vivid purple flowers provide critical late-season nectar for migrating pollinators.",
      },
    ],
  };
}

export async function sendChat(
  messages: ChatMessage[],
  context: ChatContext,
  sessionId: string,
): Promise<string> {
  if (USE_MOCK) {
    await wait(MOCK_CHAT_DELAY_MS);
    const plant = context.selectedPlant;
    return plant
      ? `This is a demo response about ${plant.name}. Connect the backend to ask OpenAI for location-specific gardening advice.`
      : `This is a demo response for ${context.location.city}, ${context.location.state}. Connect the backend to ask OpenAI for location-specific gardening advice.`;
  }
  const recentMessages: ChatMessage[] = [];
  let inputLength = 0;
  for (const message of messages.slice(-CHAT_MAX_MESSAGES).reverse()) {
    if (inputLength + message.content.length > CHAT_MAX_INPUT_CHARS) break;
    recentMessages.unshift(message);
    inputLength += message.content.length;
  }
  if (recentMessages[0]?.role === "assistant") recentMessages.shift();
  const response = await request<{ answer: string }>(API_CHAT_PATH, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sessionId,
      messages: recentMessages,
      context: {
        ...context,
        plants: context.plants.slice(0, CHAT_MAX_CONTEXT_PLANTS),
      },
    }),
  });
  return response.answer;
}

export async function generateGardenPlan(
  context: GardenPlanContext,
  sessionId: string,
): Promise<string> {
  if (USE_MOCK) {
    await wait(MOCK_PLAN_DELAY_MS);
    return [
      `## Your three-week garden plan for ${context.location.city}, ${context.location.state}`,
      "",
      "### Week 1",
      "Check your beds for drainage, clear weeds, and gather supplies for crops whose planting window is open.",
      "",
      "### Week 2",
      "Prepare the soil and start any recommended seeds indoors according to their packet instructions.",
      "",
      "### Week 3",
      "Review the frost forecast before transplanting and keep notes on what you plant.",
      "",
      "This is a demo plan. Connect the backend to generate a schedule from GrowZone's local crop data.",
    ].join("\n");
  }
  const response = await request<{ plan: string }>(API_GARDEN_PLAN_PATH, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, ...context }),
  });
  return response.plan;
}

export async function getHistory(sessionId: string): Promise<HistoryResponse> {
  if (!USE_MOCK) return request(`${API_HISTORY_PATH}?sessionId=${encodeURIComponent(sessionId)}`);
  await wait(MOCK_HISTORY_DELAY_MS);
  return {
    searches: [
      {
        id: "sample-1",
        query: "55401",
        city: "Minneapolis",
        state: "MN",
        zone: "4b",
        createdAt: "2026-12-03T10:15:00Z",
      },
      {
        id: "sample-2",
        query: "Boulder, CO",
        city: "Boulder",
        state: "CO",
        zone: "6a",
        createdAt: "2026-11-20T14:30:00Z",
      },
      {
        id: "sample-3",
        query: "Portland, OR",
        city: "Portland",
        state: "OR",
        zone: "8b",
        createdAt: "2026-10-11T09:00:00Z",
      },
    ],
  };
}

export async function clearHistory(sessionId: string): Promise<void> {
  if (USE_MOCK) return;
  await request(`${API_HISTORY_PATH}?sessionId=${encodeURIComponent(sessionId)}`, {
    method: "DELETE",
  });
}
