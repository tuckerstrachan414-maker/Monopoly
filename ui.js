"use strict";
// BIG IF Monopoly — UI layer. Renders board + HUD from engine state,
// drives bots with timers, saves to localStorage after every action.
(function () {
const Game = window.MonopolyGame, AI = window.MonopolyAI;
const { SPACES, GROUPS } = window.MONOPOLY_DATA;
const SAVE_KEY = "monopoly-v1";

const PLAYER_COLORS = ["#d95f5f", "#5aa7e8", "#8fc95a", "#a97fe8", "#e0a44f", "#5fd0b0"];
const BOT_NAMES = ["The Duke", "Vivienne", "Mr. Ashford", "Contessa", "Sterling"];

// Scribble icon registry, same convention as ../icons.js — no emoji in chrome.
const M_ICON = {
  dice:  '<path d="M5 4.5 C5 3.6 5.8 3 6.6 3.1 L17.5 3 C18.4 3 19 3.7 18.9 4.6 L19 17.4 C19 18.3 18.3 19 17.4 18.9 L6.5 19 C5.6 19 5 18.3 5.1 17.4 Z"/><path d="M8.5 7 L8.6 7.4 M15.3 6.8 L15.4 7.2 M11.9 10.9 L12 11.3 M8.6 14.8 L8.7 15.2 M15.4 14.6 L15.5 15"/>',
  house: '<path d="M4.5 11.5 L12 4.2 L19.6 11.3"/><path d="M6.5 10.5 L6.4 19.6 L17.6 19.5 L17.5 10.4"/><path d="M10.5 19.5 L10.4 14 L13.6 13.9 L13.7 19.4"/>',
  train: '<path d="M6 4.5 C6 3.8 6.6 3.2 7.3 3.2 L16.6 3.1 C17.4 3.1 18 3.7 18 4.5 L18.1 14.4 C18.1 15.2 17.4 15.9 16.6 15.9 L7.4 16 C6.6 16 6 15.3 6 14.5 Z"/><path d="M6.2 8.5 L17.9 8.3"/><path d="M9 12 L9.1 12.4 M15 11.8 L15.1 12.2"/><path d="M8 16.2 L5.5 20.5 M16 16 L18.5 20.3 M7 18.4 L17 18.2"/>',
  bulb:  '<path d="M12 3.3 C15.5 3.2 18.2 5.8 18.1 9.1 C18 11.4 16.6 12.8 15.6 14.4 C15.1 15.2 14.9 16 14.8 16.9 L9.3 17 C9.2 16.1 8.9 15.2 8.4 14.4 C7.4 12.9 6 11.5 6 9.2 C6 5.9 8.6 3.4 12 3.3 Z"/><path d="M9.7 19.2 L14.4 19.1 M10.5 21 L13.6 20.9"/>',
  drop:  '<path d="M12 3.5 C14 6.5 17.4 9.5 17.3 13 C17.2 16.5 14.9 18.9 11.9 18.8 C9 18.7 6.8 16.4 6.9 13.1 C7 9.6 10 6.7 12 3.5 Z"/><path d="M9.7 13.2 C9.8 15 10.9 16.2 12.3 16.3"/>',
  quest: '<path d="M8.6 8.4 C8.6 5.9 10.2 4.5 12.2 4.6 C14.4 4.7 15.7 6.1 15.6 8 C15.4 9.8 12.4 10.4 12.2 13.1"/><path d="M12.1 17.2 L12.15 17.6"/>',
  chest: '<path d="M4.5 9.5 C4.4 7.8 5.8 6.4 7.5 6.4 L16.6 6.3 C18.3 6.3 19.6 7.6 19.6 9.3 L19.5 18 L4.6 18.1 Z"/><path d="M4.6 11.8 L19.5 11.6"/><path d="M10.7 10.2 L13.3 10.1 L13.4 13.3 L10.8 13.4 Z"/>',
  car:   '<path d="M4.5 13.5 L5.8 8.9 C6.1 7.9 6.9 7.3 7.9 7.3 L15.8 7.2 C16.8 7.2 17.7 7.8 18 8.8 L19.4 13.3 L19.5 17.3 L4.6 17.4 Z"/><path d="M4.6 13.4 L19.4 13.2"/><path d="M7.7 15.3 L7.8 15.7 M16.2 15.1 L16.3 15.5"/><path d="M8 10.4 L15.9 10.3"/>',
  jail:  '<path d="M5 4.5 L5.1 19.6 M8.4 4.4 L8.5 19.5 M11.9 4.3 L12 19.5 M15.4 4.3 L15.5 19.4 M18.9 4.2 L19 19.3"/><path d="M4 4.6 L19.9 4.3 M4.1 19.7 L20 19.4"/>',
  arrow: '<path d="M4 12.2 L19.5 11.9"/><path d="M13.8 5.8 L19.8 11.9 L14 18.1"/>',
  cash:  '<path d="M3.6 7.5 L20.3 7.3 L20.4 16.7 L3.7 16.9 Z"/><path d="M12 9.5 C13.4 9.4 14.5 10.5 14.5 12 C14.5 13.5 13.4 14.7 12 14.6 C10.6 14.5 9.6 13.4 9.6 12 C9.6 10.7 10.6 9.6 12 9.5 Z"/><path d="M6 12 L6.4 12 M17.7 11.8 L18.1 11.8"/>',
  gem:   '<path d="M7.5 4.5 L16.6 4.4 L20.2 9.3 L12 20 L3.8 9.5 Z"/><path d="M3.9 9.4 L20.1 9.2 M8.5 9.4 L12 19.8 L15.6 9.3"/><path d="M7.6 4.6 L8.6 9.4 M16.5 4.5 L15.5 9.3"/>',
  hammer:'<path d="M13.5 3.6 C15.9 3.5 17.9 4.9 18.8 7 L16.4 9.4 L11.3 4.9 C11.9 4.1 12.7 3.7 13.5 3.6 Z"/><path d="M13.9 7.2 L4.5 17.5 C3.9 18.2 4 19.2 4.7 19.8 C5.4 20.4 6.4 20.3 7 19.6 L15.5 8.6"/>',
  flag:  '<path d="M6 3.5 L6.2 20.6"/><path d="M6.2 4.5 C9.5 3 12.5 6.3 16 4.6 L17.8 4 L17.7 11.9 C14.3 13.6 11.3 10.3 6.4 12.4"/>',
  eye:   '<path d="M2.6 12 C5 7.6 8.8 5.6 12 5.6 C15.2 5.6 19 7.6 21.4 12 C19 16.4 15.2 18.4 12 18.4 C8.8 18.4 5 16.4 2.6 12 Z"/><circle cx="12" cy="12" r="3"/>',
  fast:  '<path d="M13 3 L5 13 H10.5 L8.5 21 L19 10 H12.5 Z"/>',
};
function micon(name, cls) {
  return '<svg class="ic' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (M_ICON[name] || "") + "</svg>";
}

// Tile icons (Claude Design): luxury item climbs with the colour group's value.
// coin < cash < ring < watch < pearls < trophy < diamond < crown
const GROUP_ICON = {
  brown: "🪙", lblue: "💵", pink: "💍", orange: "⌚",
  red: "📿", yellow: "🏆", green: "💎", dblue: "👑",
};
// rails / utilities / taxes by space index
const SPACE_ICON = { 5: "🚂", 15: "🚂", 25: "🚂", 35: "🚂", 12: "💡", 28: "🚰", 4: "💸", 38: "🎩" };

// --- player pieces: a filled metal silhouette, tinted gold/silver/bronze via
// the shared gradient defs in index.html. "add a piece = one entry here + a row
// in board-data? no — pieces are pure chrome, they live entirely in the UI."
const PIECES = [
  { id: "crown", name: "Crown" },
  { id: "vault", name: "Vault" },
  { id: "car", name: "Roadster" },
  { id: "hat", name: "Top Hat" },
  { id: "ring", name: "Ring" },
];
const TINTS = [
  { id: "gold", name: "Gold" },
  { id: "silver", name: "Silver" },
  { id: "bronze", name: "Bronze" },
];
const OUT = 'stroke="rgba(0,0,0,.36)" stroke-width="1" stroke-linejoin="round"';
const PIECE_PATHS = {
  crown: (g) =>
    '<path d="M3.2 16.4 L2.2 6.8 L7.6 11 L12 4.8 L16.4 11 L21.8 6.8 L20.8 16.4 Z" fill="' + g + '" ' + OUT + '/>' +
    '<rect x="3.5" y="16" width="17" height="3.4" rx="1.1" fill="' + g + '" ' + OUT + '/>',
  vault: (g) =>
    '<rect x="3.6" y="4.8" width="16.8" height="14.4" rx="2.2" fill="' + g + '" ' + OUT + '/>' +
    '<circle cx="10.6" cy="12" r="3.3" fill="none" stroke="rgba(0,0,0,.42)" stroke-width="1.3"/>' +
    '<path d="M10.6 12 L10.6 9.2 M10.6 12 L12.9 13.4" stroke="rgba(0,0,0,.42)" stroke-width="1.1" stroke-linecap="round"/>' +
    '<path d="M16.4 10.2 L16.4 13.8" stroke="rgba(0,0,0,.32)" stroke-width="1.4" stroke-linecap="round"/>',
  car: (g) =>
    '<path d="M2.3 15 L4 10.2 C4.2 9.6 4.7 9.2 5.3 9.2 L8.6 9.2 L10.7 6.6 C11 6.2 11.4 6 11.9 6 L15 6 C15.6 6 16.1 6.3 16.4 6.8 L18.6 10.3 L20.9 11.2 C21.5 11.4 21.9 12 21.9 12.6 L21.9 15 Z" fill="' + g + '" ' + OUT + '/>' +
    '<circle cx="7.3" cy="16" r="2.1" fill="#20140a" stroke="' + g + '" stroke-width="1"/>' +
    '<circle cx="16.6" cy="16" r="2.1" fill="#20140a" stroke="' + g + '" stroke-width="1"/>',
  hat: (g) =>
    '<ellipse cx="12" cy="17.3" rx="9" ry="2.4" fill="' + g + '" ' + OUT + '/>' +
    '<path d="M7.7 17 L8.5 5.6 C8.55 5.1 8.95 4.7 9.45 4.7 L14.55 4.7 C15.05 4.7 15.45 5.1 15.5 5.6 L16.3 17 Z" fill="' + g + '" ' + OUT + '/>' +
    '<path d="M8.2 12 L15.8 12" stroke="rgba(0,0,0,.3)" stroke-width="1.7"/>',
  ring: (g) =>
    '<circle cx="12" cy="14.6" r="5.2" fill="none" stroke="' + g + '" stroke-width="2.6"/>' +
    '<circle cx="12" cy="14.6" r="5.2" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="0.8"/>' +
    '<path d="M12 2.8 L15.3 6.3 L12 9.8 L8.7 6.3 Z" fill="' + g + '" ' + OUT + '/>',
};
function pieceSVG(piece, tint, cls) {
  const g = "url(#m-" + (TINTS.some(t => t.id === tint) ? tint : "gold") + ")";
  const draw = PIECE_PATHS[piece] || PIECE_PATHS.car;
  return '<svg class="piece' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" aria-hidden="true">' + draw(g) + "</svg>";
}
function comboUsed(rows, piece, tint, exceptI) {
  return rows.some((r, idx) => idx !== exceptI && r.piece === piece && r.tint === tint);
}
function freeCombo(rows) {
  for (const t of TINTS) for (const p of PIECES) if (!comboUsed(rows, p.id, t.id, -1)) return { piece: p.id, tint: t.id };
  return { piece: "car", tint: "gold" };
}
function loadPref(k, def) { try { const v = localStorage.getItem(k); return v === null ? def : v === "1"; } catch (e) { return def; } }
function savePref(k, on) { try { localStorage.setItem(k, on ? "1" : "0"); } catch (e) {} }
const prefersReduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

let G = null;            // current game state (engine object)
let botTimer = null;
let flashCard = null;    // last drawn card, shown in board center until next action
let cardPending = null;  // freshly drawn card awaiting its full-screen reveal
let tradeState = null;   // in-progress trade the human is building
let toastTimer = null;
let lastTurnToasted = -1;
let fastMode = loadPref("monopoly-fast", prefersReduced); // skip dice/slide animations
let hideTokens = false;  // glance-under toggle: hide pieces to read the board
let animating = false;   // an animation is mid-flight; ignore fresh actions
let animSuppressPid = null; // omit this player's static token (it's the traveller)
let animDiceRolling = false; // dice are mid-tumble

const $ = (s) => document.querySelector(s);
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 1800);
}

