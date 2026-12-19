#!/usr/bin/env node
"use strict";

// Replays use the same politics layer as a hosted game. Seed numbers are
// witnesses to possibility, deliberately selected rather than a sample of odds.
// Pass --all to replay one win for every seat, including the disputed electors.
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { loadVariant } = require("./harness");
const politics = readFileSync(join(__dirname, "../assets/politics.js"), "utf8");
const game = file => loadVariant(file, new Function(politics + "\nreturn window.__om"));
const all = process.argv.includes("--all");
const viterbo = {
  odo: 8, bancsa: 11, toledo: 2, hostiensis: 27, paltanieri: 9, debrie: 1,
  pantaleone: 98, debray: 1, guy: 34, annibale: 7, riccardo: 3, ubaldini: 95,
  orsini: 7, fieschi: 37, coconati: 119, savelli: 2, goffredo: 4, pironti: 29,
  matteo: 8, grosparmi: 2, ayglier: 31
};
const rome = {
  corsini: 4, decros: 23, aigrefeuille: 33, tebaldeschi: 2, lagier: 21, geneva: 3,
  borsano: 28, montelais: 18, malsec: 10, sortenac: 27, dupuy: 22, orsini: 10,
  flandrin: 6, noellet: 22, devergne: 18, deluna: 23
};
const constance = {
  brogny: 3, sommariva: 155, frias: 4, orsini: 34, correr: 0, lando: 9,
  dominici: 14, panciera: 35, condulmer: 21, castiglione: 11, barbarigo: 4, dailly: 18,
  tbrancaccio: 28, adimari: 0, challant: 34, fillastre: 2, cramaud: 12, foix: 29,
  fieschi: 56, rbrancaccio: 83, colonna: 1, saluzzo: 4, conti: 8, wallenrode: 68,
  traba: 0, dominis: 68, dinkelsbuehl: 39, susato: 7, stipite: 46, capra: 15,
  scondito: 126, scarampi: 98, camplo: 79, dati: 30, malatesta: 24, clifford: 46,
  bubwith: 62, catterick: 1, wakering: 39, spofford: 5, polton: 25, rochetaillee: 11,
  boisratier: 9, gelu: 18, bertrands: 3, chaudesolles: 15, crassi: 21, anaya: 3,
  divitis: 37, villalon: 78, malla: 22, garcia: 31, velasco: 58
};
function checkRoster(api, seeds, sample, play) {
  assert.deepEqual(Object.keys(seeds).sort(), Array.from(api.CARDINALS, c => c.id).sort());
  for (const id of all ? Object.keys(seeds) : sample) {
    const s = play(id, seeds[id]);
    assert.equal(s.electedId, id, id + " failed on " + s.seed);
    assert.ok(s.over);
  }
}

const { ENGINE, autoChoice1061, DATA } = loadVariant("in-nomine-domini-1061.html", () => ({ ENGINE, autoChoice1061, DATA }));
function mantua(candidate, prepare) {
  let view = ENGINE.newGame({mode:"open", seed:"mitre-0"});
  for (let i = 0; !view.ended && i < 600; ++i) {
    if (view.pending) {
      const letter = candidate === "desiderius" ? "god" : "ger";
      view = ENGINE.choose(view.pending.id === "letterTarget" ? letter : autoChoice1061(view));
      continue;
    }
    if (view.tractatioOpen && !view.candidate) {
      view = ENGINE.chooseCandidate(candidate);
      continue;
    }
    const present = view.electors.filter(e => e.present).length;
    const moves = view.cal.act === 1 ? [
      !view.flags.damianSteadied && "steadyDamian", present < 4 && "gather",
      !view.tractatioOpen && "tractatio", !view.flags.stephenSent && "sendStephen",
      !view.flags.richardTreated && "treatRichard",
      view.candidate && present >= 4 && "holdElection", "workCity", "vigil"
    ] : !prepare ? [] : view.cal.act === 2
      ? ["tendElectors","letter","fortify","courtLetters","alms","writeGodfrey"] : ["parley","alms"];
    const action = view.actionsLeft && moves.find(id => view.actions.some(a => a.id === id));
    view = action ? ENGINE.act(action) : ENGINE.endTurn();
  }
  assert.ok(view.ended && view.candidate === candidate);
  return view;
}
const losses = new Set();
for (const candidate of Object.keys(DATA.candidates)) {
  const idle = mantua(candidate, false), prepared = mantua(candidate, true);
  losses.add(idle.flags.mantuaLoss);
  assert.equal(prepared.flags.mantuaLoss, 0);
  assert.equal(prepared.ending, "una");
  assert.ok(prepared.finalScore > idle.finalScore);
}
assert.equal(losses.size, 4, "the objections at Mantua should depend on the nominee");

