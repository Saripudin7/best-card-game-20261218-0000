// render-ui.js — every screen of Ninth Tide as HTML builders.
// main.js owns the state and the rules; this file only draws what it is given,
// so the title, the table, the win and the loss screen can each be read alone.

import { SUITS, DIFFICULTIES } from "./cards-data.js";
import { suitGlyph, lanternRow, lanternSVG, keeperPortrait, playerPortrait, cardArt } from "./art-svg.js";

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (ch) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

export function cardHTML(card, opts = {}) {
  const suit = SUITS[card.suit];
  const playable = opts.playable !== false;
  const bonus = opts.bonus || 0;
  const dmg = card.dmg ? card.dmg + bonus : 0;
  const bigNumber = card.dmg ? dmg : card.block ? card.block + bonus : card.heal ? card.heal + bonus : card.venom || card.draw || "";
  const bigLabel = card.dmg ? "DMG" : card.block ? "BLOCK" : card.heal ? "LIFE" : card.venom ? "VENOM" : "DRAW";
  return `<article class="card suit-${card.suit} rarity-${card.rarity} ${playable ? "" : "unplayable"} ${opts.small ? "card-small" : ""} ${opts.dealt ? "dealt" : ""}"
      style="--suit:${suit.color};--suit-deep:${suit.deep};--tilt:${opts.tilt || 0}deg;--deal-delay:${opts.delay || 0}ms"
      ${opts.index !== undefined ? `data-play="${opts.index}" tabindex="0" role="button" aria-label="Play ${esc(card.name)}, cost ${card.cost}"` : ""}>
    <div class="card-cost" title="Costs ${card.cost} Ember"><span>${card.cost}</span></div>
    <header class="card-head">
      <span class="card-name">${esc(card.name)}</span>
      <span class="card-suit" style="color:${suit.color}">${suitGlyph(card.suit, opts.small ? 16 : 20)}</span>
    </header>
    <div class="card-window" style="color:${suit.color}">${cardArt(card)}
      ${bigNumber !== "" ? `<div class="card-big"><b>${bigNumber}</b><small>${bigLabel}</small></div>` : ""}
    </div>
    <p class="card-text">${esc(card.text)}${bonus ? ` <em class="bonus">+${bonus} bonus!</em>` : ""}</p>
    <footer class="card-foot"><span>${suit.name} · ${card.kind}</span><span class="rarity">${card.rarity}</span></footer>
    ${opts.key ? `<kbd class="card-key">${opts.key}</kbd>` : ""}
  </article>`;
}

function lifeBar(duelist) {
  const pct = Math.max(0, Math.min(100, (duelist.life / duelist.maxLife) * 100));
  return `<div class="life-wrap">
    <div class="life-bar"><div class="life-fill ${pct <= 30 ? "low" : ""}" style="width:${pct}%"></div></div>
    <b class="life-num">${Math.max(0, duelist.life)} / ${duelist.maxLife} Life</b>
  </div>`;
}

function statusChips(d) {
  const chips = [];
  if (d.block > 0) chips.push(`<span class="chip chip-block">🛡 ${d.block} Block</span>`);
  if (d.venom > 0) chips.push(`<span class="chip chip-venom">☠ ${d.venom} Venom</span>`);
  if (d.weaken > 0) chips.push(`<span class="chip chip-weaken">↓ Weakened ${d.weaken}</span>`);
  const ward = SUITS[d.ward];
  chips.push(`<span class="chip chip-ward" style="--suit:${ward.color}" title="Strikes of the suit that beats ${ward.name} deal +2">${suitGlyph(d.ward, 14)} Ward: ${ward.name}</span>`);
  return `<div class="chips">${chips.join("")}</div>`;
}

function energyPips(d) {
  let pips = "";
  for (let i = 0; i < d.maxEnergy; i++) pips += `<span class="pip ${i < d.energy ? "full" : ""}"></span>`;
  return `<div class="energy" title="${d.energy} of ${d.maxEnergy} Ember">${pips}<b>${d.energy} Ember</b></div>`;
}

export function titleScreen(state) {
  const diffs = Object.entries(DIFFICULTIES).map(([key, d]) =>
    `<button class="diff-btn ${state.difficulty === key ? "chosen" : ""}" data-diff="${key}">
       <b>${d.name}</b><small>${d.blurb} Keeper: ${d.keeperLife} Life.</small>
     </button>`).join("");
  const suits = Object.entries(SUITS).map(([key, s]) =>
    `<div class="suit-card" style="--suit:${s.color};--suit-deep:${s.deep}">
       <span style="color:${s.color}">${suitGlyph(key, 34)}</span>
       <b>${s.name}</b><small>beats ${SUITS[s.beats].name} — +2 damage vs its Ward</small>
     </div>`).join("");
  return `<section class="screen title-screen">
    <div class="title-lanterns">${lanternRow(9)}</div>
    <h1 class="game-title">NINTH&nbsp;TIDE</h1>
    <p class="game-subtitle">— Duel of Lanterns —</p>
    <p class="title-blurb">The Lantern Keeper holds the harbour light. Duel him card for card:
      his hand lies <b>open on the table</b>, so read it, counter his suit, chain
      <b>Resonance</b>, and light all <b>nine lanterns</b> before your own goes dark.</p>
    <div class="suit-ring">${suits}</div>
    <div class="diff-row">${diffs}</div>
    <button class="big-btn" data-action="start">⚓ &nbsp;Begin the Duel</button>
    <p class="controls-hint">Mouse or keys <kbd>1</kbd>–<kbd>7</kbd> play a card · <kbd>E</kbd> ends your turn · <kbd>M</kbd> mutes ·
      Same suit twice in a turn = <b>Resonance +2</b> · Every 8 damage you deal lights a lantern.</p>
  </section>`;
}

