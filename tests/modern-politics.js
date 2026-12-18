#!/usr/bin/env node
"use strict";

// Run the actual page scripts. No clicks or ballot edits are needed.
const { loadVariant } = require("./harness");
const assert = require("node:assert/strict");

{
    const game = loadVariant("1903.html");
    function declaration(endorse, reverse) {
        const s = game.runHeadless("test", "gibbons", "historical", 4);
        const order = reverse ? ["neto", "kopp"] : ["kopp", "neto"];
        for (const id of ["perraud", "gibbons", "puzyna", "rampolla", "unknown"])
            assert.equal(game.inviteSigner1903(s, id), false);
        for (const id of order) {
            assert.ok(game.inviteSigner1903(s, id));
            assert.equal(game.inviteSigner1903(s, id), false);
        }
        if (endorse) assert.ok(game.nameRampolla1903(s));
        assert.equal(s.ap, endorse ? 0 : 1);
        assert.ok(game.validateSavedState(s));
        const forged = JSON.parse(JSON.stringify(s));
        forged.flags.declaration.signed = ["gotti"];
        assert.equal(game.validateSavedState(forged), false);
        const count = game.simulateBallot(s, "gotti");
        assert.ok(game.validateSavedState(s));
        assert.equal(game.inviteSigner1903(s, "gotti"), false);
        assert.equal(game.nameRampolla1903(s), false);
        return { names: Array.from(s.flags.declaration.signed).sort(), votes: count.counts.rampolla };
    }
    const freedom = declaration(false), named = declaration(true);
    assert.deepEqual(named, declaration(true, true));
    assert.deepEqual(freedom.names, ["kopp", "neto"]);
    assert.deepEqual(named.names, ["kopp"]);
    assert.ok(named.votes > freedom.votes);
    console.log("ok 1903 · joint declaration, withdrawal and scrutiny V", freedom.votes, named.votes);
}

{
    const game = loadVariant("october-1978.html");
    function visit(seed, route) {
        game.initState("villot", seed, { headless: true });
        const s = game.getState();
        assert.equal(game.answerVisit1978("check"), false);
        game.runBallot("benelli");
        game.runBallot("benelli");
        const v = s.flags.visit, state = s.rng.state;
        assert.ok(v && !v.backed && !v.check);
        assert.equal(game.answerVisit1978("counter"), false);
        if (route !== "pass") {
            assert.ok(game.answerVisit1978("check"));
            assert.equal(game.answerVisit1978("check"), false);
            assert.equal(s.ap, 2);
            assert.equal(s.soundings[v.witness].ballot, 2);
            assert.equal(s.rng.state, state);
            if (route !== "check") {
                assert.ok(game.answerVisit1978(route));
                assert.equal(game.answerVisit1978("join"), false);
                assert.equal(s.ap, 1);
                assert.equal(v.backed, route === "join" ? v.id : v.check.candidates[0]);
            }
        }
        const snapshot = JSON.parse(JSON.stringify({ ...s, rngState: s.rng.state }));
        assert.ok(game.validateSavedState(snapshot));
        snapshot.flags.visit.witness = v.visitor;
        assert.equal(game.validateSavedState(snapshot), false);
        const b = game.runBallot("benelli");
        assert.equal(b.roll.villot, "benelli");
        assert.equal(game.answerVisit1978("join"), false);
        return b;
    }
    const pass = visit("study-0", "pass"), accept = visit("study-0", "join");
    assert.deepEqual(visit("study-0", "check").roll, pass.roll);
    assert.ok(accept.counts.benelli > pass.counts.benelli);
    visit("study-3", "counter");
    console.log("ok 1978 · checked the approach and tried a counterproposal", pass.counts.benelli, accept.counts.benelli);
}

