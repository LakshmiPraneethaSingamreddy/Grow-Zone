This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## GrowZone chat API

`POST /api/chat` sends a bounded gardening conversation and location context to OpenAI and returns `{ "answer": "..." }`. Set `OPENAI_API_KEY` in the repository-root `.env` file; `next.config.ts` loads that file for the backend. The model defaults to `gpt-6-luna` in `lib/config.ts`. Keep the API key server-side; never expose it through a `VITE_*` variable. The backend requires Node.js 22 or newer.

`POST /api/garden-plan` accepts a browser `sessionId`, `location` (`city`, `state`), `zone`, and `frost` context, then derives recommendations from the server crop catalog and returns `{ "plan": "..." }`. The model is asked for a friendly, concise three-week Markdown plan grounded in computed planting windows. If it uses unverified crop data, it discloses that once in a short note rather than labeling each crop. The UI separately notes that weather and soil can shift planting dates. Requests share the chat limit of 20 AI requests per browser session per hour and are bounded by an 8 KiB request body and 650 output tokens.

The JSON body contains a browser `sessionId`, `messages` (`user` and `assistant` roles), and `context` with `location` (`city`, `state`), `zone`, `frost` (`lastSpring`, `firstFall`, `growingSeasonDays`, `frostFree`), `plants`, and optional `selectedPlant`. Standard crop context is rebuilt from the server crop table using plant `id` and `category`; native plant summaries include `id`, `name`, `scientificName`, `category: "native"`, `type`, `bloomSeason`, and `notes`.

The endpoint sends at most the last 10 messages, accepts at most 8,000 combined message characters and 24 visible plants, caps the request body at 24 KiB, requests no more than 500 response tokens, and limits each browser session to 20 requests per hour. Apply `db/migrations/001_chat_rate_limits.sql` once to the Postgres database before enabling chat. Do not rerun `db/schema.sql` to apply this migration; that file drops the existing search-history table.

The assistant can call `get_crop` to search every crop record by ID or name, including unverified records; results include their verification status and source. `get_planting_plan` computes recommendations from the full catalog and returns up to 40 results, with truncation reported. `get_natives` reuses the Flora-backed cache and returns habitat and zone-fit details where available. Flora does not provide planting dates, so the assistant must not infer that a native is plantable now from its bloom season. Unverified crop data is presented as provisional, not authoritative. These tools use GrowZone's existing data sources and do not perform live web searches. Tool execution is bounded to six calls over two follow-up rounds per chat request.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
