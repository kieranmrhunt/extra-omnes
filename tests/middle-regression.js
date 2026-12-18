probe('1492', 'A second request cannot sell the same vote twice', function () {
  const s = initState('borgia', 'test')
  if (!actPressVote(s, 'riario', 'borgia').pledged) throw Error('No opening pledge')
  const before = JSON.stringify(s), rng = s.rng.state
  if (actPressVote(s, 'riario', 'borgia').ok || s.rng.state !== rng || before !== JSON.stringify(s))
    throw Error('Repeat pledge used time, scored or changed the next ballot')
  const t = initState('borgia', 'test')
  for (let i = 0; i < 3; i++) {
    if (!actOffer(t, 'savelli', [], 100, false, 'borgia', 'private').accepted) throw Error('Missing top-up')
  }
  if (t.dealsClosed !== 1 || t.cards.savelli.promisesFrom.borgia.cash !== 300) throw Error('Duplicate bargain credit')
})

probe('1492', 'Chancery settlements honour the inventory, the earlier terms and the treasury', function () {
  for (const decision of ['honour', 'redeem', 'break']) {
    const s = initState('borgia', 'test')
    const vc = {...s.giftsLeft.find(g => g.id === 'vc'), papal:true}
    const other = s.assetsLeft.find(a => a.id === 'civita')
    const result = actOffer(s, 'riario', [vc, other], 1000, false, 'borgia', 'written')
    if (!result.accepted || result.conflicts.length) throw Error('Borgia displaced himself')
    if (actOffer(s, 'riario', [], 100, true, 'carafa', 'private').ok || s.nightUsed)
      throw Error('Changed the beneficiary of a prior deal')
    advanceDay(s)
    advanceDay(s)
    if (decision === 'honour') delete s.promisesMade[0].items // older seal
    if (decision === 'redeem') {
      s.cash = 5999
      const before = JSON.stringify(s)
      if (settleChancery(s, decision) || before !== JSON.stringify(s)) throw Error('Unaffordable buyout')
      s.cash = 6000
    }
    const beforeHeat = s.heat
    if (!settleChancery(s, decision) || settleChancery(s, decision)) throw Error('Settlement must happen once')
    const recipient = decision === 'honour' ? 'riario' : 'sforza'
    if (chanceryPledge(s).to !== recipient || s.giftsLeft.some(g => g.id === 'vc') ||
        s.officeDebts.filter(d => d.label.includes(vc.label)).length !== 1) throw Error('Office assigned incorrectly')
    if ((s.milanBacks === 'borgia') !== (recipient === 'sforza')) throw Error('Wrong Milanese alignment')
    const old = s.cards.riario.promisesFrom.borgia
    if (recipient === 'sforza' && (old.v !== other.v || old.cash !== 1000 || old.label !== other.label))
      throw Error('Settlement erased other gifts or left the old office in force')
    if (decision === 'redeem' && s.cash !== 0) throw Error('Buyout was not charged')
    if (decision === 'break' && s.heat !== beforeHeat + 27) throw Error('No public scandal')
    const save = JSON.parse(JSON.stringify({...s, saveVersion:2, rngState:s.rng.state}))
    if (!validateSavedState1492(save)) throw Error('Settlement rejected on reload')
    save.flags.chancery.id = 'unknown'
    if (validateSavedState1492(save)) throw Error('Fictitious claimant accepted')
  }
})

probe('1492', 'An appeal survives a seal and is judged once on the next ordinary paper', function () {
  for (const kept of [true, false]) {
    const s = initState('borgia', 'test')
    advanceDay(s)
    for (let i = 0; i < 2; i++) {
      advanceDay(s)
      beginScrutiny(s, [])
      finalizeScrutiny(s)
    }
    const id = falteringCandidate(s)
    if (!id || !answerAppeal(s, id, 'back') || s.ap !== 2 || answerAppeal(s, id, 'back')) throw Error('Invalid appeal')
    if (canExchangeNames(s, id)) throw Error('The same paper was traded twice')
    const save = JSON.parse(JSON.stringify({...s, saveVersion:2, rngState:s.rng.state}))
    if (!validateSavedState1492(save)) throw Error('Pending undertaking lost')
    save.rng = mulberry32(save.rngState)
    const picks = kept ? [id] : []
    const paper = beginScrutiny(save, picks)
    if (JSON.stringify(paper.votes) !== JSON.stringify(beginScrutiny(s, picks).votes)) throw Error('Seal rerolled ballot')
    if (!kept) playerAccede(save, id)
    finalizeScrutiny(save)
    const notes = judgePlayerBallotPromises(save, picks)
    if (notes.length !== 1 || notes[0].kept !== kept || judgePlayerBallotPromises(save, picks).length) throw Error('Wrong verdict')
    if (save.influence !== (kept ? 10 : 0) || save.integrity !== s.integrity - (kept ? 0 : 6)) throw Error('Wrong costs')
  }
})

