// cards-data.js — every card in Ninth Tide, as plain data.
// Three suits chase each other in a ring: Ember burns Thorn, Thorn drinks
// Tide, Tide drowns Ember. A strike whose suit beats the defender's Ward
// suit lands for +2. Playing a second card of the same suit in one turn
// triggers Resonance: +2 to every number on that card.

export const SUITS = {
  ember: { name: "Ember", color: "#ff7a3c", deep: "#8f2d12", beats: "thorn", glyph: "flame" },
  tide:  { name: "Tide",  color: "#3ec6e0", deep: "#14506e", beats: "ember", glyph: "wave" },
  thorn: { name: "Thorn", color: "#7ed957", deep: "#2c5e1e", beats: "tide",  glyph: "leaf" },
};

export const SUIT_ORDER = ["ember", "tide", "thorn"];

// kind: strike (damage), guard (block), mend (heal), trick (mixed).
// Numbers are the base values before Ward and Resonance bonuses.
export const CARDS = [
  { id: "cinder-spark",  name: "Cinder Spark",   suit: "ember", cost: 0, kind: "strike", dmg: 3, rarity: "common",
    text: "Deal 3 damage.", flavor: "The ninth lantern is lit by the smallest coal." },
  { id: "lantern-lash",  name: "Lantern Lash",   suit: "ember", cost: 1, kind: "strike", dmg: 5, rarity: "common",
    text: "Deal 5 damage.", flavor: "Swing the light. Watch what flinches." },
  { id: "pyre-bloom",    name: "Pyre Bloom",     suit: "ember", cost: 2, kind: "strike", dmg: 8, venom: 1, rarity: "rare",
    text: "Deal 8 damage. Apply 1 Venom.", flavor: "It flowers once, and only for you." },
  { id: "ashen-ward",    name: "Ashen Ward",     suit: "ember", cost: 1, kind: "guard", block: 6, rarity: "common",
    text: "Gain 6 Block.", flavor: "Ash remembers being a wall." },
  { id: "kindle-heart",  name: "Kindle Heart",   suit: "ember", cost: 1, kind: "trick", energy: 1, draw: 1, rarity: "rare",
    text: "Gain 1 Ember. Draw 1 card.", flavor: "A second heartbeat, borrowed." },
  { id: "sunken-bell",   name: "Sunken Bell",    suit: "ember", cost: 3, kind: "strike", dmg: 12, rarity: "epic",
    text: "Deal 12 damage.", flavor: "It tolls from under the harbour. Once." },

  { id: "undertow",      name: "Undertow",       suit: "tide", cost: 1, kind: "strike", dmg: 4, weaken: 2, rarity: "common",
    text: "Deal 4 damage. Weaken 2.", flavor: "The sea pulls politely, then all at once." },
  { id: "glass-wave",    name: "Glass Wave",     suit: "tide", cost: 2, kind: "strike", dmg: 7, draw: 1, rarity: "rare",
    text: "Deal 7 damage. Draw 1 card.", flavor: "You can see the fish. The fish can see you." },
  { id: "tidewall",      name: "Tidewall",       suit: "tide", cost: 1, kind: "guard", block: 7, rarity: "common",
    text: "Gain 7 Block.", flavor: "Hold still. The water does the standing." },
  { id: "moonlit-cup",   name: "Moonlit Cup",    suit: "tide", cost: 1, kind: "mend", heal: 6, rarity: "common",
    text: "Restore 6 Life.", flavor: "Drink where the moon fell in." },
  { id: "second-current", name: "Second Current", suit: "tide", cost: 0, kind: "trick", draw: 2, rarity: "rare",
    text: "Draw 2 cards.", flavor: "Every river hides a faster river." },
  { id: "ninth-wave",    name: "The Ninth Wave", suit: "tide", cost: 3, kind: "strike", dmg: 10, heal: 4, rarity: "epic",
    text: "Deal 10 damage. Restore 4 Life.", flavor: "Eight waves knock. The ninth enters." },

  { id: "briar-dart",    name: "Briar Dart",     suit: "thorn", cost: 0, kind: "strike", dmg: 2, venom: 2, rarity: "common",
    text: "Deal 2 damage. Apply 2 Venom.", flavor: "A thorn is just a tooth that stayed." },
  { id: "thorn-lance",   name: "Thorn Lance",    suit: "thorn", cost: 2, kind: "strike", dmg: 9, rarity: "common",
    text: "Deal 9 damage.", flavor: "Grown, not forged. It resents both." },
  { id: "rooted-stand",  name: "Rooted Stand",   suit: "thorn", cost: 1, kind: "guard", block: 5, heal: 3, rarity: "rare",
    text: "Gain 5 Block. Restore 3 Life.", flavor: "Feet in the dark. Head in the weather." },
  { id: "venom-garden",  name: "Venom Garden",   suit: "thorn", cost: 2, kind: "trick", venom: 4, rarity: "rare",
    text: "Apply 4 Venom.", flavor: "Mind the beds. They mind you back." },
  { id: "sap-chalice",   name: "Sap Chalice",    suit: "thorn", cost: 1, kind: "mend", heal: 5, draw: 1, rarity: "common",
    text: "Restore 5 Life. Draw 1 card.", flavor: "Sweet, slow, and faintly watchful." },
  { id: "old-growth",    name: "Old Growth",     suit: "thorn", cost: 3, kind: "guard", block: 14, rarity: "epic",
    text: "Gain 14 Block.", flavor: "Older than the harbour. Older than the tide." },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

// One shared 30-card deck recipe for both duelists; difficulty swaps a few
// copies for the Keeper. Each duelist shuffles their own copy.
export const DECK_RECIPE = [
  ["cinder-spark", 2], ["lantern-lash", 2], ["pyre-bloom", 1], ["ashen-ward", 2],
  ["kindle-heart", 1], ["sunken-bell", 1],
  ["undertow", 2], ["glass-wave", 1], ["tidewall", 2], ["moonlit-cup", 1],
  ["second-current", 1], ["ninth-wave", 1],
  ["briar-dart", 2], ["thorn-lance", 2], ["rooted-stand", 1], ["venom-garden", 1],
  ["sap-chalice", 2], ["old-growth", 1],
]; // 27 cards; three wild copies are added per duelist from their Ward suit.

export const DIFFICULTIES = {
  calm:    { name: "Calm Water", keeperLife: 30, keeperBonus: 0, blurb: "Learn the ring of suits." },
  storm:   { name: "Storm Tide", keeperLife: 36, keeperBonus: 1, blurb: "The Keeper plays to win." },
  tempest: { name: "Tempest",    keeperLife: 42, keeperBonus: 2, blurb: "Nine lanterns, no mercy." },
};

export function buildDeck(wardSuit, rng) {
  const deck = [];
  for (const [id, copies] of DECK_RECIPE) {
    for (let i = 0; i < copies; i++) deck.push(CARD_BY_ID[id]);
  }
  const wardCards = CARDS.filter((c) => c.suit === wardSuit && c.rarity !== "epic");
  for (let i = 0; i < 3; i++) deck.push(wardCards[Math.floor(rng() * wardCards.length)]);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// The readable one-line summary the Keeper's intent banner uses.
export function intentLabel(hand, energy) {
  const playable = hand.filter((c) => c.cost <= energy);
  const dmg = playable.reduce((s, c) => s + (c.dmg || 0), 0);
  const guard = playable.reduce((s, c) => s + (c.block || 0), 0);
  const mend = playable.reduce((s, c) => s + (c.heal || 0), 0);
  if (dmg >= 12) return { icon: "strike", text: `The Keeper means to strike hard — up to ${dmg} damage in hand.` };
  if (dmg >= 6) return { icon: "strike", text: `The Keeper is reaching for a strike — ${dmg} damage showing.` };
  if (mend >= 6) return { icon: "mend", text: "The Keeper plans to mend. Press the attack." };
  if (guard >= 7) return { icon: "guard", text: "The Keeper will guard. Venom and patience pay here." };
  return { icon: "trick", text: "The Keeper is scheming — watch the open hand." };
}