// --- persistence ---------------------------------------------------------
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(G)); } catch (e) {} }
function loadSaved() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const g = JSON.parse(raw);
    return (g && g.v === 1 && g.phase !== "over") ? g : null;
  } catch (e) { return null; }
}
function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} }

// --- actions -------------------------------------------------------------
function act(action) {
  if (animating) return; // don't let a click land mid-animation
  const fromPos = Game.cur(G).pos;
  const moverId = Game.cur(G).id;
  const logLen = G.log.length;
  const r = Game.dispatch(G, action);
  if (!r.ok) { toast(r.error); return; }
  const newLogs = G.log.slice(logLen);
  const drew = newLogs.some(l => l.startsWith("Chance:") || l.startsWith("Community Chest:"));
  flashCard = drew ? G.lastCard : null;
  cardPending = drew ? G.lastCard : null;
  save();
  // Roll actions get the dice tumble + travelling-piece slide (unless fast mode).
  if (!fastMode && action.type === "roll" && G.dice && newLogs.some(l => l.includes(" rolls "))) {
    const walked = newLogs.some(l => l.includes(" and moves to "));
    animateTurn(moverId, fromPos, G.dice, walked).then(pump);
    return;
  }
  pump();
}

// Render, then keep the bots moving until it's a human's turn (or game over).
function pump() {
  clearTimeout(botTimer); botTimer = null;
  render();
  // A card was just drawn — play the pickup + flip reveal, then carry on.
  // Pauses the bot loop so a human can read what happened.
  if (cardPending) {
    const c = cardPending; cardPending = null;
    showCardReveal(c, pump);
    return;
  }
  if (!G || G.phase === "over") return;
  const p = Game.cur(G);
  if (p.human) {
    if (G.phase === "roll" && !G.pending && G.turns !== lastTurnToasted && G.players.some(q => q.human && q.id !== p.id)) {
      lastTurnToasted = G.turns;
      toast("Pass the phone to " + p.name + "!");
    }
    return;
  }
  botTimer = setTimeout(() => {
    botTimer = null;
    const a = AI.choose(G);
    if (!a) { render(); return; }
    act(a);
  }, G.phase === "roll" ? 950 : 550);
}

