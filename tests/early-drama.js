#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { loadVariant } = require("./harness");
const politics = fs.readFileSync(path.join(__dirname, "../assets/politics.js"), "utf8");
const game = file => loadVariant(file, new Function(politics + "\nreturn window.__om"));

// Face Mantua with an inadequately documented election and play each exit.
const {ENGINE,autoChoice1061}=loadVariant("in-nomine-domini-1061.html",()=>({ENGINE,autoChoice1061}));
function mantua(choice){
 let view=ENGINE.newGame({seed:'test',mode:'open'});
 for(let i=0;!view.ended&&i<300;i++){
   if(view.pending)view=ENGINE.choose(view.pending.id==='man2'?choice:autoChoice1061(view));
   else if(view.tractatioOpen&&!view.candidate)view=ENGINE.chooseCandidate('desiderius');
   else if(view.actionsLeft&&view.cal.act===1&&!view.tractatioOpen&&view.actions.some(a=>a.id==='tractatio'))view=ENGINE.act('tractatio');
   else view=ENGINE.endTurn();
 }
 return view;
}
const endings = new Set();
for (const option of ["hold", "recess", "parley", "escort"]) {
  const view = mantua(option);
  assert.ok(view.ended);
  assert.equal(view.flags.tumult, option);
  assert.ok(ENGINE.restore(ENGINE.serialise()));
  endings.add(view.ending);
}
assert.ok(endings.size >= 2);

// Reach the committee by honouring two promises, saving after every count.
const v = game("viterbo-1268.html");
let palace = v.initState("orsini", "council-0", []);
const plan = ["name", "seal", "bread", "attest", "replace"];
for (let turn = 1; turn <= 17; turn++) {
  const wanted = plan[v.chapter(palace)];
  const offer = v.chapterOptions(palace).find(o => o.key === wanted);
  if (offer) {
    const ap = palace.ap;
    assert.ok(v.signPetition(palace, offer.key, offer.id));
    assert.equal(palace.ap, ap - 1);
    assert.equal(v.signPetition(palace, offer.key, offer.id), false);
    if (wanted === "bread") assert.equal(palace.flags.petitions.at(-1).periods, 2);
  }
  if (turn === 17) break;
  const paper = palace.myPledgeTo ? [palace.myPledgeTo] : [];
  v.beginScrutiny(palace, v.canVote(palace, palace.playerId) ? paper : undefined);
  v.npcAccessusPass(palace, 1);
  v.npcAccessusPass(palace, 2);
  v.finalizeScrutiny(palace);
  assert.ok(!palace.over);
  palace.scrutinyDone = true;
  if (v.canVote(palace, palace.playerId)) v.sleepAtViterbo(palace);
  v.runNight(palace);
  v.advanceTurn(palace);
  palace.scrutinyDone = false;
  palace = v.restoreState(v.serialiseState(palace));
}
assert.deepEqual(Array.from(palace.flags.petitions, p => p.key), plan);
assert.ok(palace.flags.petitions[3].kept);
const march = v.marchMoment();
assert.equal(march.turn, 17);
assert.equal(march.scrutinies.length, 16);
assert.match(v.chapterReport(march), /Riccardo/);
const alternative = v.marchMoment();
assert.ok(v.signPetition(alternative, "aix", null));
assert.ok(v.restoreState(v.serialiseState(alternative)).flags.vicedominoFloated);
assert.ok(v.signPetition(march, "acre", null));
for (const state of [palace, march]) {
  v.attemptCompromise(state, { byPlayer: true, playerFor: true, interactive: true });
  assert.equal(new Set(state.compact.six).size, 6);
}
assert.ok(palace.compact.six.includes("odo") && !march.compact.six.includes("odo"));

// Use the two efforts at each sitting to bring Acre to the committee's attention.
let result = null;
for (let round = 1; round <= 3 && !result; round++) {
  v.invokeAcre(march);
  v.invokeAcre(march);
  const papers = v.committeeTops(march, round, "visconti");
  result = v.committeeCheck(march, papers);
}
assert.equal(result?.outsider, "visconti");

// From identical proceedings in Rome, let the same witness be heard at Anagni.
const a = game("april-1378.html");
function deposition(reply) {
  const s = a.aprilMoment();
  a.beginScrutiny(s, ["prignano"]);
  for (const k of ["conceal", "decoy", "withdraw", "challenge"]) a.resolveDecision(s, k);
  assert.equal(s.pending.key, "ep-cross");
  assert.ok(a.validateSavedState(JSON.parse(JSON.stringify(s))));
  a.resolveDecision(s, reply);
  assert.equal(s.flags.anagni.witness, "corsini");
  return s;
}
const fondi = deposition("answer");
assert.equal(fondi.pending.key, "ep-fondi");
a.resolveDecision(fondi, "geneva");
assert.ok(fondi.over && fondi.flags.playerAntipope);
const recant = deposition("retract");
assert.ok(recant.flags.anagni.defence >= recant.flags.anagni.needed);
assert.ok(fondi.flags.anagni.defence < fondi.flags.anagni.needed);

// Does Anaya lose a German vote? Clifford's accession depends on it.
const c = game("constance-1417.html");
function settle(s) {
  while (s.pending) c.resolveDecision(s, c.autoChoiceFor(s));
}
function agreement(reply) {
  const s = c.initState("bertrands", "terms-0", "open");
  settle(s);
  c.beginScrutiny(s, []);
  settle(s);
  const offer = c.articlesOffer(s);
  assert.equal(offer.rival, "anaya");
  c.bargainArticles(s, "accept");
  assert.ok(c.validateSavedState(JSON.parse(JSON.stringify(s))));
  c.bargainArticles(s, reply);
  c.beginScrutiny(s, [offer.target]);
  settle(s);
  assert.ok(s.log.some(e => e.message.includes("Anaya in Germania")));
  assert.ok(c.validateSavedState(s));
  return s.history.at(-1).accessions.filter(x => x.from === offer.english && x.to === offer.target).length;
}
assert.equal(agreement("reform"), 1);
assert.equal(agreement("counter"), 0);
console.log("Early games passed · Mantua, five Viterbo chapters, rival witnesses and conditional accessions");
