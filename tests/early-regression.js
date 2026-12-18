// Campaign commands and legal routes to the two early settlements.
probe('1061', 'Act I and replay reject fortification without changing the campaign', function () {
    ENGINE.newGame({seed: 'test', mode: 'open'});
    ENGINE.choose('begin');
    const before = ENGINE.serialise();
    ENGINE.act('fortify');
    if (ENGINE.serialise() !== before || ENGINE.view().warPrep) throw Error('Act II order executed in Act I');
    const forged = JSON.parse(before);
    forged.commands.push({type: 'act', value: 'fortify'});
    if (ENGINE.restore(forged) || ENGINE.serialise() !== before) throw Error('Illegal replay accepted or original game lost');
});

probe('1061', 'Old long seeds, new commands and pending choices survive a round trip', function () {
    const seed = 'x'.repeat(201);
    ENGINE.newGame({seed, mode: 'open'});
    ENGINE.choose('begin');
    const old = JSON.parse(ENGINE.serialise());
    old.v = 2;
    delete old.legacyCount;
    if (!ENGINE.restore(old) || ENGINE.view().seed !== seed) throw Error('Long legacy seed rejected');
    ENGINE.act('approachAgnes');
    if (!ENGINE.restore(ENGINE.serialise()) || ENGINE.view().pending.id !== 'petitionAgnes') throw Error('Lost pending letter');
    const v = ENGINE.choose('consult');
    if (v.npc.agnes !== 37 || v.pillars.decree !== 46 || v.integrity !== 81) throw Error('Consultation terms ignored');
    if (!ENGINE.restore(ENGINE.serialise()) || ENGINE.view().npc.agnes !== 37) throw Error('Diplomatic gain lost');
});

probe('1061', 'No hired crowd on an empty treasury, including on replay', function () {
    let state = ENGINE.newGame({seed: 'test', mode: 'open'});
    for (let i = 0; i < 100 && state.turnIndex < 14; i++) {
        if (state.pending) state = ENGINE.choose(autoChoice1061(state));
        else if (state.actionsLeft && state.actions.some(a => a.id === 'workCity')) state = ENGINE.act('workCity');
        else state = ENGINE.endTurn();
    }
    if (state.treasury !== 0 || state.pending.id !== 'contio') throw Error('Crowd fixture changed');
    const before = ENGINE.serialise();
    const after = ENGINE.choose('pack');
    if (after.pillars.rome !== state.pillars.rome || !after.pending || ENGINE.serialise() !== before) throw Error('Unpaid crowd');
    const saved = JSON.parse(before);
    saved.commands.push({type: 'choose', value: 'pack'});
    if (ENGINE.restore(saved)) throw Error('Replayed an unaffordable choice');
    saved.v = 2;
    delete saved.legacyCount;
    if (!ENGINE.restore(saved) || !ENGINE.restore(ENGINE.serialise())) throw Error('Original v2 playthrough lost during migration');
});

probe('1061', 'Basel can be weakened or averted and a decisive field victory ends the dispute', function () {
    for (const [letters, expected] of [[3, 'blunted'], [4, 'averted'], [0, 'full']]) {
        let v = ENGINE.newGame({seed: letters ? 'test' : '2', mode: 'open'});
        for (let i = 0; i < 150 && !v.ended; i++) {
            if (v.pending) {
                v = ENGINE.choose(!letters && v.pending.id === 'meadows1' ? 'field' : autoChoice1061(v));
                continue;
            }
            const plan = letters ? ((v.flags.petitionsToAgnes || 0) < letters ? ['approachAgnes'] : [])
                : ['leoPurse', 'treatRichard', 'counterGerard', 'vigil', 'fortify', 'hireSwords'];
            const act = plan.find(id => v.actions.some(a => a.id === id));
            v = v.actionsLeft && act ? ENGINE.act(act) : ENGINE.endTurn();
        }
        if (!v.ended || v.flags.basel !== expected || !ENGINE.restore(ENGINE.serialise())) throw Error('Failed Basel outcome ' + expected);
        if (letters === 3 && !v.flags.meadowsDone) throw Error('A weaker claimant still challenges Rome');
        if (letters === 4 && (v.flags.benzoInRome || v.flags.meadowsDone || v.ending !== 'sine')) throw Error('Conflict after Basel was averted');
        if (!letters && (!v.flags.fieldWon || v.flags.truce || !v.flags.noSchism)) throw Error('Conflict after decisive victory');
    }
    ENGINE.newGame({seed: 'test', mode: 'historical'});
    if (ENGINE.choose('begin').actions.some(a => a.id === 'approachAgnes')) throw Error('Counterfactual letters in historical mode');
});

