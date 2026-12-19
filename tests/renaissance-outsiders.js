"use strict";
// Ordinary actions only. No state injection, edited saves or ballot overrides.
const {loadVariant}=require("./harness");
const assert=require("node:assert/strict");
const all=process.argv.includes("--all");
function install(file){
 const {applyScript,engine}=loadVariant(file,()=>({applyScript:txt=>eval(txt),engine:window.__om}));
 applyScript(require("node:fs").readFileSync(require.resolve("../assets/politics.js"),"utf8"));
 return engine;
}
function accession(g,id,seed,hold=false){
 const s=g.initState(id,seed,"open");
 let sponsors=[];
 while(!s.over){
   if(s.pending){
    const spec=g.decisionSpec(s), choices=spec.options.map(o=>o.id);
    const preferences={capitulation:["crusade"],canvass:["refuse","deny","canvass"],midnight:["warn","refuse","wake"],counterplot:[hold?"apart":"proposal","self"]};
    g.resolveDecision(s,preferences[spec.key]?.find(k=>choices.includes(k))||g.autoChoiceFor(s));continue;
   }
   if(s.accession?.phase==="live"){
    const c=g.autoAccessionChoice(s);if(c)g.stageAccessionChoice(s,c);
    g.stepAccession(s);continue;
   }
   if(s.ballotNo===0){
    for(const sponsor of [id==="barbo"?"fieschi":"barbo",id==="bessarion"?"isidore":"bessarion"]){
      assert.ok(g.invite1458(s,sponsor));sponsors.push(sponsor);
    }
    if(!g.sponsors1458(s))return null;
   }else if(g.playerLine(s)===id){
     g.performAction(s,"rally");g.performAction(s,"whisperout");
   }
   g.beginScrutiny(s,[]);
 }
 return {won:s.electedId===id,sponsors,counts:s.history.map(b=>b.counts[id]||0),winner:s.electedId};
}
const winter=install("carafa-winter-1559.html");
function terms(card){return ['italian',card.bloc==='france'?'france':'spain',card.bloc==='farnese'?'farnese':card.bloc==='reform'?'reform':'carafa'];}
function campaign(card,seed,caucus=false){
 const g=winter,id=card.id,queue=terms(card);
 const s=g.initState(id,seed,{headless:true,mode:"open"});
 while(!s.over){
   while(queue.length&&g.availableArticles1559().includes(queue[0])){
    const b=queue.shift();
    assert.ok(g.offerArticle1559(b));if(!s.flags.articles[b].agreed)return null;
   }
   if(!queue.length&&caucus){
     for(const bloc of [card.bloc==='reform'?'spain':card.bloc,card.bloc==='italian'?'carafa':'italian'])assert.ok(g.petitionCaucus1559(bloc,id));
   }
   assert.ok(g.validateSavedState(g.serialiseState()));
   g.runScrutiny([]);
   if(!queue.length){
    const last=s.scrutinies.at(-1);return {won:s.electedId===id,count:s.lastFinal[id],need:last.threshold,stage:s.stage};
   }
   if(!s.over)g.headlessAdvance1559();
 }
 return null;
}
const B=install('1492.html');
function witness(id,seed,hold=false){
 const s=B.initState(id,seed,'open',[]);
 for(let i=1;i<=2;i++){
   if(i===1){
    assert.ok(B.actSwearOath(s).ok);
    assert.ok(B.actAddress(s,'crusade').ok);
    assert.ok(B.actAddress(s,'states').ok);
   }else {
    for(let n=0;n<2;n++){
     const options=B.witnessOptions1492(s);
     const target=options.includes(n?'sforza':'carafa')?(n?'sforza':'carafa'):options[0];
     if(!target)return null;
     assert.ok(B.seekWitness1492(s,target));if(!s.flags.witnesses[n].agreed)return null;
    }
    if(!hold)assert.ok(B.seekWitness1492(s,'publish'));
    assert.ok(B.validateSavedState({...s,saveVersion:2,rngState:s.rng.state}));
   }
   B.runNight(s);B.illnessCheck(s);B.advanceDay(s);
 }
 for(let i=0;i<2&&!s.over;i++){
   B.beginScrutiny(s,[]);
   const note=B.multipleNames1492(s.pendingScrutiny);
   assert.ok(!note.includes("undefined"));
   B.npcAccessusPass(s,1);B.npcAccessusPass(s,2);B.finalizeScrutiny(s);
   if(!s.over&&!i){
    B.actAddress(s,'liberty');B.actAddress(s,'reform');B.actDevotions(s);
    B.runNight(s);B.illnessCheck(s);B.advanceDay(s);
   }
 }
 return {won:s.electedId===id,counts:s.scrutinies.map(b=>b.final[id]||0)};
}
// These are replayable seed suffixes. Nobody's starting resources,
// inclination or ballot is replaced. A failed attempt also costs the action.
const starts1458={fieschi:0,isidore:1,bessarion:2,estouteville:7,torquemada:1,barbo:1,
 lacerda:42,orsini:3,coetivy:7,calandrini:1,mila:2,mella:5,castiglione:0,piccolomini:4,
 tebaldi:0,colonna:2,jaime:3,borgia:33};
