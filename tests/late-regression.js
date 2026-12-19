// The harness provides each example a fresh VM with in-memory storage.
probe("1903", "A player ballot survives a 61-to-1 forecast", function () {
    S = initState("gibbons", "audit2", "open");
    simulateBallot(S, "gotti");
    simulateBallot(S, "gotti");
    resolveVeto(S, "deliver");
    reactToVeto(S, "third");
    simulateBallot(S, "gotti");
    // Exercise the allocator at capacity independently of campaign balance.
    // Sarto cannot vote for himself. Gibbons has already voted for Rampolla.
    const forecast = {sarto: 61, rampolla: 1};
    const votes = assignVotes(S, forecast, "rampolla", S.ballotNo + 1);
    const record = {votes, counts: countVotes(votes)};
    if (forecast.sarto !== 61 || forecast.rampolla !== 1) throw Error("Changed the forecast during allocation");
    if (record.counts.sarto !== 60 || new Set(record.votes.map(v => v.voter)).size !== 62 ||
        record.votes.some(v => v.candidate === v.voter) ||
        record.votes.find(v => v.voter === "gibbons").candidate !== "rampolla") throw Error("Invalid fourth scrutiny");
});

probe("1903", "Open-mode events reflect actual counts", function () {
    const state = initState("gibbons", "audit0", "open");
    for (let i = 1; i <= 5; i++) {
        if (i === 3) {
            resolveVeto(state, "deliver");
            reactToVeto(state, "liberty");
        }
        simulateBallot(state, "gotti");
    }
    const count = state.history[1].counts.rampolla;
    if (!state.log.some(c => c.message.includes("Rampolla has " + count + " votes"))) throw Error("Wrong second scrutiny");
    if (state.lastCounts.sarto >= state.lastCounts.rampolla || state.flags.sartoCrisis) throw Error("Crisis for a trailing candidate");
});

