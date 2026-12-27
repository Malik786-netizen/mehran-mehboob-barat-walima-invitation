# Everlasting Invitation

A mobile-first, single-page wedding invitation made with React, Vite, TypeScript, and Framer Motion. Decorative artwork is drawn with CSS and SVG, so there are no stock photos or external image assets.

## Run locally

1. Install Node.js (npm is included).
2. In this folder, run `npm install`.
3. Run `npm run dev` and open the local URL Vite prints.

Useful commands:

- `npm run dev` — start the local preview
- `npm run build` — create the production build in `dist/`
- `npm run preview` — preview the production build
- `npm run typecheck` — check TypeScript types

## Personalize the invitation

Update the values in `src/config.ts`. The current names, family details, date, venue, schedule, and text are sample content. Before sharing the invitation, replace them with the real event details, then add the hosts’ WhatsApp number to `rsvpNumber` (digits only, including country code). The RSVP link appears once that number is set.

Add a licensed or original instrumental audio URL to `musicUrl` to show the music control. The control is hidden while that value is empty. The gallery cards are original CSS illustrations and can be replaced with your own images in `src/main.tsx` and `src/style.css`.

The Google Maps embed uses `mapQuery`; no API key is needed. The save-date button downloads an `.ics` file, and the adjacent link opens Google Calendar.
