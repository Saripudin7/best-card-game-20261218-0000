// main.js — Ninth Tide engine: state, rules, the Keeper's brain, input.
// Rules in one breath: both duelists draw to five cards, spend Ember to play
// them, and chase the suit ring (Ember > Thorn > Tide > Ember) for +2 damage
// against the defender's Ward. A second card of one suit in a turn Resonates
// for +2 to its numbers. Venom ticks at the start of the victim's turn,
// Block soaks damage and fades each round, and every 8 damage the player
// deals lights one of nine lanterns. First Life total to zero loses.

import { SUITS, CARD_BY_ID, DIFFICULTIES, buildDeck, intentLabel } from "./cards-data.js";
import { titleScreen, tableScreen, endScreen } from "./render-ui.js";
import { sfx, setMuted, isMuted } from "./audio-synth.js";

const stage = document.getElementById("stage");
const statusEl = document.getElementById("status");
const params = new URLSearchParams(location.search);
const SHOT = params.get("shot");

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let rng = mulberry32(Number(params.get("seed")) || (Date.now() % 2147483647));

const state = {
  screen: "title",
  difficulty: "storm",
  turn: "player",
  busy: false,
  round: 1,
  score: 0,
  lanterns: 0,
  damageTowardLantern: 0,
  log: [],
  lastPlayed: null,
  shake: null,
  justDealt: false,
  muted: false,
  intent: { icon: "trick", text: "" },
  stats: { rounds: 1, cardsPlayed: 0, damageDealt: 0, damageTaken: 0 },
  player: null,
  keeper: null,
  suitsPlayedThisTurn: {},
  previewBonus: (card) => previewBonus(card),
};

function newDuelist(name, life, ward) {
  return {
    name, life, maxLife: life, ward,
    deck: buildDeck(ward, rng), hand: [], discard: [],
    energy: 3, maxEnergy: 3, block: 0, venom: 0, weaken: 0,
  };
}

function drawCards(d, count) {
  for (let i = 0; i < count; i++) {
    if (d.deck.length === 0) {
      if (d.discard.length === 0) return;
      d.deck = d.discard.splice(0);
      for (let j = d.deck.length - 1; j > 0; j--) {
        const k = Math.floor(rng() * (j + 1));
        [d.deck[j], d.deck[k]] = [d.deck[k], d.deck[j]];
      }
      log(`${d.name} shuffles the discard back into a deck.`);
    }
    if (d.hand.length < 7) d.hand.push(d.deck.pop());
  }
}

function log(line) {
  state.log.push(line);
  if (state.log.length > 30) state.log.shift();
  statusEl.textContent = line;
}

function render() {
  if (state.screen === "title") stage.innerHTML = titleScreen(state);
  else if (state.screen === "table") stage.innerHTML = tableScreen(state);
  else stage.innerHTML = endScreen(state, state.screen === "win");
}

// Bonus a player card would get right now: Ward ring + Resonance.
function previewBonus(card) {
  let bonus = 0;
  if (card.dmg && SUITS[card.suit].beats === state.keeper.ward) bonus += 2;
  if ((state.suitsPlayedThisTurn[card.suit] || 0) >= 1) bonus += 2;
  return bonus;
}

function floatNum(text, side, cls = "") {
  const layer = document.getElementById("float-layer");
  if (!layer) return;
  const el = document.createElement("div");
  el.className = `float-num ${cls}`;
  el.textContent = text;
  el.style.left = side === "keeper" ? "16%" : "16%";
  el.style.top = side === "keeper" ? "24%" : "72%";
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1250);
}

// Canvas sparks when a lantern lights or a big hit lands.
const fx = document.getElementById("fx");
const fxCtx = fx.getContext("2d");
let sparks = [];
function burst(xRatio, yRatio, color, count = 26) {
  fx.width = innerWidth; fx.height = innerHeight;
  for (let i = 0; i < count; i++) {
    const angle = rng() * Math.PI * 2;
    const speed = 1 + rng() * 3.4;
    sparks.push({
      x: innerWidth * xRatio, y: innerHeight * yRatio,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 1.2,
      life: 46 + rng() * 30, color,
    });
  }
  requestAnimationFrame(tickSparks);
}
function tickSparks() {
  fxCtx.clearRect(0, 0, fx.width, fx.height);
  sparks = sparks.filter((s) => s.life > 0);
  for (const s of sparks) {
    s.x += s.vx; s.y += s.vy; s.vy += 0.045; s.life--;
    fxCtx.globalAlpha = Math.min(1, s.life / 34);
    fxCtx.fillStyle = s.color;
    fxCtx.beginPath(); fxCtx.arc(s.x, s.y, 2.6, 0, Math.PI * 2); fxCtx.fill();
  }
  fxCtx.globalAlpha = 1;
  if (sparks.length) requestAnimationFrame(tickSparks);
}

