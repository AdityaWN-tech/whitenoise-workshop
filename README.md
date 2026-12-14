# WhiteNoise Custom Design Workshop

Email-gated workshop site with an episode gallery, episode guides (web + PDF) and an admin panel.
Hono on Vercel, Neon Postgres for data, Vercel Blob for pictures and PDFs.

## Setup
1. `vercel env pull .env.local --yes` (needs `DATABASE_URL`, `BLOB_READ_WRITE_TOKEN` and `ADMIN_PASSWORD`; `SESSION_SECRET` is optional, a random one is kept in the database if it is missing)
2. `npm install`
3. `npm run migrate`, then `npm run seed` (adds Episode 01)
4. `npm run dev` and open http://localhost:3000

## Using it
- Visitors enter their email at `/access`; it is saved in `subscribers`, and a signed cookie keeps them in for a year. Entering the same email again lets returning visitors back in.
- Admin at `/admin`: add, edit and delete episodes, thumbnails, PDFs, tools, steps, links and prompts, and view or download collected emails.
- A new published episode appears in the gallery automatically. Its PDF guide is generated from the same content as its page, unless you upload a custom PDF.

`npm test` runs the unit tests.

## Scroll scenes (landing + episode 3D)

- Words for the landing story and the Episode 01 documentary live in `lib/content.js`; the flat illustrations in `lib/illustrations.js`.
- Scene code is in `src/` (GSAP ScrollTrigger + Three.js). After editing it run `npm run build:js`; the bundles in `public/js/` are committed so Vercel needs no build step.
- 3D models and renders are made by the Blender scripts in `scripts/blender/` (`npm run build:models`, needs Blender): `lamp.py` (landing hero + story lamp), `gallery.py` (possibilities gallery), `organiser.py` (Episode 01). To use a different episode model, export a GLB whose top-level objects are named like the component keys in `lib/content.js` (`dock`, `pens`, `cables`, `tray`, `sticky`, plus `base`) and point `model` at it.
- Without JavaScript, with reduced motion or without WebGL, every scene shows as a normal stacked page.
