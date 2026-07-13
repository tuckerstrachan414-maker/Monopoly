// BIG IF Monopoly — bot brains. One function: choose(G) returns the next
// action for the current (non-human) player. The driver (UI or test) calls
// it in a loop, dispatching each action, until the turn passes.
// Heuristics, not genius — meant to be fun to beat on a plane.
(function (root) {
"use strict";

const Game = (typeof module !== "undefined" && module.exports)
  ? require("./game.js")
  : root.MonopolyGame;
const { SPACES } = Game;
const GROUPS = Game.DATA.GROUPS;

const CASH_FLOOR = 150;   // keep this much back when buying land
const BUILD_BUFFER = 200; // keep this much back when building
const UNMORTGAGE_AT = 700;

function choose(G) {
  const p = Game.cur(G);
  const acts = Game.legalActions(G);
  const find = (t) => acts.find(a => a.type === t);

  if (G.pending && G.pending.type === "debt") {
    const pay = find("payDebt");
    if (pay) return pay;
    // Raise money: mortgage cheapest first, then sell buildings.
    const mort = acts.filter(a => a.type === "mortgage")
      .sort((a, b) => SPACES[a.space].price - SPACES[b.space].price)[0];
    if (mort) return mort;
    const sell = acts.filter(a => a.type === "sellHouse")
      .sort((a, b) => SPACES[a.space].houseCost - SPACES[b.space].houseCost)[0];
    if (sell) return sell;
    return find("bankrupt");
  }

  if (G.pending && G.pending.type === "buy") {
    const buy = find("buy");
    if (!buy) return find("decline");
    const s = SPACES[G.pending.space];
    const completes = s.kind === "prop" &&
      Game.groupSpaces(s.group).every(g => g.i === s.i || G.props[g.i].owner === p.id);
    const blocks = s.kind === "prop" &&
      Game.groupSpaces(s.group).some(g => g.i !== s.i && G.props[g.i].owner !== -1 && G.props[g.i].owner !== p.id);
    // Complete a group at any cost; otherwise keep a cash floor
    // (smaller floor when the buy denies someone else a monopoly).
    if (completes) return buy;
    if (p.cash - s.price >= (blocks ? 50 : CASH_FLOOR)) return buy;
    return find("decline");
  }

  if (G.phase === "roll" && p.inJail) {
    // Early game the board is cheap: get out and go shopping.
    // Once buildings exist, sit in jail and let others pay rent.
    const housesOnBoard = Object.values(G.props).reduce((n, st) => n + st.houses, 0);
    if (housesOnBoard === 0) {
      if (find("useJailCard")) return find("useJailCard");
      if (find("payJail") && p.cash >= 200) return find("payJail");
    }
    return find("roll");
  }

  if (G.phase === "roll") return find("roll");

  if (G.phase === "manage") {
    // Build toward 3 houses (the rent knee) on the cheapest buildable spot.
    const builds = acts.filter(a => a.type === "build" &&
        p.cash - SPACES[a.space].houseCost >= BUILD_BUFFER)
      .sort((a, b) =>
        (G.props[a.space].houses - G.props[b.space].houses) ||
        (SPACES[a.space].houseCost - SPACES[b.space].houseCost));
    const under3 = builds.find(a => G.props[a.space].houses < 3);
    if (under3) return under3;
    if (builds.length && p.cash - SPACES[builds[0].space].houseCost >= BUILD_BUFFER * 2) return builds[0];
    if (p.cash >= UNMORTGAGE_AT) {
      const um = acts.filter(a => a.type === "unmortgage")
        .sort((a, b) => SPACES[a.space].price - SPACES[b.space].price)[0];
      if (um) return um;
    }
    return find("roll") || find("endTurn");
  }
  return null;
}

// --- trade evaluation -----------------------------------------------------
// A bot never proposes trades on its own turn (keeps the game loop terminating),
// but it will weigh an offer a human puts in front of it. Scoring rewards
// completing your own colour groups and punishes handing an opponent theirs.
function norm(x) {
  x = x || {};
  return { props: (x.props || []).map(Number), cash: Math.max(0, x.cash | 0), jail: Math.max(0, x.jail | 0) };
}
function stratScore(G, me, ownerOf, cash) {
  let s = cash;
  for (const sp of SPACES) {
    if (sp.kind !== "prop" && sp.kind !== "rail" && sp.kind !== "util") continue;
    if (ownerOf(sp.i) !== me) continue;
    const st = G.props[sp.i];
    s += st.mortgaged ? Math.floor(sp.price / 2) : sp.price;
  }
  // Owning a whole set is worth far more than the sum of its deeds.
  for (const g of Object.keys(GROUPS)) {
    const grp = SPACES.filter(x => x.group === g);
    if (!grp.length) continue;
    if (grp.every(x => ownerOf(x.i) === me)) {
      const mult = (g === "rail" || g === "util") ? 0.6 : 1.4;
      s += grp.reduce((a, x) => a + x.price, 0) * mult;
    }
  }
  return s;
}
// offer is from the proposer's POV: {from, to, give, get}. `me` (= offer.to)
// receives `give` and hands over `get`. Returns true to accept.
function evalTrade(G, me, offer) {
  const give = norm(offer.give), get = norm(offer.get);
  const moved = {};
  for (const i of give.props) moved[i] = me;         // I receive these
  for (const i of get.props) moved[i] = offer.from;  // I give these away
  const ownerBefore = (i) => G.props[i].owner;
  const ownerAfter = (i) => (i in moved) ? moved[i] : G.props[i].owner;

  const cashBefore = G.players[me].cash;
  const cashAfter = cashBefore + give.cash - get.cash;
  if (cashAfter < 0) return false;
  const jailBefore = G.players[me].jailCards.length;
  const jailAfter = jailBefore + give.jail - get.jail;

  let before = stratScore(G, me, ownerBefore, cashBefore) + jailBefore * 50;
  let after = stratScore(G, me, ownerAfter, cashAfter) + jailAfter * 50;

  // Don't gift-wrap a monopoly for the proposer.
  for (const g of new Set(get.props.map(i => SPACES[i].group))) {
    const grp = SPACES.filter(x => x.group === g);
    if (grp.length && grp.every(x => ownerAfter(x.i) === offer.from)) {
      after -= grp.reduce((a, x) => a + x.price, 0) * 0.9;
    }
  }
  // Never drain the war chest for a marginal gain.
  if (cashAfter < 100 && after < before * 1.15) return false;
  // Otherwise take any deal that genuinely improves the strategic position.
  // (Even swaps net ~zero and the opponent-monopoly penalty above sinks the
  // dangerous ones, so a bare positive delta is the right bar.)
  return after > before + 0.5;
}

const API = { choose, evalTrade };
if (typeof module !== "undefined" && module.exports) module.exports = API;
else root.MonopolyAI = API;
})(typeof globalThis !== "undefined" ? globalThis : this);
