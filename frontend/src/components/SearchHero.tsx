import type { FormEvent } from "react";
import { RECENT_SEARCH_LIMIT } from "../config";
import type { HistoryItem } from "../types";
import { SearchIcon } from "./Icons";

interface Props {
  query: string;
  setQuery: (value: string) => void;
  onSearch: (query: string) => void;
  loading: boolean;
  recent: HistoryItem[];
}

export function SearchHero({ query, setQuery, onSearch, loading, recent }: Props) {
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSearch(query);
  };

  return (
    <section className="relative overflow-hidden px-5 pb-20 pt-12 sm:px-8 sm:pb-24 sm:pt-16">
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
          className="mx-auto mt-9 flex max-w-2xl flex-col gap-3 rounded-2xl border border-[#d9e1d4] bg-white p-2.5 shadow-[0_20px_50px_rgba(45,75,50,.12)] sm:flex-row"
        >
          <label className="flex min-w-0 flex-1 items-center gap-3 px-3">
            <SearchIcon className="size-5 shrink-0 text-[#809284]" />
            <span className="sr-only">Enter ZIP code or city</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Enter ZIP code or city"
              autoComplete="postal-code"
              className="h-12 min-w-0 flex-1 bg-transparent text-base text-[#223d2d] outline-none placeholder:text-[#89968d]"
            />
          </label>
          <button
            disabled={loading}
            className="h-12 rounded-xl bg-[#1e6542] px-7 text-sm font-bold text-white shadow-[0_5px_14px_rgba(30,101,66,.2)] transition hover:bg-[#174f34] disabled:cursor-wait disabled:opacity-70"
          >
            {loading ? "Searching…" : "Find my plants"}
          </button>
        </form>

        {recent.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-sm">
            <span className="mr-1 text-[#77867b]">Recent:</span>
            {recent.slice(0, RECENT_SEARCH_LIMIT).map((item) => (
              <button
                key={item.id}
                onClick={() => onSearch(item.query)}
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