// --- card reveal ----------------------------------------------------------
// Money in (or a jail-free card) reads green; money out or off to jail reads
// red; the "advance" cards are neutral gold.
function cardKindClass(kind) {
  if (kind === "collect" || kind === "collectEach" || kind === "jailfree") return "good";
  if (kind === "pay" || kind === "payEach" || kind === "repairs" || kind === "jail") return "bad";
  return "move";
}

function showCardReveal(card, onDone) {
  const layer = $("#card-layer");
  const cls = cardKindClass(card.kind);
  const label = cls === "good" ? "Reward" : cls === "bad" ? "Penalty" : "Move";
  const heading = card.deck === "chance" ? "Chance" : "Community Chest";
  const glyph = card.deck === "chance" ? "?" : "◈";
  layer.innerHTML =
    '<div class="reveal-card ' + card.deck + '">' +
      '<div class="rc-top"><span class="rc-glyph">' + glyph + "</span>" +
        '<span class="rc-deck">' + heading + "</span></div>" +
      '<div class="rc-badge ' + cls + '">' + label + "</div>" +
      '<div class="rc-text">' + esc(card.text) + "</div>" +
      '<div class="rc-hint">tap to continue</div>' +
    "</div>";
  layer.hidden = false;
  void layer.offsetWidth; // restart the fade if two cards draw back to back
  layer.classList.add("show");
  let done = false;
  const finish = () => {
    if (done) return; done = true;
    clearTimeout(timer);
    layer.removeEventListener("click", finish);
    layer.classList.remove("show");
    layer.hidden = true;
    onDone();
  };
  layer.addEventListener("click", finish);
  const timer = setTimeout(finish, 2600);
}

// --- dice tumble + travelling piece ---------------------------------------
function cellCenter(i) {
  const [r, c] = posOf(i);
  return { x: (c - 0.5) / 11 * 100, y: (r - 0.5) / 11 * 100 };
}

function tumbleDice(dice, onDone) {
  const dieEls = document.querySelectorAll("#center .die");
  if (dieEls.length < 2) { onDone(); return; }
  let n = 0;
  const iv = setInterval(() => {
    dieEls[0].textContent = 1 + Math.floor(Math.random() * 6);
    dieEls[1].textContent = 1 + Math.floor(Math.random() * 6);
    if (++n >= 8) {
      clearInterval(iv);
      dieEls[0].textContent = dice[0]; dieEls[1].textContent = dice[1];
      dieEls[0].classList.add("settle"); dieEls[1].classList.add("settle");
      setTimeout(onDone, 240);
    }
  }, 70);
}

// Walk the piece from `fromPos` to its final square. A normal roll steps around
// the track square by square (so it rounds corners); a card teleport or a jail
// send just slides straight there.
function walkToken(pid, fromPos, dice, walked, onDone) {
  const p = G.players[pid], finalPos = p.pos;
  const total = dice ? dice[0] + dice[1] : 0;
  const rolledDest = (fromPos + total) % 40;
  const path = [];
  if (walked && total > 0) {
    for (let k = 1; k <= total; k++) path.push((fromPos + k) % 40);
    if (finalPos !== rolledDest) path.push(finalPos);
  } else if (finalPos !== fromPos) {
    path.push(finalPos);
  }
  if (!path.length) { onDone(); return; }
  const board = $("#board");
  const trav = document.createElement("div");
  trav.className = "traveler";
  trav.style.setProperty("--pc", p.color);
  trav.innerHTML = pieceSVG(p.piece, p.tint);
  const c0 = cellCenter(fromPos);
  trav.style.left = c0.x + "%"; trav.style.top = c0.y + "%";
  board.appendChild(trav);
  void trav.offsetWidth; // commit start position before transitioning
  const stepMs = path.length > 8 ? 110 : 150;
  let k = 0;
  (function step() {
    if (k >= path.length) {
      trav.classList.add("land");
      setTimeout(() => { trav.remove(); onDone(); }, 190);
      return;
    }
    const c = cellCenter(path[k]);
    trav.style.left = c.x + "%"; trav.style.top = c.y + "%";
    k++;
    setTimeout(step, stepMs);
  })();
}

function animateTurn(moverId, fromPos, dice, walked) {
  return new Promise(resolve => {
    animating = true;
    animDiceRolling = !!dice;
    animSuppressPid = moverId; // hide the static token; the traveller stands in
    render();
    const afterDice = () => {
      animDiceRolling = false;
      render(); // dice settled; mover still suppressed while it travels
      const done = () => { animSuppressPid = null; animDiceRolling = false; animating = false; resolve(); };
      if (G.players[moverId].pos === fromPos) { done(); return; }
      walkToken(moverId, fromPos, dice, walked, done);
    };
    if (dice) tumbleDice(dice, afterDice); else afterDice();
  });
}

