"use strict";
const G=require("../assets/1503-game"),assert=require("node:assert/strict");
function run(player,seed,mode,month,style,trace=false){
 const s=G.initState({player,seed,mode,month}),sep=month==="september",log=[];
 const target=style==="broker"?(sep?"francesco":"giuliano"):player;
 assert(G.sponsor(s,target));
 const record=(...t)=>{if(trace)log.push(t)};
 const visit=(circle,action)=>{
  const can=s.ids.filter(id=>G.cardinals[id].group===circle&&G.options(s,id).some(x=>x.key===action)&&id!==target);
  can.sort((a,b)=>Number(!!s.backers[a])-Number(!!s.backers[b])||s.trust[b]-s.trust[a]);
  if(can.length){assert(G.visit(s,can[0],action));record(can[0],action);return true}
 };
 for(let i=0;s.phase!=="end"&&i<75;i++){
  if(s.phase==="scene"){
   const picks=style==="broker"?(sep?[0,0,1,0]:[2,0,0,0]):(sep?[2,2,0,2]:[0,style==="terms"?0:1,2,2]);
   const path=G.current(s).options;
   const choice=[style==="seconds"&&G.secondNames(s)?3:picks[s.scene]??2,0,1,2].find(i=>path[i]&&path[i].cost<=s.money);
   record(path[choice].title);assert(G.resolve(s,choice));
  }else if(s.phase==="audience"){
   if(s.appeal){const choice=style==="pass"?"decline":"promise";record("reply",choice);assert(G.reply(s,choice))}
   if(style!=="pass"&&!(style==="skip"&&s.scene>=3)){
    const plan=style==="broker"?[["curia","pledge"],["france","pledge"],["spain","pledge"]]:
      (sep?[["spain","pledge"],["curia","pledge"],["italy","pledge"]]:[["curia","pledge"],["italy","pledge"],["spain","pledge"]]);
    const extras=sep?["curia","spain","italy","rome","france"]:["curia","italy","rome","spain","france"];
    let count=0;
    while(s.actions&&count++<5){
     if(style==="broker"&&G.options(s,G.roles[player].contact).some(o=>o.key==="plead")&&!s.backers[G.roles[player].contact]){
       const who=G.roles[player].contact;assert(G.visit(s,who,"plead"));record(who,"plead");continue
     }
     if(plan.some(([g,a])=>visit(g,a)))continue;
     if(!extras.some(g=>visit(g,"plead")))break;
    }
   }
   assert(G.finishVisits(s));
  }else if(s.phase==="ballot"){
    let paper=[...new Set([...(style==="broker"?[target]:style==="terms"?["amboise"]:[]),...s.promises.filter(p=>p.kind==="paper"&&!p.status).map(p=>p.id),"amboise","riario"])].filter(v=>v!==player).slice(0,Math.min(G.cap(s),style==="broker"?3:1));
    if(style==="seconds"&&s.rounds.length===1&&s.seconds)paper=s.seconds.men.slice();
    record("paper",paper);assert(G.vote(s,paper));record("counts",s.rounds.at(-1).counts)
  }else if(s.phase==="count")assert(G.next(s));else throw Error(s.phase);
 }
 assert.equal(s.phase,"end");assert(G.valid(s));
 return {year:month,mode,id:player,seed,style,win:s.winner,aim:G.ambition(s),rounds:s.rounds.length,peak:Math.max(...s.rounds.map(r=>r.counts[player]||0)),quota:G.goal(s),log,state:s};
}

module.exports={run};
if(require.main===module){
 const all=process.argv.includes("--all");
 const ids=["sforza","grimani","soderini","medici"];
 const seats={september:[2,4,4,4],october:[0,0,0,2]};
 for(const month of Object.keys(seats))for(const [ix,id] of ids.entries()){
  const trial=run(id,"choir-"+seats[month][ix],"open",month,"self");
  assert.equal(trial.win,id);
  for(const roll of trial.state.rounds){
   assert(!roll.roll[id].includes(id));
   assert.equal(roll.counts[id],Object.values(roll.roll).filter(p=>p.includes(id)).length);
  }
  assert(trial.state.rounds.at(-1).counts[id]>=trial.quota);
  if(all){
   const sample=Array.from({length:30},(_,i)=>run(id,"choir-"+i,"open",month,"self"));
   console.log(month,id,"elected in",sample.filter(r=>r.win===id).length,"of 30 starts");
  }
 }
 // The same September campaign is lost if you stop visiting after the first count.
 assert.notEqual(run("medici","choir-4","open","september","skip").win,"medici");
 const s=run("soderini","choir-4","open","october","terms").state;
 assert.equal(s.winner,"soderini");
 assert.deepEqual(s.rounds.map(r=>r.counts.soderini),[19,28]);
 assert(G.needsSettlement(s));
 const refused=G.clone(s);
 assert(G.settle(refused,"refuse")&&!G.ambition(refused)&&G.valid(refused));
 assert(G.settle(s,"honour")&&G.ambition(s)&&G.valid(s));
 assert(!G.settle(s,"refuse"));
 assert(!G.valid({...s,settlement:"forged"}));
 const noTerms=run("soderini","choir-0","open","october","self").state;
 assert(G.settle(noTerms,"honour")&&!G.ambition(noTerms));
 console.log("Both 1503 elections passed for all four households, including a divided first count and a papal audience.");
}