probe('1492', 'Reject invalid offers before debiting the player', function () {
  const state = initState('borgia', '0')
  const before = JSON.stringify(state)
  const rng = state.rng.state
  for (const secret of [false, true]) {
    for (const cash of [0, -1, state.cash + 1]) {
      const offer = actOffer(state, 'savelli', [], cash, secret, 'borgia', 'witnessed')
      if (offer.ok || state.rng.state !== rng || JSON.stringify(state) !== before)
        throw new Error('An empty or unaffordable offer consumed time, coin or a random draw')
    }
  }
  const gift = state.assetsLeft[0]
  const valid = actOffer(state, 'savelli', [gift], 0, true, 'borgia', 'private')
  if (!valid.ok || !state.nightUsed || state.ap !== 3) throw new Error('A real gift must spend one night errand')
  if (actOffer(state, 'savelli', [], 100, true, 'borgia', 'private').ok)
    throw new Error('Allowed two night offers')
})

probe('1492', 'Only deliveries for the winning cause count', function () {
  const state = initState('medici', '0')
  for (const elector of ['domenico', 'savelli', 'sclafenati']) {
    actOffer(state, elector, [], 1000, false, 'medici', 'witnessed')
  }
  while (!state.over && state.day < 12) {
    const rounds = state.day < 3 ? 0 : state.day < 6 ? 1 : 2
    for (let i = 0; i < rounds && !state.over; i++) {
      beginScrutiny(state, state.scrutinies.length === 8 ? ['carafa'] : [])
      npcAccessusPass(state, 1)
      if (maxRunning(state) < threshold(state)) npcAccessusPass(state, 2)
      finalizeScrutiny(state)
    }
    if (state.over) break
    runNight(state)
    illnessCheck(state)
    advanceDay(state)
  }
  const result = computeEnding(state)
  if (result.winner !== 'carafa' || result.kind !== 'survivor' || result.parts.some(p => p.why.includes('delivered')))
    throw new Error('Carafa was credited with votes solicited for Medici')
  // Same final roll. Domenico acceded to Carafa and Savelli voted for him.
  state.deliveredVotes = { domenico: 'carafa', savelli: 'carafa', michiel: 'medici' }
  const credited = computeEnding(state)
  if (credited.kind !== 'kingmaker' || !credited.parts.some(p => p.why.includes('delivered') && p.pts === 20))
    throw new Error('Delivery credit must include the deciding ballot and its accessions')
})

probe('1492', 'An elected delegate stands aside and a deciding player gets credit', function () {
  const state = initState('piccolomini', 'committee')
  beginScrutiny(state, [])
  finalizeScrutiny(state)
  recordCompromissum(state, ['carafa', 'zeno', 'piccolomini'], 'carafa')
  const decision = state.terminalProcedure
  if (decision.votes.length !== 2 || decision.unanimous ||
      decision.votes.some(v => v.voter === v.candidate || v.candidate !== 'carafa'))
    throw new Error('A delegate voted for himself')
  if (computeEnding(state).kind !== 'kingmaker') throw new Error('The preceding blank cedula overruled the deciding vote')
})

probe('1559', 'Historical events move support even for previously untouched candidates', function () {
  const expected = { gonzaga: -2, pacheco: -1.8, medici: 2, cesi: 2 }
  const changes = {}
  for (const candidate of ['medici', 'cesi']) {
    S = initState('medici', '0')
    HEADLESS = true
    Q = []
    // Keep the actual choices and transition logic. Only bypass the modal.
    showEvents = function () {
      while (Q.length) {
        const event = Q.shift()
        const pick = S.stage === 9 && candidate === 'medici' ? 0 : event.choices.length - 1
        const target = ({ 5: 'gonzaga', 8: 'pacheco', 9: candidate })[S.stage]
        const before = S.boost[target] || 0
        event.choices[pick].fn()
        normaliseState()
        if (target && !(target in changes)) changes[target] = S.boost[target] - before
      }
    }
    openingEvents()
    while (!S.over && S.stage < 9) {
      runScrutiny([])
      if (!S.over) nightAndAdvance()
    }
  }
  for (const id of Object.keys(expected)) {
    if (changes[id] !== expected[id]) throw new Error(id + ' support changed by ' + changes[id])
  }
})