// --- setup screen ---------------------------------------------------------
let setupRows = null;
function defaultRows() {
  const rows = [];
  const seed = [["You", true], [BOT_NAMES[0], false], [BOT_NAMES[1], false], [BOT_NAMES[2], false]];
  for (const [name, human] of seed) {
    const c = freeCombo(rows);
    rows.push({ name, human, piece: c.piece, tint: c.tint });
  }
  return rows;
}
function renderSetup() {
  if (!setupRows) setupRows = defaultRows();
  $("#menu-btn").hidden = true;
  const rows = setupRows.map((r, i) =>
    '<div class="setup-row wobble-sm">' +
      '<button class="piece-btn" data-i="' + i + '" title="Choose piece">' + pieceSVG(r.piece, r.tint) +
        '<span class="tok-ring" style="--pc:' + PLAYER_COLORS[i] + '"></span></button>' +
      '<input data-i="' + i + '" value="' + esc(r.name) + '" maxlength="12">' +
      '<button class="btn btn-sm tog" data-i="' + i + '">' + (r.human ? "Human" : "Bot") + "</button>" +
      (setupRows.length > 2 ? '<button class="btn btn-sm rm" data-i="' + i + '">remove</button>' : "") +
    "</div>").join("");
  $("#screen").innerHTML =
    '<h2 class="screen-title">' + micon("dice") + " Who's playing?</h2>" + rows +
    '<div class="setup-actions">' +
      (setupRows.length < 6 ? '<button class="btn" id="addrow">+ Add player</button>' : "") +
      '<button class="btn btn-big" id="start">Start game</button>' +
    "</div>" +
    '<p class="setup-note">Hot-seat Monopoly: humans share this phone, bots play themselves. ' +
    "Progress autosaves after every move, so it survives take-off, landing and low battery.</p>";
  $("#screen").querySelectorAll("input").forEach(inp =>
    inp.addEventListener("input", () => { setupRows[+inp.dataset.i].name = inp.value; }));
  $("#screen").querySelectorAll(".tog").forEach(b =>
    b.addEventListener("click", () => {
      const r = setupRows[+b.dataset.i];
      r.human = !r.human;
      if (!r.human && (r.name === "You" || /^Player/.test(r.name))) r.name = BOT_NAMES[+b.dataset.i % BOT_NAMES.length];
      renderSetup();
    }));
  $("#screen").querySelectorAll(".rm").forEach(b =>
    b.addEventListener("click", () => { setupRows.splice(+b.dataset.i, 1); renderSetup(); }));
  $("#screen").querySelectorAll(".piece-btn").forEach(b =>
    b.addEventListener("click", () => openPiecePicker(+b.dataset.i)));
  const add = $("#addrow");
  if (add) add.addEventListener("click", () => {
    const c = freeCombo(setupRows);
    setupRows.push({ name: "Player " + (setupRows.length + 1), human: true, piece: c.piece, tint: c.tint });
    renderSetup();
  });
  $("#start").addEventListener("click", () => {
    const defs = setupRows.map((r, i) => ({
      name: r.name.trim() || "Player " + (i + 1),
      human: r.human,
      color: PLAYER_COLORS[i],
      piece: r.piece || "car",
      tint: r.tint || "gold",
    }));
    if (!defs.some(d => d.human) && !confirm("All bots? You'll just be watching. Start anyway?")) return;
    G = Game.newGame(defs);
    flashCard = null; lastTurnToasted = -1;
    save();
    pump();
  });
}

// Pick one of the five pieces in one of three metal tints. Combos already
// taken by another player are shown greyed out so every token stays unique.
function openPiecePicker(i) {
  const cur = setupRows[i];
  const grid = PIECES.map(p =>
    '<div class="pp-row"><span class="pp-name">' + p.name + "</span>" +
    '<div class="pp-tints">' + TINTS.map(t => {
      const taken = comboUsed(setupRows, p.id, t.id, i);
      const on = cur.piece === p.id && cur.tint === t.id;
      return '<button class="pp-opt' + (on ? " on" : "") + (taken ? " taken" : "") + '"' +
        (taken ? " disabled" : "") + ' data-p="' + p.id + '" data-t="' + t.id + '" title="' + t.name + " " + p.name + '">' +
        pieceSVG(p.id, t.id) + "</button>";
    }).join("") + "</div></div>").join("");
  openModal("<h2>Pick your piece</h2>" +
    '<p class="pp-hint">Five tokens, three finishes &mdash; gold, silver, bronze.</p>' +
    '<div class="pp-grid">' + grid + "</div>" +
    '<div class="modal-actions"><button class="btn" id="ppclose">Done</button></div>');
  $("#modal").querySelectorAll(".pp-opt").forEach(b => b.addEventListener("click", () => {
    setupRows[i].piece = b.dataset.p; setupRows[i].tint = b.dataset.t;
    closeModal(); renderSetup();
  }));
  $("#ppclose").addEventListener("click", () => { closeModal(); renderSetup(); });
}

function renderResume(saved) {
  $("#menu-btn").hidden = true;
  const names = saved.players.filter(p => !p.bankrupt).map(p => esc(p.name)).join(", ");
  $("#screen").innerHTML =
    '<div class="resume-box wobble">' +
      "<h2 class=\"screen-title\">Game in progress</h2>" +
      "<p>" + names + " — turn " + saved.turns + ". Pick up where you left off?</p>" +
      '<div class="setup-actions">' +
        '<button class="btn btn-big btn-go" id="resume">Continue</button>' +
        '<button class="btn" id="fresh">New game</button>' +
      "</div></div>";
  $("#resume").addEventListener("click", () => { G = saved; pump(); });
  $("#fresh").addEventListener("click", () => { clearSave(); renderSetup(); });
}

// --- board rendering -------------------------------------------------------
function posOf(i) { // 1-indexed [row, col] on the 11x11 grid, GO bottom-right
  if (i <= 10) return [11, 11 - i];
  if (i <= 20) return [21 - i, 1];
  if (i <= 30) return [1, i - 19];
  return [i - 29, 11];
}
const SPECIAL_ICON = { go: "arrow", jail: "jail", parking: "car", gotojail: "jail", chance: "quest", chest: "chest", rail: "train" };

