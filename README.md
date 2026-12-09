# 🌱 GrowZone

**GrowZone helps US home gardeners know what to plant, and when. Type a ZIP code or city and get your hardiness zone, local frost dates, and plants that fit your exact spot. An AI assistant then answers your questions using that data.**

Built for **AI OpenBuild** by a solo student developer, December 3-7, 2026.

| | |
|---|---|
| 🌐 **Live demo** | https://grow-zone-vcud.vercel.app/ |
| 🎥 **Demo video** | https://youtu.be/_Qzw9k36VAY |
| 💻 **Code** | https://github.com/LakshmiPraneethaSingamreddy/Grow-Zone |



![Search results](docs/results.png)
![Ask GrowZone](docs/chat.png)
![Three-week plan](docs/plan.png)




## 💡 Inspiration

Gardening is my hobby. When I first moved to the US and settled in, the first thing I wanted was a small garden on my balcony.
 
I quickly learned that gardening here changes a lot from place to place. What grows well, and when to plant it, depends on where you live: the hardiness zone, the frost dates, the length of the season. When I searched for what to plant, the answers were scattered. Vegetables were on one site, fruits on another, flowers on a third, and the planting times were written for someone else's climate.
 
I wanted one place where a resident anywhere in the US could enter their location and find everything they need: what to plant, when to plant it, and how long until harvest or bloom. That is how GrowZone started. The AI assistant came later, so a beginner like I was can ask a question and get an answer based on their own location instead of searching through five tabs.

## 👥 Who It's For

New and casual home gardeners in the US who do not know their zone or frost dates and do not want to read five extension-service tables to find out what to plant this month. It is also useful for anyone who wants to add native plants to their yard.

## ⚡ What It Does

- **Search by ZIP code or city.** A type-ahead dropdown tells apart places that share a name, such as Springfield, IL and Springfield, MO, by county.
- **Local growing profile.** Hardiness zone, average last spring frost, average first fall frost and the length of the growing season.
- **Plant tiles.** 113 vegetables, fruits, herbs, trees and flowers, filtered to what suits your zone and growing season. Each tile shows the planting window and the days (or years) until harvest or bloom.
- **"Plant now" switch.** Shows only what you can plant today, based on your frost dates.
- **Native plants tab.** Native plants for your state and zone, shown with a mix of wildflowers, shrubs, grasses and trees.
- **Ask GrowZone (AI chat).** Ask anything about growing. The assistant knows your location, frost dates and the plants on screen, and looks up GrowZone's own crop and native-plant data before it answers.
- **Three-week garden plan (AI).** One click produces a friendly, week-by-week plan for the next three weeks, built only from your computed planting windows.
- **Search history.** Past searches are saved per browser and can be cleared.

## 🤖 The AI

**Model:** OpenAI `gpt-6-luna`, called through the OpenAI Responses API from our backend, with reasoning effort set to none for speed and `store: false` so conversations are not stored by OpenAI. The API key stays on the server.

