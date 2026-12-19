"use strict";
const assert=require("node:assert/strict");
const {loadVariant}=require("./harness");
const B=require("../assets/borgia");
const G=require("../assets/1503-game");

// The same debt can be answered only once. Both callers' ledgers change.
{
 const s=B.create("house-3"); let clash=false,kin=false;
 for(let k=0;k<155;k++){
    if(s.stage==="opening"){
        const opt=[0,1,2].find(n=>B.possible(s,n));
        if(opt==null)B.neutral(s);else B.open(s,opt);
    }else if(s.stage==="caller"){
        if(B.callers(s).length>1&&!clash){
            const t=structuredClone(s);
            assert.deepEqual(B.callers(s),["bessarion","rouen"]);
            assert(B.audience(t,"rouen")&&B.valid(t));
            assert(!t.debts.bessarion&&!t.debts.rouen);
            assert(!B.answer(t,true));clash=true;
        }
        if(B.familyPetition(s)&&s.money>=150){
            const {money,hours}=s;
            assert(B.audience(s,"family")&&B.valid(s));
            assert.equal(s.money,money-150);assert.equal(s.hours,hours-1);
            assert(s.house.familyHeard);kin=true;break;
        }
        B.answer(s,true);
    }else if(s.stage==="canvass"){
        if(s.index<=1)for(const id of s.roll)if(s.hours)B.action(s,id,s.focus,"ask");
        B.cast(s,s.focus==="borgia"?"":s.focus);
    }else if(s.stage==="verdict"){if(!B.advance(s))break}
    else if(s.stage==="interlude")B.decide(s,B.interlude(s).options.findIndex(o=>o.enabled));
 }
 assert(clash&&kin);
}
{
 const h=loadVariant("1492.html"),W=h.windowOm||h;
 for(const how of ["break","stand"]){
    const s=W.initState("medici","leak-10","open",[]);
    W.actSwearOath(s);W.seekWitness1492(s,"carafa");
    const vc=s.giftsLeft.find(g=>g.id==="vc");
    assert(W.actOffer(s,"sanseverino",[{...vc,papal:true}],0,false,"medici","written").accepted);
    const dawn=()=>{W.runNight(s);W.illnessCheck(s);W.advanceDay(s)};
    dawn();
    assert(W.seekWitness1492(s,"sforza")&&W.seekWitness1492(s,"publish"));
    dawn();
    assert.equal(W.rivalCopy1492(s).friend,"carafa");
    assert(W.answerCopy1492(s,how)&&!W.rivalCopy1492(s));
    assert.equal(s.giftsLeft.some(g=>g.id==="vc"),how==="break");
    assert.equal(s.flags.guaranteed,how==="break");
    assert(W.validateSavedState({...s,saveVersion:2,rngState:s.rng.state}));
 }
}
for(const secret of [false,true])for(const paper of [true,false]){
 const s=G.initState({seed:"review-0",player:"soderini",secret});
 G.sponsor(s,"carafa");G.resolve(s,paper?0:1);
 if(!paper){assert(G.visit(s,"amboise","pledge"));assert(G.visit(s,"grimani","pledge"))}
 G.finishVisits(s);
 for(const n of [1,2]){G.resolve(s,n);G.finishVisits(s)}
 while(s.phase!=="end"){
    if(s.phase==="ballot")assert(G.vote(s,["carafa"]));
    else if(s.phase==="count")assert(G.next(s));
    else {assert(G.resolve(s,s.scene===3?1:0));G.finishVisits(s)}
 }
 const t=G.october(s);
 assert(G.valid(t));
 // Rival petitions are public. Only a signed ballot reveals a broken promise on paper.
 if(paper&&secret){
    assert(!t.carried.grievances.length&&!G.makeAmends(t,"amboise"));
    continue;
 }
 const before=t.trust.amboise;
 assert(G.makeAmends(t,"amboise")&&G.valid(t));
 assert(t.trust.amboise>before&&!G.makeAmends(t,"amboise"));
}
function campaign(i,reply){
    const s=G.initState({seed:'passage-'+i,mode:'open',month:'october',player:'sforza'});
    G.sponsor(s,'carafa');
    for(const n of [1,2,1]){
     G.resolve(s,n);
     if(!s.scene){G.visit(s,"sangiorgio","pledge");G.visit(s,"sanseverino","pledge")}
     G.finishVisits(s);
    }
    if(!G.overture(s))throw Error();
    G.counter(s,reply);
    for(let count=0;s.phase!=='end'&&count<25;count++){
    if(s.phase==='scene'){G.resolve(s,s.scene===3?1:0);G.finishVisits(s)}
    else if(s.phase==='ballot')G.vote(s,['carafa','amboise']);
    else if(s.phase==='count')G.next(s);
    }
    if(!G.valid(s))throw Error();
    return [s.bid,s.winner,s.rounds.map(r=>r.counts.carafa)];
    }

    assert.equal(campaign(3,"wait")[1],"carvajal");
    assert.equal(campaign(3,"escort")[1],"carafa");
    assert(campaign(3,"word")[0].stays);

    // A signed second paper takes a Florentine outsider from 10–11 behind to 35.
    {
     const s=G.initState({seed:"crossing-4",mode:"open",month:"october",player:"medici"});
     G.sponsor(s,"medici");
     function scene(i,ids,act){
        assert(G.resolve(s,i));
        if(s.appeal)assert(G.reply(s,"promise"));
        for(const id of ids)assert(G.visit(s,id,act));
        assert(G.finishVisits(s)&&G.valid(s));
     }
     scene(0,["carafa","grimani"],"pledge");scene(1,["carvajal"],"pledge");
     scene(2,["costa"],"plead");scene(2,["cibo2","pallavicini"],"plead");
     assert(G.vote(s,["amboise"])&&G.next(s));assert.equal(s.front,"giuliano");
     assert.deepEqual(G.secondNames(s),["grimani","carafa"]);
     scene(3,["sangiorgio"],"plead");
     assert(G.vote(s,s.seconds.men)&&G.next(s));
     scene(2,["carafa"],"plead");
     assert(G.vote(s,["amboise"])&&G.next(s)&&G.valid(s));
     assert.equal(s.winner,"medici");
     assert.deepEqual(s.rounds.map(r=>r.counts.medici),[10,21,35]);
    }
    {
     const game=loadVariant("carafa-winter-1559.html",()=>({applyScript:txt=>eval(txt),engine:window.__om}));
     game.applyScript(require("node:fs").readFileSync("assets/politics.js","utf8"));
     const api=game.engine;
     const valid=()=>api.validateSavedState(api.serialiseState());
     api.initState("ccarafa","draft-1",{mode:"open",headless:true});
     api.offerArticle1559("italian");api.offerArticle1559("carafa");
     api.runScrutiny(["medici"]);api.headlessAdvance1559();
     assert(api.amend1559("italian","carafa")&&valid());
     assert(!api.availableArticles1559().includes("carafa"));
     function repeat(quick){
        const s=api.initState("ccarafa","skip-0",{headless:true});
        api.runScrutiny(["medici"]);api.headlessAdvance1559();
        if(quick)assert.equal(api.repeatPaper1559(),"quiet");
        else {api.runScrutiny(["medici"]);api.headlessAdvance1559()}
        assert(valid());return JSON.stringify([s.stage,s.lastFinal,s.scrutinies]);
     }
     assert.equal(repeat(true),repeat(false));
     for(const joint of [true,false]){
        const s=api.christmasMorning1559();
        assert.equal(s.stage,10);
        assert(api.intercede1559(joint)&&!api.intercede1559(!joint));
        assert.equal(s.flags.intercession.agreed,joint);
        api.runScrutiny(["medici"]);
        assert.equal(s.electedId,"medici");assert(valid());
     }
    }
    console.log("Passed competing audiences, the copied bargain, both autumns, winter articles, a repeated scrutiny and the Christmas pardon.");
