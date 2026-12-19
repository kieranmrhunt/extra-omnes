#!/usr/bin/env node
"use strict";
const {loadVariant}=require("./harness");
const assert=require("node:assert/strict");
const a=loadVariant("accession-1458.html");
function floor(walk){
  const s=a.morning1458();
  assert.equal(s.accession.count,9);
  assert.equal(s.accession.phase,"live");
  if(walk)a.stageAccessionChoice(s,{act:"walk"});
  for(let i=0;i<80&&!s.over;i++){
    if(s.pending)a.resolveDecision(s,a.autoChoiceFor(s));
    else if(s.accession.phase==="live")a.stepAccession(s);
    else a.beginScrutiny(s,["estouteville"]);
  }
  assert(s.over);
  return s.electedId;
}
assert.equal(floor(false),"piccolomini");
assert.equal(floor(true),"estouteville");
const may=loadVariant("may-2025.html",function(){
  renderAll=()=>{};
  function quiet(who,seed,how=2,yes=true,save=false){
  newGame(who,seed,"open");startDay();
  const hosts=[];let buttons=0,manual=0;
  while(G.phase==="act1"){
    if(G.day===DAYS.length){doAction("enter");break}
    const v=visitor(G);
    if(v){hosts.push(v.key);if(!answerVisit(how===2?[2,0,2,1][hosts.length-1]:how)||answerVisit(how))throw Error("repeat invitation");buttons++;continue}
    if(!hasDiaryBusiness(G)){runDiary();buttons++}
    else{manual++;endDay()}
  }
  doAction("votenow");
  if(G.eve1Skipped)doAction("todinner");
  let offered=false;
  for(let k=0;!G.over&&k<120;k++){
    if(G.awaitAccept){acceptElection(true,"Francis II");continue}
    if(G.session==="pause"){resumeAfterPause();continue}
    if(G.session==="lunch"){doAction("toafternoon");continue}
    if(G.session==="dinner"){
      if(quietHost(G)){
        offered=true;
        if(!quietReply(yes)||quietReply(yes))throw Error("offer reused");
        if(save)loadCode(saveCode());
      }
      doAction("tonight");continue
    }
    const paper=G.runoff?([G.runoff.a,G.runoff.b].includes(G.player)?null:G.runoff.a):G.byKey[who==="radcliffe"?"tagle":"radcliffe"].ix;
    runScrutiny(paper);
    if(G.electedIx!=null||G.pauseDue!=null||sessionBallotsLeft()<=0)endSession();
  }
  if(!G.over)throw Error("untallied");
  return {who,seed,winner:G.electors[G.pope].key,hosts,offered,buttons,manual,tally:G.ballots.filter(b=>!b.void).map(b=>b.counts[G.player])};
}
  function testDates(){
    function verify(x,detail){if(!x)throw Error(detail)}
    verify(Object.keys(CONSISTORY_OF).length===N&&ELECTORS.every(e=>CONSISTORY_OF[e.key]),"missing consistory");
    for(const body of APPOINTMENTS)verify(body.ids.every(id=>CONSISTORY_OF[id]),body.title);
    for(const e of ELECTORS){
      const s=newGame(e.key,"one","open");
      const hosts=Object.keys(INVITATIONS).map(d=>hostFor(s,+d));
      verify(!hosts.includes(s.electors[s.player])&&new Set(hosts).size===4,"duplicated invitation");
    }
    newGame("ambongo","agenda","open");startDay();
    verify(runDiary()&&G.day===2&&G.slot===0,"diary overran invitation");
    const host=visitor(G);
    verify(commonPast(G.electors[G.player],host).includes("Council of Cardinals"),"lost Council");
    const before=saveCode();
    verify(!runDiary()&&before===saveCode(),"unanswered invitation");
    verify(answerVisit(0)&&G.slot===1&&!answerVisit(0),"repeat invitation");
    const first=G.sal.syn;
    loadCode(before);
    verify(answerVisit(1)&&G.sal.syn<first,"opposed policies identical");
    loadCode(before);
    verify(answerVisit(2),"introduction");
    loadCode(saveCode());
    while(G.day<6)endDay();
    verify(!answerVisit(2)&&answerVisit(3)&&G.slot===0,"repeat introduction");
  }
  function lunch(id){
    lunchMoment();
    loadCode(saveCode());
    if(G.session!=="lunch"||!negotiateLunch(G.byKey[id].ix,"question"))throw Error("lunch");
    doAction("toafternoon");
    for(let i=0;i<2&&!G.over;i++){
      runScrutiny(G.byKey.prevost.ix);
      if(G.electedIx!=null||!sessionBallotsLeft())endSession();
    }
    return !!G.lunchTable.answer&&G.pope===G.lunchTable.target;
  }
  return {quiet,testDates,lunch};
});
may.testDates();
assert(may.lunch("roche"));
assert(!may.lunch("tagle"));
const win=may.quiet("radcliffe","rest-9",2,true,true);
const declined=may.quiet("radcliffe","rest-9",2,false,true);
assert.equal(win.winner,"radcliffe");
assert.notEqual(declined.winner,"radcliffe");
assert.deepEqual(Array.from(win.tally),[11,59,107]);
assert.deepEqual(Array.from(win.hosts),Array.from(declined.hosts));
console.log("1458 split at nine, 133 invitation lists, diary stops, policy trade-offs, a quiet candidacy and two lunch tables passed.");
if(process.argv.includes("--study")){
  for(const id of ["radcliffe","dolan","david","puljic","ambongo","arborelius"]){
    const games=Array.from({length:20},(_,i)=>may.quiet(id,"rest-"+i));
    console.log(id,"20 starts",games.filter(r=>r.offered).length,"offers",games.filter(r=>r.winner===id).length,"wins");
  }
}
