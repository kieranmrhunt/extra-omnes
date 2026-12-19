"use strict";
const {loadVariant}=require("./harness");
const assert=require("node:assert/strict");
// A favourable opening for each elector. The search only chooses the seed,
// never changes state. Each victory has to come from a legal count.
const api=loadVariant("may-2025.html",function(){
  renderAll=()=>{}; // suppress rendering on the fake DOM
  function run(who,seed,ask=true,save=false){
    function check(b,label){if(!b)throw Error(who+" "+seed+" "+label)}
    newGame(who,seed,"open");
    startDay();
    // Start with a real connection, then look for colleagues outside his
    // region who will disagree with each other. Ask a new caller if alone.
    const me=G.electors[G.player];
    const ties=G.electors.filter(e=>commonPast(me,e));
    const options=witnesses(G);
    const friends=(ties.length?ties:[hostFor(G,2)]).sort((a,b)=>
      Number(CONSISTORY_OF[b.key]===CONSISTORY_OF[who])-Number(CONSISTORY_OF[a.key]===CONSISTORY_OF[who])||
      Number(b.tags.some(t=>me.tags.includes(t)))-Number(a.tags.some(t=>me.tags.includes(t)))||a.ix-b.ix);
    let plan;
    find:for(const friend of friends)for(const first of options.filter(o=>o.ix===friend.ix)){
      for(const second of options){
        const other=G.electors[second.ix];
        if(other.bloc===friend.bloc||first.topic===second.topic)continue;
        for(const third of options){
          const last=G.electors[third.ix];
          if(last.bloc===friend.bloc||last.bloc===other.bloc||[first.topic,second.topic].includes(third.topic))continue;
          const views=[friend.lean,other.lean,last.lean];
          if(Math.max(...views)-Math.min(...views)>=1.6){plan=[first,second,third];break find}
        }
      }
    }
    if(who==="dolan")plan=["parolin","eijk","tagle"].map((key,i)=>({ix:G.byKey[key].ix,topic:["dip","lit","soc"][i]}));
    const hosts=plan.map(o=>G.electors[o.ix].key);
    const topics=plan.map(o=>o.topic);
    const paper=who==="radcliffe"?"dolan":"radcliffe";
    while(G.phase==="act1"){
      const scene=DAYS[G.day-1].scene;
      while(G.slot<G.slots){
        let before=G.slot;
        const k=G.accounts.length;
        if(!ties.length&&visitor(G)&&G.day===2)answerVisit(2);
        else if(k<3&&scene==="gc"){
          const ix=G.byKey[hosts[k]].ix;
          if(!G.interventions[topics[k]])actIntervene(topics[k]);
          else if(G.trust[ix]<1.8)actSeek(ix);
          else check(introduce(ix,topics[k]),"introduction");
        }else if(scene==="free"&&pressAvailable(G)){
          check(actInterview()&&!actInterview(),"repeated interview");
        }
        else if(scene==="gc"&&G.electors[G.player].tags.some(t=>!(G.interventions[t]>=.8))){
          actIntervene(G.electors[G.player].tags.find(t=>!(G.interventions[t]>=.8)));
        }else if(G.ambition>=2)actPray();
        else actCoffee();
        check(G.slot===before+1,"action charge");
      }
      doAction(scene==="seal"?"enter":"endday");
    }
    check(G.accounts.length===3&&broadHearing(G),"three witnesses");
    check(G.accounts.some(a=>knownWitness(G,G.electors[a.ix])),"no personal connection");
    if(save)loadCode(saveCode());
    // Same show of hands as the first-evening button, followed by the usual schedule.
    doAction("votenow");
    if(G.eve1Skipped)doAction("todinner");
    for(let k=0;!G.over&&k<120;k++){
      if(G.awaitAccept){acceptElection(true,"Francis II");continue}
      if(G.session==="pause"){resumeAfterPause();continue}
      if(G.session==="lunch"){doAction("toafternoon");continue}
      if(G.session==="dinner"){
        if(ask&&!G.hearing){
          check(shareAccounts(G.byKey[hosts[0]].ix),"supper");
          check(!shareAccounts(G.byKey[hosts[1]].ix),"duplicate supper");
          if(save)loadCode(saveCode());
        }
        doAction("tonight");continue;
      }
      let v=G.byKey[paper].ix;
      if(G.runoff)v=[G.runoff.a,G.runoff.b].includes(G.player)?null:G.runoff.a;
      runScrutiny(v);
      if(G.electedIx!=null||G.pauseDue!=null||sessionBallotsLeft()<=0)endSession();
    }
    check(G.over,"no result");
    const valid=G.ballots.filter(b=>!b.void);
    check(valid.at(-1).counts[G.pope]>=valid.at(-1).threshold,"illegal winner");
    return {who,seed,hosts,topics,winner:G.electors[G.pope].key,counts:valid.map(b=>b.counts[G.player]),listeners:G.hearing?.listeners};
  }
  function limits(){
    newGame("dolan","questions","historical");
    startDay();
    const repeat=(action,expected)=>{
      const before=G.slot;
      action();
      if(G.slot!==before+expected)throw Error("Unexpected action cost, day "+G.day);
    };
    repeat(()=>actIntervene("dip"),1);
    repeat(()=>actIntervene("dip"),1);
    repeat(()=>actIntervene("dip"),0);
    if(canIntroduce(G)||introduce(G.byKey.parolin.ix,"dip"))throw Error("Historical witnesses");
    while(G.day<9)endDay();
    repeat(actInterview,1);
    loadCode(saveCode());
    repeat(actInterview,0);
    endDay();
    repeat(()=>actIntervene("soc"),1);
    while(G.day<12)endDay();
    repeat(actInterview,1);
    repeat(actInterview,0);
    if(!G.press.follow)throw Error("Sunday interview");
    newGame("dolan","short","open");
    startDay();
    startOnSeventh();
    doAction("enter");
    doAction("votemorn");
    if(G.eve1Skipped)doAction("todinner");
    else{runScrutiny(G.byKey.radcliffe.ix);endSession()}
    const a=witnesses(G).find(w=>w.ready);
    if(!a||!introduce(a.ix,a.topic)||introduce(a.ix,a.topic))throw Error("7 May guest");
    loadCode(saveCode());
    if(!G.open||G.accounts.length!==1)throw Error("Lost 7 May invitation");
  }
  return {run,limits,keys:ELECTORS.map(c=>c.key),favourable(who){
    let out=[];
    for(let i=0;i<500;i++){
      const seed="aula-"+i;
      out.push({seed,mood:keyedUnit(seed,"outside-candidate|"+who)});
    }
    return out.sort((a,b)=>b.mood-a.mood).slice(0,10).map(o=>o.seed);
  }};
});
module.exports=api;
if(require.main===module){
  if(process.argv.includes("--study")){
    for(const who of ["sarah","bychok","tagle","radcliffe","dolan","brenes"]){
      const sample=Array.from({length:20},(_,i)=>api.run(who,"choir-"+i));
      const wins=sample.filter(game=>game.winner===who);
      const lost=sample.filter(game=>game.winner!==who);
      console.log(who,wins.length+" wins in 20 attempts. Best losing count",Math.max(0,...lost.flatMap(r=>r.counts)));
    }
    return;
  }
  const all=process.argv.includes("--all");
  const players=all?api.keys:["sarah","dolan","bychok","brenes"];
  api.limits();
  const replay=api.run("dolan","aula-267",true,true);
  assert.equal(replay.winner,"dolan");
  assert.deepEqual(Array.from(replay.counts),[0,7,37,85,111]);
  const quiet=api.run("dolan","aula-267",false);
  assert.equal(quiet.winner,"parolin");
  assert.deepEqual(Array.from(quiet.counts),[0,0,0,0]);
  const failed=[];
  for(const who of players){
    let result;
    for(const seed of api.favourable(who)){
      result=api.run(who,seed);
      if(result.winner===who)break;
    }
    if(result.winner!==who)failed.push(result);
    if(!all)console.log(who,result.seed,result.counts.join("/"));
  }
  console.log("May 2025",players.length-failed.length,"of",players.length,"elected",JSON.stringify(failed));
  assert.equal(failed.length,0);
}
