// Run with node tests/politics-1492.js. No browser or packages required.
"use strict";
const assert = require("node:assert/strict");
const g = require("./harness").loadEngineWithoutDom("1492.html");
function seal(s) {
  const record = JSON.parse(JSON.stringify({...s, rngState:s.rng.state, saveVersion:2}));
  assert(g.validateSavedState(record), "Rejected a fresh seal");
  return record;
}
function refused(s, act) {
  const before = JSON.stringify(s), rng = s.rng.state;
  assert.equal(act(), false);
  assert.equal(JSON.stringify(s), before);
  assert.equal(s.rng.state, rng);
}
function firstCount(player, seed="parley0") {
  const s = g.initState(player, seed);
  g.advanceDay(s);
  g.advanceDay(s);
  g.beginScrutiny(s, []);
  g.finalizeScrutiny(s);
  return s;
}

// Audit a known deciding paper and an accession independently of UI counters.
{
  const s = g.initState("medici", "evidence");
  s.electedId = "carafa";
  const opening = {n:1, votes:{medici:[]}, accessions:[]};
  const deciding = {n:2, votes:{medici:["carafa"], savelli:["carafa"], colonna:[]},
    accessions:[{from:"domenico",to:"carafa"}], final:{carafa:19}, threshold:16};
  s.scrutinies = [opening, deciding];
  g.recordPromise(s, "carafa", "medici", "an abbey", 8000, 0, "carafa", "written");
  assert.equal(g.computeEnding(s).kind, "survivor", "An office alone made a kingmaker");
  opening.accessions.push({from:"medici",to:"carafa"});
  const early = g.computeEnding(s);
  assert.equal(early.kind, "supporter");
  assert.equal(early.support.early.join(), "1");
  assert(g.seriesScoreForVerdict(g.roleVerdict(early.score, early.kind)) > 0);
  s.deliveredVotes = {savelli:"carafa", colonna:"carafa", domenico:"zeno"};
  const one = g.computeEnding(s);
  assert.equal(one.kind, "supporter");
  assert.equal(one.support.delivered.join(), "savelli");
  assert.equal(one.support.missed.join(), "colonna");
  deciding.final.carafa = 17;
  assert(g.computeEnding(s).support.kingmaker);
  deciding.final.carafa = 19;
  s.deliveredVotes.domenico = "carafa";
  const many = g.computeEnding(s);
  assert.equal(many.kind, "kingmaker");
  assert.equal(many.support.delivered.length, 2);
  deciding.votes.medici = [];
  assert(!g.computeEnding(s).support.kingmaker, "Ignored a missing personal vote");
}

// The two written agreements are alternatives, even on later nights.
for (const answer of ["keep", "switch"]) {
  const s = firstCount("sforza");
  g.doSforzaPivot(s);
  const before = s.cash, rng = s.rng.state;
  const v = g.diplomaticVisit(s);
  assert.equal(v.kind, "milan");
  assert.equal(v.rival, "giuliano");
  assert.deepEqual(g.diplomaticVisit(s), v);
  assert.equal(s.rng.state, rng);
  refused(s, () => g.answerVisit(s, {...v,cost:0}, "switch"));
  s.cash = v.cost-1;
  refused(s, () => g.answerVisit(s, v, "switch"));
  s.cash = before;
  assert(g.answerVisit(s, v, answer));
  refused(s, () => g.answerVisit(s, v, answer));
  assert.equal(s.cash, before - (answer === "switch" ? v.cost : 0));
  const chosen = answer === "switch" ? "giuliano" : "borgia";
  assert.equal(s.milanBacks, chosen);
  assert.equal(s.cards.sclafenati.directive, chosen);
  assert.deepEqual(Object.keys(s.cards.sforza.promisesFrom), [chosen]);
  assert.equal(s.officeDebts.filter(d=>d.target==="sforza").length, 1);
  g.runNight(s);
  assert.equal(s.milanBacks, chosen);
  seal(s);
}
for (const answer of ["keep","pay"]) {
  const s = firstCount("borgia");
  g.doSforzaPivot(s);
  const v = g.diplomaticVisit(s), before = s.cash;
  assert.equal(v.kind, "milan");
  assert(g.answerVisit(s, v, answer));
  assert.equal(s.cards.sforza.directive, "borgia");
  assert.equal(s.cards.sclafenati.directive, answer==="keep" ? "giuliano" : "borgia");
  assert.equal(s.cash, before-(answer==="pay" ? 1500 : 0));
  seal(s);
}