function startDuel() {
  const diff = DIFFICULTIES[state.difficulty];
  const wards = ["ember", "tide", "thorn"];
  const playerWard = wards[Math.floor(rng() * 3)];
  let keeperWard = wards[Math.floor(rng() * 3)];
  if (keeperWard === playerWard) keeperWard = SUITS[playerWard].beats;
  state.player = newDuelist("You", 34, playerWard);
  state.keeper = newDuelist("The Keeper", diff.keeperLife, keeperWard);
  state.round = 1; state.score = 0; state.lanterns = 0; state.damageTowardLantern = 0;
  state.log = []; state.lastPlayed = null; state.turn = "player"; state.busy = false;
  state.suitsPlayedThisTurn = {};
  state.stats = { rounds: 1, cardsPlayed: 0, damageDealt: 0, damageTaken: 0 };
  drawCards(state.player, 5);
  drawCards(state.keeper, 5);
  state.justDealt = true;
  state.intent = intentLabel(state.keeper.hand, state.keeper.maxEnergy);
  log(`The duel begins. Your Ward is ${SUITS[playerWard].name}; the Keeper wards ${SUITS[keeperWard].name}.`);
  log("His hand lies open — read it and counter.");
  state.screen = "table";
  sfx.deal();
  render();
  setTimeout(() => { state.justDealt = false; }, 900);
}

function dealDamage(attacker, defender, amount, sourceName) {
  const soaked = Math.min(defender.block, amount);
  defender.block -= soaked;
  const through = amount - soaked;
  defender.life -= through;
  const side = defender === state.keeper ? "keeper" : "player";
  if (through > 0) floatNum(`-${through}`, side);
  else floatNum("Blocked!", side, "block");
  state.shake = side;
  setTimeout(() => { state.shake = null; }, 480);
  if (attacker === state.player) {
    state.stats.damageDealt += through;
    state.score += through * 10;
    state.damageTowardLantern += through;
    while (state.damageTowardLantern >= 8 && state.lanterns < 9) {
      state.damageTowardLantern -= 8;
      state.lanterns++;
      state.score += 50;
      sfx.lantern();
      burst(0.5, 0.07, "#ffb84d", 30);
      log(`Lantern ${state.lanterns} of 9 flares to life! (+50)`);
      floatNum(`🏮 ${state.lanterns}/9`, "keeper", "lantern");
    }
  } else {
    state.stats.damageTaken += through;
  }
  log(`${sourceName} hits ${defender.name} for ${through}${soaked ? ` (${soaked} soaked by Block)` : ""}.`);
  if (through >= 8) burst(0.16, side === "keeper" ? 0.24 : 0.72, "#ff7a3c", 22);
  return through;
}

