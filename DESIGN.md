# Sunday Riddim — "Rainbow roll"

Design plan for the starter (Batch 02, row 15). The plan was made before the
build; the review rounds at the end say what changed and why.

## Subject, audience, the page's one job

Sunday Riddim is a fictional kitchen in Little River, Miami, that sells
through a hatch in a white wall. Several islands cook in it: jerk, oxtail,
roti, doubles, cou-cou. People order dinner on the way home, or a tray for a
crowd. The page's one job: make someone smell the smoke, then get the plate
set up the way they like it.

## Signature: posters off one roller

Dance posters are printed cheaply and read from a moving car. A printer puts
two or three inks side by side on one roller and lets them bleed into each
other: a rainbow roll. Every sheet gets its color in one pass, then one black
goes over it. The type is heavy and every line is set to the full width, so
the important words are the big ones, and a block of plain facts stands at the
bottom.

The website is a wall of those posters.

- The first screen is one: the name, the headliner, the supporting dishes in a
  black band, and in the facts block the real opening hours and whether orders
  are being taken. In front of it stands half a jerk chicken with a printed
  black shadow.
- Each part of the menu is a poster of its own, with its own blend and its own
  composition, pasted edge to edge with the next. The specials are the
  dubplate: a black sheet where the blend shows only through the letters.
- A dish keeps its poster's ink wherever it goes: in its window, as its line in
  the order, at checkout, and on the record.

## How the ink is proved to be ink

Purple-to-orange gradients are what a machine reaches for first. So:

- No sheet is a CSS gradient. Each blend is a picture, mixed the way inks mix,
  with bands that drift a little across the sheet, as a hand-fed roller leaves
  them. One blend, one direction, over the whole sheet.
- Paper shows. Every sheet has a rough unprinted edge, specks the ink missed,
  and grain in the ink and in the heavy black.
- One black. It sits a hair off, so a sliver of paper shows on one side of the
  big letters. There is no second type color, no glow, no blur, no soft shadow.
- The food's shadow is its own outline in the same black, moved down and right.

The only gradient in the stylesheet is the light on the vinyl of the record.

## Palette

| Name | Color | Use |
|---|---|---|
| Black | `#14110F` | everything printed; every place you choose |
| Paper | `#F5F5F0` | edges, the order, forms |
| Cap | `#FFC21A` | small marks: fader cap, the number on the order |

| Ink | From, through, to | Poster |
|---|---|---|
| yellow-pink-blue | `#FFD21E` `#FE6E9C` `#4FC4F7` | the first one |
| coral-mango | `#FE5F45` `#FF882C` `#FEC21B` | Side A, jerk |
| blue-lilac | `#4FC2F5` `#76B4FA` `#B9A5FF` | Side B, stews and curries |
| pink-coral | `#FE9CCB` `#FE8384` `#FF6B4F` | Side C, roti and patties |
| lime-aqua | `#D2E53A` `#5FD263` `#1FBFB4` | Side D, sides |
| blue-pink | `#6FB8FF` `#ACA4D8` `#FE94B8` | Cooler, drinks |
| mango-pink | `#FFB51B` `#FF9553` `#FF7DB9` | Last tune, sweet |

Red, gold and green never stand together. Every ink is light enough for the
black to pass 4.5:1 on its darkest spot, and that is measured on the pixels,
in the pictures and on the page.

## Type

- **Gasoek One**, in capitals: a Korean display face, as wide and heavy as cut
  wood type, with small counters that fill with ink. Names and headings.
- **Barlow Semi Condensed**, 500 and 700: the plain facts. It has the plain
  build of road signs and number plates.

`src/lib/type.ts` holds the measured width of every letter, so each line of a
name can be set to exactly the width of its column.

## Layout

