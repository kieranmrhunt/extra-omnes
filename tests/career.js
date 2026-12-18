// node tests/career.js
"use strict";
const assert = require("node:assert/strict");
const B = require("../assets/borgia");
const full = require("./harness").loadEngineWithoutDom("1492.html");
const clone = x => JSON.parse(JSON.stringify(x));
function seal(s) {
  const copy = clone(s);
  assert(B.valid(copy), "Bad seal at " + [s.seed,B.chapter(s).year,s.stage,s.rounds.length].join("/"));
  return copy;
}
function unchanged(s, action) {
  const before = clone(s);
  assert.equal(action(), false);
  assert.deepEqual(s,before);
}
function reject(s, adjust) {
  const bad = seal(s);
  adjust(bad);
  assert.equal(B.valid(bad), false);
}
function vote(s) {
  if (s.stage==="caller") assert(B.answer(s,true));
  assert(B.cast(s,s.focus==="borgia" ? "" : s.focus));
}
function finish(s) {
  while(s.stage!=="verdict")vote(s);
  seal(s);
}
function advance(s, branch=0) {
  const {index,money}=s;
  assert(B.advance(s));
  let count=0;
  while(s.stage==="interlude"){
    const snapshot=seal(s);
    const page=B.interlude(s);
    assert.deepEqual(B.interlude(snapshot),page);
    assert.equal(page.number,++count);
    assert.equal(page.year,s.house.year);
    for(const key of page.refs)assert(B.sources[key][1].startsWith("https://"));
    unchanged(s,()=>B.advance(s));
    unchanged(s,()=>B.decide(s,3));
    const choices=page.options.map((o,i)=>o.enabled?i:null).filter(i=>i!=null);
    assert(choices.length);
    const choice=choices[branch%choices.length];
    assert(B.decide(s,choice));
    assert(B.decide(snapshot,choice));
    assert.deepEqual(s,snapshot);
  }
  assert.equal(count,[3,3,4,5][index]);
  assert.equal(s.stage,"opening");
  assert.equal(s.index,index+1);
  const income=s.house.accounts.filter(a=>a.index===index).reduce((t,a)=>t+a.amount,0);
  const expenses=s.house.events.filter(e=>e.index===index).reduce((t,e)=>t+e.cost-e.grant,0);
  assert.equal(s.money,money+income-expenses);
  seal(s);
}

// A place for a clerk can buy one later pledge, without charging twice.
{
  const s=B.create("clerk");
  assert(B.open(s,0));
  unchanged(s,()=>B.open(s,1));
  unchanged(s,()=>B.action(s,"borgia","siena","favour"));
  unchanged(s,()=>B.action(s,"siena","siena","ask"));
  unchanged(s,()=>B.cast(s,"borgia"));
  unchanged(s,()=>B.cast(s,"carafa"));
  assert(B.action(s,"latino","siena","favour"));
  assert.equal(s.owed.latino,1458);
  const funds=s.money;
  unchanged(s,()=>B.action(s,"latino","siena","ask"));
  assert(B.action(s,"fieschi","siena","listen"));
  unchanged(s,()=>B.action(s,"isidore","siena","listen"));
  const copy=seal(s);
  finish(s);
  finish(copy);
  assert.deepEqual(s,copy);
  advance(s);
  assert.equal(s.house.accounts[0].rate,s.vc?120:45);
  assert.equal(s.results[0].money,funds);
  assert(B.open(s,0));
  const old=s.money;
  assert(B.action(s,"latino","pietro","ask"));
  assert.equal(s.money,old);
  assert.equal(s.instructions.latino,"pietro");
  assert(!s.owed.latino);
  vote(s);
  assert.equal(s.rounds[0].pledges.latino,"pietro");
  if(s.stage==="canvass")assert(!s.instructions.latino);
}

// If elected, Bessarion cannot attend again or collect his personal debt.
// Otherwise he waits for the next election and only charges one hour.
for (const i of [0,3]) {
  const s=B.create("career-"+i);
  assert(B.open(s,2));
  finish(s);
  advance(s);
  const gone=s.results[0].winner==="bessarion";
  assert.equal(gone,i===0);
  assert.equal(B.possible(s,2),!gone);
  assert.equal(s.roll.includes("bessarion"),!gone);
  if(gone)unchanged(s,()=>B.open(s,2));
  assert(B.open(s,1));
  if(gone) {
    assert.equal(s.stage,"canvass");
    assert(!s.debts.bessarion);
  } else {
    assert.equal(s.caller,"bessarion");
    const refused=seal(s);
    unchanged(s,()=>B.cast(s,"ammannati"));
    assert(B.answer(s,true));
    assert(B.answer(refused,false));
    assert.equal(s.hours,1);
    assert.equal(refused.hours,2);
    assert(s.friends.bessarion>refused.friends.bessarion);
    unchanged(s,()=>B.answer(s,true));
  }
}

