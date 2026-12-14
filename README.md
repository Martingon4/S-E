# Santa’s Workshop Gift Finder

A one-page holiday gift finder built for the AI Sprouts Winter Hackathon. It collects fictional interests and a budget, asks the Gemini API for three gift ideas and an elf debate, validates the response on the server, and shows Santa’s selected idea. A separate, clearly labeled sample demo works without an API key.

## Run locally

1. Install the dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and set `GEMINI_API_KEY` on the server. `GEMINI_MODEL` is optional and defaults to `gemini-3.5-flash-lite`.
3. Start the app with `npm run dev` and open `http://localhost:3000`.

The API key stays in the server environment. The browser sends only interests, budget, and currency to `/api/recommendations`; the app does not store them. Interests are sent to the AI provider for the request. Use fictional details in the demo.

## Gift catalog

The workshop currently has a local catalog of 32 gift ideas in `lib/gift-catalog.ts`. Gemini selects three distinct items from that catalog, and the server validates their IDs, titles, budget, and interests before showing them. This catalog is part of the app code; it is not a persistent database, and the gift entries are not managed through an admin screen.

## Demo without a key

Choose **Preview sample demo**. It loads a fixed fictional recipient and prewritten example results, clearly marked as **Sample demo · not live AI**. The primary **Find gift ideas** action uses the live provider and reports a recoverable configuration error if no key is present.

## Project structure

- `app/page.tsx` and `components/GiftFinder.tsx`: single-page form, states, and results.
- `components/GiftFinder.module.css`: responsive CSS Modules styles; shared palette tokens and base styles live in `app/globals.css`.
- `app/api/recommendations/route.ts`: request validation and server route.
- `lib/providers/gemini-provider.ts`: server-only Gemini API adapter and timeout.
- `lib/validation.ts` and `lib/recommendation-validation.ts`: input and recommendation validation.
- `lib/gift-catalog.ts` and `lib/prompt.ts`: local gift catalog, AI instructions, and structured-output schema.
- `lib/demo-data.ts`: clearly identified offline sample.
- `docs/devpost-submission.md`: submission fields and demo outline; details requiring team input are left blank.

## Build

Run `npm run build` for the production build, then `npm start` to serve it.
