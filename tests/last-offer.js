"use strict";
const B=require("../assets/borgia");
const assert=require("node:assert/strict");
const clone=s=>JSON.parse(JSON.stringify(s));
let offers=0,elected=0,first,fees=0;
for(let n=0;n<32;n++){
  const state=B.create("last-"+n);
  for(let j=0;j<5;j++){
    const i=[0,1,2].find(i=>B.possible(state,i));
    assert(i==null?B.neutral(state):B.open(state,i));
    assert.deepEqual(B.lastOffers(state),[]);
    while(state.stage!=="verdict"){
      if(state.stage==="caller")assert(B.answer(state,true));
      assert(B.cast(state,state.focus==="borgia"?"":state.focus));
    }
    assert(B.valid(state));
    const last=state.results.at(-1);
    if(j===4)assert(!B.prices(state).some(o=>o.kind==="fees"));
    if(!last.winner&&B.lastOffers(state).length){
      if(!j&&!first)first=state.seed;
      offers++;
      const p=last.rounds.at(-1);
      const target=state.contenders.filter(x=>x!=="borgia").sort((a,b)=>p.counts[b]-p.counts[a])[0];
      const kind=B.lastOffers(state).at(-1).kind;
      const before=clone(state);
      assert(!B.compromise(state,"borgia",kind));
      assert(!B.compromise(state,target,"gift"));
      assert.deepEqual(state,before);
      const copy=clone(state),income=B.annual(state);
      assert(B.compromise(copy,target,kind));
      assert(B.compromise(state,target,kind));
      assert.deepEqual(state,copy);
      assert.deepEqual(state.rounds.slice(0,5),before.rounds);
      assert.equal(state.rounds.at(-1).roll.borgia,target);
      assert.equal(state.rounds.length,6);
      assert.equal(state.money,before.money-(kind==="cash"?450:0));
      assert.equal(B.annual(state),income-(kind==="fees"?16:0)+75*(state.vc-before.vc)+65*(state.abbey-before.abbey));
      if(kind==="fees")fees++;
      if(state.results.at(-1).winner)elected++;
      assert(B.valid(clone(state)));
      assert(!B.compromise(state,target,kind));
      assert.deepEqual(state,copy);
      delete copy.rounds[5].concession;
      assert(!B.valid(copy));
    }
    if(j===4)break;
    assert(B.advance(state));
    while(state.stage==="interlude"){
      const options=B.interlude(state).options;
      const idx=options.findIndex(o=>o.enabled&&o.title.includes("copying fees"));
      assert(B.decide(state,idx<0?options.findIndex(o=>o.enabled):idx));
      assert(B.valid(state));
    }
  }
}
assert(first&&elected&&elected<offers&&fees);
console.log("Borgia settlements passed",{first,offers,elected,fees});