probe('1268', 'Cancelling day and night offers preserves gifts, actions and the first count', function () {
    const baseline = beginScrutiny(initState('orsini', 'test', []), []).running;
    S = initState('orsini', 'test', []);
    // Capture the real dialog handlers in the simulated DOM.
    const make = document.createElement;
    document.createElement = tag => {
        const node = make(tag);
        node.addEventListener = (event, cb) => { node[event] = cb; };
        return node;
    };
    function click(label) {
        function find(node) {
            if (node.click && (node.getAttribute?.('class') === label || node.children?.[0]?.textContent?.startsWith(label))) return node;
            for (const child of node.children || []) {
                const found = find(child);
                if (found) return found;
            }
        }
        const button = find(modalStack.at(-1));
        if (!button) throw Error('Missing offer control ' + label);
        button.click();
    }
    const before = JSON.stringify(S);
    doOffer('guy', false);
    click('A gift now');
    click('mclose');
    if (JSON.stringify(S) !== before) throw Error('Preview spent a gift or advanced randomness');
    if (JSON.stringify(beginScrutiny(S, []).running) !== JSON.stringify(baseline)) throw Error('Count changed');
    npcAccessusPass(S, 1);
    npcAccessusPass(S, 2);
    finalizeScrutiny(S);
    S.scrutinyDone = true;
    const night = JSON.stringify(S);
    actNight();
    click('A secret offer');
    click(byId.guy.short);
    click('A gift now');
    click('mclose');
    if (JSON.stringify(S) !== night || restoreState(serialiseState(S)).ap !== 3) throw Error('Cancelled night changed state');
    const old = JSON.parse(night);
    old.ap = 4;
    old.nightUsed = true;
    const recovered = restoreState({v: 2, S: old});
    if (recovered.ap !== 3 || recovered.nightUsed) throw Error('Legacy night offer could not be recovered');
    advanceFlow = () => {};
    doOffer3('guy', 'test gift', 1, null, 'privato', true, true);
    if (S.gifts !== 2 || S.ap !== 3 || !S.nightUsed) throw Error('Night transaction charged wrong costs');
});

