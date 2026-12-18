#!/usr/bin/env node
"use strict";
const assert=require("node:assert/strict");
const game=require("../assets/1503-game.js");
const {initState,valid,resolve,reply,visit,finishVisits,vote,next,october,goal,sponsor,clone}=game;
const month="october";

function unchanged(s,fn){
    const prior=clone(s);
    assert.equal(fn(),false);
    assert.deepEqual(s,prior);
}
function scene(s,choice,visitFn){
    assert.equal(s.phase,"scene");
    assert.ok(resolve(s,choice));assert.ok(valid(s));
    if(visitFn)visitFn();
    assert.ok(finishVisits(s));assert.ok(valid(s));
}
function firstBallot(s){
    scene(s,0,()=>{
        assert.ok(visit(s,"sanseverino","pledge"));
        unchanged(s,()=>visit(s,"sanseverino","ask"));
        assert.ok(visit(s,"castro","ask"));
        assert.ok(s.intelligence.castro.tip);
        unchanged(s,()=>visit(s,"serra","ask"));
    });
    scene(s,0,()=>{assert.ok(reply(s,"promise"));unchanged(s,()=>reply(s,"pay"));});
    scene(s,0);
    assert.equal(s.phase,"ballot");
    assert.ok(s.pacts.limit);
}
function verify(s) {
    assert.ok(valid(s));
    assert.equal(s.phase,"end");
    for(const [i,r] of s.rounds.entries()){
        assert.equal(r.threshold,goal(s));
        const tally={},firsts={};
        for(const voter of s.ids){
            const ballot=r.roll[voter];
            assert.ok(!ballot.includes(voter));
            assert.ok(ballot.length>0&&ballot.length<=game.cap(s));
            assert.equal(ballot.length,new Set(ballot).size);
            ballot.forEach(id=>{assert.ok(s.ids.includes(id));tally[id]=(tally[id]||0)+1;});
            firsts[ballot[0]]=(firsts[ballot[0]]||0)+1;
        }
        assert.deepEqual(tally,r.counts);assert.deepEqual(firsts,r.firsts);
        const qualified=Object.keys(tally).filter(id=>tally[id]>=r.threshold);
        const elected=qualified.length===1?qualified[0]:null;
        assert.equal(elected,i===s.rounds.length-1?s.winner:null);
    }
}
{
    const a=initState(),b=initState({month});
    assert.equal(a.ids.length,37);assert.equal(goal(a),25);
    assert.equal(b.ids.length,38);assert.equal(goal(b),26);
    assert.deepEqual(a.ids.filter(id=>!b.ids.includes(id)),["francesco"]);
    assert.deepEqual(b.ids.filter(id=>!a.ids.includes(id)),["isvalies","este"]);
    assert.equal(game.available(b,"este"),false);assert.equal(game.available(b,"isvalies"),false);
    scene(b,2);assert.ok(game.available(b,"isvalies"));assert.equal(game.available(b,"este"),false);
    scene(b,0);assert.ok(game.available(b,"este"));
    assert.equal(game.cap(a),5);assert.equal(game.cap(b),3);
    assert.ok(!a.ids.includes("borgia"));
    const roster=game.sandbox(month).roster;
    assert.equal(roster.filter(c=>c.playable).length,4);
    assert.ok(roster.every(c=>c.name&&c.faction));
    assert.equal(game.sandbox(month).historicalWinner,"giuliano");
}
{
    const s=initState({seed:"1503"});
    firstBallot(s);
    const before=clone(s);
    for(const invalid of [null,[],["sforza"],["este"],["amboise","amboise"],s.ids.slice(0,6),["constructor"]])
        unchanged(s,()=>vote(s,invalid));
    assert.ok(vote(s,["amboise","pallavicini"]));
    assert.equal(s.winner,null);assert.equal(s.rounds.length,1);
    assert.equal(s.promises[0].status,"kept");
    const exact=clone(before);vote(exact,["amboise","pallavicini"]);assert.deepEqual(s,exact);
    const broken=clone(before);vote(broken,["carafa"]);assert.equal(broken.promises[0].status,"broken");
    assert.ok(broken.trust.amboise<s.trust.amboise);
    const hidden=clone(before);hidden.secret=true;vote(hidden,["carafa"]);
    assert.deepEqual(Object.keys(hidden.rounds[0].roll),["sforza"]);
    assert.deepEqual(hidden.trust,before.trust);
    assert.equal(hidden.promises[0].status,"broken");
    assert.ok(valid(hidden));
    assert.ok(next(s));scene(s,0);assert.ok(vote(s,["francesco","amboise"]));next(s);
    assert.equal(s.winner,"francesco");assert.ok(game.ambition(s));verify(s);
    assert.equal(s.promises.find(p=>p.kind==="italy").status,"due");
    const t=october(s);assert.ok(valid(t));
    assert.equal(t.seed,s.seed);assert.ok(t.carried);assert.equal(t.pacts.limit,true);
    assert.ok(t.carried.allies.includes("sanseverino"));
    assert.equal(t.money,s.money+300);
    scene(t,2,()=>{
        assert.equal(t.appeal.old,true);
        const refused=clone(t);reply(refused,"decline");
        assert.equal(refused.carried.promises[1].status,"broken");
        assert.ok(reply(t,"pay"));assert.ok(t.trust.sanseverino>refused.trust.sanseverino);
        assert.equal(t.carried.promises[1].status,"kept");
    });
    scene(t,0);scene(t,0);scene(t,0);
    unchanged(t,()=>vote(t,["giuliano","amboise","carafa","costa"]));
    vote(t,["giuliano","amboise"]);next(t);verify(t);
    assert.equal(t.winner,"giuliano");assert.ok(game.ambition(t));
    assert.equal(s.promises[1].status,"due","Continuing must not overwrite September");
    assert.throws(()=>october(t));
    const invalid=clone(t);invalid.rounds[0].counts.giuliano++;assert.equal(valid(invalid),false);
    const forge=clone(s);forge.rounds[1].roll.castello=["castello"];assert.equal(valid(forge),false);
    const absent=clone(t);absent.ids.push("francesco");assert.equal(valid(absent),false);
}
{
    const s=initState({seed:"crossed letters"});
    scene(s,0,()=>{
        assert.ok(visit(s,"riario","pledge"));assert.equal(s.backers.riario,"francesco");
        assert.ok(visit(s,"castro","pledge"));assert.equal(s.backers.riario,undefined);
        assert.equal(s.promises.find(x=>x.kind==="rome").status,"broken");
        assert.ok(s.trust.riario<0);
    });
    scene(s,0);scene(s,0);
    assert.ok(vote(s,["amboise"]));
    assert.equal(s.rounds[0].roll.castro[0],"francesco");
}
{
    const legacy={seed:"Gandía",mode:"open",winners:["siena","pietro","friar","giuliano","sforza"],money:900000,
        owed:{medici:1492,aragona:1484},friends:{costa:3},house:{politics:{riario:{regard:97,trust:79,debt:50}},
        alliances:{carafa:"broken"},kin:{cesare:true,lucrezia:true}}};
    const s=initState({legacy,player:"sforza"});
    assert.equal(s.seed,"Gandía");assert.equal(s.player,"medici");
    assert.equal(s.mode,"open");assert.equal(s.money,900);assert.equal(goal(s),24);
    assert.ok(!s.ids.includes("giuliano")&&!s.ids.includes("sforza"));
    assert.deepEqual(s.oldDebts,["riario"]);assert.ok(s.trust.carafa<0);
    assert.ok(game.sandbox("september",legacy).roster.every(c=>c.id!=="sforza"));
    assert.equal(game.readLegacy({winners:5}),null);
    scene(s,0,()=>{assert.ok(visit(s,"riario","debt"));assert.equal(s.oldDebts.length,0);});
    while(s.phase!=="end")assert.ok(game.advanceAI(s));
    verify(s);
    if(s.winner){
        const t=october(s);assert.ok(valid(t));assert.ok(!t.ids.includes(s.winner));
        assert.ok(!t.ids.includes("giuliano")&&!t.ids.includes("sforza"));
    }
}
{
    const s=initState({seed:"1503",month});
    sponsor(s,"carafa");
    scene(s,1);scene(s,2);scene(s,1);scene(s,1);
    while(!s.over){
        if(s.phase==="ballot")vote(s,["carafa"]);
        else if(s.phase==="count")next(s);
        else scene(s,0);
    }
    next(s);verify(s);assert.equal(s.winner,"carafa","The October coalition can be broken");
}
{
    const s=initState({seed:"petition"});
    scene(s,0,()=>assert.ok(visit(s,"ferrero","hat")));
    assert.equal(s.money,300);
    scene(s,0);scene(s,0);
    assert.equal(s.promises.find(p=>p.kind==="hat").status,"broken");
    assert.ok(!s.backers.ferrero);
}
// Even a very unlikely September winner must disappear in October. Exercise
// every vacancy, including the one in which the player's own seat falls vacant.
for(const {id} of game.roster("september")){
    const earlier=initState({seed:id});earlier.winner=id;earlier.over=true;
    const later=october(earlier);
    assert.ok(!later.ids.includes(id));
    assert.ok(later.ids.includes(later.player));
    for(let n=0;n<4;n++){
        const event=game.current({...later,scene:n});
        for(const choice of event.options)assert.ok(later.ids.includes(choice.candidate));
    }
}
for(const date of ["september","october"]){
    const victors=new Set();
    const seats=Object.keys(game.roles);
    for(let i=0;i<100;i++){
        const cfg={seed:"roll "+i,month:date,mode:i<20?"historical":"open",player:seats[i%seats.length]};
        const run=game.runHeadless(cfg);verify(run);victors.add(run.winner);
        if(i<3)assert.deepEqual(game.runHeadless(cfg),run);
        if(date==="september"&&run.winner&&run.winner!=="francesco"){
            const t=october(run);assert.ok(!t.ids.includes(run.winner));assert.ok(t.ids.includes("francesco"));
            while(t.phase!=="end")assert.ok(game.advanceAI(t));
            verify(t);
        }
    }
    assert.ok(victors.size>=4);
    const sim=game.sandbox(date), x=sim.run("audit",{history:0});
    assert.deepEqual(x,sim.run("audit",{history:0}));
    assert.deepEqual(x.rounds,game.runHeadless({month:date,seed:"audit",mode:"open"}).rounds);
}
console.log("ok 1503 · registers, linked vacancies, undertakings, anonymous variant, opposing coalition and 200 seeded elections");