export function tableScreen(state) {
  const { player, keeper } = state;
  const keeperHand = keeper.hand.map((card, i) =>
    cardHTML(card, { small: true, playable: false, tilt: (i - (keeper.hand.length - 1) / 2) * 2.2 })).join("");
  const playerHand = player.hand.map((card, i) => {
    const bonus = state.previewBonus ? state.previewBonus(card) : 0;
    return cardHTML(card, {
      index: i, key: i + 1, bonus,
      playable: state.turn === "player" && !state.busy && card.cost <= player.energy,
      tilt: (i - (player.hand.length - 1) / 2) * 2.6,
      dealt: state.justDealt, delay: i * 90,
    });
  }).join("");
  const log = state.log.slice(-4).map((line) => `<li>${esc(line)}</li>`).join("");
  const lastPlayed = state.lastPlayed
    ? `<div class="last-played ${state.lastPlayed.by}">${cardHTML(state.lastPlayed.card, { small: true, playable: false })}
         <span>${state.lastPlayed.by === "player" ? "You played" : "Keeper played"}</span></div>`
    : `<div class="last-played empty"><span>The table waits for the first card…</span></div>`;

  return `<section class="screen table-screen">
    <header class="topbar">
      <div class="brand">${lanternSVG(true, 22)}<b>NINTH TIDE</b></div>
      ${lanternRow(state.lanterns)}
      <div class="score-box">
        <span>Score <b>${state.score}</b></span>
        <span>Round <b>${state.round}</b></span>
        <span>${DIFFICULTIES[state.difficulty].name}</span>
        <button class="mini-btn" data-action="mute" title="Mute (M)">${state.muted ? "🔇" : "🔊"}</button>
        <button class="mini-btn" data-action="restart" title="Restart duel">↻</button>
      </div>
    </header>

    <div class="duelist keeper-row ${state.shake === "keeper" ? "shake" : ""}">
      <div class="portrait keeper-portrait">${keeperPortrait(96)}
        <div class="portrait-name">The Lantern Keeper</div></div>
      <div class="duelist-main">
        ${lifeBar(keeper)}${statusChips(keeper)}
        <div class="intent ${state.intent.icon}"><span class="intent-icon">${state.intent.icon === "strike" ? "⚔" : state.intent.icon === "guard" ? "🛡" : state.intent.icon === "mend" ? "✚" : "✦"}</span>${esc(state.intent.text)}</div>
        <div class="hand keeper-hand" aria-label="The Keeper's open hand">${keeperHand || '<span class="empty-hand">hand empty</span>'}</div>
      </div>
      <div class="pile-box">
        ${energyPips(keeper)}
        <span>Deck ${keeper.deck.length} · Discard ${keeper.discard.length}</span>
      </div>
    </div>

    <div class="table-mid">
      <div class="turn-banner ${state.turn}">${state.turn === "player" ? "✦ Your turn — play cards, then End Turn" : "☾ The Keeper is playing…"}</div>
      ${lastPlayed}
      <ul class="battle-log">${log}</ul>
    </div>

    <div class="duelist player-row ${state.shake === "player" ? "shake" : ""}">
      <div class="portrait player-portrait">${playerPortrait(96)}
        <div class="portrait-name">You, the Tide-Caller</div></div>
      <div class="duelist-main">
        ${lifeBar(player)}${statusChips(player)}
        <div class="hand player-hand" aria-label="Your hand">${playerHand || '<span class="empty-hand">No cards — end your turn to draw.</span>'}</div>
      </div>
      <div class="pile-box">
        ${energyPips(player)}
        <span>Deck ${player.deck.length} · Discard ${player.discard.length}</span>
        <button class="end-btn" data-action="end" ${state.turn === "player" && !state.busy ? "" : "disabled"}>End Turn <kbd>E</kbd></button>
      </div>
    </div>
    <div id="float-layer"></div>
  </section>`;
}

export function endScreen(state, won) {
  const stats = state.stats;
  const rows = [
    ["Rounds fought", stats.rounds],
    ["Cards you played", stats.cardsPlayed],
    ["Damage dealt", stats.damageDealt],
    ["Damage taken", stats.damageTaken],
    ["Lanterns lit", `${state.lanterns} / 9`],
    ["Final score", state.score],
  ].map(([k, v]) => `<div class="stat-row"><span>${k}</span><b>${v}</b></div>`).join("");
  return `<section class="screen end-screen ${won ? "won" : "lost"}">
    <div class="title-lanterns">${lanternRow(won ? 9 : state.lanterns)}</div>
    <h1 class="end-title">${won ? "☀ THE HARBOUR IS LIT" : "☾ YOUR LANTERN GOES DARK"}</h1>
    <p class="end-blurb">${won
      ? "The Keeper bows, sets his bell on the table, and lets the ninth wave carry your name home. Every lantern on the pier burns for you tonight."
      : "The Keeper gathers the cards in silence and trims the wicks. The tide will bring you back — read his open hand, guard the big strike, and chain your suits."}</p>
    <div class="end-portraits">
      <div>${playerPortrait(84)}<span>You · ${Math.max(0, state.player.life)} Life</span></div>
      <div class="end-vs">${won ? "VICTORY" : "DEFEAT"}</div>
      <div>${keeperPortrait(84)}<span>Keeper · ${Math.max(0, state.keeper.life)} Life</span></div>
    </div>
    <div class="stat-card">${rows}</div>
    <div class="end-actions">
      <button class="big-btn" data-action="rematch">↻ &nbsp;Duel Again</button>
      <button class="ghost-btn" data-action="title">Back to Title</button>
    </div>
    <p class="controls-hint">Press <kbd>R</kbd> for an instant rematch.</p>
  </section>`;
}
