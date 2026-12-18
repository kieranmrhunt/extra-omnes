// node tests/career-house.js
"use strict";
const B=require("../assets/borgia");
const assert=require("node:assert/strict");
const copy=s=>JSON.parse(JSON.stringify(s));
function check(s){
  const t=copy(s);
  assert(B.valid(t),[s.seed,s.stage,s.house?.year].join("/"));
  return t;
}
function bad(s,change){
  const t=check(s);
  change(t);
  assert.equal(B.valid(t),false);
}
function finish(s,opening){
  if(opening!==undefined)assert(B.open(s,opening));
  while(s.stage!=="verdict"){
    if(s.stage==="caller")assert(B.answer(s,true));
    assert(B.cast(s,s.focus==="borgia"?null:s.focus));
  }
  check(s);
}
function interval(s,options){
  assert(B.advance(s));
  for(const i of options){
    check(s);
    assert(B.decide(s,i));
  }
  check(s);
}

// A pact has political costs above and beyond the paid visit. The player's
// promise survives a reload. His own conduct and his guest's are independent.
{
  const s=B.create("pacts");
  assert.deepEqual(B.assessment(s,"prospero"),{regard:50,trust:50,debt:0,fear:10,viability:20});
  assert(B.open(s,0));
  assert(!B.canPact(s,"siena","siena"));
  assert(B.action(s,"prospero","siena","pact"));
  assert(!B.canPact(s,"fieschi","siena"));
  const broken=check(s);
  bad(s,t=>{t.house.pact.id="rouen"});
  bad(s,t=>{t.visited={}});
  assert(B.cast(broken,""));
  assert(B.cast(s,"siena"));
  assert.equal(s.house.pacts[0].kept,true);
  assert.equal(broken.house.pacts[0].kept,false);
  assert.equal(broken.house.alliances.prospero,"broken");
  assert.equal(B.assessment(s,"prospero").trust,66);
  assert.equal(B.assessment(broken,"prospero").trust,18);
  assert.equal(B.assessment(broken,"fieschi").trust,47);
  for(const t of [s,broken]){
    finish(t);
    interval(t,[0,0,1]);
    assert.equal(t.house.alliances.prospero,"retired");
    assert(!t.roll.includes("prospero"));
    assert.equal(t.house.mortgage,true);
    finish(t,1);
    assert(B.advance(t));
    assert(B.decide(t,0));
    assert.equal(t.house.accounts.at(-1).rate,(t.vc?120:45)-24);
    assert(B.decide(t,1));
    assert.equal(t.house.mortgage,false);
    assert.equal(t.house.accounts.at(-1).rate,t.vc?120:45);
    assert(B.decide(t,2));
    finish(t,2);
    interval(t,[2,2,0,0]);
    assert(t.roll.includes("colonna"));
    assert(!t.owed.colonna);
  }
  assert(B.assessment(s,"colonna").trust>B.assessment(broken,"colonna").trust);
}

// Recreate a version-one save before the household ledger was added. Do not
// collect the first six years again or invent earlier choices on upgrade.
{
  const s=B.create("legacy");
  finish(s,0);
  interval(s,[2,0,2]);
  delete s.house;
  const old=check(s), {money,rng}=old;
  B.upgrade(old);
  assert.equal(old.money,money);
  assert.equal(old.rng,rng);
  assert.equal(old.house.origin,1);
  assert.deepEqual(old.house.events,[]);
  assert.equal(B.assessment(old,"latino").regard,50+7*old.friends.latino);
  finish(old,0);
  interval(old,[1,0,0]);
  assert.equal(old.house.accounts[0].from,1464);
  assert.equal(old.house.events.length,3);
  assert.equal(old.owed.gonzaga,1468);
  assert.equal(old.house.offices.fees,1464);
  assert.equal(old.house.offices.exemption,1470);
  assert.equal(B.annual(old),(old.vc?120:45)+16+12);
  bad(old,t=>{t.house.kin.gandia=true});
  bad(old,t=>{t.house.events[0].balance++});
  bad(old,t=>{t.house.events=null});
  bad(old,t=>{t.house.events={some:4}});
  bad(old,t=>{t.house.politics.gonzaga.regard=101});
  bad(old,t=>{t.house.accounts[0].amount++});
  bad(old,t=>{t.house.offices.fiction=1464});
  bad(old,t=>{t.house.alliances.gonzaga="unknown"});
}

// The winner's interests alter the bills. A bankrupt household can always
// proceed, but attempting an unaffordable offer must change nothing.
{
  const grants=[];
  for(const seed of ["career-0","career-3"]){
    const s=B.create(seed);
    finish(s,2);
    assert(B.advance(s));
    const page=B.interlude(s);
    grants.push(page.options.map(o=>o.grant));
    s.money=0;
    const before=check(s);
    assert(!B.decide(s,1));
    assert.deepEqual(s,before);
    assert(B.decide(s,2));
    check(s);
  }
  assert.notDeepEqual(grants[0],grants[1]);
}

// The two Pedro Luises appear in different generations. No Medici child
// negotiates, and his household's help takes effect only when he joins.
{
  const s=B.create("career-0");
  finish(s,2);
  interval(s,[0,0,1]);
  finish(s,1);
  interval(s,[0,0,0]);
  finish(s,1);
  interval(s,[0,1,1,1]);
  assert.equal(s.owed.margarit,1473);
  assert.equal(s.owed.savelli,1482);
  assert(!s.house.kin.gandia);
  assert(!s.house.kin.cesare);
  assert(!s.house.kin.lucrezia);
  assert(!s.house.politics.medici);
  finish(s,0);
  interval(s,[0,1,0]);
  assert.equal(s.house.year,1491);
  assert(s.house.kin.gandia);
  assert(!s.house.politics.medici);
  assert(B.decide(s,1));
  assert(s.house.kin.cesare);
  assert(B.decide(s,2));
  assert(!s.house.kin.lucrezia&&s.house.doubleContract);
  assert(s.house.politics.medici.trust>50);
  assert.equal(s.house.events.length,15);
  for(const event of s.house.events)assert(B.archive(event).refs.length);
  assert.equal(typeof s.debts.sforza,"string");
  const legacy=check(s);
  finish(s,0);
  assert.equal(s.results.length,5);
  assert.equal(legacy.results.length,4);
  bad(s,t=>{t.house.step=1});
}
console.log("Borgia household passed · oaths, succession, legacy saves, accounts, kin and patronage");