probe("1903", "The count shows every candidate and blanks even with reduced motion", function () {
    S = runHeadless("test", "gibbons", "historical");
    const first = S.history[0];
    const rows = scrutinyRows(first, first.counts, true).match(/class='race-row/g);
    if (rows.length !== 13) throw Error("Missing one-vote candidate");
    const host = document.createElement("div");
    showModal = () => ({querySelector: () => host});
    window.matchMedia = () => ({matches: true});
    showScrutiny(S.history[5], false);
    if (!host.innerHTML.includes("62 papers · 1 blank")) throw Error("Missing blank paper");
    if (!host.innerHTML.includes("Compare this scrutiny with 1903") || !host.innerHTML.includes("wikisource.org")) throw Error("No historical comparison");
});

probe("1903", "Perraud’s protest has one answer and a delayed consequence", function () {
    const start = runHeadless("test", "gibbons", "historical", 4);
    const clone = () => JSON.parse(JSON.stringify(start));
    const silent = clone();
    silent.flags.vetoDelivered = false;
    if (answerProtest(silent, "witness")) throw Error("No protest without a public veto");
    const witness = clone();
    if (!answerProtest(witness, "witness") || witness.metrics.freedom !== start.metrics.freedom + 5) throw Error("Private cause not preserved");
    const a = clone(), b = clone();
    answerProtest(a, "iberia");
    answerProtest(b, "iberia");
    if (JSON.stringify(a) !== JSON.stringify(b)) throw Error("Iberian response diverged");
    const challenge = clone();
    if (!answerProtest(challenge, "rally") || answerProtest(challenge, "iberia") || challenge.ap !== 2) throw Error("Repeat appeal");
    const saved = JSON.parse(JSON.stringify(challenge));
    if (!validateSavedState1903(saved)) throw Error("Challenge not resumable");
    const record = simulateBallot(saved, "gotti");
    const expected = start.metrics.freedom + (record.counts.rampolla >= start.lastCounts.rampolla ? 10 : -4);
    if (saved.metrics.freedom !== expected || protestOpen(saved)) throw Error("Challenge did not resolve on V");
});

probe("1978", "New and legacy eighth-ballot saves resume to the same ninth ballot", function () {
    let raw;
    localStorage.setItem = (_, value) => { raw = value; };
    localStorage.getItem = () => raw;
    localStorage.removeItem = () => { raw = null; };
    renderAll = toast = () => {};
    pickCardinal = (_, choose) => choose("wojtyla");
    initState("villot", "audit74", {headless: true});
    for (let n = 1; n <= 8; n++) {
        if (n >= 7) {
            doDiscourage();
            doDiscourage();
        }
        runBallot("benelli");
    }
    if (S.over || Object.values(S.lastCounts).includes(0)) throw Error("Unexpected eighth ballot");
    saveGame();
    const expected = JSON.stringify(runBallot("benelli"));
    const legacy = JSON.parse(raw);
    // Legacy saves included some candidates on zero. Preserve every real vote.
    const absent = ELECTORS.map(e => e.id).filter(id => !legacy.lastCounts[id]).slice(0, 3);
    if (absent.length !== 3) throw Error("Missing legacy zero-count examples");
    for (const tally of [legacy.lastCounts, legacy.history[7].counts]) {
        for (const id of absent) tally[id] = 0;
    }
    for (const value of [raw, JSON.stringify(legacy)]) {
        raw = value;
        S = loadGame();
        if (!S || !raw) throw Error("Valid save lost");
        if (JSON.stringify(runBallot("benelli")) !== expected) throw Error("Resume diverged");
    }
    legacy.lastCounts.siri++;
    raw = JSON.stringify(legacy);
    if (loadGame() || !raw) throw Error("Reject invalid counts without erasing the save");
});

probe("1978", "Colombo can fail his reluctant objective", function () {
    initState("colombo", "audit0", {headless: true});
    for (const n of [75, 90, 91]) {
        S.lastCounts = {colombo: n, siri: 111 - n};
        if (objectiveAchievedForState(S, "colombo") !== (n > 90)) throw Error("Wrong objective at " + n);
    }
    if (!objectiveAchievedForState(S, "siri")) throw Error("Colombo avoided election");
});

probe("1978", "Sunday supper changes one network and allows a single Monday response", function () {
    initState("villot", "audit74", {headless: true});
    if (inviteAtSupper("wojtyla", "Curia")) throw Error("Early supper");
    for (let i = 0; i < 4; i++) runBallot("benelli");
    const inside = ELECTORS.find(e => hasTag(e, "Curia") && e.id !== "wojtyla").id;
    const outside = ELECTORS.find(e => !hasTag(e, "Curia") && e.id !== "wojtyla").id;
    const gap = () => baseUtility(inside, "wojtyla") - baseUtility(outside, "wojtyla");
    const before = gap();
    if (inviteAtSupper("siri", "Curia") || !inviteAtSupper("wojtyla", "Curia") || inviteAtSupper("colombo", "America")) throw Error("Invitation rules broken");
    if (S.ap !== 2 || Math.abs(gap() - before - 4) > 1e-6) throw Error("Wrong audience or cost");
    if (!validateSavedState(JSON.parse(JSON.stringify({...S, rngState: S.rng.state})))) throw Error("Invitation cannot be saved");
    runBallot("benelli");
    const old = S.momentum.wojtyla;
    const expected = (S.lastCounts.wojtyla || 0) > (S.history[3].counts.wojtyla || 0) ? 3 : 1;
    if (!followSupper("press") || followSupper("quiet") || S.momentum.wojtyla !== old + expected || S.ap !== 2) throw Error("Monday response broken");
    runBallot("benelli");
    if (followSupper("press")) throw Error("Late response accepted");
});

probe("2025", "Event replies are single-use across feeds and saves", function () {
    newGame("prevost", "audit");
    startDay();
    while (G.day < 8) endDay();
    if (chooseEventOption("becciu1", 0)) throw Error("Expired event accepted");
    if (!chooseEventOption("stella", 0)) throw Error("Initial choice rejected");
    const syn = G.sal.syn;
    loadCode(saveCode());
    if (chooseEventOption("stella", 0) || G.sal.syn !== syn || G.choices.stella !== 0) throw Error("Repeated reward");
    if ([...G.log, ...G.chron].some(c => cardHTML(c).includes('data-ev="stella"'))) throw Error("Reply UI reopened");
    delete G.choices;
    migrateLegacy2025(G);
    if (G.choices.stella !== 0) throw Error("Legacy reply lost");
});

probe("2025", "A refusal removes the name from the next ballot", function () {
    newGame("prevost", "audit5");
    startDay();
    while (G.day < 15) endDay();
    startConclave();
    renderAll = () => {};
    doAction("votenow");
    const vote = () => runScrutiny(G.byKey.parolin.ix);
    vote();
    endSession();
    advanceConclaveDay();
    vote();
    vote();
    endSession();
    doAction("toafternoon");
    const prior = G.lastVote.slice(), original = computeBallot;
    let repeated = false;
    computeBallot = opts => {
        if (G.voidUsed) {
            repeated = true;
            if (G.lastVote.some((v, i) => v !== prior[i])) throw Error("Void papers influenced the repeat");
        }
        return original(opts);
    };
    vote();
    computeBallot = original;
    if (!repeated) throw Error("Expected unread fourth scrutiny");
    endSession();
    if (!G.awaitAccept) throw Error("Expected election on scrutiny IV");
    acceptElection(false);
    loadCode(saveCode());
    if (vote().counts[G.player] !== 0) throw Error("Player remained eligible");
});

probe("2025", "An adjournment keeps the chimney cold and breakfast depends on energy", function () {
    for (const energy of [3, 4]) {
        newGame("prevost", "audit4");
        startDay();
        while (G.day < 15) endDay();
        startConclave();
        renderAll = () => {};
        doAction("votemorn");
        if (!G.eve1Skipped) throw Error("Expected adjournment");
        doAction("todinner");
        renderConclaveStage();
        if (G.log.at(-1).b.includes("The first count") || $("#actionsBox").innerHTML.includes('data-a="sound"')) throw Error("Phantom previous vote");
        G.energy = energy;
        advanceConclaveDay();
        renderConclaveStage();
        const canSpeak = $("#actionsBox").innerHTML.includes('data-a="persuade"');
        if (canSpeak !== (energy > 3)) throw Error("Oversleep did not change the morning");
        runScrutiny(G.byKey.parolin.ix);
        renderConclaveStage();
        if ($("#actionsBox").innerHTML.includes('data-a="persuade"')) throw Error("Conversation during the count");
    }
});

probe("2025", "A different name or date changes the finale", function () {
    newGame("prevost", "alternate-name");
    startConclave();
    G.cDay = 3;
    G.electedIx = G.player;
    handleElection();
    acceptElection(true, "Paul VII");
    G.electedBallot = 6;
    renderFinale();
    const html = $("#finale").innerHTML;
    if (!html.includes("9 May") || !html.includes("Paul VII") || html.includes("Leo XIII")) throw Error("Historical ending leaked into alternate pontificate");
});

probe("2025", "An elected runoff candidate can withdraw and regain a vote", function () {
    newGame("prevost", "runoff-refusal");
    startConclave();
    const {prevost, parolin, tagle} = G.byKey;
    for (let i = 0; i < N; i++) {
        const target = i < 54 ? prevost : i < 100 ? parolin : tagle;
        G.C[i*N + (target.ix === i ? tagle.ix : target.ix)] += 40;
    }
    while (totalValidBallots() < 34) {
        if (G.session === "pause") resumeAfterPause();
        if (G.session === "dinner") advanceConclaveDay();
        if (G.session === "lunch") G.session = "pm";
        const ballot = runScrutiny(parolin.ix);
        if (ballot.elected) throw Error("Expected a divided college");
        if (G.pauseDue || !sessionBallotsLeft()) endSession();
    }
    resumeAfterPause();
    for (let i = 0; i < N; i++) G.C[i*N + prevost.ix] += 80;
    runScrutiny(null);
    endSession();
    if (!G.awaitAccept) throw Error("Expected a runoff election");
    acceptElection(false);
    if (G.runoff.a !== parolin.ix || G.runoff.b !== tagle.ix) throw Error("Wrong replacement pair");
    loadCode(saveCode());
    const next = runScrutiny(parolin.ix);
    if (next.electors !== 131 || next.counts[prevost.ix] || !next.roll.some(v => v.voter === "prevost")) throw Error("Invalid runoff roll");
});

probe("2025", "Outcome influence rewards the elected cause", function () {
    renderAll = () => {};
    function play(promote) {
        newGame("sako", "audit1");
        startDay();
        while (G.day < 15) {
            if (promote && G.day <= 3) for (let i = 0; i < 3; i++) actAdvance(G.byKey[promote].ix);
            endDay();
        }
        startConclave();
        doAction("votenow");
        for (let n = 0; n < 16 && !G.over; n++) {
            if (G.session === "dinner") advanceConclaveDay();
            else if (G.session === "lunch") doAction("toafternoon");
            else {
                runScrutiny(G.byKey.parolin.ix);
                if (G.electedIx != null || sessionBallotsLeft() <= 0) endSession();
            }
        }
        return G;
    }
    const a = play(null), b = play("bozanic"), c = play("parolin");
    if (JSON.stringify(a.ballots) !== JSON.stringify(b.ballots) || b.score.infl !== a.score.infl ||
        b.score.total !== a.score.total || c.score.infl <= b.score.infl) throw Error("Advocacy credit does not reflect the result");
});

probe("2025", "The College view shows only the dated vote disclosed at dinner", function () {
    newGame("prevost", "audit5");
    startDay();
    while (G.day < 15) endDay();
    startConclave();
    renderAll = () => {};
    doAction("votenow");
    const ix = G.byKey.sako.ix;
    const vote = () => runScrutiny(G.byKey.parolin.ix);
    vote();
    endSession();
    actSound(ix);
    loadCode(saveCode());
    advanceConclaveDay();
    vote();
    vote();
    if (G.lastVote[ix] === G.knownVotes[ix].who) throw Error("Expected Sako to change his vote");
    renderCollege();
    if (!$("#colCards").innerHTML.includes("Scrutiny 1 · wrote Erdő")) throw Error("A private vote leaked");
});