function cellHTML(i) {
  const s = SPACES[i];
  const [r, c] = posOf(i);
  const st = G.props[i];
  const corner = s.kind === "go" || s.kind === "jail" || s.kind === "parking" || s.kind === "gotojail";
  let inner = "";
  if (s.kind === "prop") {
    inner += '<div class="band" style="background:' + GROUPS[s.group].color + '"></div>' +
             '<span class="gico">' + GROUP_ICON[s.group] + "</span>" +
             '<span class="price">' + s.price + "</span>";
  } else if (s.kind === "rail" || s.kind === "util") {
    inner += '<span class="gico">' + SPACE_ICON[i] + "</span>" +
             '<span class="price">' + s.price + "</span>";
  } else if (s.kind === "tax") {
    inner += '<span class="gico">' + SPACE_ICON[i] + "</span>" +
             '<span class="price">' + s.amount + "</span>";
  } else if (s.kind === "chance" || s.kind === "chest") {
    inner += '<span class="cglyph">' + (s.kind === "chance" ? "?" : "◈") + "</span>";
  } else {
    inner += '<div class="spico">' + micon(SPECIAL_ICON[s.kind]) + "</div>";
  }
  if (st && st.houses > 0) {
    inner += '<div class="pips">' + (st.houses === 5 ? '<i class="hotel"></i>' : "<i></i>".repeat(st.houses)) + "</div>";
  }
  if (!hideTokens) {
    const toks = G.players.filter(p => !p.bankrupt && p.pos === i && p.id !== animSuppressPid);
    if (toks.length) {
      inner += '<div class="toks">' + toks.map(p =>
        '<span class="tok" style="--pc:' + p.color + '">' + pieceSVG(p.piece, p.tint) + "</span>").join("") + "</div>";
    }
  }
  if (st && st.owner !== -1) {
    inner += '<div class="ownerbar" style="background:' + G.players[st.owner].color + '"></div>';
  }
  const cls = "cell" + (corner ? " corner" : "") + (st && st.mortgaged ? " mortgaged" : "") +
    (st && st.owner !== -1 ? " owned" : "") +
    (s.kind === "chance" || s.kind === "chest" ? " " + s.kind : "") +
    (Game.cur(G).pos === i ? " here" : "");
  return '<div class="' + cls + '" data-i="' + i + '" style="grid-row:' + r + ";grid-column:" + c + '" title="' + esc(s.name) + '">' + inner + "</div>";
}

function pileHTML(kind) {
  const face = kind === "chance"
    ? '<span class="glyph">?</span><span class="label">Chance</span>'
    : '<span class="glyph">◈</span><span class="label">Community<br>Chest</span>';
  const picking = flashCard && flashCard.deck === kind ? " data-picking" : "";
  return '<div class="pile ' + kind + '"' + picking + ">" +
    '<div class="pile-card back2"></div>' +
    '<div class="pile-card back1"></div>' +
    '<div class="pile-card top">' + face + "</div>" +
    '<div class="pile-card flyer">' + face + "</div></div>";
}

function centerHTML() {
  const p = Game.cur(G);
  const whose = p.name.toLowerCase() === "you" ? "Your turn" : p.name + "'s turn";
  let h = '<div class="brandline"><span class="brand">After Hours</span><span class="brandsub">Private Club</span></div>' +
    '<div class="whose">' + esc(whose) + "</div>";
  if (G.dice) h += '<div class="dice' + (animDiceRolling ? " rolling" : "") + '"><span class="die">' + G.dice[0] + '</span><span class="die">' + G.dice[1] + "</span></div>";
  if (flashCard) {
    h += '<div class="cardflash reveal"><span class="cardkind">' +
      (flashCard.deck === "chance" ? "? Chance" : "◈ Community Chest") +
      "</span>" + esc(flashCard.text) + "</div>";
  }
  return '<div id="center">' + pileHTML("chance") + pileHTML("chest") + h + "</div>";
}

function actionsHTML() {
  const p = Game.cur(G);
  if (G.phase === "over") {
    const w = G.players[G.winner];
    return '<div class="say winner-title">' + micon("flag") + " " + esc(w.name) + " wins!</div>" +
      '<button class="btn btn-big" data-act="newgame">Play again</button>';
  }
  if (!p.human) return '<div class="say">' + esc(p.name) + " is thinking&hellip;</div>";
  const acts = Game.legalActions(G);
  const has = t => acts.some(a => a.type === t);
  let h = "";
  if (G.pending && G.pending.type === "buy") {
    const s = SPACES[G.pending.space];
    h += '<div class="say">Buy <strong>' + esc(s.name) + "</strong> for $" + s.price + "?</div>" +
      '<button class="btn btn-big btn-go" data-act="buy"' + (has("buy") ? "" : " disabled") + ">Buy</button>" +
      '<button class="btn" data-act="decline">Pass</button>' +
      '<button class="btn" data-act="assets">' + micon("hammer") + " Assets</button>";
  } else if (G.pending && G.pending.type === "debt") {
    h += '<div class="say">You owe <strong>$' + G.pending.amount + "</strong> (" + esc(G.pending.why) + "). Cash: $" + p.cash + "</div>" +
      '<button class="btn btn-big btn-go" data-act="payDebt"' + (has("payDebt") ? "" : " disabled") + ">Pay up</button>" +
      '<button class="btn" data-act="assets">' + micon("hammer") + " Sell / mortgage</button>" +
      (has("bankrupt") ? '<button class="btn btn-warn" data-act="bankrupt">Go bankrupt</button>' : "");
  } else if (G.phase === "roll" && p.inJail) {
    h += '<div class="say">' + micon("jail") + " In Jail (attempt " + (p.jailTurns + 1) + "/3)</div>" +
      '<button class="btn btn-big" data-act="roll">🎲&nbsp; Roll for doubles</button>' +
      '<button class="btn" data-act="payJail"' + (has("payJail") ? "" : " disabled") + ">Pay $50</button>" +
      (has("useJailCard") ? '<button class="btn" data-act="useJailCard">Use card</button>' : "");
  } else if (G.phase === "roll") {
    h += '<button class="btn btn-big" data-act="roll">🎲&nbsp; Roll dice</button>';
  } else if (G.phase === "manage") {
    h += (G.mustRollAgain
        ? '<button class="btn btn-big" data-act="roll">🎲&nbsp; Doubles! Roll again</button>'
        : '<button class="btn btn-big" data-act="endTurn">End turn</button>') +
      '<button class="btn" data-act="assets">' + micon("hammer") + " Assets</button>";
  }
  // You can deal with other players any time it's your turn and nothing is
  // pending (before rolling, or while managing after a move).
  const canDeal = !G.pending && (G.phase === "manage" || (G.phase === "roll" && !p.inJail));
  if (canDeal && Game.alive(G).length > 1) {
    h += '<button class="btn" data-act="trade">' + micon("cash") + " Trade</button>";
  }
  return h;
}