probe('1268', 'A compact cannot be dismissed or bypassed, and a withdrawn member cannot win', function () {
    S = initState('guy', 'test7', []);
    while (S.turn < 17 && !S.over) {
        beginScrutiny(S, canVote(S, 'guy') ? [] : undefined);
        npcAccessusPass(S, 1);
        npcAccessusPass(S, 2);
        finalizeScrutiny(S);
        S.cards.guy.vig = clamp(S.cards.guy.vig + 0.9, 0, 6);
        runNight(S);
        advanceTurn(S);
        S.scrutinyDone = false;
    }
    attemptCompromise(S, {byPlayer: true, playerFor: true, interactive: true});
    if (!S.compact.formed || !S.flags.onCommittee) throw Error('Compact fixture changed');
    let rejected = false;
    try { beginScrutiny(S, []); } catch (_) { rejected = true; }
    if (!rejected || S.pendingScrutiny) throw Error('Ordinary scrutiny continued after compact');
    let saved;
    localStorage.setItem = (key, value) => { if (key === COMPACT_KEY) saved = value; };
    localStorage.getItem = key => key === COMPACT_KEY ? saved : null;
    const make = document.createElement;
    document.createElement = tag => {
        const node = make(tag);
        node.addEventListener = (event, cb) => { node[event] = cb; };
        return node;
    };
    compactScene();
    const dialog = modalStack.at(-1).children[0];
    dialog.keydown({key: 'Escape', preventDefault() {}, stopPropagation() {}});
    if (modalStack.length !== 1 || dialog.children.some(c => c.getAttribute('class') === 'mclose')) throw Error('Dismissible compact');
    dialog.children.at(-1).children.at(-1).click();
    const table = modalStack.at(-1).children[0];
    table.children[2].children[0].click();
    table.children[3].children[3].click(); // Stand aside
    if (!S.compact.excluded.guy || S.compact.progress.tokens !== 1) throw Error('Withdrawal or costs missing');
    const snapshot = JSON.stringify(S);
    modalStack = [];
    S = null;
    resumeGame(COMPACT_KEY);
    if (!modalStack.length || JSON.stringify(S) !== snapshot) throw Error('Resume lost the committee round');
    let result;
    for (let round = 1; round <= 3 && !result; round++) result = committeeAttempt(round, 'benizi').res;
    result = result || committeeSettlementResult(S);
    if (!committeeCandidates(S).includes(result.member || result.outsider)) throw Error('Ineligible winner');
    rejected = false;
    try { electCardinal(S, 'guy', 'compromise'); } catch (_) { rejected = true; }
    if (!rejected || S.over) throw Error('Recorded withdrawn winner');
});

probe('1268', 'A spectator can resume a reported round without rerolling it', function () {
    S = initState('annibale', 'table', []);
    attemptCompromise(S, {force: true, interactive: true});
    spectateScene(1);
    const before = JSON.stringify(S);
    S = restoreState(serialiseState(S));
    resumeCompact();
    if (S.flags.onCommittee || JSON.stringify(S) !== before) throw Error('Spectator round changed on reload');
});

probe('1268', 'Toledo, Annibale and Matteo can earn their private bonuses through play', function () {
    // The harness does not simulate time. Run each night and the calendar explicitly.
    for (const id of ['toledo', 'annibale', 'matteo']) {
        S = initState(id, 'test', []);
        if (id === 'toledo') {
            const make = document.createElement;
            document.createElement = tag => {
                const node = make(tag);
                node.addEventListener = (event, cb) => { node[event] = cb; };
                return node;
            };
            for (let n = 0; n < 3; n++) {
                actCity();
                modalStack.at(-1).children[0].children.at(-1).children[0].click();
            }
            if (S.ap || S.flags.cityPetitions !== 3) throw Error('Petitions consumed the wrong cost');
        }
        if (id === 'matteo') {
            seekPromise('orsini');
            seekPromise('debrie');
            if (S.ap !== 1 || S.gifts !== 1 || !S.cards.matteo.promisesFrom.orsini) throw Error('Seals not received');
        }
        while (S.turn < 18 && !S.over) {
            if (id === 'annibale') {
                if (S.kingsHere) grantAudience('bread');
                if (S.turn === 1) ['riccardo', 'debrie', 'riccardo'].forEach(doReconcile);
            }
            beginScrutiny(S, canVote(S, id) ? [] : undefined);
            npcAccessusPass(S, 1);
            npcAccessusPass(S, 2);
            finalizeScrutiny(S);
            S.cards[id].vig = clamp(S.cards[id].vig + 0.9, 0, 6);
            runNight(S);
            advanceTurn(S);
            S.scrutinyDone = false;
        }
        if (!S.over) attemptCompromise(S, {byPlayer: true, playerFor: true});
        if (!S.over || !OBJECTIVES[id].check(S).done) throw Error('Unreachable ambition for ' + id);
    }
});

