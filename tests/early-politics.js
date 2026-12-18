#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const { loadEngineWithoutDom, loadVariant } = require("./harness");
const copy = value => JSON.parse(JSON.stringify(value));

loadVariant("in-nomine-domini-1061.html", function () {
    function until(id) {
        let v = ENGINE.view();
        for (let i = 0; i < 150 && !v.ended; i++) {
            if (v.pending?.id === id) return v;
            v = v.pending ? ENGINE.choose(autoChoice1061(v)) : ENGINE.endTurn();
        }
        throw Error("Missing " + id);
    }
    ENGINE.newGame({ seed: "test", mode: "historical" });
    const initial = until("lit_assensus");
    const before = ENGINE.serialise();
    for (const [choice, loss, cost] of [["go", 0, 0], ["withdraw", 14, 0], ["roman", 5, 12]]) {
        if (!ENGINE.restore(before)) throw Error("Parley not restored");
        const v = ENGINE.choose(choice);
        if (v.pillars.sword !== initial.pillars.sword - loss || v.treasury !== initial.treasury - cost)
            throw Error("Escort terms differ from quote");
        const bishop = v.flags.liturgy.conference.find(row => row.id === v.flags.escortTerms.bishop);
        if (choice !== "go" && !bishop.assents) throw Error("No assent from the bishop");
        const next = ENGINE.serialise();
        if (!ENGINE.restore(next) || ENGINE.view().pending.id !== "lit_laudatio") throw Error("Lost liturgy stage");
        const inquiry = until("burchard");
        if (!inquiry.pending.body.includes(bishop.name) || inquiry.flags.burchard !== "clean") throw Error("Missing testimony");
        if (inquiry.flags.liturgy.scores.length !== 5) throw Error("Extra liturgy roll");
    }
    // The old command sequence must still work without a new blocking decision.
    const legacy = JSON.parse(before);
    legacy.commands.push(...["go", "go", "go"].map(value => ({type: "choose", value})));
    if (!ENGINE.restore(legacy) || !ENGINE.view().elected) throw Error("Old election interrupted");
});

const april = loadEngineWithoutDom("april-1378.html");
function hearing(player, mob, actions) {
    const s = april.initState(player, "test", "historical");
    for (const choice of ["admit", "temporise"]) april.resolveDecision(s, choice);
    for (const action of actions) april.performAction(s, action);
    april.beginScrutiny(s, ["prignano"]);
    for (const choice of ["conceal", mob, "withdraw"]) april.resolveDecision(s, choice);
    return s;
}
const s = hearing("geneva", "decoy", ["colloquy"]);
const old = copy(s);
delete old.flags.decoyAfterVote;
assert.ok(april.validateSavedState(old));
assert.deepEqual(april.decisionSpec(old), april.decisionSpec(s));
assert.throws(() => april.resolveDecision(s, "witness-geneva"));
assert.throws(() => april.resolveDecision(s, "witness-orsini"));
const dissent = copy(s);
april.resolveDecision(dissent, "refuse");
assert.equal(dissent.pending.key, "ep-fondi");
april.resolveDecision(s, "witness-flandrin");
assert.equal(s.flags.anagni.witness, "flandrin");
assert.equal(s.finale.schism, false);
assert.equal(s.finale.integrityAtElection, 52);
assert.equal(s.finale.defenceAtAnagni, 56);
const defended = hearing("geneva", "defy", []);
april.resolveDecision(defended, "refuse");
assert.equal(defended.finale.schism, false);
const unwilling = hearing("orsini", "decoy", ["colloquy", "protest"]);
april.resolveDecision(unwilling, "witness-tebaldeschi");
assert.equal(unwilling.pending.key, "ep-fondi");
assert.equal(unwilling.flags.anagni.defence, 43);
assert.ok(unwilling.conscience.signedDeclaratio);

