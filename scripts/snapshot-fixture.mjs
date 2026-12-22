#!/usr/bin/env node
// Builds Sunday Riddim's demo fixture from REAL engine output (contract C-16).
//
// It creates a throwaway database on the engine's LOCAL stack (Postgres
// template + PostgREST + Supabase Auth, all on this computer), configures the
// fictional restaurant through the engine's own owner API — exactly what an
// owner would do in the dashboard — and snapshots what the database returns:
// the admin menu, settings and configuration. It also records real quotes for
// varied carts (src/demo/parity.json) so the demo engine can be checked
// against the database (tests/demo-parity.test.mjs).
//
// Needs the engine's private workspace (the sibling restaurant-engine repo,
// with `npm run db:start` running):
//   RTE_WORKSPACE=../../../restaurant-engine npm run snapshot-fixture
// Local only; it never contacts a hosted service. Fictional business,
// reserved example domains, 555-01xx phone numbers.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, '..');
const workspace = path.resolve(process.env.RTE_WORKSPACE || path.join(site, '..', '..', '..', 'restaurant-engine'));
if (!fs.existsSync(path.join(workspace, 'testing', 'local-stack', 'gateway.mjs'))) {
  console.error(`The engine workspace was not found at ${workspace}. Set RTE_WORKSPACE.`);
  process.exit(1);
}
// An isolated database, state file and ports: never the engine's own preview.
const DB = 'rte_riddim_fixture';
process.env.RTE_HARNESS_DB = DB;
process.env.RTE_HARNESS_STATE = path.join(os.tmpdir(), 'rte-riddim-fixture.json');
process.env.RTE_HARNESS_GATEWAY_PORT = '55151';
process.env.RTE_HARNESS_POSTGREST_PORT = '55152';
process.env.RTE_HARNESS_AUTH_PORT = '55153';
const { prepareDatabase, startStack } = await import(path.join(workspace, 'testing', 'local-stack', 'gateway.mjs'));
const H = await import(path.join(workspace, 'apps', 'admin-harness', 'scripts', 'harness.mjs'));

const OWNER = { email: 'owner@sunday-riddim.example', password: 'riddim-owner-local-only' };
const PHOTOS = JSON.parse(fs.readFileSync(path.join(site, 'src', 'demo', 'photos.json'), 'utf8'));

