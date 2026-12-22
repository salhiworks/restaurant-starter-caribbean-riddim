# Making Sunday Riddim yours

Most of the site is changed in the restaurant's dashboard, without touching
code. A few things are set once in the files, before the first deploy.

## In the dashboard (no code)

- **Menu, prices, sizes and choices (heat, sides, gravy, fillings, extras),
  what is sold out, opening and ordering hours, closures, delivery areas,
  payment methods, tax, pausing orders.** The website shows them as the
  dashboard sets them. The hours on the first poster are these hours.
- **Menu pictures:** add a photograph of your own to each item in the Menu
  section. The starter's own are cut out, without a background. A PNG or WebP
  of your own, cut out, stands on the poster with a solid black shadow; a
  photograph with a background (a JPEG) is shown as a pasted print with a white
  border. A dish without a picture is its name and its facts alone, which a
  poster can carry.
- **The Website page** (fields declared in `src/content/schema.ts`):
  - *Name and colour:* the name, set to the full width of the first poster,
    and the colour of the small marks (fader caps, the number on the order,
    the needle's band).
  - *The first poster:* the line over the headliner, the headliner, its
    picture and its ink, and up to five dishes for the black band. Name each
    dish exactly as on your menu; its sizes, prices and "sold out" follow by
    themselves. A headliner that is no longer on the menu is replaced by the
    first poster's own.
  - *The menu posters:* for each category its label (Side A), one plain line
    that says what is on it, its ink, its layout, its width and its headliner.
    Nothing is ever hidden: a category you do not list gets a plain poster.
  - *Choices shown as a fader:* the option groups that go from less to more.
  - *Strip across the wall:* one line for news; switch it off when there is
    nothing to say.
  - *The drum:* the page about how you cook.
  - *Visit page:* heading, text, getting here, and the place.
  - *Footer:* links (email, social) and the small print (allergens).

  Save a draft, look at it in the preview beside the fields, then publish.
  Earlier versions stay in History.

## In the files, once, before the first deploy

- **`index.html`:** the title, the description, the link-preview (Open Graph)
  tags and the `Restaurant` structured data. Search engines and link previews
  read this file as it is, before any published words arrive, so write your
  own name, street, city, phone and email here (the words should match what
  you publish on the Website page).
- **The inks:** `public/ink/<name>.webp`, one picture for each blend. A picture
  of your own works too: 700 × 480 px is enough, the colours running from top to
  bottom, light enough for black words everywhere (4.5:1). Add its name to
  `INKS` in `src/lib/posters.ts`, to `INK` in `src/content/schema.ts` and as a
  `[data-ink]` line in `src/styles.css`.
- **The link preview:** `public/photos/share.jpg` (1200 × 630) is a file,
  not a field.
- **The AI illustrations:** every food and room picture in this starter is an
  AI illustration made for the demo. Replace them with photographs of your own
  food and room before you open (`PHOTOS.md` lists each one, where it appears
  and its terms). Until the last one is replaced, the footer of your live site
  carries one small line saying the food pictures were made with AI.
- **The favicon:** `public/favicon.svg`.
- **The headliner's picture** is also preloaded in `index.html`. Replace it
  there as well when you change it, and keep its sizes the same as in
  `src/site/Home.tsx` (the browser suite checks it).

## The look

- **Colours and type** are CSS variables at the top of `src/styles.css`: one
  black, one paper white, the ink from the pictures. Names and headings are
  Gasoek One, in capitals; everything read at length is Barlow Semi Condensed.
  Both are self-hosted from `@fontsource`. Every line of a name is set to the
  full width of its column from the widths in `src/lib/type.ts`, so a longer
  name gets smaller, never cut. Another display face needs its own widths there.
- **Where a name breaks** into two lines is `PER` in `src/site/Home.tsx`: how
  wide, in ems, a line may be in each layout.
- **Keep it usable:** text contrast of at least 4.5:1, touch targets of at
  least 44 × 44 px, a visible focus ring, no sideways scrolling from 320 px
  up, and no motion when the visitor asks for reduced motion.
- **The dashboard's colour** is the `accent` and `accentText` props in
  `src/site/Admin.tsx`. The dashboard itself stays as the engine makes it.

## The demo restaurant

`src/demo/fixture.json` is the demo's menu, settings, hours and delivery
areas: a snapshot of what the engine returns, made by
`npm run snapshot-fixture` from a local engine database. Keep it fictional:
no real people, phone numbers or addresses (555-0100 to 555-0199 numbers and
`.example` domains are reserved for fiction; `npm test` checks this).

## Do not change

- The demo and preview notices in the footer and above "Place order", the
  "Demo order" labels and the "Demo dashboard" line (translate them if you
  need to; do not remove them).
- The mode logic in `src/lib/engine.ts`.
- The hidden spam-trap field in checkout.
- The tracking link format (`/track#t=…`).
- A field id in `src/content/schema.ts` that has been published: add new
  fields instead (and raise the schema's `version`).
