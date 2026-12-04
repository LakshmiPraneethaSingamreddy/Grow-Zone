import type { DisplayPlant, Plant } from "../types";
import { CalendarIcon, CloseIcon, LeafIcon } from "./Icons";

const isNative = (plant: DisplayPlant): plant is Extract<DisplayPlant, { category: "native" }> =>
  plant.category === "native";
const date = (value: string) =>
  new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(
    new Date(`${value}T00:00:00Z`),
  );

export function PlantDetail({
  plant,
  onClose,
}: {
  plant: DisplayPlant | null;
  onClose: () => void;
}) {
  if (!plant) return null;
  const standard = !isNative(plant) ? (plant as Plant) : null;
  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#10251a]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={`${plant.name} growing guide`}
      onMouseDown={(event) => event.currentTarget === event.target && onClose()}
    >
      <div className="flex h-full w-full max-w-lg animate-[slideIn_.25s_ease-out] flex-col overflow-y-auto bg-[#fbfaf4] shadow-2xl">
        <div className="relative overflow-hidden bg-[#dfead6] px-7 pb-9 pt-7">
          <div className="absolute -right-12 -top-20 size-64 rounded-full border-[38px] border-white/25" />
          <button
            onClick={onClose}
            className="relative ml-auto flex size-10 items-center justify-center rounded-full bg-white/80 text-[#385241] transition hover:bg-white"
            aria-label="Close details"
          >
            <CloseIcon className="size-5" />
          </button>
          <div className="relative mt-10 flex size-16 items-center justify-center rounded-2xl bg-white/85 text-[#337251] shadow-sm">
            <LeafIcon className="size-9" />
          </div>
          <p className="relative mt-6 text-xs font-bold uppercase tracking-[0.14em] text-[#52725d]">
            {isNative(plant) ? `Native ${plant.type}` : plant.category}
          </p>
          <h2 className="relative mt-2 text-4xl font-bold tracking-[-0.045em] text-[#173b29]">
            {plant.name}
          </h2>
          <p className="relative mt-1.5 font-serif italic text-[#587060]">{plant.scientificName}</p>
        </div>
        <div className="space-y-7 p-7 sm:p-9">
          {standard ? (
            <>
              {standard.plantNow && (
                <div className="rounded-xl border border-[#c9e0cc] bg-[#eaf5e9] px-4 py-3 text-sm font-bold text-[#246344]">
                  This is a good time to plant in your area.
                </div>
              )}
              <section>
                <h3 className="flex items-center gap-2 text-sm font-bold text-[#234632]">
                  <CalendarIcon className="size-4" /> Planting schedule
                </h3>
                <p className="mt-3 text-lg font-semibold text-[#3b5744]">
                  {standard.plantingWindow}
                </p>
                <p className="mt-1 text-sm text-[#7b897f]">
                  {date(standard.plantingStart)} – {date(standard.plantingEnd)}
                </p>
              </section>
              <div className="grid grid-cols-2 gap-3">
                <DetailStat
                  label="Time to harvest"
                  value={
                    standard.yearsToFirstHarvest
                      ? `${standard.yearsToFirstHarvest} years`
                      : `${standard.daysToHarvest} days`
                  }
                />
                <DetailStat label="Category" value={standard.category} />
              </div>
            </>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <DetailStat label="Plant type" value={plant.type} />
              <DetailStat label="Bloom season" value={plant.bloomSeason} />
            </div>
          )}
          <section className="border-t border-[#dfe5dc] pt-6">
            <h3 className="text-sm font-bold text-[#234632]">Notes & growing tips</h3>
            <p className="mt-3 leading-7 text-[#5d6f63]">{plant.notes}</p>
          </section>
          <div className="rounded-2xl bg-[#f0ead9] p-5">
            <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#8b6f42]">
              Garden note
            </p>
            <p className="mt-2 text-sm leading-6 text-[#665d4b]">
              Observe your planting site for sun, drainage, and wind. Local conditions can shift
              ideal timing by a week or more.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[#e0e5dd] bg-white p-4">
      <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#929d94]">
        {label}
      </span>
      <strong className="mt-1 block capitalize text-sm text-[#31523e]">{value}</strong>
    </div>
  );
}