```
the first poster                        the wall
+------------------------------------+  +-----------------------------+
| Menu  The drum  SUNDAY..  Track Ord |  | Side A   JERK          full |
+------------------------------------+  +------------------+----------+
| SUNDAY RIDDIM  ___________________ |  | Side B           | Side C   |
| JERK            (  half a jerk  )  |  | STEWS & CURRIES  | ROTI &.. |
| CHICKEN        (   chicken, in  )  |  +------------------+----------+
| Quarter Half    ( front of it  )   |  | Dubplates  SPECIALS   black |
|## With OXTAIL CURRY GOAT ( )#######|  +-------------+--------+------+
| hours | taking orders | street |[>]|  | Side D      | Cooler | Last |
+------------------------------------+  +-------------+--------+------+
```

On an upright window the name, the chicken and the headliner stack, each at
full width, and the button is under the thumb.

The set list calls the parts Side A, Side B, dubplates. That is a label, never
the only word: the heading beside it is "Jerk", "Sides", "Drinks", and one
plain line says what is on the poster.

## The desk, the order, the record

- **The desk.** An item window is the dish's poster on one side and a black
  mixing desk on the other. Things that go from less to more are a fader: heat,
  pepper sauce. It is a group of radio buttons with the strongest on top; the
  cap can be dragged, the words can be pressed, and the arrow keys move it.
- **The order.** Each line is a strip torn from its poster.
- **The record.** An order plays through five bands. The needle stands in the
  band of the order's real status and moves in when the kitchen changes it. The
  record turns only while somebody is working on the food.

## What was avoided

- Flag colors, palm trees, beaches, written accents, and any real artist,
  sound system, label or song.
- "Caribbean" as one place. A dish is named with the island it comes from
  where that is certain.
- Synthwave: no grid, no sun, no neon, no glow, and no purple to orange.
- One enormous word, edge-to-edge color columns, and type that fills the whole
  first screen with a dish on it: other starters in this collection have them.

## Self-critique of the plan

The first plan had one blend for the whole page and the menu as a list on it.
That was a background, not posters. It became one sheet for each part of the
menu, each composed differently. A turntable in the first screen would have
been decoration, so the record stands only where it tells the truth about
something: the order.

## Review rounds

Every round looked at the home page (first screen and whole length) at 1440,
1024, 820 and 390, the item window on a desktop and a phone, the order, the
checkout and the tracking page.

### Round 1

Weakest three:

1. **The chicken hid the name.** It covered half of "Riddim", and in smaller
   windows the end of "Chicken". It stands lower and further right now, and
   only its wing touches the name.
2. **The heads of the posters.** Neighbors began at different heights and the
   wall looked unsorted. Each has a black band with its label and its plain
   line, and the bands line up across a row.
3. **The close key lay over the choices** in the item window. The desk has a
   band of its own now, "Set it up", with the key in it.

Also: grain lay over small text and ate thin strokes, so small text is printed
above it; the title of "The drum" ran over its photograph; the add keys were
too small on a phone.

### Round 2

Weakest three:

1. **At 1024 px the drumstick stood on "Escovitch snapper".** The band now
   keeps as much room free as the dish takes, whatever its size.
2. **"Add to order $12.00" ran to the edge of a phone.** The key gives way
   before its words do.
3. **The hours broke into two lines at 1100 px.** Their column is as wide as
   they are.

Also: a stew without meat could be served with sides that have milk and egg, so
it has its own list of vegan sides; the sizes and the choices use the same
words, "Choose 1".

### Round 3, on the built site and with the browser suite

1. **A 320 px phone.** The wing covered the end of "Little River, Miami". The
   dish is smaller there.
2. **A longer restaurant name** pushed "Order" out of the black strip. The name
   in the strip gets smaller instead.
3. **A headliner that left the menu** left its picture on stage. The next
   headliner now comes with its own picture, prices and button.

Also: the first poster keeps the room for its prices, hours and supporting
dishes from the start, so nothing moves when the menu arrives; the owner's
dashboard no longer takes over the page's font weight; on a phone the specials' names were worn below 4.5:1 by the grain, so they
lie above it on plain black, like the small print; the wing on "The drum"
covered the last words of a paragraph, and the dish starts below it now;
"Roti", "Menu" and "Visit" were narrower than a finger (44 px), and the
page for a wrong address is a poster too.
