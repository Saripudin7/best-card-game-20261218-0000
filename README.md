# Ninth Tide — Duel of Lanterns

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Saripudin7/best-card-game-20261218-0000/rank.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Saripudin7/best-card-game-20261218-0000/reward.svg)](https://make.fun/c/best-card-game-20261218-0000)

The Lantern Keeper holds the harbour light. Duel him card for card — his hand
lies **open on the table**, so read it, counter his suit, chain Resonance, and
light all **nine lanterns** before your own goes dark.

An original, complete card game that runs offline in a desktop browser from
static files — no build step, no network, no libraries, no image or audio
files (art is inline SVG, sound is generated WebAudio). Entered in the
[make.fun bounty](https://make.fun/c/best-card-game-20261218-0000)
"Make the best card game".

![The table: your hand, the Keeper's open hand, life totals, lanterns](screenshots/1-table.jpg)
![Title screen: the ring of suits and three difficulties](screenshots/2-title.jpg)
![Victory: the harbour is lit](screenshots/3-win.jpg)
![Defeat: your lantern goes dark](screenshots/4-loss.jpg)

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server, e.g. `node serve.ts`). Pick a difficulty and **Begin the Duel**.

- **The ring of suits:** Ember burns Thorn, Thorn drinks Tide, Tide drowns
  Ember. A strike whose suit beats the defender's **Ward** suit deals **+2**
  (the card shows the bonus before you play it).
- **Resonance:** the second card of the same suit in one turn gets **+2** to
  its numbers — sequence your hand, don't just spend it.
- **Open information:** the Keeper's whole hand is face-up and an intent
  banner reads his plan ("strike hard", "will guard", "plans to mend"), so
  every turn is a counter-puzzle, never a guess.
- **Cards:** 18 original cards across strikes, guards, mends and tricks —
  Venom that ticks each turn, Weaken, draw and Ember engines, and three
  epics (Sunken Bell, The Ninth Wave, Old Growth). Click a card or press
  `1`–`7`; `E` ends the turn, `M` mutes, `R` rematches.
- **Lanterns & score:** every 8 damage you deal lights one of nine lanterns
  (+50); damage, cards and the win itself all feed the score.
- **The Keeper:** a greedy duelist AI that hunts lethal, chains Resonance,
  guards when threatened and mends when low — across Calm Water, Storm Tide
  and Tempest. Add `?seed=12345` to replay the same shuffle.

## Layout

- `game/index.html` + `game/css/style.css` — page and the lantern-lit table
- `game/js/cards-data.js` — suits, 18 cards, deck recipe, difficulties, intent
- `game/js/art-svg.js` — original inline-SVG glyphs, lanterns, portraits, card art
- `game/js/audio-synth.js` — generated WebAudio bells, snaps and thuds
- `game/js/render-ui.js` — title, table, win and loss screens as HTML builders
- `game/js/main.js` — state, rules engine, Keeper AI, input, screenshot presets
- `main.ts` — hands in `game/`, `screenshots/` and `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## License

MIT — see [LICENSE](LICENSE).
