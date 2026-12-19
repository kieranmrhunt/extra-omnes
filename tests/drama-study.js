#!/usr/bin/env node
"use strict";
// Sample the same strategies on consecutive, unselected deals. Report the
// trajectories separately from deliberately chosen regression victories.
const {loadVariant}=require("./harness");
const {run}=require("./autumn-outsiders");
const modern=require("./modern-outsiders");
const assert=require("node:assert/strict");
const n=Number(process.argv[2]||20);
assert(Number.isInteger(n)&&n>0);
const seeds=Array.from({length:n},(_,i)=>"crossing-"+i);
function study(label,games){
 let leads=0,lateLoss=0,close=0,repeat=0,visits=0,tight=0,changes=0,unresolved=0,comebacks=0,secondLists=0;
 const examples=[];
 for(const {id,seed,counts,winner,threshold,doors,seconds} of games){
   assert(counts.length&&threshold>0);
   const players=counts.map(row=>row[id]||0);
   const top=counts.map(row=>Object.keys(row).filter(k=>row[k]===Math.max(...Object.values(row))));
   const first=top[0];
   if(!winner)unresolved++;
   if(seconds)secondLists++;
   if(winner===id&&!first.includes(id))comebacks++;
   if(first.length===1&&winner&&first[0]!==winner)changes++;
   if(top.slice(0,-1).some(row=>row.length===1&&row[0]===id)){
     leads++;
     if(winner&&winner!==id)lateLoss++;
   }
   if(winner&&winner!==id&&Math.max(...players)===threshold-1){
     close++;
     if(examples.length<2)examples.push([id,seed,players.join("/"),winner]);
   }
   if(winner&&counts.at(-1)[winner]===threshold)tight++;
   if(doors){
     const seen=new Set();
     for(const v of doors){
       const key=[v.id,v.key,v.for].join("/");
       visits++;
       if(seen.has(key))repeat++;
       seen.add(key);
     }
   }
 }
 console.log(JSON.stringify({label,played:games.length,changes,comebacks,secondLists,leads,lateLoss,close,tight,visits,repeat,unresolved,examples}));
}
for(const [month,style] of [["september","self"],["october","self"],["october","seconds"]]){
 const games=["medici","soderini","sforza","grimani"].flatMap(id=>seeds.map(seed=>{
   const {state,win,quota}=run(id,seed,"open",month,style);
   return {id,seed,counts:state.rounds.map(r=>r.counts),winner:win,threshold:quota,doors:state.visits,seconds:state.seconds};
 }));
 study(month+" "+style,games);
}
for(const {file,probe,sample} of modern){
 const api=loadVariant(file,probe);
 const games=sample.flatMap(id=>seeds.map(seed=>({id,seed,...api.play(id,seed)})));
 study(file,games);
}
