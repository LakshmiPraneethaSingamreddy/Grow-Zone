import { useEffect, useState, type FormEvent, type KeyboardEvent } from "react";
import {
  MIN_SUGGESTION_QUERY_LENGTH,
  RECENT_SEARCH_LIMIT,
  SUGGESTION_DEBOUNCE_MS,
} from "../config";
import { getPlaceSuggestions } from "../api";
import type { HistoryItem, PlaceSuggestion } from "../types";
import { SearchIcon } from "./Icons";

interface Props {
  query: string;
  setQuery: (value: string) => void;
  onSearch: (query: string, place?: PlaceSuggestion) => void;
  loading: boolean;
  recent: HistoryItem[];
}

export function SearchHero({ query, setQuery, onSearch, loading, recent }: Props) {
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<PlaceSuggestion | null>(null);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [suggestionsError, setSuggestionsError] = useState<string | null>(null);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const activeSuggestionId =
    activeSuggestion >= 0 && activeSuggestion < suggestions.length
      ? `location-option-${suggestions[activeSuggestion].id}`
      : undefined;

  useEffect(() => {
    const clean = query.trim();
    if (selectedPlace || clean.length < MIN_SUGGESTION_QUERY_LENGTH) {
      setSuggestions([]);
      setSuggestionsOpen(false);
      setSuggestionsLoading(false);
      setSuggestionsError(null);
      return;
    }

    const controller = new AbortController();
    setSuggestionsLoading(true);
    setSuggestionsError(null);
    const timer = window.setTimeout(() => {
      getPlaceSuggestions(clean, controller.signal)
        .then((results) => {
          setSuggestions(results);
          setSuggestionsOpen(results.length > 0);
          setActiveSuggestion(-1);
        })
        .catch((error: unknown) => {
          if (!controller.signal.aborted) {
            setSuggestions([]);
            setSuggestionsOpen(false);
            setSuggestionsError(
              error instanceof Error ? error.message : "Location suggestions are unavailable",
            );
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setSuggestionsLoading(false);
        });
    }, SUGGESTION_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, selectedPlace]);

  function choosePlace(place: PlaceSuggestion) {
    const label = `${place.city}, ${place.state}`;
    setSelectedPlace(place);
    setQuery(label);
    setSuggestionsOpen(false);
    setSuggestions([]);
    onSearch(label, place);
  }

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSearch(query, selectedPlace ?? undefined);
  };

  const handleSuggestionKeys = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" && suggestions.length > 0) {
      event.preventDefault();
      setSuggestionsOpen(true);
      setActiveSuggestion((active) => Math.min(active + 1, suggestions.length - 1));
    } else if (event.key === "ArrowUp" && suggestions.length > 0) {
      event.preventDefault();
      setActiveSuggestion((active) => Math.max(active - 1, -1));
    } else if (event.key === "Escape") {
      setSuggestionsOpen(false);
      setActiveSuggestion(-1);
    } else if (
      event.key === "Enter" &&
      suggestionsOpen &&
      activeSuggestion >= 0 &&
      activeSuggestion < suggestions.length
    ) {
      event.preventDefault();
      choosePlace(suggestions[activeSuggestion]);
    }
  };

  return (
    <section className="relative z-20 overflow-visible px-5 pb-20 pt-12 sm:px-8 sm:pb-24 sm:pt-16">
      <div className="hero-blob absolute left-1/2 top-2 h-72 w-[44rem] -translate-x-1/2 rounded-[50%] bg-[#e2ecd5]/70 blur-3xl" />
      <div className="relative mx-auto max-w-3xl text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#d2dfc8] bg-[#f4f7ed] px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#477056]">
          <span className="size-1.5 rounded-full bg-[#e29c45]" />
          Made for gardens across the USA
        </div>
        <h1 className="text-balance text-[2.65rem] font-bold leading-[1.04] tracking-[-0.055em] text-[#153b29] sm:text-6xl lg:text-[4.3rem]">
          Grow what thrives{" "}
          <span className="font-serif italic text-[#4d7b52]">where you live.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-[#5f7165] sm:text-lg">
          A planting guide tuned to your climate, frost dates, and growing season.
        </p>

        <form
          onSubmit={submit}
          onBlur={(event) => {
            if (
              !(event.relatedTarget instanceof Node) ||
              !event.currentTarget.contains(event.relatedTarget)
            ) {
              setSuggestionsOpen(false);
            }
          }}
          className="relative z-50 mx-auto mt-9 flex max-w-2xl flex-col gap-3 rounded-2xl border border-[#d9e1d4] bg-white p-2.5 shadow-[0_20px_50px_rgba(45,75,50,.12)] sm:flex-row"
        >
          <div className="relative flex min-w-0 flex-1 items-center gap-3 px-3">
            <SearchIcon className="size-5 shrink-0 text-[#809284]" />
            <input
              id="location-search"
              aria-label="Enter ZIP code or city"
              aria-autocomplete="list"
              aria-expanded={suggestionsOpen && suggestions.length > 0}
              aria-controls="location-suggestions"
              aria-activedescendant={activeSuggestionId}
              value={query}
              onChange={(event) => {
                setSelectedPlace(null);
                setActiveSuggestion(-1);
                setQuery(event.target.value);
              }}
              onKeyDown={handleSuggestionKeys}
              onFocus={() => {
                if (suggestions.length > 0) setSuggestionsOpen(true);
              }}
              placeholder="Enter ZIP code or city"
              autoComplete="postal-code"
              className="h-12 min-w-0 flex-1 bg-transparent text-base text-[#223d2d] outline-none placeholder:text-[#89968d]"
            />
          </div>
          <button
            disabled={loading}
            className="h-12 rounded-xl bg-[#1e6542] px-7 text-sm font-bold text-white shadow-[0_5px_14px_rgba(30,101,66,.2)] transition hover:bg-[#174f34] disabled:cursor-wait disabled:opacity-70"
          >
            {loading ? "Searching…" : "Find my plants"}
          </button>
          {suggestionsOpen && suggestions.length > 0 && (
            <div
              id="location-suggestions"
              role="listbox"
              aria-label="Location suggestions"
              className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[60vh] overflow-y-auto rounded-xl border border-[#d9e1d4] bg-white text-left shadow-xl"
            >
              {suggestions.map((place, index) => {
                const details = [place.county, place.zip].filter(Boolean).join(" · ");
                return (
                  <button
                    id={`location-option-${place.id}`}
                    key={place.id}
                    type="button"
                    role="option"
                    aria-selected={index === activeSuggestion}
                    onMouseDown={(event) => event.preventDefault()}
                    onMouseEnter={() => setActiveSuggestion(index)}
                    onClick={() => choosePlace(place)}
                    className={`flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition ${
                      index === activeSuggestion ? "bg-[#f0f5ed]" : "hover:bg-[#f7f8f3]"
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-[#294836]">
                        {place.city}, {place.state}
                      </span>
                      <span className="block truncate text-xs text-[#7b897f]">
                        {details || `${place.lat.toFixed(2)}, ${place.lon.toFixed(2)}`}
                      </span>
                    </span>
                    {details && (
                      <span className="shrink-0 text-xs text-[#7b897f]">
                        {place.lat.toFixed(2)}, {place.lon.toFixed(2)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </form>

        <div className="mt-2 min-h-5 text-xs text-[#7b897f]" aria-live="polite">
          {suggestionsLoading
            ? "Finding places…"
            : suggestionsError
              ? `${suggestionsError}. You can still search manually.`
              : null}
        </div>

        {recent.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-sm">
            <span className="mr-1 text-[#77867b]">Recent:</span>
            {recent.slice(0, RECENT_SEARCH_LIMIT).map((item) => (
              <button
                key={item.id}
                onClick={() =>
                  onSearch(
                    item.query,
                    item.lat !== undefined && item.lon !== undefined
                      ? {
                          id: 0,
                          city: item.city,
                          state: item.state,
                          zip: item.zip,
                          lat: item.lat,
                          lon: item.lon,
                        }
                      : undefined,
                  )
                }
                className="rounded-full border border-[#dce3d8] bg-white/70 px-3 py-1.5 font-medium text-[#42604b] transition hover:border-[#9eb49f] hover:bg-white"
              >
                {item.city}, {item.state}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
