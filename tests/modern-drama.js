"use strict";
const assert=require("node:assert/strict");
const {loadVariant}=require("./harness");
const study=process.argv.includes("--study");
const saved=s=>JSON.parse(JSON.stringify({...s,rngState:s.rng.state}));

{
  const g=loadVariant("venice-1800.html",function(){
    return {...VENICE_1800_ENGINE,warningInForce1800};
  });
  function bellisomi(reply){
    g.initState("bellisomi","lagoon-2",{headless:true});
    const s=g.getState();
    g.conductBallot("valenti");
    assert.ok(g.resolveHerzanTreatment(s,"courier"));
    g.conductBallot("valenti");
    assert.deepEqual(Array.from(s.history,h=>h.counts.bellisomi),[16,10]);
    assert.ok(g.answerDispatch1800("valenti"));
    assert.ok(g.resolveHerzanTreatment(s,reply));
    while(!s.over&&s.ballotNo<20)g.conductBallot("valenti");
    assert.ok(g.validateVeniceSave(saved(s)));
    return s;
  }
  const stand=bellisomi("proceed");
  assert.equal(stand.electedId,"bellisomi");
  assert.equal(stand.lastCounts.bellisomi,26);
  assert.equal(bellisomi("neutrals").electedId,"chiaramonti");
  console.log("ok 1800 · Bellisomi 16/10/22/26, or Chiaramonti after talking to the neutrals");

  function winter(seed,toledo,passage){
    g.initState("bellisomi",seed,{headless:true});
    const s=g.getState();
    assert.equal(g.dispatch1800(s),null);
    g.conductBallot("valenti");
    assert.ok(g.resolveHerzanTreatment(s,"courier"));
    g.conductBallot("valenti");
    assert.equal(g.dispatch1800(s).caller,"lorenzana");
    assert.equal(g.answerDispatch1800("ship"),false);
    assert.ok(g.answerDispatch1800(toledo));
    assert.equal(s.ap,2);
    assert.equal(g.answerDispatch1800(toledo),false);
    assert.ok(g.resolveWinterSupplies("reserve"));
    g.conductBallot("valenti");
    assert.ok(g.answerDispatch1800(passage));
    assert.equal(s.flags.winterFund.remaining,passage==="ship"?1:2);
    assert.ok(g.validateVeniceSave(saved(s)));
    const bad=saved(s);
    bad.flags.dispatches.passage.after=2;
    assert.equal(g.validateVeniceSave(bad),false);
    while(!s.over&&s.ballotNo<6)g.conductBallot("valenti");
    return s;
  }
  winter("lagoon-2","stall","ship");
  for(const choice of ["publish","distinguish"]){
    const s=winter("trial-4","valenti","escort");
    assert.equal(g.dispatch1800(s).key,"paris");
    assert.ok(g.warningInForce1800(s));
    assert.ok(g.answerDispatch1800(choice));
    assert.equal(g.warningInForce1800(s),choice==="publish");
    g.conductBallot("valenti");
    assert.ok(g.warningInForce1800(s));
    assert.ok(g.validateVeniceSave(saved(s)));
  }
  console.log("ok 1800 · reserve paid once, Madrid can wait one scrutiny");
}

{
  const g=loadVariant("1903.html");
  function sunday(veto,key,seed="secretum",vote="gotti"){
    const s=g.initState("puzyna",seed,"open");
    for(let i=0;i<2;i++)g.simulateBallot(s,"gotti");
    assert.equal(g.answerCaller1903(s,"stand"),false);
    g.resolveVeto(s,veto);
    g.simulateBallot(s,vote);
    assert.equal(g.callers1903(s).length,veto==="deliver"?3:0);
    if(key){
      assert.ok(g.answerCaller1903(s,key));
      assert.equal(s.ap,2);
      assert.equal(g.answerCaller1903(s,"stand"),false);
      assert.ok(g.validateSavedState(s));
      assert.equal(g.validateSavedState({...s,flags:{...s.flags,callers:"invented"}}),false);
    }
    g.simulateBallot(s,vote);
    assert.equal(g.callers1903(s).length,0);
    assert.ok(g.validateSavedState(s));
    return s;
  }
  for(const veto of ["private","refuse"])sunday(veto);
  const patriarch=sunday("deliver","leave","secretum","sarto");
  assert.equal(patriarch.lastCounts.sarto,14);
  while(!patriarch.over&&patriarch.ballotNo<20)g.simulateBallot(patriarch,"sarto");
  assert.equal(patriarch.electedId,"sarto");
  assert.equal(patriarch.lastCounts.sarto,42);
  assert.ok(g.validateSavedState(patriarch));
  console.log("ok 1903 · Mathieu's visit brings Sarto to 14 on IV and the tiara on IX");
  const idle=sunday("deliver").lastCounts;
  for(const [choice,id] of [["stand","rampolla"],["leave","sarto"],["offer","serafino"]]){
    const s=sunday("deliver",choice);
    assert.ok(s.lastCounts[id]>idle[id]);
    console.log("ok 1903 · scrutiny IV",id,idle[id],s.lastCounts[id]);
  }
  if(study){
    for(const key of [null,"stand","leave","offer"]){
      const wins={};
      for(let i=0;i<20;i++){
        const s=sunday("deliver",key,"study-"+i);
        while(!s.over&&s.ballotNo<30)g.simulateBallot(s,"gotti");
        assert.ok(s.over);
        wins[s.electedId]=(wins[s.electedId]||0)+1;
      }
      console.log("1903",key||"no visitor",wins);
    }
  }
}