probe('1559', 'Sforza needs a guarantee and either Spanish approval or a successful caucus', function () {
  S = initState('sforza', '1')
  HEADLESS = true
  while (!S.over && S.stage < 13) {
    runScrutiny([])
    if (!S.over) headlessAdvance()
  }
  if (S.electedId !== 'medici' || objective().done) throw new Error('Medici won without owing Sforza')
  S = initState('sforza', '0')
  recordPersonalUndertaking1559('medici')
  S.electedId = 'medici'
  if (!objective().done) throw new Error('A Spanish choice with a personal undertaking must count')
  S = initState('sforza', '0')
  if (!attemptPersonalUndertaking1559('deste').accepted) throw new Error('Expected a personal guarantee')
  S.electedId = 'deste'
  if (objective().done) throw new Error('An outsider needs the Spanish caucus too')
  S.electedId = null
  const caucus = resolveCaucus1559('spain', 'deste')
  S.electedId = 'deste'
  if (!caucus.success || !objective().done) throw new Error('Sforza earned a guarantee for his bloc')
})

probe('1800', 'Political envoys never negotiate with themselves', function () {
  for (const id of ['caprara', 'antonelli', 'dugnani']) {
    initState(id, '0', { headless: true })
    S.flags.imperialBloc = S.flags.spanishWarning = S.flags.committeeTalk = true
    for (const type of ['bellisomi', 'mattei', 'third-name']) {
      const visit = queueIncomingApproach()
      if (!visit || visit.type !== type || visit.visitorId === id || !hasArrived(visit.visitorId))
        throw new Error('Wrong visitor for ' + type + ' playing ' + id)
      const prior = S.relationships[id][visit.visitorId]
      resolveIncomingApproach(type === 'third-name' ? 'name' : 'commit', 'borgia')
      if (S.relationships[id][visit.visitorId] <= prior) throw new Error('The envoy did not receive credit')
    }
  }
})

probe('1800', 'Reserve Pontiff for the winner and preserve top scores for other roles', function () {
  initState('mattei', '0', { headless: true })
  while (!S.over && S.ballotNo < 20) conductBallot('chiaramonti')
  const result = scoreGame()
  if (S.electedId !== 'chiaramonti' || result.verdict.grade === 'Pontiff' || result.seriesScore !== 94)
    throw new Error('Mattei should score highly without receiving the tiara')
  initState('chiaramonti', '0', { headless: true })
  S.support.chiaramonti = 100
  conductBallot('mattei')
  if (S.electedId !== S.playerId || scoreGame().verdict.grade !== 'Pontiff')
    throw new Error('The elected player should retain the Pontiff verdict')
})

probe('1492', 'An exchange binds one ordinary name and leaves the submitted paper alone', function () {
  for (const keep of [true, false]) {
    const state = initState('borgia', 'courtesies')
    const before = state.R.sforza.borgia
    if (actExchangeNames(state, 'borgia') || actExchangeNames(state, 'giuliano') ||
        !actExchangeNames(state, 'sforza') || actExchangeNames(state, 'savelli') || state.ap !== 2)
      throw new Error('The exchange must cost one hour and require one willing partner')
    const seal = JSON.parse(JSON.stringify({ ...state, saveVersion: 2, rngState: state.rng.state }))
    if (!validateSavedState1492(seal)) throw new Error('The exchange invalidated the seal')
    seal.flags.exchange.partner = 'unknown'
    if (validateSavedState1492(seal)) throw new Error('An unknown party entered the ledger')
    const picks = keep ? ['carafa', 'sforza'] : ['carafa']
    const roll = beginScrutiny(state, picks)
    if (roll.votes.borgia.join() !== picks.join() || roll.votes.sforza.length > 3 ||
        roll.votes.sforza.filter(id => id === 'borgia').length !== 1)
      throw new Error('Wrong reciprocal paper or rewritten player vote')
    if (!keep) playerAccede(state, 'sforza')
    finalizeScrutiny(state)
    if (state.flags.exchange.status !== (keep ? 'kept' : 'broken') ||
        state.R.sforza.borgia !== before + (keep ? 1 : -2) ||
        state.integrity !== byId.borgia.integrity - (keep ? 0 : 5))
      throw new Error('The reckoning must use the cedula, before the accessus')
  }
  const state = initState('borgia', 'illness')
  actExchangeNames(state, 'sforza')
  state.cards.sforza.ill = true
  beginScrutiny(state, [])
  finalizeScrutiny(state)
  if (state.flags.exchange || state.integrity !== byId.borgia.integrity) throw new Error('An absent partner still claimed a vote')
})

