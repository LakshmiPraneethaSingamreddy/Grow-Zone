import { useEffect, useMemo, useRef, useState } from "react";
import {
  ApiError,
  clearHistory,
  generateGardenPlan,
  getHistory,
  getNativePlants,
  lookupLocation,
  sendChat,
} from "./api";
import {
  CHAT_MAX_CONTEXT_PLANTS,
  DEFAULT_LOCATION_QUERY,
  HISTORY_LIMIT,
  HISTORY_STORAGE_KEY,
  RESULTS_SCROLL_DELAY_MS,
  SESSION_STORAGE_KEY,
} from "./config";
import type {
  DisplayPlant,
  ChatMessage,
  HistoryItem,
  LookupResponse,
  NativePlant,
  PlaceSuggestion,
} from "./types";
import { Filters, type CategoryFilter } from "./components/Filters";
import { ChatPanel } from "./components/ChatPanel";
import { GardenPlanPanel } from "./components/GardenPlanPanel";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { HistoryDrawer } from "./components/HistoryDrawer";
import { LocationSummary } from "./components/LocationSummary";
import { PlantCard } from "./components/PlantCard";
import { PlantDetail } from "./components/PlantDetail";
import { SearchHero } from "./components/SearchHero";
import { EmptyState, ErrorState, PlantSkeletons } from "./components/States";

const getSessionId = () => {
  let id = localStorage.getItem(SESSION_STORAGE_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(SESSION_STORAGE_KEY, id);
  }
  return id;
};

const storedHistory = (): HistoryItem[] => {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_STORAGE_KEY) ?? "[]") as HistoryItem[];
  } catch {
    return [];
  }
};

