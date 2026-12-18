"use strict";

const assert = require("node:assert/strict");
const {loadVariant} = require("./harness");
const study = process.argv.includes("--study");

// These are paired policy checks, not estimates of a human player's chances.
{
  const g = loadVariant("venice-1800.html");
  const opening = () => {
    g.initState("bellisomi","venice-audit-0",{headless:true});
    g.conductBallot("chiaramonti");
    return g.getState();
  };
  for (const choice of ["forbearance", "conditions", "expose", "courier"]) {
    const s = opening();
    assert.ok(g.resolveHerzanTreatment(s,choice));
    assert.equal(s.ap,2);
    const before = JSON.stringify(s);
    for (const repeat of ["forbearance","conditions","expose","courier","proceed","neutrals"]) {
      assert.equal(g.resolveHerzanTreatment(s,repeat),false);
      assert.equal(JSON.stringify(s),before);
    }
  }
  for (const reply of ["proceed","neutrals"]) {
    const s = opening();
    g.resolveHerzanTreatment(s,"courier");
    const save = () => JSON.parse(JSON.stringify({...s,rngState:s.rng.state}));
    assert.ok(g.validateVeniceSave(save()));
    const bad = save();
    bad.flags.herzanTerms.reply = reply;
    assert.equal(g.validateVeniceSave(bad),false);
    g.conductBallot("chiaramonti");
    assert.ok(g.resolveHerzanTreatment(s,reply));
    assert.equal(!!s.flags.herzanForbearance,reply==="proceed");
    assert.equal(g.resolveHerzanTreatment(s,"proceed"),false);
    assert.equal(g.resolveHerzanTreatment(s,"forbearance"),false);
    assert.ok(g.validateVeniceSave(save()));
  }
  console.log("ok 1800 · one proposal, courier, two replies and save validation");
  if(study){
    for(const asks of [0,1,3]){
      let wins=0;
      for(let i=0;i<24;i++){
        g.initState("bellisomi","venice-audit-"+i,{headless:true});
        const s=g.getState();
        while(!s.over&&s.ballotNo<30){
          if(s.ballotNo===1)for(let n=0;n<asks;n++)g.resolveHerzanTreatment(s,"forbearance");
          g.conductBallot("chiaramonti");
        }
        assert.ok(s.over);
        wins+=+(s.electedId==="bellisomi");
      }
      console.log("1800 ·",asks,"requests, Bellisomi elected",wins+"/24");
    }
  }
}

{
  const g = loadVariant("october-1978.html");
  for (const who of ["siri","benelli","wojtyla"]) {
    const vote = who==="benelli"?"siri":"benelli";
    let elected=0;
    const count=study?20:1;
    for(let i=0;i<count;i++){
      g.initState(who,"study-"+i,{headless:true});
      const s = g.getState();
      while(!s.over&&s.ballotNo<30)g.runBallot(vote);
      assert.ok(s.over);
      assert.ok(s.history.every(b=>b.roll[who]===vote));
      assert.ok((s.history[0].counts[who]||0)<75);
      elected+=+(s.electedId===who);
    }
    if(study)assert.ok(elected<count,who+" always elected without canvassing");
    console.log("ok 1978 ·",who,"elected without canvassing",elected+"/"+count);
  }
  loadVariant("october-1978.html",function(){
    initState("siri","study-0",{headless:true});
    if(objectiveAchievedForState(S,"wojtyla"))throw Error("Unassisted doctrinal ally");
    S.flags.supper={id:"wojtyla"};
    if(!objectiveAchievedForState(S,"wojtyla"))throw Error("Missed support at supper");
    initState("wojtyla","study-0",{headless:true});
    S.ballotNo=4;
    if(objectiveAchievedForState(S,"wojtyla"))throw Error("Premature win");
    S.ballotNo=5;
    if(!objectiveAchievedForState(S,"wojtyla"))throw Error("Discreet win lost");
    promoteName1978("wojtyla");
    if(objectiveAchievedForState(S,"wojtyla"))throw Error("Self-promotion ignored");
  });
}