// Four completed chapters, a real 1492 opening, and a full-length election.
{
  const c=B.create("career-0");
  for(const i of [2,1,1,0]){
    assert(B.open(c,i));
    finish(c);
    advance(c);
  }
  assert(c.vc && c.abbey);
  assert.equal(c.debts.giuliano,"giuliano");
  const s=full.initState("borgia",c.seed);
  assert(full.applyCareerStart(s,seal(c)));
  assert(s.assetsLeft.some(a=>a.id==="subiaco"));
  assert.equal(s.cash,25000+c.money);
  assert.equal(s.flags.debts.giuliano,"giuliano");
  const short=seal(c);
  assert(B.open(short,2));
  assert(!short.contenders.includes("borgia"));
  finish(short);
  assert.notEqual(short.results[4].winner,"borgia");
  const played=full.runHeadless(c.seed,"borgia");
  const convert=id=>({piccolomini:"francesco",cibo:"cibo2",dellaporta:"porta"})[id]||id;
  const rounds=played.scrutinies.map(p=>{
    const roll=Object.fromEntries(Object.entries(p.votes).map(([id,picks])=>[convert(id),picks.map(convert)]));
    for(const a of p.accessions)roll[convert(a.from)].push(convert(a.to));
    const counts=Object.fromEntries(Object.entries(p.final).map(([id,n])=>[convert(id),n]));
    return {roll,counts,threshold:p.threshold};
  });
  c.results.push({year:1492,long:true,choice:"Played the full election",winner:convert(played.electedId),
    broker:false,money:played.cash,vc:c.vc,abbey:c.abbey,rounds});
  c.stage="verdict";
  seal(c);
  reject(c,x=>{x.results[4].rounds[0].roll.borgia=["stranger"]});
}

// A previous pope, a lost office and a depleted purse cannot block either
// version of 1492. This path is obtained entirely from ordinary decisions.
{
  const c=B.create("counter-7");
  for(const i of [0,1,1,2]){
    assert(B.open(c,i));
    finish(c);
    advance(c);
  }
  assert.equal(c.vc,false);
  assert.equal(c.results[3].winner,"carafa");
  assert(!c.roll.includes("carafa"));
  const game=full.initState("borgia",c.seed);
  assert(full.applyCareerStart(game,seal(c)));
  assert.equal(game.flags.priorPope,"carafa");
  assert(!game.initialElectors.includes("carafa"));
  assert(!game.giftsLeft.some(g=>g.id==="vc"));
  assert(!game.assetsLeft.some(a=>a.id==="subiaco"));
  for(const k of Object.keys(B.axes)){
    assert.equal(game.flags.oldCollege.piccolomini[k],c.house.politics.francesco[k]);
  }
  assert(B.neutral(c));
  finish(c);
  assert.notEqual(c.results[4].winner,"carafa");
}

// Every checkpoint should reload. Count ballots independently of the game.
const wins=B.chapters.map(()=>new Set());
let refusals=0, obligations=0, papers=0;
for(let n=0;n<36;n++){
  const s=B.create("canvass-"+n);
  for(let index=0;index<5;index++){
    const c=B.chapter(s);
    seal(s);
    assert.equal(c.year,[1458,1464,1471,1484,1492][index]);
    assert(s.roll.every(v=>!s.results.some(r=>r.winner===v)));
    const options=[0,1,2].filter(i=>B.possible(s,i));
    assert(options.length?B.open(s,options[n%options.length]):B.neutral(s));
    while(s.stage!=="verdict"){
      seal(s);
      if(s.stage==="caller"){
        obligations++;
        assert(s.contenders.includes(s.debts[s.caller]));
        assert(B.answer(s,n%2===0));
      }
      for(const voter of s.roll){
        if(!s.hours)break;
        const kind=["listen","speak","ask","favour"][(n+s.rounds.length+s.hours)%4];
        if(B.action(s,voter,s.focus,kind))seal(s);
      }
      vote(s);
      const p=s.rounds.at(-1);
      papers++;
      assert.equal(p.threshold,Math.ceil(2*s.roll.length/3));
      for(const id of s.contenders)assert.equal(p.counts[id],Object.values(p.roll).filter(v=>v===id).length);
      for(const voter of s.roll)assert.notEqual(p.roll[voter],voter);
      for(const [v,id] of Object.entries(p.pledges))if(p.roll[v]!==id)refusals++;
    }
    const result=s.results[index];
    wins[index].add(result.winner);
    seal(s);
    if(index<4)advance(s,n+index);
  }
  assert(Number.isFinite(B.score(s)));
  reject(s,x=>x.results[0].rounds[0].counts.rouen++);
  reject(s,x=>x.results[0].rounds[0].roll.latino="latino");
  reject(s,x=>x.results[1].winner="not-an-elector");
  reject(s,x=>x.results[1].rounds=null);
  reject(s,x=>x.roll.pop());
  reject(s,x=>x.contenders.length=0);
  reject(s,x=>x.debts.unknown={id:"carafa",due:7});
  reject(s,x=>x.friends.sforza=99);
}
assert(wins.every(w=>w.size>=2));
assert(obligations>0 && refusals>0);
console.log("Campaign passed · 36 careers,",papers,"papers,",obligations,"old debts,",refusals,"broken pledges");