const floor = loadEngineWithoutDom("accession-1458.html");
function saturday(seed) {
    const state = floor.initState("mella", seed, "historical");
    floor.resolveDecision(state, floor.autoChoiceFor(state));
    floor.beginScrutiny(state, [floor.HIST_SCRUTINY_1.mella]);
    while (state.pending) floor.resolveDecision(state, floor.autoChoiceFor(state));
    floor.beginScrutiny(state, [floor.HIST_SCRUTINY_2.mella]);
    return state;
}
for (const [seed, exposed] of [["test0", false], ["test1", true]]) {
    const state = saturday(seed);
    const prior = copy(state);
    const offer = floor.accessionCounteroffer(state);
    const target = offer.terms[1].target;
    assert.throws(() => floor.answerCounteroffer(state, offer.cardinal, offer.cardinal));
    assert.deepEqual(copy(state), prior);
    const resumed = floor.validateSavedState(copy(state));
    for (const game of [state, resumed]) {
        const rec = game.history[1];
        floor.answerCounteroffer(game, offer.cardinal, target);
        assert.equal(rec.counteroffer.exposed, exposed);
        assert.ok(game.flags.divergedFromRecord);
        assert.equal(game.exposures.length, exposed ? 1 : 0);
        assert.equal(game.promises.length, 1);
        assert.equal(rec.counts[target] - prior.history[1].counts[target], exposed ? 0 : 1);
        assert.deepEqual(copy(rec.votes), prior.history[1].votes);
        assert.equal(floor.accessionEligible(game, offer.cardinal), false);
        assert.equal(floor.accessionCounteroffer(game), null);
        assert.throws(() => floor.answerCounteroffer(game, offer.cardinal, target));
    }
    assert.deepEqual(copy(state), copy(resumed));
}
const pledged = saturday("test0");
const initial = floor.accessionCounteroffer(pledged);
floor.promiseOffice(pledged, "mella", initial.office, initial.cardinal);
const renewal = floor.accessionCounteroffer(pledged);
assert.ok(renewal.credit && renewal.terms[0].risk < initial.terms[0].risk);
floor.answerCounteroffer(pledged, initial.cardinal, renewal.terms[0].target);
assert.equal(pledged.promises.length, 1);
assert.equal(pledged.playerStats.promisesMade, 1);
const historical = saturday("test0");
const rng = historical.rng.state;
floor.answerCounteroffer(historical, initial.cardinal, "decline");
assert.equal(historical.rng.state, rng);
for (let i = 0; !historical.electedId && i < 10; i++) floor.stepAccession(historical);
assert.deepEqual(copy(historical.history[1].accessions.map(a => a.id)), ["borgia", "tebaldi", "colonna"]);
assert.equal(historical.flags.divergedFromRecord, false);
// At eleven, the disclosure test precedes the election and its integrity grade.
for (const [seed, count] of [["test0", 12], ["test1", 11]]) {
    const state = saturday(seed);
    for (let i = 0; i < 4; i++) floor.stepAccession(state);
    assert.equal(state.accession.count, 11);
    const offer = floor.accessionCounteroffer(state);
    floor.answerCounteroffer(state, offer.cardinal, "piccolomini");
    assert.equal(state.history[1].counts.piccolomini, count);
    assert.equal(state.electedId, count === 12 ? "piccolomini" : null);
    assert.equal(state.history[1].counteroffer.exposed, count === 11);
}
const tied = saturday("test0");
// The count breaks ties alphabetically, while the menu orders them by precedence.
tied.accession.leaderId = "calandrini";
tied.history[1].counts.calandrini = 9;
const targets = floor.accessionCounteroffer(tied).terms.map(row => row.target);
assert.equal(new Set(targets).size, targets.length);
// Hearing a request does not consume a random draw. A visit can restore an
// elector, so the eligibility and threshold must be measured after the visit.
const viterbo = loadVariant("viterbo-1268.html");
const hall = viterbo.initState("orsini", "test1", []);
while (hall.turn < 4) { viterbo.runNight(hall); viterbo.advanceTurn(hall); }
const {sender, patient} = hall.flags.sickCall;
hall.cards[patient].vig = 1.5;
hall.cards[patient].ill = true;
hall.cards.orsini.promisesFrom[sender] = {form:"sealed", v:4, label:"patronage", turn:3};
hall.myPledgeTo = sender;
const before = copy(hall);
assert.equal(viterbo.answerSickCall(hall, "promise"), true);
assert.equal(hall.ap, before.ap - 1);
assert.equal(hall.rngA, before.rngA);
assert.equal(viterbo.canVote(hall, patient), true);
assert.equal(viterbo.answerSickCall(hall, "visit"), false);
const loaded = viterbo.restoreState(copy(viterbo.serialiseState(hall)));
for (const [game, kept] of [[hall, true], [loaded, false]]) {
    const result = viterbo.beginScrutiny(game, kept ? [sender] : []);
    assert.equal(result.threshold, viterbo.threshold(game));
    viterbo.finalizeScrutiny(game);
    assert.equal(result.sickCall.kept, kept);
    assert.equal(result.sickCall.correct, result.votes[patient].includes(result.sickCall.heard));
    assert.equal(!!game.cards.orsini.promisesFrom[sender], kept);
    assert.equal(!!game.flags.brokePromise, !kept);
    assert.equal(game.blame, kept ? 0 : 5);
}
const forged = copy(hall);
forged.flags.sickCall.patient = forged.playerId;
assert.throws(() => viterbo.restoreState(viterbo.serialiseState(forged)));

const council = loadEngineWithoutDom("constance-1417.html");
function afterFirst(seed, mode = "open") {
    const s = council.initState("dailly", seed, mode);
    council.resolveDecision(s, "ignore");
    council.beginScrutiny(s, []);
    council.resolveDecision(s, "steady");
    return s;
}
assert.equal(council.galleryRequest(afterFirst("test0", "historical")), null);
for (const [seed, expected] of [["test0", "refused"], ["test1", "acceded"], ["test7", "paper"]]) {
    const state = afterFirst(seed);
    const before = copy(state);
    const offer = council.galleryRequest(state);
    assert.deepEqual(copy(state), before);
    const met = copy(state);
    council.actionColloquy(met, offer.envoy, "sound");
    assert.ok(council.galleryRequest(met).chance > offer.chance);
    assert.ok(council.answerGallery(state, "private"));
    assert.equal(state.ap, before.ap - 1);
    assert.equal(council.answerGallery(state, "written"), false);
    const resumed = copy(state);
    assert.ok(council.validateSavedState(resumed));
    const forged = copy(state);
    forged.flags.jointAccession.chance = 101;
    assert.equal(council.validateSavedState(forged), false);
    for (const s of [state, resumed]) {
        const record = council.beginScrutiny(s, [offer.target]);
        assert.equal(record.gallery.result, expected);
        const adds = record.accessions.filter(a => a.from === offer.envoy && a.to === offer.target);
        assert.equal(adds.length, expected === "acceded" ? 1 : 0);
    }
    assert.deepEqual(copy(state), copy(resumed));
}
const broken = afterFirst("test1");
const approach = council.galleryRequest(broken);
const trust = broken.metrics.trust;
assert.ok(council.answerGallery(broken, "written"));
assert.equal(broken.ap, 1);
assert.equal(council.beginScrutiny(broken, []).gallery.result, "broken");
assert.equal(broken.metrics.trust, trust - 6);
assert.equal(broken.lean[approach.college].id, approach.rival);
console.log("ok 1061 escort, 1268 sick calls, 1378 witnesses, 1417 personal undertakings and 1458 counteroffers");