loadVariant("may-2025.html",function(){
  function check(ok,msg){if(!ok)throw Error(msg)}
  newGame("dolan","short");
  startDay();
  const known=G.met.reduce((a,b)=>a+b,0);
  check(startOnSeventh()&&G.day===15&&G.marks.lateEntry,"Short opening");
  check(!startOnSeventh()&&G.met.reduce((a,b)=>a+b,0)===known+2,"Repeated introductions");
  check(!Object.keys(G.advocacy).length,"Free canvassing");
  loadCode(saveCode());
  check(G.marks.lateEntry&&peaceHTML(G).includes("Two introductions"),"Opening lost");
  for(const [event,kind] of [[EVENTS_ACT1[0],"Official"],[EVENTS_CONCLAVE.simcard,"Reported"],[EVENTS_CONCLAVE.erdoreads,"Modelled"]]){
    const source=evidenceFor(event);
    check(source.kind===kind&&cardHTML(event).includes(kind),"Event attribution");
    if(kind!=="Modelled")check(!!source.url,"Missing source");
  }
  for(const reply of [0,1]){
    newGame("dolan","peace");
    startDay();
    while(G.day<13)endDay();
    check(peaceVisit("peace",0)&&G.slot===1&&!peaceVisit("peace",1),"First meeting");
    check(!peaceVisit("peaceReply",reply),"Premature reply");
    endDay();
    loadCode(saveCode());
    check(peaceVisit("peaceReply",reply)&&G.slot===1,"Follow up lost");
    check(!peaceVisit("peaceReply",1-reply)&&validateSavedState(serializeGame()),"Second reward");
  }
  newGame("dolan","audience");
  startDay();
  const p=G.byKey.parolin.ix;
  check(actAdvance(p),"No first audience");
  const seen=G.audiences.parolin.slice();
  loadCode(saveCode());
  const before=JSON.stringify(serializeGame());
  check(!actAdvance(p)&&JSON.stringify(serializeGame())===before,"Repeat charged or rewarded");
  const other=G.electors.find(e=>!G.met[e.ix]&&e.ix!==p).ix;
  actSeek(other);
  const first=G.C[seen[0]*N+p];
  check(actAdvance(p)&&G.audiences.parolin.length===seen.length+1&&G.C[seen[0]*N+p]===first,"Old listeners credited twice");
  const forged=serializeGame();
  forged.audiences.parolin.push(seen[0]);
  check(!validateSavedState(forged),"Duplicate audience on restore");
  console.log("ok 2025 · short opening, evidence, linked visits and new audiences");
});

if(study){
  const run=loadVariant("may-2025.html",function(){
    return (i,ask)=>{
      newGame("dolan","audit-25-"+i);
      startDay();
      while(G.phase==="act1"){
        if(G.day%2===1)while(G.slot<G.slots)actCoffee();
        else if(ask&&G.slots)actAdvance(G.byKey.parolin.ix);
        endDay();
      }
      G.eve1Asked=true;G.eve1Skipped=false;
      for(let k=0;!G.over&&k<100;k++){
        if(G.awaitAccept){acceptElection(true,popeNameFor(G.electors[G.player]));continue}
        if(G.session==="pause"){resumeAfterPause();continue}
        if(G.session==="lunch"){G.session="pm";G.slots=1;G.slot=0;continue}
        if(G.session==="dinner"){advanceConclaveDay();continue}
        runScrutiny(G.byKey.parolin.ix);
        if(G.electedIx!=null||G.pauseDue!=null||sessionBallotsLeft()<=0)endSession();
      }
      if(!G.over)throw Error("Unresolved 2025");
      return G.electors[G.pope].key;
    };
  });
  for(const ask of [false,true]){
    const wins=Array.from({length:12},(_,i)=>run(i,ask)).filter(w=>w==="parolin").length;
    console.log("2025 ·",ask?"coffee and advocacy":"coffee alone","Parolin elected",wins+"/12");
  }
}