probe('1378', 'Fondi follows Geneva’s refusal, return or most recent regnal choice', function () {
    for (const choice of ['abstain', 'urban', 'geneva']) {
        const state = initState('geneva', 'test', 'historical');
        resolveDecision(state, 'admit');
        resolveDecision(state, 'temporise');
        beginScrutiny(state, ['prignano']);
        for (const action of ['conceal', 'decoy', 'withdraw', 'sign', choice]) resolveDecision(state, action);
        if (choice === 'geneva') {
            choosePlayerRegnalName(state, 'Dionysius I');
            choosePlayerRegnalName(state, 'Alexander V');
        }
        const phrase = choice === 'geneva' ? 'Alexander V at Avignon' : 'Fondi chooses another claimant';
        if (![state.finale.line, state.log.at(-1).html].every(line => line.includes(phrase) && !/Dionysius I|Clement VII/.test(line)))
            throw Error('Contradictory ending after ' + choice);
        if (!!state.flags.playerAntipope !== (choice === 'geneva')) throw Error('Wrong claimant flag');
    }
});

probe('1378', 'Earlier testimony can change the Anagni decision and the schism', function () {
    const state = initState('geneva', 'test', 'historical');
    resolveDecision(state, 'admit');
    resolveDecision(state, 'temporise');
    performAction(state, 'protest');
    beginScrutiny(state, ['prignano']);
    for (const choice of ['conceal', 'decoy', 'withdraw']) resolveDecision(state, choice);
    const copy = JSON.parse(JSON.stringify(state));
    const spec = decisionSpec(state);
    if (!spec.body.includes('fordham.edu') || !spec.options.some(o => o.id === 'testify')) throw Error('No evidence brief');
    resolveDecision(copy, 'sign');
    resolveDecision(state, 'testify');
    if (!copy.over || copy.finale.schism || state.pending.key !== 'ep-fondi' || !state.flags.protestReleased)
        throw Error('Deposition ignored');
    resolveDecision(state, 'geneva');
    choosePlayerRegnalName(state, 'Alexander V');
    if (!state.finale.line.includes('deposition')) throw Error('Regnal choice overwrote testimony');
});

probe('1417', 'Pending cascade and paired holdout reloads reproduce uninterrupted outcomes', function () {
    let raw;
    localStorage.setItem = (_, value) => { raw = value; };
    localStorage.getItem = () => raw;
    localStorage.removeItem = () => { raw = null; };
    for (const id of ['dailly', 'fillastre']) {
        S = initState(id, 'test0', 'historical');
        resolveDecision(S, 'ignore');
        beginScrutiny(S, []);
        resolveDecision(S, 'steady');
        beginScrutiny(S, []);
        if (S.pending.key !== (id === 'dailly' ? 'cascade' : 'holdout') || !accessionBrief(S).includes('15 to 16'))
            throw Error('Missing live accession tally');
        saveState();
        const resumed = loadSaved();
        if (!raw || !resumed || !resumed.pendingBallot || resumed.pendingBallot.votes.length !== 53) throw Error('Accession lost');
        resolveDecision(S, 'accede');
        resolveDecision(resumed, 'accede');
        if (JSON.stringify(S) !== JSON.stringify(resumed) || !resumed.flags.unanimous) throw Error('Resume diverged');
        const corrupt = JSON.parse(raw);
        corrupt.pendingBallot.counts = {colonna: 99};
        raw = JSON.stringify(corrupt);
        if (loadSaved() || !raw) throw Error('Corrupt save accepted or removed');
    }
});

probe('1417', 'A dissenting elector costs the winner unanimity and The Six Keys', function () {
    const state = initState('dailly', 'test0', 'historical');
    resolveDecision(state, 'ignore');
    beginScrutiny(state, []);
    resolveDecision(state, 'steady');
    beginScrutiny(state, []);
    const unanimous = JSON.parse(JSON.stringify(state));
    resolveDecision(unanimous, 'accede');
    resolveDecision(state, 'hold');
    if (state.lastCounts[state.electedId] !== 51 || state.flags.unanimous || achievementsFor(state).includes('The Six Keys'))
        throw Error('Unanimity awarded after a holdout');
    if (scoreGame(unanimous).parts[0].points - scoreGame(state).parts[0].points !== 6) throw Error('Unanimity bonus missing');
});