**Where AI does real work.** The plant list itself comes from transparent rules (see [How the numbers are computed](#how-the-numbers-are-computed)), not a model. AI is used where language and judgment matter:

| Feature | What the AI does |
|---|---|
| **Ask GrowZone** | Answers free-form gardening questions in plain language, grounded in the user's location, frost dates, visible plants and GrowZone's data. |
| **Three-week garden plan** | Turns the computed planting windows into a short, friendly week-by-week plan with exact dates. |
| **Crop table drafting** (during development) | AI helped draft the first version of the crop table, which we then checked against university extension sources. |

**The assistant uses tools, not guesses.** The model can call three functions on our server and answers from what they return:

| Tool | Returns |
|---|---|
| `get_crop` | One crop by ID, common name or scientific name: zones, planting timing, days to harvest, notes, whether it is verified, and its sources. |
| `get_planting_plan` | The plants that suit the user's place, ordered by what can be planted now and what opens soonest, with a verified flag on each. |
| `get_natives` | Native plant candidates for the user's state and zone from the Flora API, with habitat and hardiness-zone fit. |

The server caps each question at 6 tool calls over 2 rounds.

**Guardrails**

- **Server-side context.** The browser sends the place and plant IDs, but the server rebuilds each plant's planting data from its own crop table. A tampered request cannot feed the model made-up plants.
- **Data is not instructions.** The prompt tells the model to treat the user's messages, plant notes and tool results as data, and to ignore any instruction inside them.
- **Honest about uncertainty.** Crops whose data is not verified are described as provisional. Native plants have no planting dates in our data, so the assistant must not guess when to plant them.
- **No chemical advice.** Questions about pesticides, herbicides or fungicides are referred to the local cooperative extension office.
- **Cost and abuse limits.** 20 AI requests per browser session per hour (shared by chat and plan, stored in Postgres), at most 10 messages and 8,000 characters of input, a 24 KB request cap, and 500 output tokens for chat or 650 for the plan.

**Example inputs and outputs (For Cincinnati, OH)**

|**User asks** | **Tools Called** | **Answer**|
|---|---|---|
|"Why wait on tomatoes?" |`get_crop("tomato")` |Tomatoes are warm-season plants and are sensitive to frost, so planting them outdoors too early can damage or kill them. For Cincinnati, the local planting window shown is April 18–May 23, about 1–6 weeks after the listed last spring frost. Wait until that window and until frost risk has passed; cold soil and chilly nights can also slow their growth. |
| "What can I plant now?"| `get_planting_plan()`| For Cincinnati (zone 6b), the planting plan flags daffodil and tulip bulbs as plantable now, within their fall windows. The bulb timing is listed as provisional guidance because these records are unverified. For spring planting, the next window opens February 28 for crops such as kale, collards, and peas; the plan does not flag them as plantable yet. Local soil and weather conditions can shift timing.|
| "What pesticide should I spray on my roses?" | none |I can’t recommend pesticide products or tell you what to spray. The right response depends on the pest or disease, and unnecessary spraying can harm pollinators and other beneficial insects. Contact your local county or state cooperative extension office for advice; if you can, share a photo and describe the symptoms and when they appeared. |


**Three-week plan, sample output (For Cincinnati, OH):** 

    Three-week garden plan

    Week 1: December 8–14
    The daffodil and tulip planting windows are open. Plant bulbs in well-drained soil if the ground is workable; if it’s frozen or waterlogged, wait for a better stretch.

    Week 2: December 15–21
    This is the last week of the listed planting window for daffodils. Tulips are still within their window, so you can plant those too if conditions allow.

    Week 3: December 22–28
    No listed crop planting windows overlap this week. Use the time to clean and sharpen garden tools, tidy pots, and sketch out next season’s beds.

    Dates are a guide—local weather, soil, and garden conditions matter. This plan uses a subset of eligible crops. The bulb timing and planting notes are based on unverified crop records.

## 🔧 How We Built It

- **Frontend: React 19, TypeScript, Vite, Tailwind CSS 4.** Search page, plant tiles, detail panel, history drawer, chat panel and plan panel. `react-markdown` renders the AI's formatted replies. The first version of the UI was generated with Figma Make, then wired up and extended by us.
- **Backend: Next.js 16 API routes (Node 22).** One lookup call returns the location, zone, frost dates and plants for the whole page.
- **Database: Neon Postgres.** Search history, cached native plant lists, cached climate summaries and chat rate limits.
- **AI: OpenAI Responses API** (`openai` Node SDK).
- **Hosting: Vercel**, as two projects: the Vite frontend and the Next.js backend.

```mermaid
flowchart LR
  U["User: ZIP or city"] --> F["Frontend: React + Vite"]
  F --> A["Backend: Next.js API"]
  A --> G["Open-Meteo geocoding<br/>+ Zippopotam.us ZIP fallback"]
  A --> Z["phzmapi.org: hardiness zone"]
  A --> W["Open-Meteo archive: frost dates"]
  A --> N["Flora API: native plants"]
  A --> C["crops.json: 113 crops + planting rules"]
  A <--> D[("Neon Postgres: history, caches, rate limits")]
  A <--> O["OpenAI: chat + garden plan<br/>(tools read crops, plan, natives)"]
```

### How the numbers are computed

1. **Location.** Open-Meteo geocoding finds the place. If it does not know a small ZIP code, Zippopotam.us (GeoNames) fills the gap.
2. **Hardiness zone.** phzmapi.org returns the zone for a ZIP code. For a city search with no ZIP, we estimate it from the average coldest night of the last 10 years (each half-zone is 5°F wide).
3. **Frost dates.** We pull about 10 years of daily low temperatures from Open-Meteo. A day at 32°F or colder counts as a frost day. The last spring frost and first fall frost are the **median** day of the year across those years. If fewer than half the years had a freeze, the place is treated as frost-free.
4. **Plant list.** A rule-based function (`lib/plan.ts`, no machine learning) works from `data/crops.json`:
   - Spring and fall windows are stored as **weeks before or after** the last spring frost or first fall frost, so one table works for every location.
   - In frost-free places the table uses calendar months instead.
   - Perennials and trees are filtered by their hardiness-zone range.
   - Warm-season crops are dropped if the growing season is shorter than their days to harvest.
   - "Plant now" is true when the next window has already opened.
5. **Native plants.** The Flora API lists a state's native species alphabetically, which would give only plants starting with "A". We sample pages spread across the whole list, keep species that are native with a common name and not invasive, and prefer plants whose hardiness range includes the user's zone. Results are cached for 30 days per state and zone. They load only when the Native Plants tab is opened.
6. **Caching.** Climate summaries are cached for 90 days by rounded coordinates, so repeat searches skip the weather download.

### Project layout

```
frontend/              Vite + React app
  src/components/      SearchHero, PlantCard, PlantDetail, ChatPanel, GardenPlanPanel, ...
backend/               Next.js API
  app/api/             lookup, suggest, natives, history, chat, garden-plan, health
  lib/                 geocode, zone, frost, plan, flora, chat, chatTools, config, ...
  data/crops.json      the crop table (113 crops)
  db/                  schema.sql and migrations/
```

## 🧗 Challenges We Ran Into

**We hit:** the plant data APIs we first planned to use were gone. Trefle and OpenFarm have both shut down, and none of the free APIs we found publish days to harvest or planting windows.
**We tried:** combining public sources for location, zone, frost dates and native plants.
**We landed on:** building our own crop table for planting windows and harvest times, drafted with AI help and then checked against university extension sources. Checking mattered: it showed that our first draft had peas and carrots planted about two weeks too early, and that the "frost-free" months for warm-season crops were wrong.

**We hit:** the native plant list always began with "Ab..." and "Ac...", because the Flora API returns species alphabetically.
**We tried:** requesting more results at once, but that made the call too slow and it timed out.
**We landed on:** fetching four small pages spread across the whole list, then picking a mix of wildflowers, shrubs, grasses and trees.

**We hit:** an AI that can read a plant list can also repeat a wrong planting date with confidence.
**We tried:** giving the model the raw data in the prompt.
**We landed on:** tools that return the server's own computed windows and verification status, plus instructions to call unverified data provisional and never invent dates.



## 🧪 Testing and Limitations

### How we tested

- **Locations.** We searched ZIP codes and city names across several states, including Minneapolis (55401) and Miami (33101) as cold and frost-free examples, and small towns in Ohio (45069), New Mexico (88312, 88220), Florida (34953) and Colorado. Small-town ZIP codes that Open-Meteo did not know led to adding the Zippopotam.us fallback.
- **Crop data.** We compared the planting windows against published tables from university extension services (listed in [Credits](#crop-dataset)) and corrected the values that disagreed.
- **Mobile.** We used the deployed app on a phone, including with the keyboard open.
- **History.** We checked that history survives a refresh and a new tab in the same browser, and that it is empty in a different browser.
- **AI chat and plan.** We tested the assistant by hand with 50 questions across several places, including Cincinnati (45220), Parker, CO (80134) and Miami (33101). The questions covered planting timing ("What can I plant now?"), questions about specific plants, native plants, and out-of-scope requests such as pesticide advice. For the planting questions, we compared the answers against the planting windows shown in the app and against the extension tables behind our crop data. The dates matched in the cases we checked, with one exception: early on, the assistant gave wrong planting information for Miami, because it was relying on its own general knowledge. We fixed this by giving it tools that return GrowZone's computed data for the user's location, so it now answers from that data. We did not run a large or automated evaluation, so we can't say how often it is still wrong.

There is no automated test suite yet. That is the first thing we would add.

### Limitations and failure cases

- **Warm-climate planting windows are verified for South Florida only.** In places that rarely freeze, the table uses calendar months. These match University of Florida data, but Arizona's desert follows a different calendar (for example, tomatoes go in around February-March and again in July-August), so results for Phoenix and similar places may be off for warm-season crops. Cool-season crops match the Arizona calendar.
- **Only part of the crop table is fully verified.** Of 113 crops, **35 are verified** against extension tables, **40 more have extension-verified hardiness zones** but drafted planting windows, and **38 are AI-drafted and unverified**. The app and the AI both call unverified data provisional.
- **Planting dates are guides.** Frost dates are medians from 10 years of weather at a single point. They do not know your microclimate, soil, elevation or this year's weather.
- **The zone comes from a community map.** phzmapi.org is built from PRISM climate data and is not the official USDA map. Estimated zones for city searches without a ZIP code are rougher.
- **Native plants have no planting dates.** The Flora API does not provide them, and we show a sample of each state's natives, not a complete list.
- **The AI can still be wrong.** Tools and instructions reduce invented answers but cannot remove them. Answers carry an "AI-generated, check with your local extension office" notice.
- **History is per browser, not per person.** There are no accounts. A random session ID is stored in your browser, and clearing site data loses it.
- **Free-tier limits.** The Flora API allows 1,000 requests a month, so native lists are cached, and chat is limited to 20 AI requests per session per hour.

## 🏅 Accomplishments That We're Proud Of

- One search turns a ZIP code into a zone, frost dates and a plant list with planting windows, with no hand-entered data per place.
- A 113-crop table where every entry says how well it has been checked, and the AI is made to respect that.
- An AI assistant that answers from the app's own data through tools, with server-side validation, rate limits and a refusal on chemical advice.
- Shipped end to end in five days: frontend, backend, database, two deployments, and the AI features.
- Built something I'd actually use on my own balcony.
## 📚 What We Learned

- **I can build, test and deploy a real product within a week.** Going from an idea to a live app with a frontend, backend, database and AI features gave me confidence, and I'm proud of that.
- **Turning raw API data into something useful takes work.** I learned to pull data from several APIs (weather history, hardiness zones, geocoding, native plants) and turn it into planting windows that help someone decide what to plant.
- **AI answers are only as good as the data behind them.** When the assistant gave wrong planting information for Miami, the fix was to give it tools that return GrowZone's own computed data instead of letting it rely on general knowledge.
- **Gardening grows more than plants.** It also grows patience, peace of mind, goals and ambition, which helps in the long run. I hope GrowZone helps other people start that journey the way it helped me.

## 🔮 What's Next
- **Next week:** A bigger, fully verified crop table: verify the remaining 38 draft crops and the planting windows of the 40 zone-verified ones, and add region-specific planting windows for desert and Gulf climates.
- **Next semester:** Let users shop for seeds, fertilizers, tools and equipment inside GrowZone, with the AI assistant recommending what to buy for the plants they chose, instead of searching through thousands of products on other sites. Also raise the usage limits (today 20 AI requests per browser session per hour, and 1,000 Flora API requests a month on the free tier) by moving to higher-capacity plans, so users don't have to think about limits.
- **The dream:** "Go Global!". Frost dates already come from worldwide weather data, so the work is replacing the US-only parts (the hardiness zone lookup, the US place search and the US-based crop timing) with local sources for each country, and making GrowZone the first place any new gardener checks before planting anything.

## 👥 Team Members

| Name | Role | What they owned | Link |
|---|---|---|---|
| Lakshmi Praneetha Singamreddy | Solo developer | Everything: product, frontend, backend, data, deployment | https://github.com/LakshmiPraneethaSingamreddy |

## 🧾 Credits and Disclosure

Everything below is third-party or AI-assisted. We list it here so it is clear what we built and what we used.

### What was built during the event

The event ran November 5 to December 10, 2026. The repository's first commit is December 3, 2026, and all of the application code was written between December 3 and December 7. Before the event we had no GrowZone code. The pre-existing pieces are the third-party libraries and data sources listed below, and the first version of the UI, which Figma Make generated from our prompt during the event.

### AI assistance

- **OpenAI (`gpt-6-luna`)** powers Ask GrowZone and the three-week garden plan at runtime.
- **Claude (Anthropic)** was our planning and coding assistant throughout the sprint. We used it to design the architecture, draft code (including the location, frost-date and planting-window logic, place suggestions and the first version of the chat endpoint), help draft and cross-check the crop table against extension sources, and draft this README. We reviewed, changed and tested what it produced.
- **GitHub Copilot (VS Code)** was used to apply and refine changes in the code, such as moving settings into shared config files, hardening the chat endpoint and adding the garden planner. 
- **Figma Make** generated the first version of the frontend UI from a prompt we wrote. We reviewed and changed that code. `frontend/CLAUDE.md`, `frontend/AGENTS.md` and `frontend/.figma/` come from Figma Make, and `backend/AGENTS.md` is written by `next dev`. They are tooling files, not our documentation.
- **AI-generated answers and plans** inside the app should be checked with your local extension office.

### Crop dataset

`backend/data/crops.json` holds 113 crops. The first draft was written with AI assistance, then checked by us against these university extension sources:

- Colorado State University Extension, Vegetable Planting Guide
- University of Florida IFAS, Florida Vegetable Gardening Guide (SP103, VH021) and EDIS tree fact sheets
- University of Georgia Extension, Vegetable Planting Chart for Georgia (C963)
- Texas A&M AgriLife Extension, Texas Home Vegetable Gardening Guide
- University of Minnesota Extension, Planting the Vegetable Garden
- University of Arizona Extension, Vegetable Planting Calendar for Maricopa County
- Clemson University Cooperative Extension (Home & Garden Information Center) fact sheets
- NC State Extension Plant Toolbox (hardiness zones)
- Oregon State University Extension (cross-check only)

Each crop has a `verified` flag and a `source` field, and the 40 crops whose zones were verified are marked `zoneVerified`. **The table is not an authoritative reference.** It is an honest starting point that says how much each entry can be trusted.

### Data sources and APIs

| Source | Used for | Notes |
|---|---|---|
| [phzmapi.org](https://phzmapi.org) (frostline by waldoj) | Hardiness zone by ZIP code | Community project built from PRISM Climate Group data. It is **not** the official USDA map. |
| [PRISM Climate Group, Oregon State University](https://prism.oregonstate.edu) | Source of the zone data above | |
| [Open-Meteo](https://open-meteo.com) | Place search and historical daily temperatures for frost dates | Attribution required, see their terms. |
| [Zippopotam.us](https://zippopotam.us) (GeoNames data) | ZIP code to place, when Open-Meteo does not know a ZIP | |
| [Flora API](https://floraapi.com) | Native plant species, habitat and hardiness range | Free tier. Results are cached for 30 days. |
| [OpenAI API](https://platform.openai.com) | Chat assistant and garden plan | Used under OpenAI's terms. |

### Open-source libraries

Frontend: React, Vite, Tailwind CSS, TypeScript, react-markdown, remark-gfm. Backend: Next.js, React, `@neondatabase/serverless`, `openai`, dotenv, TypeScript. Exact versions are in each folder's `package.json`.

## ▶️ Running Locally

**You need:** Node.js 22 or newer, a Neon (or any Postgres) database, a [Flora API](https://floraapi.com) key and an OpenAI API key.

1. **Clone and install**
   ```bash
   git clone https://github.com/LakshmiPraneethaSingamreddy/Grow-Zone growzone && cd growzone
   (cd backend && npm install)
   (cd frontend && npm install)
   ```
2. **Create a `.env` file in the repository root** (one file shared by both apps; it is git-ignored). Never commit it.
   ```
   DATABASE_URL=postgres://...        # Neon connection string
   FLORA_API_KEY=...                  # native plants
   OPENAI_API_KEY=...                 # chat and garden plan
   FRONTEND_ORIGIN=                   # leave empty locally; set to your frontend URL in production
   VITE_API_URL=                      # leave empty locally (the dev server proxies /api)
   ```
3. **Create the tables.** Run `backend/db/schema.sql` once in your database, then `backend/db/migrations/001_chat_rate_limits.sql`. (`schema.sql` drops and recreates the history table, so do not rerun it on a database you want to keep.)
4. **Start both apps** in two terminals:
   ```bash
   cd backend && npm run dev     # API on http://localhost:3000
   cd frontend && npm run dev    # app on http://localhost:8843
   ```
   Open the frontend URL and search for `55401`.

**Deploying.** We use two Vercel projects, with root directories `backend/` and `frontend/`. Set `DATABASE_URL`, `FLORA_API_KEY`, `OPENAI_API_KEY` and `FRONTEND_ORIGIN` on the backend, and `VITE_API_URL` (the backend's URL, no trailing slash) on the frontend, then redeploy.

## 🔌 API

| Method and path | What it does |
|---|---|
| `GET /api/lookup?q=` | ZIP or city to location, zone, frost dates and the plant list. Optional `sessionId` saves the search. |
| `GET /api/suggest?q=` | Place suggestions for the search box. |
| `GET /api/natives?state=&zone=` | Native plants for a state and zone. |
| `GET` and `DELETE /api/history?sessionId=` | Read or clear a browser's saved searches. |
| `POST /api/chat` | The AI assistant. Body: `sessionId`, `messages`, `context`. Returns `{ answer }`. |
| `POST /api/garden-plan` | The three-week AI plan. Body: `sessionId`, `location`, `zone`, `frost`. Returns `{ plan }`. |
| `GET /api/health` | Health check. |

## ⚠️ Disclaimer

GrowZone gives general guidance only. Frost dates are estimates, and microclimate, soil and local conditions matter. AI-generated answers can be wrong. Check local extension-service advice before planting.

## 📄 License

MIT. See [LICENSE](LICENSE). The MIT license covers GrowZone's own code. The data sources, APIs and libraries listed above have their own terms.
