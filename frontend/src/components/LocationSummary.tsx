import type { LookupResponse } from "../types";
import { CalendarIcon, MapPinIcon, SproutIcon } from "./Icons";

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );

interface Props {
  data: LookupResponse;
  onBuildPlan: () => void;
  planLoading: boolean;
}

export function LocationSummary({ data, onBuildPlan, planLoading }: Props) {
  return (
    <section className="relative overflow-hidden rounded-[1.75rem] bg-[#1d5b3d] px-6 py-7 text-white shadow-[0_16px_45px_rgba(28,73,48,.18)] sm:px-8 lg:flex lg:items-center lg:justify-between lg:px-10 lg:py-9">
      <div className="absolute -right-8 -top-20 size-64 rounded-full border-[35px] border-white/5" />
      <div className="relative">
        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#c9ddcf]">
          <MapPinIcon className="size-4" /> Your growing guide
        </div>
        <h2 className="text-3xl font-bold tracking-[-0.04em] sm:text-4xl">
          {data.location.city}, {data.location.state}
        </h2>
        <p className="mt-2 text-sm text-[#c9ddcf]">
          Growing season:{" "}
          <strong className="text-white">
            {data.frost.frostFree ? "Year-round" : `${data.frost.growingSeasonDays} days`}
          </strong>
        </p>
        <button
          type="button"
          onClick={onBuildPlan}
          disabled={planLoading}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#f2c464] px-4 py-2.5 text-sm font-bold text-[#23412e] shadow-sm transition hover:bg-[#f7d27f] disabled:cursor-wait disabled:opacity-70"
        >
          <SproutIcon className="size-4" />
          {planLoading ? "Building your plan…" : "Build my garden plan"}
        </button>
      </div>
      <div className="relative mt-7 flex flex-wrap items-stretch gap-3 lg:mt-0 lg:justify-end">
        <div className="flex min-w-32 flex-col justify-center rounded-2xl bg-[#f2c464] px-5 py-3 text-[#23412e]">
          <span className="text-[11px] font-bold uppercase tracking-[0.13em] opacity-70">
            Hardiness
          </span>
          <strong className="mt-0.5 text-2xl tracking-tight">
            Zone {data.zone}
            {data.zoneSource === "estimated" && (
              <span className="ml-1 text-xs font-medium opacity-70">(est.)</span>
            )}
          </strong>
        </div>
        {data.frost.frostFree ? (
          <FrostStat label="Frost" value="Frost-free year-round" />
        ) : (
          <>
            <FrostStat
              label="Last spring frost"
              value={data.frost.lastSpring ? formatDate(data.frost.lastSpring) : "Not available"}
            />
            <FrostStat
              label="First fall frost"
              value={data.frost.firstFall ? formatDate(data.frost.firstFall) : "Not available"}
            />
          </>
        )}
      </div>
    </section>
  );
}

function FrostStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-[145px] rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm">
      <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#bcd1c3]">
        <CalendarIcon className="size-3.5" />
        {label}
      </span>
      <strong className="mt-1.5 block text-sm">{value}</strong>
    </div>
  );
}