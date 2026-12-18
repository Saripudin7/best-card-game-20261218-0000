// art-svg.js — original inline-SVG art: suit glyphs, lanterns, portraits.
// Everything is drawn from shapes; the game ships no image files at all.

export function suitGlyph(suit, size = 22) {
  const paths = {
    ember: `<path d="M12 2 C14 7 19 9 19 15 a7 7 0 1 1 -14 0 C5 10 9 8 10 5 C11 8 12.5 9 13.5 9 C13 6 12.4 4 12 2 Z" fill="currentColor"/><path d="M12 12 c1.6 2 3 3.2 3 5 a3 3 0 1 1 -6 0 c0-1.8 1.4-3 3-5Z" fill="#fff3d6" opacity=".9"/>`,
    tide: `<path d="M2 9 C6 4 10 4 12 8 C14 12 18 12 22 7 L22 12 C18 17 14 17 12 13 C10 9 6 9 2 14 Z" fill="currentColor"/><path d="M2 17 C6 12 10 12 12 16 C14 20 18 20 22 15 L22 19 C18 23 14 23 12 20 C10 16 6 16 2 20 Z" fill="currentColor" opacity=".55"/>`,
    thorn: `<path d="M12 22 C12 14 12 8 12 3" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M12 12 C7 12 4 8 4 3 C9 3 12 6 12 12Z" fill="currentColor"/><path d="M12 16 C17 16 20 12 20 7 C15 7 12 10 12 16Z" fill="currentColor" opacity=".65"/>`,
  };
  return `<svg class="glyph" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${paths[suit] || ""}</svg>`;
}

export function lanternSVG(lit, size = 30) {
  const glow = lit
    ? `<circle cx="15" cy="19" r="13" fill="#ffb84d" opacity=".35"/><circle cx="15" cy="19" r="8" fill="#ffd98a" opacity=".5"/>`
    : "";
  const flame = lit
    ? `<path d="M15 12 C17 15 18 16.5 18 19 a3 3 0 1 1 -6 0 C12 16.5 13 15 15 12Z" fill="#ff9d2e"/><circle cx="15" cy="19.5" r="1.6" fill="#fff3d6"/>`
    : `<path d="M15 15 c1 1.6 1.8 2.6 1.8 4 a1.8 1.8 0 1 1 -3.6 0 C13.2 17.6 14 16.6 15 15Z" fill="#5a6b7d"/>`;
  return `<svg class="lantern ${lit ? "lit" : "dark"}" width="${size}" height="${size * 1.27}" viewBox="0 0 30 38" aria-hidden="true">
    ${glow}
    <path d="M15 1 v4" stroke="#c9a86a" stroke-width="2"/>
    <path d="M8 8 h14 l-2-3 h-10 Z" fill="#8a6d3b"/>
    <rect x="7" y="8" width="16" height="22" rx="3" fill="${lit ? "#3a2c14" : "#1c2733"}" stroke="#c9a86a" stroke-width="1.6"/>
    <path d="M11 8 v22 M19 8 v22" stroke="#c9a86a" stroke-width="1" opacity=".6"/>
    ${flame}
    <path d="M9 33 h12 l-1.5 3 h-9 Z" fill="#8a6d3b"/>
  </svg>`;
}

export function lanternRow(litCount, total = 9) {
  let out = "";
  for (let i = 0; i < total; i++) out += lanternSVG(i < litCount, 26);
  return `<div class="lantern-row" title="${litCount} of ${total} lanterns lit">${out}</div>`;
}