export default function App() {
  const [query, setQuery] = useState("");
  const [lastQuery, setLastQuery] = useState(DEFAULT_LOCATION_QUERY);
  const [lastPlace, setLastPlace] = useState<PlaceSuggestion | undefined>();
  const [result, setResult] = useState<LookupResponse | null>(null);
  const [natives, setNatives] = useState<NativePlant[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>(storedHistory);
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [plantNow, setPlantNow] = useState(false);
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState<DisplayPlant | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatPlant, setChatPlant] = useState<DisplayPlant | null>(null);
  const [chatInitialPrompt, setChatInitialPrompt] = useState("");
  const [chatOpenToken, setChatOpenToken] = useState(0);
  const [gardenPlanOpen, setGardenPlanOpen] = useState(false);
  const [gardenPlanLoading, setGardenPlanLoading] = useState(false);
  const [gardenPlan, setGardenPlan] = useState<string | null>(null);
  const [gardenPlanError, setGardenPlanError] = useState<string | null>(null);
  const gardenPlanRequestId = useRef(0);
  const [loading, setLoading] = useState(true);
  const [nativeLoading, setNativeLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getHistory(getSessionId())
      // The server is the source of truth. If it can't be reached we keep the local copy.
      .then(({ searches }) => setHistory(searches))
      .catch(() => undefined);
    runSearch(DEFAULT_LOCATION_QUERY, false);
  }, []);

  useEffect(() => {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
  }, [history]);

  async function runSearch(value: string, save = true, place?: PlaceSuggestion) {
    const clean = value.trim();
    gardenPlanRequestId.current += 1;
    setGardenPlanOpen(false);
    setGardenPlanLoading(false);
    setGardenPlan(null);
    setGardenPlanError(null);
    setChatOpen(false);
    setChatPlant(null);
    setSelected(null);
    setLastQuery(clean);
    setLastPlace(place);
    setLoading(true);
    setError(null);
    setCategory("all");
    setNatives([]);
    try {
      // Only real searches (not the automatic first load) are saved to history.
      const data = await lookupLocation(clean, save ? getSessionId() : undefined, place);
      setResult(data);
      setQuery(clean);
      if (save) {
        const item: HistoryItem = {
          id: crypto.randomUUID(),
          query: clean,
          city: data.location.city,
          state: data.location.state,
          zip: data.location.zip || undefined,
          lat: data.location.lat,
          lon: data.location.lon,
          zone: data.zone,
          createdAt: new Date().toISOString(),
        };
        setHistory((current) =>
          [
            item,
            ...current.filter((entry) => entry.city !== item.city || entry.state !== item.state),
          ].slice(0, HISTORY_LIMIT),
        );
      }
      window.setTimeout(
        () =>
          document
            .querySelector("#results")
            ?.scrollIntoView({ behavior: "smooth", block: "start" }),
        RESULTS_SCROLL_DELAY_MS,
      );
    } catch (caught) {
      setResult(null);
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Something went wrong while loading your garden guide",
      );
    } finally {
      setLoading(false);
    }
  }

  async function selectCategory(value: CategoryFilter) {
    setCategory(value);
    if (value === "native" && result && natives.length === 0 && !nativeLoading) {
      setNativeLoading(true);
      try {
        const response = await getNativePlants(result.location.state, result.zone);
        setNatives(response.natives);
      } catch {
        setError("Native plant recommendations are unavailable right now");
      } finally {
        setNativeLoading(false);
      }
    }
  }

  const visiblePlants = useMemo(() => {
    if (!result) return [];
    const source: DisplayPlant[] = category === "native" ? natives : result.plants;
    return source.filter((plant) => {
      const categoryMatch =
        category === "all" || category === "native" || plant.category === category;
      const nowMatch = !plantNow || ("plantNow" in plant && plant.plantNow);
      const textMatch = `${plant.name} ${plant.scientificName}`
        .toLowerCase()
        .includes(filter.toLowerCase());
      return categoryMatch && nowMatch && textMatch;
    });
  }, [result, natives, category, plantNow, filter]);

  function openChat(plant?: DisplayPlant) {
    const focusedPlant = plant ?? selected;
    setChatPlant(focusedPlant);
    setChatInitialPrompt(
      focusedPlant
        ? focusedPlant.category === "native"
          ? `Tell me about ${focusedPlant.name} for my garden.`
          : `Can I plant ${focusedPlant.name} now?`
        : "",
    );
    setChatOpenToken((current) => current + 1);
    setChatOpen(true);
  }

  async function sendChatMessages(messages: ChatMessage[]) {
    if (!result) throw new ApiError("Search for a location before asking GrowZone.");
    return sendChat(
      messages,
      {
        location: { city: result.location.city, state: result.location.state },
        zone: result.zone,
        frost: result.frost,
        plants: visiblePlants.slice(0, CHAT_MAX_CONTEXT_PLANTS),
        selectedPlant: chatPlant,
      },
      getSessionId(),
    );
  }

  async function buildGardenPlan() {
    if (!result) return;
    const requestId = ++gardenPlanRequestId.current;
    setGardenPlanOpen(true);
    setGardenPlanLoading(true);
    setGardenPlanError(null);
    try {
      const plan = await generateGardenPlan(
        {
          location: { city: result.location.city, state: result.location.state },
          zone: result.zone,
          frost: result.frost,
        },
        getSessionId(),
      );
      if (requestId === gardenPlanRequestId.current) setGardenPlan(plan);
    } catch (caught) {
      if (requestId === gardenPlanRequestId.current) {
        setGardenPlanError(
          caught instanceof ApiError
            ? caught.message
            : "Something went wrong while building your garden plan.",
        );
      }
    } finally {
      if (requestId === gardenPlanRequestId.current) setGardenPlanLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f8f7f0] text-[#203b2b]">
      <Header
        onHistory={() => setHistoryOpen(true)}
        onAsk={() => openChat()}
        askDisabled={!result || loading}
      />
      <main>
        <SearchHero
          query={query}
          setQuery={setQuery}
          onSearch={(value, place) => runSearch(value, true, place)}
          loading={loading}
          recent={history}
        />
        {error && (
          <div className="px-5">
            <ErrorState message={error} retry={() => runSearch(lastQuery, true, lastPlace)} />
          </div>
        )}
        {loading ? (
          <section className="mx-auto max-w-7xl px-5 pb-10 sm:px-8 lg:px-10">
            <div className="h-44 animate-pulse rounded-[1.75rem] bg-[#dfe8dc]" />
            <PlantSkeletons count={8} />
          </section>
        ) : (
          result && (
            <section id="results" className="scroll-mt-4 px-5 pb-6 sm:px-8 lg:px-10">
              <div className="mx-auto max-w-7xl">
                <LocationSummary
                  data={result}
                  onBuildPlan={buildGardenPlan}
                  planLoading={gardenPlanLoading}
                />
                <GardenPlanPanel
                  open={gardenPlanOpen}
                  loading={gardenPlanLoading}
                  plan={gardenPlan}
                  error={gardenPlanError}
                  onClose={() => setGardenPlanOpen(false)}
                  onRetry={buildGardenPlan}
                />
                <Filters
                  category={category}
                  onCategory={selectCategory}
                  plantNow={plantNow}
                  onPlantNow={setPlantNow}
                  filter={filter}
                  onFilter={setFilter}
                />
                {nativeLoading && category === "native" ? (
                  <PlantSkeletons count={6} />
                ) : visiblePlants.length ? (
                  <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {visiblePlants.map((plant) => (
                      <PlantCard
                        key={plant.id}
                        plant={plant}
                        onClick={() => setSelected(plant)}
                        onAsk={() => openChat(plant)}
                      />
                    ))}
                  </div>
                ) : (
                  <EmptyState filtered={Boolean(filter || plantNow)} />
                )}
              </div>
            </section>
          )
        )}
      </main>
      <Footer />
      <PlantDetail plant={selected} onClose={() => setSelected(null)} />
      <ChatPanel
        open={chatOpen}
        openToken={chatOpenToken}
        contextKey={
          result
            ? `${result.location.city},${result.location.state}:${result.zone}`
            : "no-location"
        }
        initialPrompt={chatInitialPrompt}
        onClose={() => setChatOpen(false)}
        onSend={sendChatMessages}
      />
      <HistoryDrawer
        open={historyOpen}
        items={history}
        onClose={() => setHistoryOpen(false)}
        onSelect={(item) => {
          setHistoryOpen(false);
          const place =
            item.lat !== undefined && item.lon !== undefined
              ? {
                  id: 0,
                  city: item.city,
                  state: item.state,
                  zip: item.zip,
                  lat: item.lat,
                  lon: item.lon,
                }
              : undefined;
          runSearch(item.query, true, place);
        }}
        onClear={() => {
          setHistory([]);
          clearHistory(getSessionId()).catch(() => undefined);
        }}
      />
    </div>
  );
}