function render() {
  if (!G) return;
  $("#menu-btn").hidden = false;
  let cells = "";
  for (let i = 0; i < 40; i++) cells += cellHTML(i);
  const p = Game.cur(G);
  const strips = G.players.map(q =>
    '<span class="pstrip' + (q.bankrupt ? " dead" : "") + (q.id === p.id && !q.bankrupt ? " active" : "") + '">' +
      '<span class="tok strip-emblem" style="--pc:' + q.color + '">' + pieceSVG(q.piece, q.tint) + "</span>" +
      esc(q.name) + " $" + q.cash +
      (q.inJail ? " " + micon("jail") : "") + "</span>").join("");
  $("#screen").innerHTML =
    '<div id="board">' + cells + centerHTML() + "</div>" +
    '<div id="hud">' +
      '<div id="turnbar">' +
        '<span class="tok turn-emblem glow" style="--pc:' + p.color + '">' + pieceSVG(p.piece, p.tint) + "</span>" +
        '<span class="who">' + esc(p.name) + (p.human ? "" : " (bot)") + "</span>" +
        '<span class="cash">$' + p.cash + "</span>" +
        '<button class="ctl' + (hideTokens ? " on" : "") + '" id="toggle-toks" title="Show / hide pieces" aria-label="Show or hide pieces">' + micon("eye") + "</button>" +
        '<button class="ctl' + (fastMode ? " on" : "") + '" id="toggle-fast" title="Fast mode (skip animations)" aria-label="Fast mode">' + micon("fast") + "</button></div>" +
      '<div id="actions">' + actionsHTML() + "</div>" +
      '<div id="players">' + strips + "</div>" +
      '<div id="logbox"><div class="log-title">Game log</div>' +
        '<div id="log">' + G.log.slice(-14).map(l => "<p>" + esc(l) + "</p>").join("") + "</div></div>" +
    "</div>";
  const logEl = $("#log");
  logEl.scrollTop = logEl.scrollHeight;
  $("#screen").querySelectorAll(".cell").forEach(el =>
    el.addEventListener("click", () => showDeed(+el.dataset.i)));
  // tapping a stack replays the pickup flourish (drawing happens by landing)
  $("#screen").querySelectorAll(".pile").forEach(el =>
    el.addEventListener("click", () => {
      if (el.hasAttribute("data-picking")) return;
      el.setAttribute("data-picking", "");
      setTimeout(() => el.removeAttribute("data-picking"), 1000);
    }));
  $("#actions").querySelectorAll("[data-act]").forEach(b =>
    b.addEventListener("click", () => {
      const t = b.dataset.act;
      if (t === "assets") return openAssets();
      if (t === "trade") return openTrade();
      if (t === "newgame") { clearSave(); G = null; setupRows = null; renderSetup(); return; }
      act({ type: t });
    }));
  const tToks = $("#toggle-toks");
  if (tToks) tToks.addEventListener("click", () => { hideTokens = !hideTokens; render(); });
  const tFast = $("#toggle-fast");
  if (tFast) tFast.addEventListener("click", () => {
    fastMode = !fastMode; savePref("monopoly-fast", fastMode);
    toast(fastMode ? "Fast mode on — animations off" : "Fast mode off — animations on");
    render();
  });
}

// --- modals ----------------------------------------------------------------
function openModal(html) {
  $("#modal").innerHTML = html;
  $("#modal-wrap").hidden = false;
}
function closeModal() { $("#modal-wrap").hidden = true; }
document.addEventListener("click", (e) => {
  if (e.target.id === "modal-wrap") closeModal();
});

function deedHead(s) {
  const color = s.group ? GROUPS[s.group].color : "#3a5040";
  return '<div class="deed-band" style="background:' + color + '"><span class="kicker">Title Deed</span></div>' +
    '<h2 class="deed-title">' + esc(s.name) + "</h2>" +
    '<div class="deed-sub">Price · $' + s.price + "</div>";
}

function showDeed(i) {
  const s = SPACES[i], st = G.props[i];
  let body = "";
  if (s.kind === "prop") {
    body += deedHead(s) +
      '<table class="rent-table">' +
      "<tr><td>Rent</td><td>$" + s.rents[0] + "</td></tr>" +
      "<tr><td>With colour set</td><td>$" + s.rents[0] * 2 + "</td></tr>" +
      '<tr class="grp"><td colspan="2">With houses</td></tr>' +
      [1, 2, 3, 4].map(n => "<tr><td>" + n + " house" + (n > 1 ? "s" : "") + "</td><td>$" + s.rents[n] + "</td></tr>").join("") +
      "<tr><td>Hotel</td><td>$" + s.rents[5] + "</td></tr>" +
      "</table>" +
      '<div class="deed-foot">Mortgage value $' + Math.floor(s.price / 2) + " · Houses cost $" + s.houseCost + " each</div>";
  } else if (s.kind === "rail") {
    body += deedHead(s) +
      '<table class="rent-table">' +
      [1, 2, 3, 4].map(n => "<tr><td>Rent with " + n + " railroad" + (n > 1 ? "s" : "") + "</td><td>$" + 25 * Math.pow(2, n - 1) + "</td></tr>").join("") +
      "</table>" +
      '<div class="deed-foot">Mortgage value $100</div>';
  } else if (s.kind === "util") {
    body += deedHead(s) +
      '<table class="rent-table">' +
      "<tr><td>Rent (one utility)</td><td>4 &times; dice</td></tr>" +
      "<tr><td>Rent (both utilities)</td><td>10 &times; dice</td></tr>" +
      "</table>" +
      '<div class="deed-foot">Mortgage value $75</div>';
  } else if (s.kind === "tax") {
    body += "<p>Pay $" + s.amount + " to the bank. Ouch.</p>";
  } else if (s.kind === "go") {
    body += "<p>Collect $200 salary every time you pass.</p>";
  } else if (s.kind === "jail") {
    body += "<p>Just visiting&hellip; unless you're not.</p>";
  } else if (s.kind === "parking") {
    body += "<p>Free parking. A moment of peace. Nothing happens.</p>";
  } else if (s.kind === "gotojail") {
    body += "<p>Go directly to Jail. Do not pass GO, do not collect $200.</p>";
  } else {
    body += "<p>Draw a card, obey the card.</p>";
  }
  let status = "";
  if (st) {
    status = st.owner === -1 ? "<p>Unowned.</p>" :
      "<p>Owned by <strong>" + esc(G.players[st.owner].name) + "</strong>" +
      (st.mortgaged ? " (mortgaged)" : "") +
      (st.houses ? " — " + (st.houses === 5 ? "HOTEL" : st.houses + " house" + (st.houses > 1 ? "s" : "")) : "") + ".</p>";
  }
  const deedStyle = s.kind === "prop" || s.kind === "rail" || s.kind === "util";
  openModal((deedStyle ? "" : "<h2>" + esc(s.name) + "</h2>") + body + status +
    '<div class="modal-actions"><button class="btn" onclick="document.getElementById(\'modal-wrap\').hidden=true">Close</button></div>');
}