const v = game("viterbo-1268.html");
function peace(id, n, limit = 5) {
  let s = v.initState(id, "peace-" + n, v.byId[id].optional ? [id] : [], {historicalMode:false});
  const terms = ["angevin","imperial","orsini","annibaldi"];
  while (s.turn <= limit && !s.over) {
    while (terms.length && s.ap && v.canVote(s, id)) {
      const k = terms.shift();
      assert.ok(v.offerTerms(s, k));
      assert.equal(v.offerTerms(s, k), false);
    }
    if (s.turn === 1) s = v.restoreState(v.serialiseState(s));
    v.beginScrutiny(s, []);
    v.npcAccessusPass(s, 1);
    v.npcAccessusPass(s, 2);
    v.finalizeScrutiny(s);
    s.scrutinyDone = true;
    if (!s.over && s.turn < limit) {
      v.sleepAtViterbo(s);
      v.runNight(s);
      v.advanceTurn(s);
      s.scrutinyDone = false;
    } else break;
  }
  if (s.electedId === id) {
    const b = s.scrutinies.at(-1);
    assert.ok(s.byScrutiny && b.running[id] >= b.threshold);
  }
  return s;
}
checkRoster(v, viterbo, ["pironti","coconati","ayglier"], peace);
const close = peace("ubaldini", 49, 2);
assert.equal(close.electedId, null);
assert.equal(close.scrutinies[1].running.ubaldini, close.scrutinies[1].threshold - 1);
assert.equal(v.offerTerms(v.initState("odo", "past", [], {historicalMode:true}), "angevin"), false);

function playBallots(api, s, act) {
  for (let i = 0; !s.over && i < 120; ++i) {
    if (s.pending) {
      api.resolveDecision(s, api.autoChoiceFor(s));
      continue;
    }
    if (act) act(s);
    api.beginScrutiny(s, []);
  }
  assert.ok(s.over && api.validateSavedState(s));
  return s;
}
const r = game("april-1378.html");
function witnesses(id, n, omit = false) {
  const q = ["parley","residence","residence"];
  if (!omit) q.push("residence");
  return playBallots(r, r.initState(id, "bell-" + n, "open"), s => {
    while (q.length && s.ap) r.performAction(s, q.shift());
  });
}
checkRoster(r, rome, ["lagier","deluna","tebaldeschi"], witnesses);
const near = witnesses("lagier", 75);
assert.equal(near.electedId, "prignano");
assert.equal(Math.max(...near.history.map(b => b.counts.lagier || 0)), 10);
assert.notEqual(witnesses("lagier", rome.lagier, true).electedId, "lagier");
const italian = r.initState("corsini", "repeat", "open");
while (italian.pending) r.resolveDecision(italian, r.autoChoiceFor(italian));
r.performAction(italian, "rally");
assert.ok(italian.ap && !r.actionAvailable(italian, "rally"));

const c = game("constance-1417.html");
function seconders(id, n, omit = false) {
  const q = ["peace","anglia","cardinals","germania","italia","gallia","hispania"];
  if (omit) q.splice(1, 1);
  const s = playBallots(c, c.initState(id, "guest-" + n, "open"), state => {
    while (q.length && state.ap) {
      const key = q.shift();
      assert.ok(key === "peace" ? c.actionProgramme(state,key) : c.actionSeconder(state,key));
      assert.equal(c.actionSeconder(state,key), null);
    }
  });
  const b = s.history.at(-1);
  assert.equal(c.electedNow(s, c.collegeTallies(b.votes,b.accessions)), s.electedId);
  return s;
}
checkRoster(c, constance, ["bubwith","bertrands","divitis"], seconders);
const short = seconders("bertrands", constance.bertrands, true);
assert.equal(short.electedId, "brogny");
assert.equal(Math.max(...short.history.map(b => b.counts.bertrands)), 48);

// A public accession has an order. Simultaneous written mandates have none.
const disputed = [
  ["locks-2","bertrands","pass","saluzzo",23],
  ["locks-1","dailly","embassy","colonna",16],
  ["locks-1","correr","embassy","colonna",16],
  ["locks-0","bertrands","embassy","saluzzo",20],
  ["locks-1","bubwith","pass","brogny",33],
  ["locks-1","bubwith","embassy","brogny",31],
  ["locks-1","dati","press","brogny",20]
];
for (const [seed, id, method, winner, count] of all ? disputed : disputed.slice(0,3)) {
  const benches = c.COLLEGES.map(b => b.key).filter(k => !["anglia", c.ID[id].college].includes(k));
  const guests = c.IDS.filter(k => k !== id && c.ID[k].college !== "anglia");
  let moves = 0;
  const s = playBallots(c, c.initState(id,seed,"open"), state => {
    for (let i = 0; state.ap && i < 4 && method !== "pass"; ++i) {
      const result = method === "press" ? c.actionColloquy(state, guests[Math.floor(moves/2)], "press", id)
        : c.actionEmbassy(state, benches[moves % benches.length], id);
      assert.ok(result);
      moves++;
    }
  });
  assert.equal(s.electedId, winner);
  const b = s.history.at(-1);
  assert.equal(b.accessions.length, count);
  assert.equal(c.electedNow(s,c.collegeTallies(b.votes,b.accessions.slice(0,-1))), null);
  assert.equal(c.electedNow(s,c.collegeTallies(b.votes,b.accessions)), winner);
  const simultaneous = Object.fromEntries(c.COLLEGES.map(({key}) => {
    const floor = c.thresholdFor(s,key);
    return [key,{brogny:floor,saluzzo:floor}];
  }));
  assert.equal(c.electedNow(s,simultaneous), null);
}
console.log("Verified four Mantua claimants, " + (all ? "90" : "nine") + " Open seats, near misses and disputed mandates.");
