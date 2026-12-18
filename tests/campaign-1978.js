#!/usr/bin/env node
"use strict";

// Run with --study for the larger matched 20-seed sample.
const assert = require("node:assert/strict");
const {loadVariant} = require("./harness");
const file = "october-1978.html";
const game = loadVariant(file);

loadVariant(file, function () {
    let saved;
    localStorage.setItem = (_, value) => { saved = value; };
    localStorage.getItem = () => saved;
    toast = () => {};
    initState("villot", "study-0", {headless: true});
    if (!workNetwork("Curia", "curia", "benelli").success) throw Error("Missing first hearing");
    const before = JSON.stringify(S), rng = S.rng.state;
    if (workNetwork("Curia", "council", "benelli") || before !== JSON.stringify(S) || rng !== S.rng.state)
        throw Error("Same audience paid twice");
    if (!promoteName1978("benelli") || promoteName1978("benelli") || S.ap !== 1)
        throw Error("Repeated appeal charged a conversation");
    if (!workNetwork("Curia", "curia", "siri").success)
        throw Error("The same audience should hear another cause");
    saveGame();
    const expected = JSON.stringify(runBallot("benelli"));
    S = loadGame();
    if (!S || JSON.stringify(runBallot("benelli")) !== expected) throw Error("Appeal lost on resume");
    if (promoteName1978("benelli")) throw Error("Renewed appeal without a fresh audience");
    const bad = JSON.parse(saved);
    bad.player.assurances.benelli.Curia = "unknown";
    if (validateSavedState(bad)) throw Error("Invalid assurance accepted");
    bad.player.assurances.benelli.Curia = "curia";
    bad.flags.appeals.benelli.audiences = 2;
    if (validateSavedState(bad)) throw Error("Invented audience accepted");
    const result = scrutinyInterpretation({ballot:1,counts:{siri:75,benelli:36}},null);
    if (!/is elected on the first scrutiny/.test(result)) throw Error("Ambiguous first scrutiny result");
});

// A deliberately overwhelming coalition must retain all its papers, including
// on the two ballots that previously capped Wojtyła's support after the vote.
for (const ballot of [7,8]) {
    game.initState("villot", "landslide", {headless:true});
    const state = game.getState();
    state.ballotNo = ballot-1;
    state.visibility.wojtyla = 100;
    const hist = game.runBallot("benelli");
    assert.equal(hist.roll.villot, "benelli");
    assert.equal(hist.counts.wojtyla, 109);
    assert.equal(state.electedId, "wojtyla");
}

function simulate(seed, plan) {
    game.initState("villot", seed, {headless:true});
    const state = game.getState();
    while (!state.over && state.ballotNo < 20) {
        if (plan === "organise" && state.ballotNo < 2) {
            const groups = state.ballotNo === 0
                ? [["Curia", "curia"], ["Montinian", "continuity"]]
                : [["Italian", "continuity"], ["Pastor", "pastoral"]];
            for (const [network, assurance] of groups) game.workNetwork(network, assurance, "benelli");
            game.promoteName1978("benelli");
        } else if (plan === "appeal" && !state.ballotNo) {
            assert.ok(game.promoteName1978("benelli"));
            assert.equal(game.promoteName1978("benelli"), false);
            assert.equal(game.promoteName1978("benelli"), false);
        }
        const hist = game.runBallot("benelli");
        assert.equal(hist.roll.villot, "benelli");
        assert.equal(Object.values(hist.counts).reduce((a,b)=>a+b,0), 111);
    }
    assert.ok(state.over, seed+" "+plan+" unresolved");
    return {opening:state.history[0].counts.benelli || 0, winner:state.electedId};
}

const size = process.argv.includes("--study") ? 20 : 3;
// Three identical appeals previously elected Siri on scrutiny I for all 20
// review seeds. A first appeal should still improve his prospects.
const siri = [[], []];
for (let i = 0; i < size; i++) {
    for (const campaign of [0,1]) {
        game.initState("villot", "review"+i, {headless:true});
        if (campaign) {
            assert.ok(game.promoteName1978("siri"));
            assert.equal(game.promoteName1978("siri"), false);
            assert.equal(game.promoteName1978("siri"), false);
        }
        const tally = game.runBallot("siri").counts.siri;
        assert.ok(tally < game.THRESHOLD);
        siri[campaign].push(tally);
    }
}
const averages = siri.map(row => row.reduce((a,b)=>a+b,0)/size);
assert.ok(averages[1] > averages[0]);
console.log("1978 Siri mean opening votes before and after appeal", ...averages);
const results = {pass:[], appeal:[], organise:[]};
for (let i = 0; i < size; i++) {
    for (const plan of Object.keys(results)) results[plan].push(simulate("study-"+i, plan));
}
const mean = rows => rows.reduce((sum,r)=>sum+r.opening,0)/rows.length;
assert.ok(results.appeal.every(r=>r.opening < game.THRESHOLD));
assert.ok(mean(results.appeal)>mean(results.pass));
assert.ok(mean(results.organise)>mean(results.appeal));
if (size === 20) {
    const wins = results.organise.filter(r=>r.winner === "benelli").length;
    assert.ok(wins > 0 && wins < size, "Organising should make Benelli viable without guaranteeing him election");
}
for (const [plan,rows] of Object.entries(results)) {
    console.log("1978", plan, "mean opening votes", mean(rows).toFixed(1),
        "Benelli wins", rows.filter(r=>r.winner === "benelli").length+"/"+size);
}