function openAssets() {
  const p = Game.cur(G);
  const acts = Game.legalActions(G);
  const can = (t, i) => acts.some(a => a.type === t && a.space === i);
  const mine = Object.keys(G.props).map(Number).filter(i => G.props[i].owner === p.id).sort((a, b) => a - b);
  let rows = mine.map(i => {
    const s = SPACES[i], st = G.props[i];
    const stat = st.mortgaged ? "mortgaged" : st.houses === 5 ? "hotel" : st.houses ? st.houses + " houses" : "";
    let btns = "";
    if (can("build", i)) btns += '<button class="btn btn-sm mact" data-t="build" data-i="' + i + '">Build $' + s.houseCost + "</button>";
    if (can("sellHouse", i)) btns += '<button class="btn btn-sm mact" data-t="sellHouse" data-i="' + i + '">Sell $' + Math.floor(s.houseCost / 2) + "</button>";
    if (can("mortgage", i)) btns += '<button class="btn btn-sm mact" data-t="mortgage" data-i="' + i + '">Mort. +$' + Math.floor(s.price / 2) + "</button>";
    if (can("unmortgage", i)) btns += '<button class="btn btn-sm mact" data-t="unmortgage" data-i="' + i + '">Unmort. $' + (Math.floor(s.price / 2) + Math.ceil(s.price / 20)) + "</button>";
    return '<div class="mrow">' +
      '<span class="gdot" style="background:' + (s.group ? GROUPS[s.group].color : "#fff") + '"></span>' +
      '<span class="nm">' + esc(s.name) + (stat ? ' <span class="st">(' + stat + ")</span>" : "") + "</span>" + btns + "</div>";
  }).join("");
  if (!mine.length) rows = "<p>No property yet. Land on something and buy it!</p>";
  openModal("<h2>" + micon("hammer") + " " + esc(p.name) + " — $" + p.cash + "</h2>" + rows +
    '<div class="modal-actions"><button class="btn" id="mclose">Done</button></div>');
  $("#modal").querySelectorAll(".mact").forEach(b =>
    b.addEventListener("click", () => {
      const r = Game.dispatch(G, { type: b.dataset.t, space: +b.dataset.i });
      if (!r.ok) toast(r.error);
      save();
      openAssets(); // rebuild with fresh legality
      render();     // board behind the modal updates too
    }));
  $("#mclose").addEventListener("click", () => { closeModal(); render(); });
}

// --- trading ---------------------------------------------------------------
function tradeableProps(pid) {
  return Object.keys(G.props).map(Number)
    .filter(i => G.props[i].owner === pid && Game.tradeable(G, i))
    .sort((a, b) => a - b);
}
function gcolor(i) { return SPACES[i].group ? GROUPS[SPACES[i].group].color : "#7f7f95"; }
// pull the live give/get objects out of the builder's Sets
function tradeGive() { return { props: [...tradeState.give.props], cash: tradeState.give.cash, jail: tradeState.give.jail }; }
function tradeGet() { return { props: [...tradeState.get.props], cash: tradeState.get.cash, jail: tradeState.get.jail }; }

function openTrade() {
  const me = Game.cur(G);
  const others = Game.alive(G).filter(q => q.id !== me.id);
  if (!others.length) { toast("No one left to trade with."); return; }
  tradeState = {
    toId: others[0].id,
    give: { props: new Set(), cash: 0, jail: 0 },
    get: { props: new Set(), cash: 0, jail: 0 },
  };
  renderTrade();
}

function tradeRow(i, side, on) {
  return '<button class="trow' + (on ? " on" : "") + '" data-side="' + side + '" data-i="' + i + '">' +
    '<span class="gdot" style="background:' + gcolor(i) + '"></span>' +
    '<span class="tnm">' + esc(SPACES[i].name) + "</span>" +
    (G.props[i].mortgaged ? '<span class="tmort">mtg</span>' : "") + "</button>";
}

function refreshTradeValidity() {
  const me = Game.cur(G);
  const bad = Game.canTrade(G, me.id, tradeState.toId, tradeGive(), tradeGet());
  const btn = $("#tpropose");
  if (btn) btn.disabled = !!bad;
  const msg = $("#modal .tbad, #modal .tok");
  if (msg) { msg.className = bad ? "tbad" : "tok"; msg.textContent = bad || "Looks fair — send it over."; }
}

