This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## GrowZone chat API

`POST /api/chat` sends a bounded gardening conversation and location context to OpenAI and returns `{ "answer": "..." }`. Set `OPENAI_API_KEY` in the repository-root `.env` file; `next.config.ts` loads that file for the backend. The model defaults to `gpt-6-luna` in `lib/config.ts`. Keep the API key server-side; never expose it through a `VITE_*` variable. The backend requires Node.js 22 or newer.

The JSON body contains a browser `sessionId`, `messages` (`user` and `assistant` roles), and `context` with `location` (`city`, `state`), `zone`, `frost` (`lastSpring`, `firstFall`, `growingSeasonDays`, `frostFree`), `plants`, and optional `selectedPlant`. Standard crop context is rebuilt from the server crop table using plant `id` and `category`; native plant summaries include `id`, `name`, `scientificName`, `category: "native"`, `type`, `bloomSeason`, and `notes`.

The endpoint sends at most the last 10 messages, accepts at most 8,000 combined message characters and 24 visible plants, caps the request body at 24 KiB, requests no more than 500 response tokens, and limits each browser session to 20 requests per hour. Apply `db/migrations/001_chat_rate_limits.sql` once to the Postgres database before enabling chat. Do not rerun `db/schema.sql` to apply this migration; that file drops the existing search-history table.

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
