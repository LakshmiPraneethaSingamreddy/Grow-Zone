# 🌱 GrowZone

**GrowZone helps US home gardeners know what to plant, and when, by turning a ZIP code into a hardiness zone, local frost dates and a set of plants that fit.**


## 💡 Inspiration

The US spans 13 hardiness zones, and a plant that thrives in one region can fail in another. Even inside one zone, planting times shift because frost dates differ from place to place. On top of that, every state has native plants that suit the local climate and wildlife better than most imports.

The information exists, but it is scattered. Each tool we found covers one piece: a zone lookup, a planting calendar, a native plant finder. We did not find one place that puts vegetables, fruits, herbs, trees, flowers and native plants side by side for your exact location, with planting dates and harvest times.

<!-- TODO: add the real moment that started this, in your own words. Start with "It started when one of us..." -->

## ⚡ What It Does

Type in your ZIP code or city. GrowZone works out your growing zone and your local frost dates. You get tiles of plants that suit your area: vegetables, fruits, herbs, trees, flowers and native plants. Each tile shows the best time to plant and how long until harvest. A "Plant now" switch shows only what you can plant this month, your past searches are saved so you can come back to them, and Ask GrowZone answers gardening questions using your location, visible plants, and GrowZone's crop and native-plant data.

_Screenshot or GIF coming once the app is connected to the backend._

## 🔧 How We Built It

- **Frontend: React, TypeScript, Vite, Tailwind CSS.** The search page, plant tiles, detail panel and history drawer. First version generated with Figma Make, then adapted by us.
- **Backend: Next.js API routes** _(planned)_. Takes a ZIP code or city, calls the data sources below, and returns one response for the whole page.
- **Postgres** _(planned)_. Stores our crop table, cached native plant lists, and each user's saved searches.
- **phzmapi.org.** Gives the USDA hardiness zone for a ZIP code.
- **Open-Meteo.** Historical daily temperatures, which we use to estimate the last spring frost and first fall frost.
- **GBIF and USDA PLANTS.** GBIF shows which plants are observed in a state, and USDA PLANTS tells us which ones are native.
- **Hosting: Vercel** _(planned)_.

```mermaid
flowchart LR
  U["User: ZIP or city"] --> F["Frontend: React + Vite"]
  F --> A["Backend: Next.js API"]
  A --> G["Geocoder"]
  A --> Z["phzmapi.org: zone"]
  A --> W["Open-Meteo: frost dates"]
  A --> N["GBIF + USDA PLANTS: natives"]
  A <--> D[("Postgres: crops, cache, history")]
```

```
frontend/   Vite + React app
backend/    Next.js API routes
```

## 🧗 Challenges We Ran Into

**We hit:** the plant data APIs we first planned to use were gone. Trefle and OpenFarm have both shut down, and none of the free APIs we found publish days to harvest or planting windows.

**We tried:** combining four public sources for location, zone, frost dates and native plants.

**We landed on:** building our own small crop table for planting windows and harvest times, drafted with AI help and spot-checked against university extension sources. _(in progress)_

<!-- TODO: add one more real challenge after Day 2 or 3, using the same "We hit X, we tried Y, we landed on Z" pattern. -->

## 🏅 Accomplishments That We're Proud Of

_To fill in after testing. Use real numbers only, for example how long a search takes or how many states we tested._

## 📚 What We Learned

_To fill in at the end: one technical lesson and one team lesson._

## 🔮 What's Next

_Draft, edit freely._

- **Next week:** a bigger, better-verified crop table.
- **Next semester:** microclimate and soil inputs, and more detail for each region.
- **The dream:** the first place a new gardener checks before planting anything.

## 👥 Team Members

| Name | Role | What they owned | Link |
|---|---|---|---|
| _Add name_ | _Role_ | _One thing they built_ | _GitHub or LinkedIn_ |

## 🧾 Credits and Disclosure

Everything below is third-party or AI-assisted. We list it here so it is clear what we built and what we used.

### AI assistance

- **Figma Make** generated the first version of the frontend UI from a prompt we wrote. We reviewed and changed that code.
- **Claude (Anthropic)** was used as a planning and coding assistant during the sprint.
- **OpenAI** powers Ask GrowZone and the one-shot garden planner. AI-generated answers and plans should be checked with your local extension office.
- **Crop dataset:** the plant table (planting windows, days to harvest, zone ranges) is drafted with AI assistance and spot-checked against university extension sources. It is not a verified or authoritative reference. _(in progress)_

### Data sources and APIs

| Source | Used for | Notes |
|---|---|---|
| [phzmapi.org](https://phzmapi.org) (frostline by waldoj) | Hardiness zone by ZIP code | Community project built from PRISM Climate Group data. It is **not** the official USDA map. |
| [PRISM Climate Group, Oregon State University](https://prism.oregonstate.edu) | Source of the zone data above | |
| [Open-Meteo](https://open-meteo.com) | Historical daily temperatures, used to estimate frost dates | Attribution required, see their terms. |
| [GBIF](https://www.gbif.org) | Plant occurrence records by state, used to find native plant candidates | Data is licensed per dataset. |
| [USDA PLANTS Database](https://plants.usda.gov) | Native status of plants | Public domain (CC0). |
| Geocoder _(to be decided)_ | ZIP code or city to coordinates | US Census Geocoder, Open-Meteo or Nominatim. |

### Open-source libraries

React, Vite, Tailwind CSS and TypeScript for the frontend. Backend libraries will be added here as we choose them. Exact versions are in each folder's `package.json`.

## ▶️ Running Locally

_To be added once the backend is in place._

## ⚠️ Disclaimer

GrowZone gives general guidance only. Frost dates are estimates, and microclimate, soil and local conditions matter. Check local extension-service advice before planting.

## 📄 License

_To be decided._