function renderTrade() {
  const me = Game.cur(G), ts = tradeState;
  const other = G.players[ts.toId];
  const others = Game.alive(G).filter(q => q.id !== me.id);
  const chips = others.length > 1
    ? '<div class="trade-who">' + others.map(o =>
        '<button class="whochip' + (o.id === ts.toId ? " on" : "") + '" data-to="' + o.id + '">' +
        '<span class="color-dot" style="background:' + o.color + '"></span>' + esc(o.name) + "</button>").join("") + "</div>"
    : "";
  const mine = tradeableProps(me.id), theirs = tradeableProps(ts.toId);
  const giveList = mine.length ? mine.map(i => tradeRow(i, "give", ts.give.props.has(i))).join("")
    : '<p class="tempty">No tradeable property.</p>';
  const getList = theirs.length ? theirs.map(i => tradeRow(i, "get", ts.get.props.has(i))).join("")
    : '<p class="tempty">No tradeable property.</p>';
  const cashRow = (side, max) =>
    '<div class="tcash"><span>Cash</span>' +
    '<button class="tstep" data-side="' + side + '" data-d="-50">&minus;</button>' +
    '<input class="tcashin" data-side="' + side + '" type="number" min="0" max="' + max + '" value="' + ts[side].cash + '">' +
    '<button class="tstep" data-side="' + side + '" data-d="50">+</button></div>';
  const jailRow = (side, holder) => holder.jailCards.length
    ? '<div class="tjail"><span>Jail cards</span>' +
      '<button class="tstep" data-side="' + side + '" data-j="-1">&minus;</button>' +
      "<b>" + ts[side].jail + " / " + holder.jailCards.length + "</b>" +
      '<button class="tstep" data-side="' + side + '" data-j="1">+</button></div>'
    : "";
  const bad = Game.canTrade(G, me.id, ts.toId, tradeGive(), tradeGet());

  openModal("<h2>" + micon("cash") + " Trade</h2>" + chips +
    '<div class="trade-cols">' +
      '<div class="tcol"><div class="tcol-h" style="color:' + me.color + '">You give</div>' +
        giveList + cashRow("give", me.cash) + jailRow("give", me) + "</div>" +
      '<div class="tcol"><div class="tcol-h" style="color:' + other.color + '">' + esc(other.name) + " gives</div>" +
        getList + cashRow("get", other.cash) + jailRow("get", other) + "</div>" +
    "</div>" +
    (bad ? '<p class="tbad">' + esc(bad) + "</p>" : '<p class="tok">Looks fair — send it over.</p>') +
    '<div class="modal-actions">' +
      '<button class="btn btn-go" id="tpropose"' + (bad ? " disabled" : "") + ">Propose</button>" +
      '<button class="btn" id="tcancel">Cancel</button></div>');

  $("#modal").querySelectorAll(".whochip").forEach(b => b.addEventListener("click", () => {
    ts.toId = +b.dataset.to; ts.get = { props: new Set(), cash: 0, jail: 0 }; renderTrade();
  }));
  $("#modal").querySelectorAll(".trow").forEach(b => b.addEventListener("click", () => {
    const set = ts[b.dataset.side].props, i = +b.dataset.i;
    set.has(i) ? set.delete(i) : set.add(i); renderTrade();
  }));
  $("#modal").querySelectorAll(".tcashin").forEach(inp => inp.addEventListener("input", () => {
    const side = inp.dataset.side, max = side === "give" ? me.cash : other.cash;
    ts[side].cash = Math.max(0, Math.min(max, parseInt(inp.value || "0", 10) || 0));
    refreshTradeValidity(); // avoid a full re-render so the field keeps focus
  }));
  $("#modal").querySelectorAll(".tstep").forEach(b => b.addEventListener("click", () => {
    const side = b.dataset.side;
    if (b.dataset.d) {
      const max = side === "give" ? me.cash : other.cash;
      ts[side].cash = Math.max(0, Math.min(max, ts[side].cash + (+b.dataset.d)));
    } else {
      const max = side === "give" ? me.jailCards.length : other.jailCards.length;
      ts[side].jail = Math.max(0, Math.min(max, ts[side].jail + (+b.dataset.j)));
    }
    renderTrade();
  }));
  $("#tcancel").addEventListener("click", () => { tradeState = null; closeModal(); });
  $("#tpropose").addEventListener("click", proposeTrade);
}

function proposeTrade() {
  const me = Game.cur(G), to = G.players[tradeState.toId];
  const give = tradeGive(), get = tradeGet();
  const bad = Game.canTrade(G, me.id, to.id, give, get);
  if (bad) { toast(bad); return; }
  if (to.human) { tradeHandoff(me, to, give, get); return; }
  const accepted = AI.evalTrade(G, to.id, { from: me.id, to: to.id, give, get });
  openModal("<h2>" + esc(to.name) + " is considering&hellip;</h2><p class=\"tconsider\">Weighing your offer.</p>");
  setTimeout(() => resolveTrade(accepted, me, to, give, get), 950);
}

function tradeSideHTML(o) {
  const items = [
    ...o.props.map(i => '<span class="titem"><span class="gdot" style="background:' + gcolor(i) + '"></span>' + esc(SPACES[i].name) + "</span>"),
    o.cash ? '<span class="titem">$' + o.cash + "</span>" : "",
    o.jail ? '<span class="titem">' + o.jail + " jail card" + (o.jail > 1 ? "s" : "") + "</span>" : "",
  ].filter(Boolean).join("");
  return items || '<span class="titem tempty">nothing</span>';
}

function tradeHandoff(me, to, give, get) {
  openModal("<h2>Pass the phone</h2>" +
    "<p>Hand the phone to <strong>" + esc(to.name) + "</strong> to weigh " + esc(me.name) + "'s offer.</p>" +
    '<div class="modal-actions">' +
      '<button class="btn btn-go" id="tready">I\'m ' + esc(to.name) + "</button>" +
      '<button class="btn" id="tback">Back</button></div>');
  $("#tready").addEventListener("click", () => tradeReview(me, to, give, get));
  $("#tback").addEventListener("click", renderTrade);
}

function tradeReview(me, to, give, get) {
  openModal("<h2>Offer for " + esc(to.name) + "</h2>" +
    '<div class="treview"><div class="trv-h">You receive</div><div class="trv-items">' + tradeSideHTML(give) + "</div>" +
    '<div class="trv-h">You give up</div><div class="trv-items">' + tradeSideHTML(get) + "</div></div>" +
    '<div class="modal-actions">' +
      '<button class="btn btn-go" id="taccept">Accept</button>' +
      '<button class="btn btn-warn" id="tdecline">Decline</button></div>');
  $("#taccept").addEventListener("click", () => resolveTrade(true, me, to, give, get));
  $("#tdecline").addEventListener("click", () => resolveTrade(false, me, to, give, get));
}

function resolveTrade(accepted, me, to, give, get) {
  tradeState = null;
  if (accepted) {
    const r = Game.dispatch(G, { type: "trade", to: to.id, give, get });
    closeModal(); render();
    toast(r.ok ? to.name + " accepted the trade!" : r.error);
    if (r.ok) save();
  } else {
    closeModal(); render();
    toast(to.name + " declined the offer.");
  }
}

$("#menu-btn").addEventListener("click", () => {
  openModal("<h2>Menu</h2>" +
    "<p>Game autosaves after every action. Close the tab, lose the phone down the seat pocket, come back later — it'll be here.</p>" +
    '<div class="modal-actions">' +
      '<button class="btn" id="mmclose">Keep playing</button>' +
      '<button class="btn btn-warn" id="mmnew">Abandon &amp; start new</button>' +
    "</div>");
  $("#mmclose").addEventListener("click", closeModal);
  $("#mmnew").addEventListener("click", () => {
    closeModal(); clearSave(); clearTimeout(botTimer); botTimer = null;
    G = null; setupRows = null; renderSetup();
  });
});

// --- boot ------------------------------------------------------------------
const saved = loadSaved();
if (saved) renderResume(saved); else renderSetup();
})();