const starts1492={borgia:0,carafa:1,giuliano:1,zeno:3,michiel:0,costa:0,basso:0,domenico:0,
 fregoso:6,conti:0,sclafenati:2,cibo:21,dellaporta:1,pallavicini:2,gherardo:34,piccolomini:2,
 riario:0,savelli:0,colonna:10,orsini:17,sforza:14,medici:22,sanseverino:5,mila:11,mendoza:6,
 despinay:3,daubusson:2};
const starts1559={dubellay:24,tournon:3,carpi:4,pisani:2,cesi:6,pacheco:2,gonzaga:4,caetani:3,
 lenoncourt:6,morone:3,madruzzo:1,cueva:14,armagnac:1,truchsess:0,crispi:4,medici:0,delmonte:3,
 corgna:18,saraceni:1,ricci:13,mercurio:1,puteo:5,cicala:11,scotti:8,dcarafa:8,rebiba:8,
 suau:7,capizzuchi:26,gaddi:54,strozzi:13,bertrand:20,ghislieri:0,dolera:11,afarnese:0,
 sforza:1,deste:36,savelli:11,capodiferro:8,rfarnese:2,grovere:6,idelmonte:6,cornaro:10,
 guise:35,simoncelli:14,ccarafa:1,acarafa:119,vitelli:11};
const A=install("accession-1458.html");
let wins=0;
function check(year,ids,starts,picks,play){
 assert.deepEqual(Array.from(ids).sort(),Object.keys(starts).sort());
 for(const id of all?ids:picks){
  const r=play(id,starts[id]);
  assert.equal(r?.won,true,year+" "+id+" "+JSON.stringify(r));
  wins++;
 }
}
check(1458,A.IDS,starts1458,["lacerda","mella"],(id,n)=>accession(A,id,"ships-"+n));
check(1492,B.IDS,starts1492,["medici","cibo","mila"],(id,n)=>witness(id,"quill-"+n));
const card=id=>winter.ELECTORS.find(c=>c.id===id);
check(1559,winter.ELECTORS.map(c=>c.id),starts1559,["morone","acarafa","vitelli"],
 (id,n)=>campaign(card(id),"snow-"+n,["morone","bertrand","deste","acarafa","vitelli"].includes(id)));

// One decision changes the result. A signature is never a vote.
assert.equal(accession(A,"mella","ships-5",true).won,false);
assert.equal(witness("medici","quill-22",true).won,false);
const miss=witness("mila","quill-8");
assert.equal(miss.won,false);
assert.equal(miss.counts[0],15);
const winterMiss=campaign(card("acarafa"),"snow-119",false);
assert.equal(winterMiss.won,false);
assert.equal(winterMiss.count,winterMiss.need-1);

// A second deputation without new support should not consume an hour.
winter.initState("sforza","caucus",{headless:true});
assert.equal(winter.availableArticles1559().length,0);
assert.ok(winter.petitionCaucus1559("spain","sforza"));
const before=JSON.stringify(winter.serialiseState());
assert.equal(winter.petitionCaucus1559("spain","sforza"),null);
assert.equal(JSON.stringify(winter.serialiseState()),before);
const committee=B.CARDINALS.slice().sort((a,b)=>b.integrity-a.integrity)[0].id;
const compromise=B.initState(committee,"delegate","open",[]);
assert.ok(B.committee1492(compromise).includes(committee));
assert.notEqual(B.compromissum(compromise),committee);
assert.ok(compromise.terminalProcedure.committee.includes(committee));
function career(ask){
 const game=require("../assets/borgia"),s=game.create("chain-1");
 for(let i=0;i<5;i++){
  const choice=[0,1,2].find(n=>game.possible(s,n));
  if(choice===undefined)game.neutral(s);
  else game.open(s,choice);
  while(s.stage!=="verdict"){
   if(s.stage==="caller")game.answer(s,true);
   if(i===4&&ask){
    for(const id of s.roll)if(id!=="borgia"&&s.hours)game.action(s,id,"borgia","ask");
   }
   assert.ok(game.cast(s,s.focus==="borgia"?"":s.focus));
  }
  if(i===4)return game.pledgeTally(s.rounds.at(-1),"borgia");
  game.advance(s);
  while(s.stage==="interlude")game.decide(s,game.interlude(s).options.findIndex(o=>o.enabled));
 }
}
const result=career(true);
assert.equal(result.total,20);
assert.deepEqual(result.kept,["carafa","giuliano"]);
assert.equal(career(false).short,3);
console.log("Renaissance elections passed · "+wins+" Open wins, four failed approaches and two careers.");