await prepareDatabase(DB, { fresh: true, auth: true });
const stack = await startStack({ database: DB, auth: true, siteUrl: 'http://127.0.0.1:5890', gatewayPort: 55151, postgrestPort: 55152, authPort: 55153 });
try {
  const service = H.serviceClient();
  const created = await service.auth.admin.createUser({ email: OWNER.email, password: OWNER.password, email_confirm: true });
  if (created.error) throw new Error(created.error.message);
  await H.superuser((db) => db.query("select restaurant.grant_role($1, 'owner')", [OWNER.email]));
  const owner = await H.signedIn(OWNER);
  const call = (fn, args) => H.call(owner, fn, args);

  // ---- The business -------------------------------------------------------
  await call('restaurant_admin_update_settings', {
    p_patch: {
      businessName: 'Sunday Riddim', phone: '+13055550148', email: 'hello@sunday-riddim.example',
      addressLine1: '6140 Calabash Row', locality: 'Miami', region: 'FL', postcode: '33138', countryCode: 'US',
      currency: 'USD', locale: 'en-US', timeZone: 'America/New_York',
      pickupEnabled: true, pickupPrepMinutes: 20, deliveryEnabled: true, deliveryPrepMinutes: 45,
      acceptanceMode: 'manual', acceptanceExpiryMinutes: 10, laterTodayEnabled: true, scheduledDaysAhead: 3, slotMinutes: 15,
      // One rate on everything, for the demonstration. What is taxed, and at what rate, is the owner's to check.
      taxMode: 'exclusive', taxRatePpm: 70000, taxLabel: 'Sales tax', taxDeliveryFee: false,
    },
  });
  const P = (weekday, opens, closes) => ({ weekday, opens, closes });
  // Closed on Monday; late on Friday and Saturday; all day Sunday.
  await call('restaurant_admin_save_hours', {
    p_kind: 'opening',
    p_hours: [...[2, 3, 4].map((d) => P(d, '11:30', '21:00')), P(5, '11:30', '23:00'), P(6, '11:30', '23:00'), P(7, '11:00', '21:00')],
  });
  // Online ordering around the clock, so the DEMO takes orders whenever someone
  // tries it (a demo convenience: a real restaurant sets its own ordering hours).
  await call('restaurant_admin_save_hours', { p_kind: 'ordering', p_hours: [1, 2, 3, 4, 5, 6, 7].map((d) => P(d, '00:00', '00:00')) });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Little River & Little Haiti', fee: 299, minimum: 1800, freeOver: 6000, active: true } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Wynwood & Edgewater', fee: 449, minimum: 2500, active: true, postcodes: [{ postcode: '33127' }] } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'North Miami', fee: 549, minimum: 3000, active: true, postcodes: [{ postcode: '33161' }] } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Miami Beach', fee: 799, minimum: 4500, active: false, postcodes: [{ postcode: '33139' }] } });
  await call('restaurant_admin_save_payment_methods', { p_methods: [{ code: 'cash', enabled: true, pickup: true, delivery: true }, { code: 'card_in_person', enabled: true, pickup: true, delivery: true }] });

  // ---- Option groups --------------------------------------------------------
  // What an option brings into a dish. Every dish that offers it says "may contain",
  // so a choice never adds an allergen the page did not mention.
  const BRINGS = {
    // The jerk sauce has soy sauce in it (soy, wheat); the pepper sauce has mustard.
    Mild: ['gluten', 'soybeans'], Medium: ['gluten', 'soybeans'], Hot: ['gluten', 'soybeans'], 'Extra hot': ['gluten', 'soybeans'],
    'A little pepper': ['mustard'], 'Some pepper': ['mustard'], 'Plenty of pepper': ['mustard'],
    Festival: ['gluten'],
    'Macaroni pie': ['gluten', 'milk', 'eggs', 'mustard'],
    'Fried plantain': ['gluten'], // the same fryer as the festival
    'Coco bread': ['gluten', 'milk'],
    'In coco bread': ['gluten', 'milk'],
    'Extra jerk sauce': ['gluten', 'soybeans'],
    'Curry shrimp': ['crustaceans'],
  };
  const broughtBy = new Map();
  const group = async (g) => {
    const { id } = await call('restaurant_admin_save_modifier_group', { p_group: g });
    broughtBy.set(id, g.options.flatMap((x) => BRINGS[x.name] ?? []));
    return id;
  };
  const withOptions = (i) => {
    if (!i.allergens) return i;
    const stated = new Set(i.allergens.map((x) => x.code));
    const added = [...new Set((i.groupIds ?? []).flatMap((id) => broughtBy.get(id) ?? []))].filter((code) => !stated.has(code));
    // A dish is not called gluten-free or dairy-free when one of its own options is not.
    const animal = added.includes('milk') || added.includes('eggs');
    const off = [added.includes('gluten') && 'gluten_free', added.includes('milk') && 'dairy_free'];
    return {
      ...i,
      allergens: [...i.allergens, ...added.map((code) => ({ code, level: 'may_contain' }))],
      ...(i.dietaryTags ? { dietaryTags: i.dietaryTags.map((tag) => (tag === 'vegan' && animal ? 'vegetarian' : tag)).filter((tag) => !off.includes(tag)) } : {}),
    };
  };
  const o = (name, priceDelta = 0, isDefault = false) => ({ name, priceDelta, isDefault });
  const heat = await group({ name: 'Heat', description: 'How much Scotch bonnet goes into the jerk sauce.', min: 1, max: 1, options: [o('No sauce'), o('Mild'), o('Medium', 0, true), o('Hot'), o('Extra hot')] });
  const pepper = await group({ name: 'Pepper sauce', description: 'Scotch bonnet, mustard, vinegar.', min: 1, max: 1, options: [o('No pepper'), o('A little pepper', 0, true), o('Some pepper'), o('Plenty of pepper')] });
  const twoSides = await group({ name: 'Two sides', min: 2, max: 2, options: [o('Rice and peas', 0, true), o('Steamed cabbage', 0, true), o('Festival'), o('Fried plantain'), o('Macaroni pie', 150)] });
  // The pot with no meat in it comes with sides that keep it vegan.
  const veganSides = await group({ name: 'Two vegan sides', min: 2, max: 2, options: [o('Rice and peas', 0, true), o('Steamed cabbage', 0, true), o('Festival'), o('Fried plantain')] });
  const gravy = await group({ name: 'Gravy', min: 1, max: 1, options: [o('On the rice', 0, true), o('On the side'), o('Extra gravy', 100), o('Easy on the gravy')] });
  const extras = await group({ name: 'Extras', min: 0, max: 3, options: [o('Extra jerk sauce', 100), o('Escovitch pickle', 150), o('Avocado', 300), o('Coco bread', 300)] });
  const filling = await group({ name: 'Filling', min: 1, max: 1, options: [o('Curry chicken', 0, true), o('Curry goat', 300), o('Curry shrimp', 400), o('Potato and chickpea')] });
  const serve = await group({ name: 'How you want it', min: 1, max: 1, options: [o('In paper', 0, true), o('In coco bread', 250)] });
  const ice = await group({ name: 'Ice', min: 1, max: 1, options: [o('Ice', 0, true), o('Light ice'), o('No ice')] });

  // ---- Menu -------------------------------------------------------------------
  const cat = async (c) => (await call('restaurant_admin_save_category', { p_category: c })).id;
  const jerk = await cat({ name: 'Jerk', description: 'Off the drum, over allspice wood. Every plate comes with two sides.' });
  const pots = await cat({ name: 'Stews & curries', description: 'On since morning, bones in. Every plate comes with two sides.' });
  const roti = await cat({ name: 'Roti & patties', description: 'Made to be eaten out of paper.' });
  const specials = await cat({ name: 'Specials', description: 'One pot of each a day. When it is gone, it is gone.' });
  const sides = await cat({ name: 'Sides', description: 'Any two come with a plate. Here they are on their own.' });
  const drinks = await cat({ name: 'Drinks', description: 'Made here. No alcohol in any of them.' });
  const sweet = await cat({ name: 'Sweet', description: 'Baked in the morning.' });

  const A = (codes, may = []) => ({ allergenInfo: 'provided', allergens: [...codes.map((code) => ({ code, level: 'contains' })), ...may.map((code) => ({ code, level: 'may_contain' }))] });
  const v = (name, price) => ({ name, price });
  const ids = {};
  const item = async (i) => { ids[i.name] = (await call('restaurant_admin_save_item', { p_item: { allowInstructions: true, maxQuantity: 12, ...withOptions(i) } })).id; return ids[i.name]; };
  const plate = (a, b) => [v('Regular', a), v('Large', b)];

  await item({ categoryId: jerk, name: 'Jerk chicken', description: 'Jamaica. A night in allspice, thyme and Scotch bonnet, then slow over the wood until the skin blisters.', variants: [v('Quarter', 1200), v('Half', 1800), v('Whole', 3300)], groupIds: [heat, twoSides, extras], ...A(['gluten', 'soybeans']), dietaryTags: ['spicy', 'dairy_free'] });
  await item({ categoryId: jerk, name: 'Jerk pork', description: 'Jamaica. Shoulder with the bone in, chopped when you order.', variants: [v('Half pound', 1600), v('Pound', 2900)], groupIds: [heat, twoSides, extras], ...A(['gluten', 'soybeans']), dietaryTags: ['spicy', 'dairy_free'] });
  await item({ categoryId: jerk, name: 'Jerk shrimp', description: 'Large shrimp on a skewer, tails on, charred at the edges. Lime.', variants: [v('Six', 1700), v('Twelve', 2900)], groupIds: [heat, twoSides, extras], ...A(['gluten', 'soybeans', 'crustaceans']), dietaryTags: ['spicy', 'dairy_free'] });
  await item({ categoryId: jerk, name: 'Jerk chicken on coco bread', description: 'Chopped thigh, slaw and jerk sauce in soft folded bread.', price: 1450, groupIds: [heat], ...A(['gluten', 'soybeans', 'milk', 'eggs', 'mustard']), dietaryTags: ['spicy'] });

  await item({ categoryId: pots, name: 'Oxtail and butter beans', description: 'Jamaica. Browned hard, then four hours in its own gravy.', variants: plate(2400, 3200), groupIds: [twoSides, gravy, extras], ...A(['gluten', 'soybeans', 'celery']), dietaryTags: ['dairy_free'] });
  await item({ categoryId: pots, name: 'Curry goat', description: 'Jamaica. Potato, thyme, allspice. Mind the bones.', variants: plate(1900, 2600), groupIds: [twoSides, gravy, extras], ...A(['mustard']), dietaryTags: ['spicy', 'dairy_free'] });
  await item({ categoryId: pots, name: 'Brown stew chicken', description: 'Jamaica. Seared dark, then stewed with sweet peppers and onion.', variants: plate(1500, 2100), groupIds: [twoSides, gravy, extras], ...A(['gluten', 'soybeans']), dietaryTags: ['dairy_free'] });
  await item({ categoryId: pots, name: 'Callaloo and saltfish', description: 'Jamaica. Greens and salt cod with tomato and onion.', variants: plate(1600, 2200), groupIds: [twoSides, extras], ...A(['fish']), dietaryTags: ['dairy_free'] });
  await item({ categoryId: pots, name: 'Pumpkin and chickpea stew', description: 'Coconut milk, okra and small wheat dumplings. No meat, no dairy.', variants: plate(1400, 1900), groupIds: [veganSides, pepper], ...A(['gluten', 'mustard']), dietaryTags: ['vegan'] });

  await item({ categoryId: roti, name: 'Roti', description: 'Trinidad and Tobago. Dhalpuri, with ground split peas inside the dough, folded around the filling you choose.', price: 1500, groupIds: [filling, pepper], ...A(['gluten', 'celery', 'mustard']), dietaryTags: ['dairy_free'] });
  await item({ categoryId: roti, name: 'Doubles', description: 'Trinidad and Tobago. Curried chickpeas on soft fried bread, cucumber, tamarind.', variants: [v('One', 400), v('Two', 750)], groupIds: [pepper], ...A(['gluten', 'mustard']), dietaryTags: ['vegan'] });
  await item({ categoryId: roti, name: 'Beef patty', description: 'Jamaica. Turmeric pastry that goes everywhere.', price: 450, groupIds: [serve], ...A(['gluten', 'eggs']), dietaryTags: ['spicy'] });
  await item({ categoryId: roti, name: 'Vegetable patty', description: 'Cabbage, callaloo, carrot, corn and thyme.', price: 450, groupIds: [serve], ...A(['gluten']), dietaryTags: ['vegan'] });

  await item({ categoryId: specials, name: 'Escovitch snapper', description: 'Jamaica. A whole fish fried crisp under pickled onion, carrot and Scotch bonnet.', price: 2900, groupIds: [twoSides, extras], ...A(['fish', 'gluten']), dietaryTags: ['spicy', 'dairy_free'] });
  await item({ categoryId: specials, name: 'Chicken pelau', description: 'Trinidad and Tobago. Rice, pigeon peas and chicken cooked down in burnt sugar and coconut milk.', variants: plate(1700, 2400), groupIds: [pepper], ...A(['celery']), dietaryTags: ['dairy_free'] });
  await item({ categoryId: specials, name: 'Flying fish and cou-cou', description: 'Barbados. Steamed flying fish in tomato gravy over cornmeal and okra.', price: 2300, groupIds: [pepper], ...A(['fish', 'milk']), dietaryTags: [] });

  await item({ categoryId: sides, name: 'Rice and peas', description: 'Kidney beans, coconut milk, thyme.', variants: [v('Small', 500), v('Large', 800)], ...A([]), dietaryTags: ['vegan', 'gluten_free'] });
  await item({ categoryId: sides, name: 'Festival', description: 'Sweet fried cornmeal dumplings.', variants: [v('Three', 400), v('Six', 700)], ...A(['gluten']), dietaryTags: ['vegan'] });
  await item({ categoryId: sides, name: 'Fried plantain', description: 'Ripe, so the edges go dark.', variants: [v('Small', 500), v('Large', 800)], ...A([], ['gluten']), dietaryTags: ['vegan'] });
  await item({ categoryId: sides, name: 'Macaroni pie', description: 'Barbados and Trinidad both claim it. Cheddar, mustard, a hard top.', price: 600, ...A(['gluten', 'milk', 'eggs', 'mustard']), dietaryTags: ['vegetarian'] });
  await item({ categoryId: sides, name: 'Steamed cabbage', description: 'Carrot, sweet pepper, thyme.', variants: [v('Small', 500), v('Large', 800)], ...A([]), dietaryTags: ['vegan', 'gluten_free'] });
  await item({ categoryId: sides, name: 'Coco bread', description: 'Soft, folded, buttered.', price: 300, ...A(['gluten', 'milk']), dietaryTags: ['vegetarian'] });

  const pour = (a, b) => [v('16 oz', a), v('32 oz', b)];
  await item({ categoryId: drinks, name: 'Sorrel', description: 'Hibiscus steeped overnight with ginger and orange peel.', variants: pour(500, 900), groupIds: [ice], ...A([]), dietaryTags: ['vegan', 'gluten_free'] });
  await item({ categoryId: drinks, name: 'Ginger beer', description: 'Fresh root, lime, and a real bite.', variants: pour(500, 900), groupIds: [ice], ...A([]), dietaryTags: ['vegan', 'gluten_free'] });
  await item({ categoryId: drinks, name: 'Soursop juice', description: 'The fruit, condensed milk, nutmeg.', variants: pour(600, 1100), groupIds: [ice], ...A(['milk']), dietaryTags: ['vegetarian', 'gluten_free'] });

  await item({ categoryId: sweet, name: 'Coconut toto', description: 'Jamaica. Coconut cake you can hold in one hand.', price: 550, ...A(['gluten', 'milk', 'eggs']), dietaryTags: ['vegetarian'] });
  await item({ categoryId: sweet, name: 'Sweet potato pudding', description: 'Jamaica. Dense and dark, soft on top.', price: 550, ...A(['gluten', 'milk']), dietaryTags: ['vegetarian'] });

  // Today: no flying fish came in, and the six-piece festival is gone (the engine marks them; the site only shows it).
  const adminMenu = await call('restaurant_admin_get_menu');
  const all = () => adminMenu.categories.flatMap((c) => c.items);
  const sixFestival = all().find((i) => i.id === ids.Festival).variants.find((x) => x.name === 'Six');
  // Sold out "until I turn it back on", so the demo's examples never expire (a dated "available again"
  // time would quietly end them). Real restaurants choose their own; production behaviour is unchanged.
  await call('restaurant_admin_set_sold_out', { p_kind: 'variant', p_id: sixFestival.id, p_until: 'indefinitely' });
  await call('restaurant_admin_set_sold_out', { p_kind: 'item', p_id: ids['Flying fish and cou-cou'], p_until: 'indefinitely' });
  // The engine opens online ordering only after one test order went through the kitchen.
  const ginger = all().find((i) => i.id === ids['Ginger beer']);
  const iceGroup = adminMenu.modifierGroups.find((g) => g.id === ice);
  const tcart = { fulfillment: { method: 'pickup' }, lines: [{ itemId: ginger.id, quantity: 1, variantId: ginger.variants[0].id, options: [iceGroup.options[0].id] }] };
  const tq = await call('restaurant_admin_quote_test_order', { p_cart: tcart });
  const tr = await call('restaurant_admin_place_test_order', {
    p_request: { idempotencyKey: crypto.randomBytes(32).toString('base64url'), cart: tcart, quoteFingerprint: tq.fingerprint, customer: { name: 'Test order', phone: '+13055550100', email: OWNER.email }, paymentMethod: 'cash' },
  });
  const tid = await H.idOf(owner, tr.code);
  for (const to of ['accepted', 'preparing', 'ready', 'completed']) await H.transition(owner, tid, to);
  await call('restaurant_admin_open_ordering');

  // ---- Snapshot -------------------------------------------------------------
  const menu = await call('restaurant_admin_get_menu');
  const settings = await call('restaurant_admin_get_settings');
  const configuration = await call('restaurant_admin_get_configuration');
  // Photos are the starter's own files (public/photos), listed by item name in src/demo/photos.json.
  const missingPhotos = [];
  for (const c of menu.categories) for (const i of c.items) {
    const file = PHOTOS.items[i.name];
    if (file) {
      if (!fs.existsSync(path.join(site, 'public', file))) missingPhotos.push(file);
      i.image = file;
    }
  }
  const pick = (x, keys) => Object.fromEntries(keys.map((k) => [k, x[k]]));
  const fixture = {
    format: 'restaurant-engine-demo-fixture@1',
    source: 'Snapshot of restaurant_admin_get_menu / _get_settings / _get_configuration from a local engine database configured by scripts/snapshot-fixture.mjs (fictional data).',
    menu: { ...menu, revision: 1 },
    settings: pick(settings, ['businessName', 'phone', 'email', 'addressLine1', 'addressLine2', 'locality', 'region', 'postcode', 'countryCode',
      'currency', 'locale', 'timeZone', 'taxMode', 'taxRatePpm', 'taxLabel', 'taxDeliveryFee', 'acceptanceMode', 'acceptanceExpiryMinutes',
      'emailRequired', 'pickupEnabled', 'pickupPrepMinutes', 'pickupMinimum', 'deliveryEnabled', 'deliveryPrepMinutes', 'laterTodayEnabled',
      'scheduledDaysAhead', 'slotMinutes', 'slotCapacity', 'maxLines', 'maxQuantityPerLine', 'maxItemsPerOrder', 'maxOpenOrdersPerPhone',
      'ordersPerHourCap', 'retentionDays', 'trackingAccessDays']),
    configuration: { hours: configuration.hours, closures: [], deliveryZones: configuration.deliveryZones, paymentMethods: configuration.paymentMethods },
  };

  // ---- Parity evidence: the public menu and real quotes for varied carts ----
  const visitor = H.client();
  const publicMenu = await H.call(visitor, 'restaurant_get_menu');
  const status = await H.call(visitor, 'restaurant_get_ordering_status');
  const orderable = publicMenu.categories.flatMap((c) => c.items).filter((i) => i.available && (i.variants.length ? i.variants.some((x) => x.available) : i.price !== null));
  let seed = 58;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const choice = (a) => a[Math.floor(rand() * a.length)];
  const zones = status.methods.delivery.zones ?? [];
  const carts = [];
  for (let n = 0; n < 60; n++) {
    const lines = [];
    for (let k = 0, count = 1 + Math.floor(rand() * 4); k < count; k++) {
      const it = choice(orderable);
      const line = { itemId: it.id, quantity: 1 + Math.floor(rand() * 3) };
      if (it.variants.length) line.variantId = choice(it.variants.filter((x) => x.available)).id;
      const options = [];
      for (const g of it.modifierGroups) {
        const avail = g.options.filter((x) => x.available);
        const want = Math.max(g.min, Math.floor(rand() * 3));
        for (const op of avail.slice(0, Math.min(want, g.max ?? want, avail.length))) options.push(op.id);
      }
      if (options.length) line.options = options;
      lines.push(line);
    }
    const zone = choice(zones);
    carts.push({ fulfillment: n % 3 === 0 && zone ? { method: 'delivery', zoneId: zone.id, ...(zone.postcodeRequired ? { postcode: zone.name.startsWith('Wynwood') ? '33127' : '33161' } : {}) } : { method: 'pickup' }, lines });
  }
  const sized = orderable.find((i) => i.variants.length);
  carts.push({ fulfillment: { method: 'pickup' }, lines: [{ itemId: sized.id, quantity: 1 }] }); // a missing size: refused
  carts.push({ fulfillment: { method: 'pickup' }, lines: [{ itemId: ids['Flying fish and cou-cou'], quantity: 1 }] }); // sold out: refused
  carts.push({ fulfillment: { method: 'pickup' }, lines: [] });
  const quotes = [];
  for (const cart of carts) {
    const { data } = await visitor.rpc('restaurant_quote', { p_cart: cart });
    quotes.push({ cart, answer: data });
  }

  fs.writeFileSync(path.join(site, 'src', 'demo', 'fixture.json'), `${JSON.stringify(fixture, null, 2)}\n`);
  fs.writeFileSync(path.join(site, 'src', 'demo', 'parity.json'), `${JSON.stringify({ publicMenu, quotes }, null, 2)}\n`);
  const items = menu.categories.reduce((n, c) => n + c.items.length, 0);
  console.log(`Wrote src/demo/fixture.json: ${menu.categories.length} categories, ${items} items, ${menu.modifierGroups.length} option groups, ${configuration.deliveryZones.length} delivery areas.`);
  console.log(`Wrote src/demo/parity.json: ${quotes.length} real quotes (${quotes.filter((q) => q.answer.ok).length} priced, ${quotes.filter((q) => !q.answer.ok).length} refused).`);
  if (missingPhotos.length) console.log(`Photos listed but not in public/: ${missingPhotos.join(', ')}`);
} finally {
  await stack.stop();
  await H.superuser(async () => {}).catch(() => {});
}
process.exit(0);