probe('1417', 'Coalition routes use public shortfalls and charge one action for an embassy', function () {
    S = initState('dailly', 'test0', 'historical');
    resolveDecision(S, 'ignore');
    beginScrutiny(S, []);
    resolveDecision(S, 'steady');
    const before = JSON.stringify(S);
    const route = coalitionRoutes(S)[0];
    renderBoard();
    if (JSON.stringify(S) !== before || route.id !== 'saluzzo' || route.missing !== 13 || route.needs[0].missing !== 1)
        throw Error('Unstable or incorrect plan');
    const actions = S.ap;
    actionEmbassy(S, route.needs[0].college, route.id);
    if (S.ap !== actions - 1) throw Error('Wrong embassy cost');
});

probe('1458', 'Open canvassing and restored informal promises never count as sworn oaths', function () {
    const state = initState('estouteville', 'test', 'historical');
    resolveDecision(state, autoChoiceFor(state));
    beginScrutiny(state, [HIST_SCRUTINY_1.estouteville]);
    resolveDecision(state, 'open');
    if (Object.values(state.oath).includes('rouen') || pactPull(state, 'borgia', 'estouteville') ||
        decisionSpec(state).options.some(o => o.id === 'seal-borgia')) throw Error('Oaths on an informal canvass');
    for (const id of PACT_CORE) state.oath[id] = 'rouen';
    const migrated = validateSavedState(JSON.parse(JSON.stringify(state)));
    if (Object.values(migrated.oath).includes('rouen') || !migrated.lean.borgia.estouteville) throw Error('Wrong migrated pact');
});

probe('1458', 'A single Vice-Chancellery pledge wins one supporter and costs another', function () {
    for (const [beneficiary, rival] of [['borgia', 'coetivy'], ['coetivy', 'borgia']]) {
        const state = initState('estouteville', 'test', 'historical');
        resolveDecision(state, autoChoiceFor(state));
        const ap = state.ap;
        try { performAction(state, 'promise', {office: 'vicechancery', target: 'estouteville'}); } catch (_) {}
        if (state.ap !== ap || state.promises.length) throw Error('Invalid office offer cost an action');
        beginScrutiny(state, [HIST_SCRUTINY_1.estouteville]);
        resolveDecision(state, 'latrines');
        if (Object.values(state.oath).filter(o => o === 'rouen').length !== 8 || !decisionSpec(state).body.includes('SV1458'))
            throw Error('Missing historical pact');
        resolveDecision(state, 'seal-' + beneficiary);
        if (state.oath[rival] !== 'broken' || state.oath[beneficiary] !== 'rouen' || scriptedRollFor(state) ||
            !officeConflict(state, state.playerId, 'vicechancery', rival).some(p => p.to === beneficiary))
            throw Error('The office decision failed to change the second scrutiny');
    }
});

probe('1417', 'A joint accession survives a reload, honours the paper and cannot be spent twice', function () {
    S = initState('dailly', 'test', 'open');
    resolveDecision(S, 'ignore');
    beginScrutiny(S, []);
    resolveDecision(S, 'steady');
    const route = coalitionRoutes(S)[0], bench = route.needs[0].college;
    if (!arrangeJointAccession(S, bench, route.id) || S.ap !== 1 || arrangeJointAccession(S, bench, route.id)) throw Error('Wrong cost');
    const saved = JSON.parse(JSON.stringify(S));
    if (!validateSavedState(saved)) throw Error('Undertaking lost');
    const record = beginScrutiny(saved, [route.id]);
    const move = record.accessions[0];
    if (move.to !== route.id || collegeOf(move.from) !== bench || move.from === route.id ||
        record.votes.find(v => v.voter === move.from).candidate.includes(move.to) ||
        record.accessions.filter(a => a.from === move.from).length !== 1 || saved.flags.jointAccession)
        throw Error('Invalid joint accession');
    beginScrutiny(S, []);
    if (S.flags.jointAccession || !S.log.some(entry => entry.message.includes('Trust falls by six'))) throw Error('Broken undertaking ignored');
});