function playCard(duelist, foe, index) {
  const card = duelist.hand[index];
  if (!card || card.cost > duelist.energy) return false;
  duelist.hand.splice(index, 1);
  duelist.energy -= card.cost;
  duelist.discard.push(card);
  const resonance = (state.suitsPlayedThisTurn[card.suit] || 0) >= 1;
  state.suitsPlayedThisTurn[card.suit] = (state.suitsPlayedThisTurn[card.suit] || 0) + 1;
  const wardBonus = card.dmg && SUITS[card.suit].beats === foe.ward ? 2 : 0;
  const bonus = wardBonus + (resonance ? 2 : 0);
  state.lastPlayed = { card, by: duelist === state.player ? "player" : "keeper" };
  if (duelist === state.player) { state.stats.cardsPlayed++; state.score += 5; }
  const tags = [wardBonus ? "Ward-break +2" : "", resonance ? "Resonance +2" : ""].filter(Boolean).join(", ");
  log(`${duelist.name} plays ${card.name}${tags ? ` (${tags})` : ""}.`);
  sfx.play();

  if (card.dmg) {
    // On Storm Tide and Tempest the Keeper's strikes land heavier; the
    // difficulty table is the single source for that bonus.
    const keeperBonus = duelist === state.keeper ? DIFFICULTIES[state.difficulty].keeperBonus : 0;
    const weakened = Math.min(duelist.weaken, card.dmg + bonus + keeperBonus - 1);
    duelist.weaken -= weakened;
    sfx.strike();
    dealDamage(duelist, foe, Math.max(1, card.dmg + bonus + keeperBonus - weakened), card.name);
  }
  if (card.block) {
    duelist.block += card.block + (resonance ? 2 : 0);
    sfx.guard();
    floatNum(`🛡 ${duelist.block}`, duelist === state.player ? "player" : "keeper", "block");
    log(`${duelist.name} gains ${card.block + (resonance ? 2 : 0)} Block.`);
  }
  if (card.heal) {
    const healed = Math.min(duelist.maxLife - duelist.life, card.heal + (resonance ? 2 : 0));
    duelist.life += healed;
    sfx.mend();
    floatNum(`+${healed}`, duelist === state.player ? "player" : "keeper", "heal");
    log(`${duelist.name} restores ${healed} Life.`);
  }
  if (card.venom) {
    foe.venom += card.venom + (resonance ? 1 : 0);
    sfx.venom();
    floatNum(`☠ ${foe.venom}`, foe === state.player ? "player" : "keeper", "venom");
    log(`${foe.name} carries ${foe.venom} Venom.`);
  }
  if (card.weaken) { foe.weaken += card.weaken; log(`${foe.name} is Weakened ${card.weaken}.`); }
  if (card.energy) { duelist.energy += card.energy; log(`${duelist.name} gains ${card.energy} Ember.`); }
  if (card.draw) { drawCards(duelist, card.draw); sfx.deal(); log(`${duelist.name} draws ${card.draw}.`); }
  render();
  return checkEnd();
}

function checkEnd() {
  if (state.keeper.life <= 0) {
    state.score += 300 + state.player.life * 5 + state.lanterns * 25;
    state.screen = "win";
    sfx.win();
    burst(0.5, 0.3, "#ffb84d", 70);
    render();
    return true;
  }
  if (state.player.life <= 0) {
    state.screen = "loss";
    sfx.lose();
    render();
    return true;
  }
  return false;
}

function beginTurn(duelist) {
  duelist.block = 0;
  duelist.maxEnergy = Math.min(5, 3 + Math.floor((state.round - 1) / 3));
  duelist.energy = duelist.maxEnergy;
  state.suitsPlayedThisTurn = {};
  if (duelist.venom > 0) {
    duelist.life -= duelist.venom;
    floatNum(`☠ -${duelist.venom}`, duelist === state.player ? "player" : "keeper", "venom");
    log(`Venom bites ${duelist.name} for ${duelist.venom}.`);
    duelist.venom = Math.max(0, duelist.venom - 1);
    if (checkEnd()) return false;
  }
  drawCards(duelist, Math.max(0, 5 - duelist.hand.length));
  return true;
}

function endPlayerTurn() {
  if (state.turn !== "player" || state.busy || state.screen !== "table") return;
  state.turn = "keeper";
  state.busy = true;
  render();
  setTimeout(keeperTurn, SHOT ? 0 : 650);
}

// The Keeper's brain: score every playable card by what it does to the race —
// lethal first, then efficient damage, guard when threatened, mend when low,
// and always prefer a Resonance chain or a Ward-break. Difficulty adds a
// small flat bonus to his damage numbers via better sequencing.
function keeperCardValue(card) {
  const diff = DIFFICULTIES[state.difficulty];
  const resonance = (state.suitsPlayedThisTurn[card.suit] || 0) >= 1;
  const wardBonus = card.dmg && SUITS[card.suit].beats === state.player.ward ? 2 : 0;
  let value = 0;
  if (card.dmg) {
    const dmg = card.dmg + wardBonus + (resonance ? 2 : 0) + diff.keeperBonus;
    value += dmg * 2.1;
    if (dmg - state.player.block >= state.player.life) value += 200; // lethal
  }
  if (card.block) value += card.block * (state.keeper.life < 16 ? 1.5 : 0.85);
  if (card.heal) value += Math.min(card.heal, state.keeper.maxLife - state.keeper.life) * 1.7;
  if (card.venom) value += card.venom * 2.4;
  if (card.weaken) value += card.weaken * 1.4;
  if (card.draw) value += card.draw * 2.2;
  if (card.energy) value += 2.6;
  value -= card.cost * 0.7;
  if (resonance) value += 2.5;
  return value;
}