// The Lantern Keeper: a hooded harbour warden with a bell and a green eye.
export function keeperPortrait(size = 92) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
    <defs><radialGradient id="kp-bg" cx="50%" cy="38%"><stop offset="0%" stop-color="#2b4a63"/><stop offset="100%" stop-color="#101d29"/></radialGradient></defs>
    <circle cx="50" cy="50" r="48" fill="url(#kp-bg)"/>
    <path d="M50 8 C30 14 22 34 24 52 L20 92 L80 92 L76 52 C78 34 70 14 50 8Z" fill="#1d3a2e"/>
    <path d="M50 14 C36 19 30 34 32 50 L34 66 C40 74 60 74 66 66 L68 50 C70 34 64 19 50 14Z" fill="#0e1a24"/>
    <ellipse cx="41" cy="44" rx="4.4" ry="5.4" fill="#7ed957"/>
    <ellipse cx="59" cy="44" rx="4.4" ry="5.4" fill="#7ed957"/>
    <circle cx="41" cy="44" r="1.7" fill="#0e1a24"/><circle cx="59" cy="44" r="1.7" fill="#0e1a24"/>
    <path d="M40 60 C46 64 54 64 60 60" stroke="#7ed957" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>
    <path d="M28 92 C34 76 44 70 50 70 C56 70 66 76 72 92Z" fill="#26503c"/>
    <circle cx="50" cy="82" r="5" fill="#c9a86a"/><path d="M50 74 v3" stroke="#c9a86a" stroke-width="2"/>
    <path d="M18 30 q-4 10 2 18 M82 30 q4 10 -2 18" stroke="#3ec6e0" stroke-width="2.4" fill="none" opacity=".55" stroke-linecap="round"/>
  </svg>`;
}

// You: the tide-caller, hood down, ember at the throat.
export function playerPortrait(size = 92) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
    <defs><radialGradient id="pp-bg" cx="50%" cy="38%"><stop offset="0%" stop-color="#5e3a1e"/><stop offset="100%" stop-color="#241407"/></radialGradient></defs>
    <circle cx="50" cy="50" r="48" fill="url(#pp-bg)"/>
    <path d="M50 10 C32 14 24 30 26 48 L22 92 L78 92 L74 48 C76 30 68 14 50 10Z" fill="#6e3418"/>
    <circle cx="50" cy="42" r="17" fill="#e8b98a"/>
    <path d="M33 40 C34 26 66 26 67 40 C60 32 40 32 33 40Z" fill="#3a2410"/>
    <circle cx="43" cy="43" r="2.2" fill="#241407"/><circle cx="57" cy="43" r="2.2" fill="#241407"/>
    <path d="M43 53 C47 56 53 56 57 53" stroke="#8f4d22" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M28 92 C34 74 44 66 50 66 C56 66 66 74 72 92Z" fill="#8f2d12"/>
    <path d="M50 68 C52 71 53 72.4 53 74.6 a3 3 0 1 1 -6 0 C47 72.4 48 71 50 68Z" fill="#ffb84d"/>
    <path d="M16 66 q6-5 12 0 q6 5 12 0 M60 66 q6-5 12 0 q6 5 12 0" stroke="#3ec6e0" stroke-width="2.4" fill="none" opacity=".6" stroke-linecap="round"/>
  </svg>`;
}

export function cardArt(card) {
  // A little scene per kind, tinted by suit: sun/moon over waves for strikes,
  // a shield arch for guards, a cup for mends, crossed sparks for tricks.
  const scenes = {
    strike: `<circle cx="50" cy="30" r="13" fill="currentColor" opacity=".9"/>
      <path d="M6 52 q11-9 22 0 q11 9 22 0 q11-9 22 0 q11 9 22 0" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M6 64 q11-9 22 0 q11 9 22 0 q11-9 22 0 q11 9 22 0" stroke="currentColor" stroke-width="4" fill="none" opacity=".45" stroke-linecap="round"/>`,
    guard: `<path d="M50 8 L78 18 V40 C78 58 66 68 50 74 C34 68 22 58 22 40 V18 Z" fill="currentColor" opacity=".28"/>
      <path d="M50 16 L70 23 V40 C70 53 61 61 50 66 C39 61 30 53 30 40 V23 Z" fill="none" stroke="currentColor" stroke-width="3.4"/>`,
    mend: `<path d="M30 22 h40 c0 16-8 26-20 26 c-12 0-20-10-20-26Z" fill="currentColor" opacity=".85"/>
      <path d="M50 48 v12 M38 68 h24" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
      <path d="M42 14 q3-5 0-9 M58 14 q3-5 0-9" stroke="currentColor" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/>`,
    trick: `<path d="M28 62 C28 40 40 30 50 16 C60 30 72 40 72 62" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="28" cy="64" r="5" fill="currentColor"/><circle cx="72" cy="64" r="5" fill="currentColor"/>
      <path d="M50 34 l3.4 7 7.6 1-5.5 5.3 1.3 7.5-6.8-3.6-6.8 3.6 1.3-7.5L39 42l7.6-1Z" fill="currentColor"/>`,
  };
  return `<svg class="card-art" viewBox="0 0 100 78" aria-hidden="true">${scenes[card.kind] || scenes.trick}</svg>`;
}
