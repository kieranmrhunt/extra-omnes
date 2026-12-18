#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const { loadVariant, loadEngineWithoutDom } = require("./harness");
const plain = value => JSON.parse(JSON.stringify(value));

// A disputed election without a case for Mantua should cost Hildebrand support.
// In the same campaign a different candidate must carry his own name into 1064.
const rival = loadVariant("in-nomine-domini-1061.html", function () {
	let view = ENGINE.newGame({ seed: "test", mode: "open" });
	const speeches = [];
	for (let i = 0; i < 300 && !view.ended; ++i) {
		if (view.pending) {
			if (["man0", "man2"].includes(view.pending.id)) speeches.push(view.pending.body);
			view = ENGINE.choose(autoChoice1061(view));
		} else if (view.tractatioOpen && !view.candidate) {
			view = ENGINE.chooseCandidate("desiderius");
		} else if (view.actionsLeft && view.cal.act === 1 && !view.tractatioOpen && view.actions.some(a => a.id === "tractatio")) {
			view = ENGINE.act("tractatio");
		} else view = ENGINE.endTurn();
	}
	return { speeches, ended: view.ended, loss: view.flags.mantuaLoss, restored: !!ENGINE.restore(ENGINE.serialise()) };
});
assert.ok(rival.ended && rival.loss > 0 && rival.restored);
assert.equal(rival.speeches.length, 2);
for (const speech of rival.speeches) assert.match(speech, /Victor III/);

// Compare ordinary play with a delegated vote and a night's rest at each step.
const v = loadVariant("viterbo-1268.html");
function count(s) {
	v.beginScrutiny(s, ["odo"]);
	v.npcAccessusPass(s, 1);
	v.npcAccessusPass(s, 2);
	v.finalizeScrutiny(s);
	s.scrutinyDone = true;
}
const manual = v.initState("orsini", "repeat-0");
count(manual);
const delegated = v.restoreState(v.serialiseState(manual));
const all = v.restoreState(v.serialiseState(manual));
assert.equal(v.repeatUntilChange(all).counts, 1);
assert.equal(v.repeatUntilChange(delegated, "decisions").counts, 2);
assert.ok(delegated.flags.sickCall);
assert.equal(delegated.turn, 4);
for (let i = 0; i < 3; ++i) {
	v.sleepAtViterbo(manual);
	v.runNight(manual);
	v.advanceTurn(manual);
	manual.scrutinyDone = false;
	if (i < 2) count(manual);
}
assert.deepEqual(plain(delegated), plain(manual));
assert.equal(v.repeatUntilChange(delegated, "decisions").counts, 0);
assert.deepEqual(plain(delegated), plain(manual));

// Both readings of the compact require unanimity to choose someone outside
// the Six. Only the wider reading permits a cardinal outside the committee.
const pact = loadVariant("viterbo-1268.html", function () {
	const narrow = initState("odo", "test", []);
	const wide = initState("odo", "test", [], {wideCompact:true});
	formCompact(narrow, {});
	formCompact(wide, {});
	const six = narrow.compact.six;
	const tops = Object.fromEntries(six.map(id => [id, "odo"]));
	const narrowChoice = committeeCheck(narrow, tops);
	const wideChoice = committeeCheck(wide, tops);
	tops[six[0]] = "benizi";
	const split = committeeCheck(wide, tops);
	const before = narrow.integrity;
	signFinalLetter(narrow, "visconti");
	const { sponsor, needed } = narrow.compact.letter;
	const voices = Object.fromEntries(six.map(id => [id, "benizi"]));
	honourFinalLetter(narrow, voices, 1);
	const early = voices[sponsor];
	for (const m of six.filter(id => id !== sponsor).slice(0, needed)) voices[m] = "visconti";
	honourFinalLetter(narrow, voices, 2);
	return { narrowChoice, wideChoice, split, early, late: voices[sponsor], round: narrow.compact.letter.round,
		cost: before - narrow.integrity, retry: finalTerms(narrow, "benizi") };
});
assert.deepEqual(plain(pact), { narrowChoice:null, wideChoice:{member:"odo"}, split:null, early:"benizi",
	late:"visconti", round:2, cost:4, retry:null });

// A dying witness can leave testimony but cannot take part at Fondi.
const rome = loadEngineWithoutDom("april-1378.html");
const witness = rome.initState("tebaldeschi", "test", "historical");
for (const choice of ["admit", "temporise"]) rome.resolveDecision(witness, choice);
rome.beginScrutiny(witness, ["prignano"]);
for (const choice of ["conceal", "decoy", "withdraw", "sign"]) rome.resolveDecision(witness, choice);
assert.ok(rome.validateSavedState(plain(witness)));
assert.throws(() => rome.resolveDecision(plain(witness), "geneva"));
for (const choice of ["publish", "seal"]) {
	const copy = plain(witness);
	rome.resolveDecision(copy, choice);
	assert.equal(copy.flags.deposition, choice);
	assert.ok(copy.finale.schism);
}

// Count distinct colleges on one paper, including genuine accessions.
const council = loadVariant("constance-1417.html");
const obj = s => council.scoreGame(s).parts[1].points;
const bertrands = council.runHeadless("ratings-3", "bertrands", "open");
assert.equal(obj(bertrands), 26);
bertrands.history = [{
	votes: ["brogny", "scarampi"].map(voter => ({voter, candidate:["bertrands"]})),
	accessions: [{from:"bubwith", to:"bertrands"}]
}];
assert.equal(obj(bertrands), 26);
bertrands.history[0].accessions = [];
assert.equal(obj(bertrands), 12);
bertrands.electedId = "bertrands";
assert.equal(obj(bertrands), 30);
const brogny = council.runHeadless("ratings-3", "brogny", "open");
brogny.electedId = "colonna";
brogny.ballotNo = 3;
brogny.flags.unanimous = true;
assert.equal(obj(brogny), 26);
console.log("Early elections passed (1061, 1268, 1378, 1417).");