function keeperTurn() {
  if (!beginTurn(state.keeper)) return;
  render();
  const step = () => {
    if (state.screen !== "table") return;
    let best = -1, bestValue = 2.2; // hold truly weak cards
    state.keeper.hand.forEach((card, i) => {
      if (card.cost > state.keeper.energy) return;
      const v = keeperCardValue(card);
      if (v > bestValue) { bestValue = v; best = i; }
    });
    if (best === -1) { finishKeeperTurn(); return; }
    if (playCard(state.keeper, state.player, best)) return;
    setTimeout(step, SHOT ? 0 : 780);
  };
  setTimeout(step, SHOT ? 0 : 520);
}

function finishKeeperTurn() {
  state.round++;
  state.stats.rounds = state.round;
  state.turn = "player";
  state.busy = false;
  if (!beginTurn(state.player)) return;
  state.justDealt = true;
  state.intent = intentLabel(state.keeper.hand, state.keeper.maxEnergy);
  sfx.turn();
  log(`Round ${state.round}. Your move, Tide-Caller.`);
  render();
  setTimeout(() => { state.justDealt = false; }, 900);
}

// ---------- screenshot presets: real states of the real game ----------
function presetDuel() {
  state.difficulty = "storm";
  startDuel();
  const pick = (ids) => ids.map((id) => CARD_BY_ID[id]);
  state.round = 4; state.stats.rounds = 4;
  state.lanterns = 5; state.score = 640; state.damageTowardLantern = 3;
  state.player.life = 26; state.player.block = 6; state.player.ward = "tide";
  state.player.energy = 3; state.player.maxEnergy = 4;
  state.player.hand = pick(["lantern-lash", "glass-wave", "thorn-lance", "moonlit-cup", "briar-dart"]);
  state.keeper.life = 19; state.keeper.block = 5; state.keeper.venom = 3; state.keeper.ward = "ember";
  state.keeper.energy = 4; state.keeper.maxEnergy = 4;
  state.keeper.hand = pick(["pyre-bloom", "tidewall", "undertow", "sap-chalice"]);
  state.suitsPlayedThisTurn = { tide: 1 };
  state.lastPlayed = { card: CARD_BY_ID["second-current"], by: "player" };
  state.intent = intentLabel(state.keeper.hand, state.keeper.maxEnergy);
  state.log = [
    "You play Second Current (Resonance chain open).",
    "Lantern 5 of 9 flares to life! (+50)",
    "Venom bites The Keeper for 3.",
    "Round 4. Your move, Tide-Caller.",
  ];
  state.justDealt = false;
  render();
}

function presetEnd(won) {
  presetDuel();
  state.screen = won ? "win" : "loss";
  if (won) {
    state.keeper.life = 0; state.player.life = 18; state.lanterns = 9; state.score = 1485;
  } else {
    state.player.life = 0; state.keeper.life = 11; state.lanterns = 6; state.score = 720;
  }
  state.stats = { rounds: 8, cardsPlayed: 21, damageDealt: 47, damageTaken: 34 };
  render();
}

// ---------- input ----------
stage.addEventListener("click", (event) => {
  const cardEl = event.target.closest("[data-play]");
  if (cardEl && state.turn === "player" && !state.busy && state.screen === "table") {
    playCard(state.player, state.keeper, Number(cardEl.dataset.play));
    return;
  }
  const diffEl = event.target.closest("[data-diff]");
  if (diffEl) { state.difficulty = diffEl.dataset.diff; render(); return; }
  const btn = event.target.closest("[data-action]");
  if (!btn || btn.disabled) return;
  const action = btn.dataset.action;
  if (action === "start" || action === "rematch" || action === "restart") startDuel();
  else if (action === "end") endPlayerTurn();
  else if (action === "title") { state.screen = "title"; render(); }
  else if (action === "mute") {
    state.muted = !state.muted;
    setMuted(state.muted);
    render();
  }
});

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "m") {
    state.muted = !state.muted;
    setMuted(state.muted);
    render();
    return;
  }
  if (state.screen === "title" && (key === "enter" || key === " ")) { startDuel(); return; }
  if ((state.screen === "win" || state.screen === "loss") && key === "r") { startDuel(); return; }
  if (state.screen !== "table" || state.turn !== "player" || state.busy) return;
  if (key >= "1" && key <= "7") {
    const index = Number(key) - 1;
    if (state.player.hand[index]) playCard(state.player, state.keeper, index);
  } else if (key === "e" || key === " ") {
    event.preventDefault();
    endPlayerTurn();
  }
});

// ---------- boot ----------
if (SHOT === "table") presetDuel();
else if (SHOT === "win") presetEnd(true);
else if (SHOT === "loss") presetEnd(false);
else if (SHOT === "title") { state.screen = "title"; render(); }
else render();