probe('1559', 'Cell papers change the majority without curing the sick or giving them an accessus', function () {
  S = initState('medici', '0')
  HEADLESS = true
  for (const id of ['dubellay', 'cesi', 'pacheco', 'bertrand']) {
    S.cards[id].ill = S.cards[id].incapacitated = true
  }
  if (threshold() !== 26 || collectCellPapers1559(['cesi', 'cesi']) ||
      collectCellPapers1559(['pacheco']) || collectCellPapers1559(['bertrand']))
    throw new Error('Only distinct, present and qualified electors can send papers')
  S.ap = 0
  renderActions()
  if ($('#a-devotion').disabled || !collectCellPapers1559(['dubellay', 'cesi']) ||
      threshold() !== 27 || S.ap !== 0 || canCampaign('cesi') || acclamationChance1559('cesi', 'medici') ||
      collectCellPapers1559(['cesi']))
    throw new Error('Wrong cost, majority, or activity for someone confined to a cell')
  const seal = JSON.parse(JSON.stringify(serialiseState1559()))
  if (!validateSavedState1559(seal)) throw new Error('Valid cell ballots failed to seal')
  seal.flags.cellPapers.push('pacheco')
  if (validateSavedState1559(seal)) throw new Error('An invalid collection survived loading')
  const roll = beginScrutiny(['cesi'])
  resolveScrutiny(roll)
  if (roll.electors !== 40 || !roll.votes.dubellay || !roll.votes.cesi ||
      roll.accessions.some(a => ['dubellay', 'cesi'].includes(a.from)))
    throw new Error('The roll did not respect cell confinement')
  headlessAdvance()
  if (S.flags.cellPapers) throw new Error('A collection survived its phase')
})

probe('1559', 'A confined player may use a paper without regaining the power to campaign', function () {
  S = initState('dubellay', 'cells')
  S.cards.dubellay.ill = S.cards.dubellay.incapacitated = S.cards.cesi.ill = true
  renderActions()
  if ($('#a-devotion').disabled || collectCellPapers1559(['cesi']) || !collectCellPapers1559(['dubellay']))
    throw new Error('The confined player may request his own paper only')
  const roll = beginScrutiny(['medici'])
  if (playerAccessusOptions(roll).length || canCampaign('dubellay') || roll.votes.dubellay.join() !== 'medici')
    throw new Error('The player lost his paper or joined the public accessus')
})

probe('1800', 'The winter purse is finite and immediate relief changes the risk of a blockade', function () {
  initState('bellisomi', '0', { headless: true })
  const before = S.rng.state
  actionSupplies()
  closeModal()
  if (S.ap !== 3 || S.rng.state !== before || S.flags.winterFund) throw new Error('Preview spent time or money')
  if (!resolveWinterSupplies('fires') || S.metrics.fatigue !== 0 || S.metrics.austrianGrip !== 52 ||
      S.metrics.frenchAlarm !== 44 || S.metrics.exposure !== 12)
    throw new Error('The public grant did not change the court pressures')
  if (resolveWinterSupplies('reserve') || resolveWinterSupplies('fires') ||
      !resolveWinterSupplies('abbey') || S.ap !== 1 || S.metrics.austrianGrip !== 55 || S.metrics.trust !== 54)
    throw new Error('The common fund can be spent only once and the monastery must remain available')
})

probe('1800', 'A quiet reserve pays only after each of three inconclusive scrutinies', function () {
  initState('mattei', '0', { headless: true })
  if (!resolveWinterSupplies('reserve') || S.metrics.fatigue !== 16 || S.ap !== 2)
    throw new Error('Setting money aside gave immediate relief')
  for (let i = 0; i < 4; i++) {
    const prior = S.metrics.fatigue
    conductBallot('chiaramonti')
    if (S.over || S.flags.winterFund.remaining !== Math.max(0, 2 - i) ||
        S.metrics.fatigue !== prior + (i < 3 ? -3 : 5))
      throw new Error('Wrong instalment after scrutiny ' + (i + 1))
    const seal = JSON.parse(JSON.stringify(S))
    if (!validateVeniceSave(seal)) throw new Error('A valid winter account failed to seal')
    seal.flags.winterFund.remaining = 4
    if (validateVeniceSave(seal)) throw new Error('An inflated reserve survived loading')
  }
  S = initState('chiaramonti', '0', { headless: true })
  resolveWinterSupplies('reserve')
  S.support.chiaramonti = 100
  conductBallot('mattei')
  if (!S.over || S.flags.winterFund.remaining !== 3) throw new Error('A winning ballot triggered a payment')
})
