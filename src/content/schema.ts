// What the restaurant owner may change on this website from the dashboard
// (Website page). The starter owns the design; the engine owns the menu,
// prices, hours, delivery areas and ordering. Fictional business, en-US.
//
// Field ids are a contract with stored values: add new ids, never reuse or
// rename one (a removed id's value is simply ignored). Bump `version` when
// the schema changes.
import { defineSiteContent } from '@profitstudio/restaurant-engine';

const photo = (path: string, alt: string, w: number, h: number) => ({ $t: 'image' as const, path, alt, w, h });
const INK = [
  { value: 'yellow-pink-blue', label: 'Yellow, pink, blue' }, { value: 'coral-mango', label: 'Coral to mango' }, { value: 'blue-lilac', label: 'Blue to lilac' },
  { value: 'pink-coral', label: 'Pink to coral' }, { value: 'lime-aqua', label: 'Lime to aqua' }, { value: 'blue-pink', label: 'Blue to pink' },
  { value: 'mango-pink', label: 'Mango to pink' }, { value: 'black', label: 'Black, with the ink in the letters' },
];

export const RIDDIM_CONTENT = defineSiteContent({
  starterId: 'caribbean-riddim',
  version: 1,
  sections: [
    {
      id: 'brand',
      label: 'Name and colour',
      description: 'How the restaurant appears on every page and in the browser tab.',
      fields: [
        { id: 'brand.name', kind: 'text', label: 'Name', help: 'The first line of the poster, set to its full width. Eight to eighteen letters look best.', default: 'Sunday Riddim', maxLength: 28, required: true },
        { id: 'brand.accent', kind: 'color', label: 'Colour of small marks', help: 'The fader caps, the number on the order and the needle. The inks of the posters stay as they are.', default: '#ffc21a', contrastWith: '#14110f', minContrast: 6, options: ['#ffc21a', '#ff8fc0', '#5fc9f7', '#c9e03a'] },
      ],
    },
    {
      id: 'hero',
      label: 'The first poster',
      description: 'The first screen. Hours, address and whether you are taking orders come from your restaurant settings; prices follow the menu.',
      fields: [
        { id: 'hero.line', kind: 'text', label: 'Line over the headliner', help: 'What you cook and where, in one short line.', default: 'Caribbean kitchen in Little River, Miami', maxLength: 60, required: true },
        { id: 'hero.item', kind: 'text', label: 'Headliner', help: 'One dish, written exactly as it is named on your menu.', default: 'Jerk chicken', maxLength: 80, required: true },
        { id: 'hero.image', kind: 'image', label: 'Picture of the headliner', help: 'Upright (3:4), cut out on a transparent background (PNG or WebP). Remove it and the dish’s own picture from the menu is used.', minWidth: 900, aspectRatio: 3 / 4, altRequired: true, default: photo('photos/jerk-chicken.png', 'Half a jerk chicken, the skin charred almost black in places and shining with fat', 1500, 2006) },
        { id: 'hero.ink', kind: 'choice', label: 'Ink', default: 'yellow-pink-blue', options: INK.slice(0, 7) },
        {
          id: 'hero.support', kind: 'list', label: 'Also on the bill', help: 'Up to five dishes named in the black band. Write each exactly as on your menu.', itemLabel: 'Dish', max: 5,
          fields: [{ id: 'name', kind: 'text', label: 'Dish', default: '', maxLength: 80, required: true }],
          default: [{ name: 'Oxtail and butter beans' }, { name: 'Curry goat' }, { name: 'Escovitch snapper' }, { name: 'Roti' }],
        },
      ],
    },
    {
      id: 'posters',
      label: 'The menu posters',
      description: 'One poster for each category of your menu. This never hides anything: a category you do not list here still gets a poster of its own.',
      fields: [
        {
          id: 'posters.list', kind: 'list', label: 'Posters', help: 'Write each category exactly as it is named on your menu.', itemLabel: 'Poster', max: 20,
          fields: [
            { id: 'name', kind: 'text', label: 'Category', default: '', maxLength: 80, required: true },
            { id: 'side', kind: 'text', label: 'Label', default: '', maxLength: 12, help: 'The small black label, like Side A.' },
            { id: 'line', kind: 'text', label: 'What is on it', default: '', maxLength: 110, help: 'In plain words, so people find their dish.' },
            { id: 'ink', kind: 'choice', label: 'Ink', default: 'coral-mango', options: INK },
            { id: 'look', kind: 'choice', label: 'Layout', default: 'list', options: [
              { value: 'bill', label: 'A headliner over the whole width' }, { value: 'stack', label: 'A headliner, then two by two' }, { value: 'across', label: 'Everyone side by side' },
              { value: 'glasses', label: 'Tall glasses side by side' }, { value: 'list', label: 'A list with small pictures' },
            ] },
            { id: 'width', kind: 'choice', label: 'Width on a large screen', default: 'full', options: [
              { value: 'full', label: 'The whole wall' }, { value: 'wide', label: 'A little over half' }, { value: 'narrow', label: 'A little under half' }, { value: 'third', label: 'A third' }, { value: 'quarter', label: 'A quarter' },
            ] },
            { id: 'headliner', kind: 'text', label: 'Headliner', default: '', maxLength: 80, help: 'The dish shown largest. Leave empty for the first one on the menu.' },
          ],
          default: [
            { name: 'Jerk', side: 'Side A', line: 'Chicken, pork and shrimp, smoked over allspice wood.', ink: 'coral-mango', look: 'bill', width: 'full', headliner: 'Jerk pork' },
            { name: 'Stews & curries', side: 'Side B', line: 'Oxtail, goat, chicken, saltfish, and a pumpkin pot with no meat in it.', ink: 'blue-lilac', look: 'stack', width: 'wide', headliner: 'Oxtail and butter beans' },
            { name: 'Roti & patties', side: 'Side C', line: 'Everything you can eat standing up.', ink: 'pink-coral', look: 'stack', width: 'narrow', headliner: 'Roti' },
            { name: 'Specials', side: 'Dubplates', line: 'Three dishes we cook in one small batch a day.', ink: 'black', look: 'across', width: 'full', headliner: '' },
            { name: 'Sides', side: 'Side D', line: 'Two come with every plate. Order more here.', ink: 'lime-aqua', look: 'list', width: 'narrow', headliner: '' },
            { name: 'Drinks', side: 'Cooler', line: 'Sorrel, ginger beer, soursop. No alcohol.', ink: 'blue-pink', look: 'glasses', width: 'third', headliner: '' },
            { name: 'Sweet', side: 'Last tune', line: 'Cake and pudding.', ink: 'mango-pink', look: 'stack', width: 'quarter', headliner: '' },
          ],
        },
        {
          id: 'faders.list', kind: 'list', label: 'Choices shown as a fader', help: 'Option groups that go from less to more, written exactly as on your menu. Only a “choose one” group can be a fader; every other group is shown as buttons.', itemLabel: 'Option group', max: 10,
          fields: [{ id: 'name', kind: 'text', label: 'Option group', default: '', maxLength: 80, required: true }],
          default: [{ name: 'Heat' }, { name: 'Pepper sauce' }],
        },
      ],
    },
    {
      id: 'notice',
      label: 'Strip across the wall',
      description: 'One line for a holiday, a change of hours or news. Switch it off when there is nothing to say.',
      visibility: 'notice.show',
      fields: [
        { id: 'notice.show', kind: 'toggle', label: 'Show the strip', help: 'Turn off to hide it without losing its words.', default: true },
        { id: 'notice.text', kind: 'text', label: 'Message', help: 'One sentence: what is new and when.', default: 'No flying fish came in today. The pelau is on, and it is a good one.', maxLength: 110, required: true },
      ],
    },
    {
      id: 'story',
      label: 'The drum (story page)',
      description: 'The page about how you cook.',
      fields: [
        { id: 'story.title', kind: 'text', label: 'Heading', default: 'The drum goes on at six', maxLength: 40, required: true },
        { id: 'story.intro', kind: 'longText', label: 'Introduction', help: 'Two or three sentences under the heading.', maxLength: 360, default: 'Ours is an old oil drum cut in half, scrubbed, burned clean and hinged. Allspice wood goes in first, then an hour of waiting, then the chicken. You will smell us before you see us.' },
        { id: 'story.marinade', kind: 'longText', label: 'The night before', help: 'Two or three sentences.', maxLength: 280, default: 'Scotch bonnet, thyme, scallion, ginger and a lot of allspice go through the grinder, and the meat sits in it overnight. The recipe is on the wall by the sink, in three different handwritings.' },
        { id: 'story.fire', kind: 'longText', label: 'On the fire', help: 'Two or three sentences.', maxLength: 280, default: 'Lid down, low heat, turned four times. Jerk is done when the bone moves by itself. The black edges are supposed to be there.' },
        { id: 'story.islands', kind: 'longText', label: 'Who cooks what', help: 'Two or three sentences.', maxLength: 320, default: 'The kitchen has people from Jamaica, Trinidad and Barbados in it, so the menu says where each dish comes from. Macaroni pie is still being argued about.' },
        { id: 'story.image', kind: 'image', label: 'Picture', help: 'Wide (16:9): the grill, the fire or the kitchen at work.', minWidth: 1200, aspectRatio: 16 / 9, altRequired: true, default: photo('photos/drum.jpg', 'Jerk chicken and pork smoking on a grill made from an oil drum, embers glowing underneath', 2048, 1152) },
      ],
    },
    {
      id: 'visit',
      label: 'Visit page',
      description: 'Hours, the address and delivery areas come from your restaurant settings. These are the words and the picture around them.',
      fields: [
        { id: 'visit.title', kind: 'text', label: 'Heading', default: 'Follow the smoke', maxLength: 40, required: true, help: 'Something people can look for from the street.' },
        { id: 'visit.body', kind: 'longText', label: 'Text', help: 'A few sentences about the place and pickup. Leave an empty line between paragraphs.', maxLength: 500, default: 'A hatch, two stools, and a wall we paste over every month. Most people take their food with them; there is a park with tables two blocks east.\n\nPickup orders wait on the left end of the counter with your name on the bag.' },
        { id: 'visit.parking', kind: 'text', label: 'Getting here', help: 'Parking, transit or the nearest landmark.', default: 'Free street parking on Calabash Row after six. The bus stops on the corner.', maxLength: 120 },
        { id: 'visit.image', kind: 'image', label: 'The place', help: 'Wide (3:2): the front, the counter or the street.', minWidth: 1200, aspectRatio: 3 / 2, altRequired: true, default: photo('photos/house.jpg', 'A white block wall with a hatch open onto the kitchen, blank printed posters pasted beside it and a drum grill smoking on the pavement', 2000, 1333) },
      ],
    },
    {
      id: 'footer',
      label: 'Footer',
      advanced: true,
      fields: [
        {
          id: 'footer.links', kind: 'list', label: 'Links', help: 'Up to five: email, phone, social pages. Each needs the words people see.', itemLabel: 'Link', max: 5,
          fields: [{ id: 'link', kind: 'link', label: 'Link', default: null, allow: ['https', 'mailto', 'tel'], required: true }],
          default: [{ link: { $t: 'link', href: 'mailto:hello@sunday-riddim.example', label: 'Email us' } }],
        },
        { id: 'footer.note', kind: 'text', label: 'Small print', help: 'A short line at the bottom of every page, like an allergy note.', default: 'Everything shares one kitchen and two fryers. Tell us about allergies before you order.', maxLength: 150 },
      ],
    },
  ],
});
