"use strict";

probe("2025", "Invalid codes leave the live game, roll and RNG intact", function () {
    newGame("tagle", "St Peter’s · Noël");
    startDay();
    while (G.day < 15) endDay();
    startConclave();
    runScrutiny(G.byKey.parolin.ix);
    endSession();
    const live = G, saved = saveCode();
    const encode = o => btoa(unescape(encodeURIComponent(JSON.stringify(o))));
    const reject = code => {
        let threw = false;
        try { loadCode(code); } catch (_) { threw = true; }
        if (!threw || live !== G || saveCode() !== saved) throw Error("Invalid import changed the live game");
    };
    for (const edit of [
        s => s.player = "absent",
        s => s.phase = "act1",
        s => s.rngCount = -1,
        s => s.rngCount = 2**50,
        s => s.rngCount = 0,
        s => s.choices.follow = 0,
        s => s.log.find(c => c.choiceEv).choiceEv.id = "unknown",
        s => s.chron[0].tag = "unrecognised",
        s => s.trust[0] = 8,
        s => s.C.push(s.C[0]),
        s => s.ballots[0].counts[7]++,
        s => s.ballots[0].roll[0].voter = s.ballots[0].roll[1].voter,
        s => s.ballots[0].winnerId = "tagle",
        s => s.lastVote[3] = -1,
        s => s.pope = 9,
        s => s.session = "pause",
        s => s.knownVotes[3] = {n:9, who:1}
    ]) {
        const copy = serializeGame();
        edit(copy);
        reject(encode(copy));
    }
    reject("x".repeat(MAX_SAVE_CODE_LENGTH+1));
    reject("incomplete");
    loadCode(saved);
    if (G === live || saveCode() !== saved) throw Error("Valid code did not round trip");
});

probe("2025", "Completed games retain the election and rebuild scores from the roll", function () {
    for (const who of ["prevost", "parolin", "tagle", "sako"]) {
        runHeadless("complete-" + who, who);
        const s = serializeGame(), score = JSON.stringify(s.score);
        s.score = {total:999, grade:"unknown"};
        loadCode(btoa(unescape(encodeURIComponent(JSON.stringify(s)))));
        if (!G.over || JSON.stringify(G.score) !== score) throw Error("Imported a stale score");
        s.pope = (s.pope+1)%N;
        if (validateSavedState(s)) throw Error("Accepted a winner who did not win");
    }
});

probe("2025", "Older records recover spent choices and retire undated reports", function () {
    newGame("sako", "old");
    startDay();
    while (G.day < 8) endDay();
    chooseEventOption("stella", 0);
    const s = serializeGame();
    delete s.choices;
    delete s.interventions;
    delete s.advocacy;
    s.knownVotes[1] = true;
    loadCode(btoa(unescape(encodeURIComponent(JSON.stringify(s)))));
    if (G.knownVotes[1] || chooseEventOption("stella", 0)) throw Error("Legacy choice/report was reusable");
});

probe("2025", "A Friday note gives one optional, paid Monday follow-up", function () {
    for (const [option, brief] of AULA_BRIEFS.entries()) {
        const player = ELECTORS.find(e => e.tags.includes(brief.topic)).key;
        newGame(player, "notebook");
        startDay();
        if (takeBrief("note", option)) throw Error("Too early");
        while (G.day < 10) endDay();
        if (!takeBrief("note", option) || takeBrief("note", 0) || takeBrief("follow", 1)) throw Error("Choice gates");
        while (G.day < 13) endDay();
        const saved = saveCode(), sal = G.sal[brief.topic], energy = G.energy;
        const contacts = briefContacts(G, brief.topic);
        if (contacts.length !== 2 || contacts.some(e => e.ix === G.player)) throw Error("Missing interlocutor");
        if (!takeBrief("follow", 0) || G.slot !== 1 || G.energy !== energy-1 || G.sal[brief.topic] <= sal+0.10) throw Error("No public effect");
        loadCode(saveCode());
        if (takeBrief("follow", 1) || !briefHTML(G).includes("before the College")) throw Error("Repeat after reload");
        loadCode(saved);
        if (!takeBrief("follow", 1) || G.slot !== 1 || G.communion !== 72 || contacts.some(e => !G.read[e.ix])) throw Error("Private effect");
        loadCode(saved);
        G.slot = G.slots;
        if (takeBrief("follow", 1)) throw Error("Free action");
        endDay();
        if (takeBrief("follow", 0)) throw Error("Too late");
    }
});