loadVariant("may-2025.html", function () {
    function check(condition, message) { if (!condition) throw Error(message); }
    newGame("parolin", "test");
    startDay();
    while (G.day < 10) endDay();
    takeBrief("note", 0);
    while (G.day < 13) endDay();
    takeBrief("follow", 1);
    while (G.day < 15) endDay();
    startConclave();
    renderAll = () => {};
    doAction("votenow");
    const p = G.byKey.prevost.ix;
    const first = runScrutiny(p);
    endSession();
    check(actRelease(p), "no dinner release");
    loadCode(saveCode());
    advanceConclaveDay();
    const next = runScrutiny(p);
    const mine = new Set(first.roll.filter(v => v.candidate === "parolin").map(v => v.voter));
    const followed = next.roll.filter(v => mine.has(v.voter) && v.candidate === "prevost").length;
    check(followed > 0 && followed < mine.size && G.advocacy.prevost === followed * 0.4, "unearned advocacy");
    check(!releaseReport(G).length && !releaseReportHTML(G), "opened a roll before the election");
    runScrutiny(p);
    endSession();
    const table = saveCode(), host = lunchHosts(G)[0].ix;
    const test = serializeGame();
    test.releases.push(test.releases[0]);
    check(!validateSavedState(test), "duplicate release");
    check(!negotiateLunch(G.player, "back") && !negotiateLunch(host, "other") && !G.slot, "invalid host or route");
    const offer = lunchOffer(G, G.electors[host]);
    check(offer.brief.topic === "abu" && offer.group.includes(G.electors[host]), "lost Monday's note or lunch host");
    const play = route => {
        loadCode(table);
        if (route !== "pass") {
            check(negotiateLunch(host, route), "lunch failed");
            const code = saveCode();
            loadCode(code);
            check(!negotiateLunch(host, "rally") && G.slot === 1 && code === saveCode(), "second lunch");
        }
        doAction("toafternoon");
        check(!negotiateLunch(host, "back"), "late negotiation");
        return runScrutiny(p);
    };
    const pass = play("pass"), back = play("back"), rally = play("rally");
    check(back.counts[p] > pass.counts[p] && pass.counts[p] > rally.counts[p], "table failed to move");
    const answer = play("question");
    check(JSON.stringify(answer.roll) === JSON.stringify(play("question").roll), "answer changed on reload");
    loadCode(table);
    check(actRelease(p), "missing second release");
    doAction("toafternoon");
    runScrutiny(p);
    const report = releaseOutcome(G, G.releases[1]);
    check(G.voidUsed && report && report.absent === 0 && report.followed > 0, "used an unread roll");
    check(Math.abs(G.advocacy.prevost - 0.4 * (followed + report.followed)) < 1e-8, "bad credit after void");
    endSession();
    loadCode(saveCode());
    check(releaseReport(G).length === 2 && releaseReportHTML(G).includes("Where your votes went") &&
        chronicleText().includes(releaseReport(G)[0]), "missing final release history");
    console.log("ok 2025 · transfers", followed, "of", mine.size, "· lunch back/pass/rally",
        back.counts[p], pass.counts[p], rally.counts[p]);
});

loadVariant("venice-1800.html", function () {
    showVeniceScrutiny = () => {};
    initState("chiaramonti", "test", { headless: true });
    const refusal = resolveColloquy(S, "dugnani", "promise", "chiaramonti");
    if (refusal.success || S.obligations.length) throw Error("refused offer created a debt");
    function pay(choice) {
        initState("chiaramonti", "ledger-1");
        resolveColloquy(S, "dugnani", "promise", "chiaramonti");
        conductBallot("bellisomi");
        const pending = S.pendingApproach;
        if (pending.type !== "debt" || pending.alternative !== "mattei") throw Error("lost creditor");
        const save = JSON.parse(JSON.stringify({ ...S, rngState: S.rng.state }));
        if (!validateVeniceSave(save)) throw Error("invalid return visit");
        save.pendingApproach.alternative = "dugnani";
        if (validateVeniceSave(save)) throw Error("invalid self-interest");
        if (!resolveIncomingApproach(choice) || resolveIncomingApproach(choice)) throw Error("called twice");
        if (S.obligations.length !== (choice === "honour" ? 0 : 1) || S.ap !== (choice === "honour" ? 2 : 3))
            throw Error("wrong repayment");
        return conductBallot("bellisomi").counts.mattei;
    }
    const decline = pay("decline"), honour = pay("honour");
    if (honour <= decline) throw Error("no hearing for Mattei");
    console.log("ok 1800 · Dugnani returns", decline, honour);
});

