// All copy, prices and flavours in one place. Shared by the site and the server.
// Prices are SAMPLE values for the client to confirm.

export const prices = { pouch: 349, shot: 150 };

export const flavours = [
  { id: 'strawberry', name: 'Strawberry Sour Lime', tagline: 'Red, lemon, lime. The one that started it.', field: '#E02B3E', ink: '#FFFFFF', accent: '#F2EA52' },
  { id: 'mango', name: 'Mango Sunrise', tagline: 'Alphonso orange melting into gold.', field: '#FF8A1C', ink: '#111111', accent: '#FFD84A' },
  { id: 'rainbow', name: 'Rainbow Riot', tagline: 'Six layers. Zero chill.', field: '#9B4DFF', ink: '#FFFFFF', accent: '#FFE14A' },
];

// Slush colour bands, bottom [0] to top [1]. Same stops as the Blender renders.
export const slush = {
    strawberry: [[0.0, '#d01c36'], [0.11, '#d8243a'], [0.17, '#f2ea52'], [0.39, '#ecec55'],
                   [0.44, '#dc2a3c'], [0.53, '#df2f3e'], [0.585, '#f2ea52'], [0.82, '#dbef55'], [1.0, '#cdea4c']],
    mango:      [[0.0, '#ff6a1a'], [0.2, '#ff8a1c'], [0.42, '#ffb21e'], [0.5, '#ff6a5a'], [0.6, '#ff8a2a'],
                   [0.8, '#ffc02a'], [1.0, '#ffd84a']],
    rainbow:    [[0.0, '#9b4dff'], [0.16, '#ff4f9a'], [0.33, '#ff7a1c'], [0.5, '#ffe14a'], [0.67, '#78d83c'],
                   [0.84, '#3ec8ff'], [1.0, '#7f8cff']],
};

export const toppings = {
  strawberry: ['#d61f37', '#3aa33a', '#f0bd22', '#6fc43a', '#e0283c', '#ff8a1c'],
  mango: ['#ff8a1c', '#f0bd22', '#ff5f6d', '#ffd84a', '#e0283c', '#6fc43a'],
  rainbow: ['#9b4dff', '#ff4f9a', '#ff8a1c', '#f0bd22', '#6fc43a', '#3ec8ff'],
};

export const flavourIds = flavours.map((f) => f.id);

export function lineTotal({ qty, shot }) {
  return qty * (prices.pouch + (shot ? prices.shot : 0));
}

export const manifesto = {
  before: 'While others hand you a sad cup of watered-down ice, we went straight for the good stuff: ',
  marks: ['real fruit', 'hand-shaved ice', 'sour sugar rings'],
  after: ', piled into a pouch you can carry down the street. BRRRZ is not here to cool you down. It is here to wake you up.',
};

export const inside = [
  { title: 'Hand-shaved ice', body: 'Shaved to order, never crushed. Grains stay crisp for 40 minutes in the pouch.', field: '#BFE6FF' },
  { title: 'Real fruit purée', body: 'Strawberry, mango, lime, passion fruit. Pressed, not flavoured.', field: '#E02B3E' },
  { title: 'Sour sugar rings', body: 'A fistful of sugared gummy rings piled on top. Sour first, sweet after.', field: '#C6E44A' },
  { title: 'Ring lolly', body: 'Five stacked candy rings on a wooden stick. Your spoon, your snack.', field: '#FFF4E0' },
  { title: 'Striped straws', body: 'Two wide straws, paper not plastic, so the ice actually comes up.', field: '#FF8A1C' },
  { title: 'Served at −6 °C', body: 'Cold enough for a brain freeze, soft enough to sip.', field: '#2A6DFF' },
  { title: 'Stand-up pouch', body: '500 ml, frosted, resealable. Stands on a table, rides in a cup holder.', field: '#FFD23F' },
  { title: 'Optional shot', body: 'Add a 50 ml white-rum miniature, flipped straight in. 21+ only, ID checked.', field: '#7A2FD0' },
];

export const faq = [
  { q: 'What exactly is a BRRRZ?', a: 'A 500 ml frozen slush made from hand-shaved ice and real fruit purée, served in a stand-up pouch and topped with sour sugar rings, a ring lolly and two straws.' },
  { q: 'How cold is it, and how long does it stay frozen?', a: 'We serve it at −6 °C. In the pouch it stays slushy for about 40 minutes on a warm day.' },
  { q: 'Is there alcohol in it?', a: 'Not unless you ask. The shot is an optional 50 ml white-rum miniature, sold only to customers of legal drinking age with ID.' },
  { q: 'Does it contain allergens?', a: 'The gummies contain gelatin, and the ring lolly is made in a kitchen that handles nuts. Ask at the counter for the full allergen sheet.' },
  { q: 'Can I reuse the pouch?', a: 'Yes. It is resealable and dishwasher safe on the top rack.' },
  { q: 'Where do you deliver?', a: 'Sample answer: within 5 km of each counter, packed in an insulated sleeve.' },
  { q: 'Which flavour should I start with?', a: 'Strawberry Sour Lime. It is the original and the one most people come back for. Then Mango Sunrise, then Rainbow Riot when you are feeling brave.' },
];

export const nav = [
  { id: 'slush', label: 'Slush' },
  { id: 'flavours', label: 'Flavours' },
  { id: 'inside', label: 'Inside' },
  { id: 'faq', label: 'FAQ' },
  { id: 'waiver', label: 'Waiver' },
  { id: 'order', label: 'Order' },
];