{
  const g=loadVariant("october-1978.html",function(){
    renderAll=()=>{};
    return {...OCTOBER_1978_ENGINE,inviteAtSupper,doRest,followSupper};
  });
  // Replay the historical start, then compare two answers at the same table.
  function hume(table,answer){
    g.initState("hume","outsider-127",{headless:true});
    const s=g.getState();
    for(const pair of [["Pastor","Bridge"],["English","Young"],["Elder","Curia"],["Curia","Curia"]]){
      for(const network of pair)assert.ok(g.workNetwork(network,"world","hume"));
      g.doRest();
      g.runBallot("benelli");
    }
    assert.ok(g.inviteAtSupper("hume",table));
    assert.ok(g.interview1978(answer));
    assert.ok(g.workNetwork("GlobalSouth","world","hume"));
    g.runBallot("benelli");
    assert.ok(g.followSupper("press"));
    assert.ok(g.workNetwork("Doctrine","world","hume"));
    assert.ok(g.promoteName1978("hume"));
    g.runBallot("benelli");
    assert.ok(g.validateSavedState(saved(s)));
    return s.lastCounts.hume;
  }
  assert.equal(hume("Curia","burden"),75);
  assert.equal(hume("America","burden"),73);
  assert.equal(hume("America","parish"),81);
  console.log("ok 1978 · Hume accepts and scrapes home, or makes a pastoral case");
  function supper(seed,choice,who="wojtyla"){
    g.initState("konig",seed,{headless:true});
    const s=g.getState();
    for(let i=0;i<4;i++)g.runBallot("benelli");
    assert.equal(g.thirdName1978(s),null);
    if(who)g.inviteAtSupper(who,"Curia");
    else g.runBallot("benelli");
    const event=g.thirdName1978(s);
    assert.ok(event&&event.caller!==event.id&&event.caller!==s.playerId);
    if(who)assert.equal(event.id,who);
    const remaining=s.ap;
    if(choice){
      assert.equal(g.interview1978("invalid"),false);
      assert.ok(g.interview1978(choice));
      assert.equal(g.interview1978(choice),false);
      assert.equal(s.ap,remaining-1);
      assert.ok(g.validateSavedState(saved(s)));
      const bad=saved(s);
      bad.flags.interview.caller=event.id;
      assert.equal(g.validateSavedState(bad),false);
    }
    g.runBallot("benelli");
    assert.ok(g.validateSavedState(saved(s)));
    return s;
  }
  assert.equal(supper("rome","burden").flags.interview.willing,false);
  assert.equal(supper("trial-7","burden").flags.interview.willing,true);
  assert.equal(supper("rome","burden","konig").flags.interview.willing,true);
  const spare=supper("rome","decline","konig");
  assert.equal(spare.flags.interview.willing,false);
  assert.equal(spare.player.withdrawn,false);
  const forgery=saved(spare);
  forgery.flags.interview.willing=true;
  assert.equal(g.validateSavedState(forgery),false);
  assert.equal(supper("rome","east",null).flags.interview.after,5);
  for(const choice of [null,"burden","parish","council","east","channels"]){
    const count=study?20:1;
    let votes=0,wins=0;
    for(let i=0;i<count;i++){
      const s=supper("study-"+i,choice);
      votes+=s.lastCounts.wojtyla||0;
      if(study){
        while(!s.over&&s.ballotNo<30)g.runBallot("benelli");
        assert.ok(s.over);
        wins+=+(s.electedId==="wojtyla");
      }
    }
    console.log("ok 1978 ·",choice||"no interview","Wojtyła on V",votes/count,study?"wins "+wins+"/"+count:"");
  }
}
