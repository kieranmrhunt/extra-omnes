#!/usr/bin/env node
"use strict";

// Run with node tests/oral-1378.js. Exercise the actual engine and UI handlers.
const assert = require("node:assert/strict");
const { loadEngineWithoutDom, loadVariant } = require("./harness");
const file = "april-1378.html";
const api = loadEngineWithoutDom(file);
const copy = value => JSON.parse(JSON.stringify(value));
const speakOrder = api.ELECTORS.slice().sort((a, b) => a.precedence - b.precedence);

function ready(player, mode) {
    const game = api.initState(player, "test", mode);
    while (game.pending) api.resolveDecision(game, api.autoChoiceFor(game));
    return game;
}

for (const mode of ["historical", "open"]) {
    for (const { id, precedence } of speakOrder) {
        const game = ready(id, mode);
        const before = copy(game);
        const roll = api.callToPlayer(game);
        assert.deepEqual(copy(roll.votes.map(v => v.voter)), copy(speakOrder.slice(0, precedence - 1).map(e => e.id)));
        assert.equal(game.history.length, 0);
        assert.equal(game.electedId, null);
        if (mode === "historical" || precedence === 1) assert.equal(game.rng.state, before.rng.state);
        const paused = copy(game);
        api.callToPlayer(game);
        assert.throws(() => api.performAction(game, "sound"));
        assert.throws(() => api.beginScrutiny(game, [id]));
        assert.deepEqual(copy(game), paused);
        assert.ok(api.validateSavedState(paused));
        for (const picks of [[], ["prignano"]]) {
            const resumed = copy(paused);
            const record = api.beginScrutiny(resumed, picks);
            const direct = copy(before);
            api.beginScrutiny(direct, picks);
            assert.deepEqual(copy(resumed), copy(direct));
            assert.deepEqual(copy(record.votes.slice(0, precedence - 1)), paused.oral.votes);
            assert.deepEqual(copy(record.votes[precedence - 1].candidate), picks);
            assert.equal(record.votes.length, 16);
            assert.equal(record.threshold, 11);
            assert.equal(resumed.oral, null);
        }
    }
}

const deCros = ready("decros", "historical");
api.callToPlayer(deCros);
for (const mutate of [
    game => game.oral.votes[0].voter = "geneva",
    game => game.oral.counts.tebaldeschi++,
    game => game.oral.votes.push({ voter: "decros", candidate: [] }),
    game => game.oral.ballot++,
    game => game.pending = { key: "announce" },
    game => { game.oral.votes[0].candidate = []; game.oral.counts = {}; }
]) {
    const invalid = copy(deCros);
    mutate(invalid);
    assert.equal(api.validateSavedState(invalid), false);
}
api.beginScrutiny(deCros, []);
const narration = deCros.log.filter(entry => entry.kind === "scrutiny").map(entry => entry.html).join(" ");
assert.match(narration, /Your turn comes second. You withhold your voice/);
assert.doesNotMatch(narration, /Limoges follows/);

loadVariant(file, function () {
    let saved;
    localStorage.setItem = (key, value) => { saved = value; };
    localStorage.getItem = () => saved;
    $("modalClose").closest = () => $("closebar");
    // Skip the opening animation, reload at the decision, then use reduced motion.
    S = initState("deluna", "test", "historical");
    while (S.pending) resolveDecision(S, autoChoiceFor(S));
    doScrutiny();
    $("voiceSkip").onclick();
    if (!UI.modalMandatory || !S.oral || S.oral.votes.length !== 15 || S.oral.counts.prignano !== 13) throw Error("De Luna did not hear the earlier voices");
    if (!$("voiceCount").innerHTML.includes("Prignano") || !$("voiceReader").innerHTML.includes("already has a majority")) throw Error("Missing running count");
    if ($("voiceChoice").innerHTML.includes("value='deluna'")) throw Error("Self-vote offered");
    const before = JSON.stringify(S);
    S = null;
    window.matchMedia = () => ({ matches: true });
    continueGame();
    if (JSON.stringify(S) !== before || !UI.modalMandatory) throw Error("Reload changed the scrutiny");
    $("withholdBtn").onclick();
    if (S.history[0].counts.prignano !== 13 || S.history[0].votes[15].candidate.length) throw Error("Withholding was ignored");
    $("voiceSkip").onclick();
    S = initState("corsini", "test", "open");
    while (S.pending) resolveDecision(S, autoChoiceFor(S));
    doScrutiny();
    if (S.history.length || $("voiceCount").innerHTML || !$("voiceReader").innerHTML.includes("first to speak")) throw Error("First elector saw later votes");
    $("votePick").value = "geneva";
    $("votePick").onchange();
    if ($("speakBtn").disabled || !$("voicePreview").textContent.includes("1 of the 11")) throw Error("Missing voice preview");
    $("speakBtn").onclick();
    if (S.history[0].votes[0].candidate[0] !== "geneva") throw Error("First elector's vote changed");
});
console.log("ok 1378 oral scrutiny, all sixteen positions in both modes, saved turns, narration and voting controls");
