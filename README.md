# Sunday Riddim — Rainbow roll

**Live demo:** https://restaurant-demo-caribbean-riddim.vercel.app (simulated orders; the dashboard is included, and changes stay in your browser).

An ordering website for a Caribbean restaurant, built on the Profit Studio
Restaurant & Ordering Engine. It is a wall of dance posters: two or three inks
blended across one roller, everything else in one solid black, and the food
standing in front of its own name. The first poster has the night's headliner
on it and, where a poster gives the facts, the real opening hours and whether
orders are being taken. Every part of the menu is a poster of its own, pasted
edge to edge with the next. You set a dish up on a mixing desk, where the heat
is a fader, and an order plays through as a record: the needle moves in one
band each time the kitchen moves on. Menu, pickup and delivery, scheduled
orders, checkout, live order tracking and the restaurant's dashboard are
included.

Sunday Riddim is a fictional business; its pictures are AI illustrations
(`PHOTOS.md`).

```sh
npm install
npm run dev            # preview on http://127.0.0.1:5890 (simulated orders, no dashboard)
npm run build:demo     # the public demo in dist/ (demo dashboard, simulated orders)
npm run serve:demo     # serve that build locally
npm run build          # production (needs the restaurant's two public Supabase values)
npm test               # content, business data, fictional data and the three builds
```

Read `AGENTS.md` before changing anything, `CUSTOMIZE.md` for what to change
and where, `DESIGN.md` for why it looks as it does, and `RESTAURANT_ENGINE.md`
for how the three modes work.

Code: MIT. Pictures: their own terms, in `PHOTOS.md`.