loadVariant("carafa-winter-1559.html", function () {
    HEADLESS = true;
    function tryOffer(reply) {
        Q.length = 0;
        S = initState("morone", "test");
        while (!S.over && S.stage < 6) {
            runScrutiny(canVote(S.playerId) ? ["medici"] : []);
            if (!S.over) headlessAdvance();
        }
        const v = palianoApproach1559();
        if (!v || queueIncomingColloquy1559() !== v.visitor || v.visitor === S.playerId) throw Error("missing family approach");
        if (answerPaliano1559("other") || !answerPaliano1559(reply) || answerPaliano1559(reply)) throw Error("bad reply");
        if (S.ap !== (reply === "decline" ? 3 : 2) || !validateSavedState1559(serialiseState1559())) throw Error("bad Paliano save");
        runScrutiny(["medici"]);
        return [S.lastFinal.medici, S.lastFinal[v.rival]];
    }
    const pass = tryOffer("decline"), witness = tryOffer("witness"), rival = tryOffer("rival");
    if (witness[0] <= pass[0] || pass[0] <= rival[0] || rival[1] <= pass[1]) throw Error("Paliano did not move the count");
    console.log("ok 1559 · Medici after a hearing, no undertaking and a counteroffer", witness[0], pass[0], rival[0]);
});

// Private ballots alone cannot earn a pope-maker verdict.
{
    const game = loadVariant("1903.html");
    function score(seed, route) {
        const player = route === "release" ? "rampolla" : "gibbons";
        const s = game.runHeadless(seed, player, "historical", 4);
        if (route === "network") game.resolveNetworkAction(s, "Diocesan", "sarto");
        if (route === "release") game.resolveSupportDirective(s, "sarto");
        while (!s.over && s.ballotNo < 12) game.simulateBallot(s, "sarto");
        assert.equal(s.electedId, "sarto");
        assert.ok(game.validateSavedState(s));
        const result = game.scoreGame(s);
        assert.ok(result.ballotsForWinner >= 2);
        assert.equal(game.scoreGame(JSON.parse(JSON.stringify(s))).kind, result.kind);
        if (route === "release") {
            assert.ok(result.support.delivered.length < s.player.directive.accepted.length);
            for (const voter of result.support.delivered) {
                const vote = h => h.votes.find(v => v.voter === voter).candidate;
                assert.equal(vote(s.history[3]), "rampolla");
                assert.equal(vote(s.history[4]), "sarto");
                assert.equal(vote(s.history.at(-1)), "sarto");
            }
        }
        return result;
    }
    assert.equal(score("test", "vote").kind, "supporter");
    assert.equal(score("two", "network").kind, "supporter", "A failed hearing counted as help");
    const close = score("test", "network"), spare = score("one", "network");
    assert.equal(close.support.delivered.length, 1);
    assert.equal(close.support.margin, 0);
    assert.equal(close.kind, "kingmaker");
    assert.equal(spare.support.delivered.length, 1);
    assert.equal(spare.kind, "supporter");
    assert.equal(score("two", "release").kind, "kingmaker");
    console.log("ok 1903 · loyal votes, decisive support and actual transfers");
}

loadVariant("october-1978.html", function () {
    renderAll = () => {};
    pickCardinal = (_, pick) => pick("wojtyla");
    function score(route) {
        initState("villot", "test", { headless: true });
        if (route === "empty") doTransfer();
        while (!S.over && S.ballotNo < 15) {
            if (route === "curia" && S.ballotNo === 6 && !workNetwork("Curia", "curia", "wojtyla").success)
                throw Error("Missing hearing");
            runBallot("wojtyla");
        }
        const result = scoreGame(S);
        if (S.electedId !== "wojtyla" || result.ballotsForWinner < 2) throw Error("Missing repeated support");
        const saved = JSON.parse(JSON.stringify({ ...S, rngState: S.rng.state }));
        if (!validateSavedState(saved) || scoreGame(saved).kind !== result.kind) throw Error("Lost verdict on restore");
        return result;
    }
    if (score("vote").kind !== "supporter" || score("empty").kind !== "supporter")
        throw Error("Ballots or an empty transfer earned a pope-maker verdict");
    const active = score("curia");
    if (active.kind !== "kingmaker" || active.support.delivered.length < 2 || !active.support.reason)
        throw Error("A successful hearing carried no weight");
    for (const id of active.support.delivered) {
        if (!hasTag(ID[id], "Curia") || S.history[5].roll[id] === "wojtyla" ||
            S.history[6].roll[id] !== "wojtyla" || S.lastRoll[id] !== "wojtyla")
            throw Error("Unrelated paper credited to the player");
    }
    console.log("ok 1978 · credited only electors who responded and stayed with the winner");
});