for (const answer of ["join","decline","expose"]) {
  const s = firstCount("medici");
  const v = g.diplomaticVisit(s);
  assert.equal(v.kind, "withdrawal");
  const weight = () => g.utility(s, v.visitor, v.cause, {strategic:true});
  const old = weight(), threshold = g.threshold(s);
  assert(g.answerVisit(s, v, answer));
  refused(s, () => g.answerVisit(s, v, answer));
  assert.equal(s.ap, answer==="join" ? 2 : 3);
  assert.equal(g.threshold(s), threshold);
  assert.equal(weight()>old, answer!=="expose");
  assert.equal(!!s.flags["pledged_"+v.cause], answer==="join");
  const save = seal(s);
  save.flags.parleys.withdrawal.friends.push("stranger");
  assert(!g.validateSavedState(save));
}
for (const answer of ["apologise","defy"]) {
  const s = firstCount("medici");
  s.flags.pledged_carafa = true;
  g.judgePlayerBallotPromises(s, []);
  const v = g.diplomaticVisit(s);
  assert.equal(v.kind, "grudge");
  const f = v.friends[0], trust = s.R[f].medici;
  assert(g.answerVisit(s, v, answer));
  assert.equal(s.R[f].medici<trust, answer==="defy");
  assert.equal(s.ap, answer==="defy" ? 3 : 2);
  seal(s);
}

// Two people can give conflicting reports, or corroborate a mistaken one.
function reports(seed) {
  const s = g.initState("borgia", seed);
  const first = g.actSoundOut(s, "riario");
  assert.notEqual(first.lean, g.topPreference(s,"riario"));
  g.actSpy(s,"riario");
  return seal(s);
}
const save = reports("report4");
assert.deepEqual(save, reports("report4"));
assert.equal(save.cards.riario.report.contrary.source, "Colloquy");
save.cards.riario.report.contrary.id = "unknown";
assert(!g.validateSavedState(save));
assert.equal(reports("report7").cards.riario.report.quality,"Corroborated");
assert.equal(reports("report11").cards.riario.report.quality,"Exposed source");

const career = {index:4, stage:"opening", seed:"fifth", money:4250, vc:true, abbey:false,
  friends:{cibo:-1, cibo2:2, francesco:3}, debts:{giuliano:"giuliano"}, owed:{sforza:1484},
  results:["siena","pietro","friar","cibo"].map((winner,i)=>({winner,year:[1458,1464,1471,1484][i],broker:true}))};
{
  const s = g.initState("borgia","fifth");
  for(const invalid of [{vc:"false"},{money:13000},{friends:{sforza:6}},{owed:{zeno:1485}},
    {seed:"another"},{stage:"verdict"},{results:career.results.map(r=>r.year===1484?{...r,winner:"borgia"}:r)}])
    refused(s, () => g.applyCareerStart(s,{...career,...invalid}));
  const other = g.initState("carafa","fifth");
  refused(other, () => g.applyCareerStart(other,career));
  const old = s.R.cibo.borgia;
  assert(g.applyCareerStart(s,career));
  assert.equal(s.flags.careerStart,"fifth");
  assert.equal(s.cash,29250);
  assert.equal(s.R.cibo.borgia, old+0.9);
  assert(!s.assetsLeft.some(a=>a.id==="subiaco"));
  refused(s, () => g.applyCareerStart(s,career));
  assert(g.answerOldDebt(s,"giuliano",true));
  refused(s, () => g.answerOldDebt(s,"giuliano",true));
  assert(g.callInFavour(s,"sforza","borgia"));
  refused(s, () => g.callInFavour(s,"sforza","carafa"));
  assert.equal(s.ap,1);
  assert.equal(s.cards.sforza.pledgedTo,"borgia");
  const saved = seal(s);
  saved.flags.careerStart = "another";
  assert(!g.validateSavedState(saved));
}
for(const retired of ["carafa","giuliano"]){
  const s=g.initState("borgia","fifth");
  const alternate={...career,vc:false,results:career.results.map(r=>r.year===1484?{...r,winner:retired}:r)};
  assert(g.applyCareerStart(s,alternate));
  assert(!s.giftsLeft.some(gift=>gift.id==="vc"));
  assert(!s.initialElectors.includes(retired));
  assert(s.cards[retired].out);
  assert.equal(g.threshold(s),15);
  const saved=seal(s);
  saved.cards[retired].out=false;
  assert(!g.validateSavedState(saved));
}
console.log("1492 politics passed · support, rival offers, withdrawal, grudges, reports and campaign");
