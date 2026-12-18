/* The election engines own the votes. This file keeps the player's word between
   scrutinies and passes a small, named set of variations to the same engines. */
(function(){
"use strict";
const query=new URL(location.href).searchParams;
const bounded=(n,min=0,max=100)=>Math.min(max,Math.max(min,Number(n)||0));
function options(p){
  const word=k=>String(p.get(k)||"").slice(0,80);
  return {
    history:bounded(p.get("history")??1,0,2), faction:word("faction"),
    factionWeight:bounded(p.get("factionWeight"),-2,2), power:word("power"),
    pressure:bounded(p.get("pressure")??1,0,2),
    ill:p.getAll("ill").slice(0,2), extra:p.getAll("extra").slice(0,8),
    difficulty:["historian","machiavellian"].includes(p.get("difficulty"))?word("difficulty"):"cardinal"
  };
}
if(query.get("scenario")==="1")window.EOOptions=options(query);
const b=window.EOBinding;
if(!b||b.year>1559)return;
const year=b.year;
const faction=c=>c.bloc||c.faction||c.college||"";
const scale=year===1417?.16:year===1378?1.7:1;
const book=s=>s.scrutinies||s.history||[];
const seats=()=>b.people().filter(c=>c.playable!==false);
function init(s){
  const o={...options(new URLSearchParams()),...window.EOOptions};
  s.counsel={rules:{...o,ill:year===1492?(o.ill||[]).filter(id=>id!==s.playerId&&s.initialElectors.includes(id)):[]},letters:[]};
  if(year===1378&&o.power==="Romans"){
    s.metrics.fury=bounded(Math.round(34*o.pressure));
    s.metrics.dread=bounded(Math.round(22*o.pressure));
  }
}
function paper(r,id){
  const votes=r?.roll||r?.votes;
  if(Array.isArray(votes)){
    const p=votes.find(v=>v.voter===id);
    return p?.candidate??p?.picks;
  }
  return votes?.[id];
}
function outcome(s,l){
  const r=book(s)[l.round];
  if(!r)return "pending";
  const v=paper(r,s.playerId);
  if(l.call)return "called";
  if(v===undefined||r.void)return "excused";
  return (Array.isArray(v)?v:[v]).includes(l.for)?"kept":"broken";
}
const difficulty=s=>s.counsel?.rules?.difficulty;
function assess(s,id){
  const me=s.playerId, prior=s.flags?.oldCollege?.[id];
  const relation=s.R?.[id]?.[me]||0;
  const warmth=s.trust?.[id]??(50+relation*8+(s.personalPressure?.[id]?.[me]||0)*12);
  const delta=relation-(prior?.relation||0);
  const last=book(s).at(-1);
  const count=last?.final?.[me]??last?.counts?.[me]??0;
  const need=last?.threshold||Math.ceil(seatsCount(s)*2/3);
  const a={
    regard:prior?prior.regard+delta*6:warmth,
    trust:(prior?.trust??50)+(warmth-50)*.35,
    debt:prior?.debt??(s.flags?.favours?.[id]?35:0),
    fear:(prior?.fear??10)+(s.heat||0)*.38+(s.taint||0)*.35+(s.metrics?.dread||0)*.2,
    viability:last?100*count/need:prior?.viability??20
  };
  if(s.flags?.usedFavour?.[id])a.debt-=40;
  const pact=s.flags?.exchange;
  if(pact?.partner===id)a.trust+=pact.status==="kept"?15:pact.status==="broken"?-25:0;
  if(s.flags?.grievance===id)a.trust-=18;
  if(s.flags?.chancery?.id===id)a.trust+=s.flags.chancery.decision==="break"?-25:12;
  if(s.cards?.[id]?.pledgedTo===me)a.regard+=8;
  if(s.counsel?.letters)for(const l of s.counsel.letters){
    if(l.to!==id)continue;
    const result=outcome(s,l);
    if(result==="kept"){a.regard+=9;a.trust+=18;a.debt+=40}
    if(result==="broken"){a.regard-=12;a.trust-=30;a.fear+=15}
    if(result==="called")a.debt-=40;
  }
  for(const k of Object.keys(a))a[k]=Math.round(bounded(a[k]));
  return a;
}
function seatsCount(s){return s.initialElectors?.length||s.ids?.length||({1378:16,1417:53,1458:18,1559:47})[year]||23}
function weight(s,v,c,group){
  const memo=s.counsel;
  if(!memo)return 0;
  const o=memo.rules;
  let n=o.faction&&o.faction===group?o.factionWeight*1.05:0;
  const level=o.difficulty==="historian"?1:o.difficulty==="machiavellian"?-1:0;
  if(!s.playerId||v===s.playerId)return n*scale;
  const called=memo.letters?.at(-1);
  const claim=called?.call&&called.to===v&&called.for===c&&called.round===book(s).length;
  if(c===s.playerId||claim){
    const a=assess(s,v);
    if(c===s.playerId){
      n+=(a.regard-50)*.012+(a.trust-50)*.022+(a.viability-20)*.005-(a.fear-10)*.013+level*1.15;
    }
    if(claim)n+=Math.max(1,2.5+a.trust*.05+level*.8-a.fear*.016);
  }
  return n*scale;
}
function present(s,id){
  const x=s.cards?.[id];
  return !s.cards||!!x&&!x.out&&!x.dead&&!x.away&&!x.renounced&&!x.ill&&x.status!=="travelling"&&
    !(year===1492&&!book(s).length&&s.counsel?.rules?.ill?.includes(id));
}
function transact(s,to,recipient,call){
  if(!s||s.over||!s.playerId||s.pending||s.pendingScrutiny||s.pendingBallot||s.oral||s.accession?.phase==="live")return false;
  if(!s.counsel)init(s);
  const letters=s.counsel.letters, round=book(s).length;
  if(letters.some(l=>l.round===round)||!present(s,s.playerId)||!present(s,to)||to===s.playerId)return false;
  const roster=seats().map(c=>c.id);
  if(!roster.includes(to)||!roster.includes(recipient)||!present(s,recipient))return false;
  if(call){
    if(to===recipient||assess(s,to).debt<40)return false;
  }else if(recipient!==to)return false;
  if(call&&s.flags?.favours?.[to])delete s.flags.favours[to];
  letters.push({to,for:recipient,call:!!call,round});
  return true;
}
function lines(s,name){
  return (s.counsel?.letters||[]).map(l=>{
    const result=outcome(s,l);
    return "Scrutiny "+(l.round+1)+" · "+(l.call?
      "You asked "+name(l.to)+" to repay you by backing "+name(l.for)+".":
      "You promised to name "+name(l.to)+". "+({pending:s.over?"The election ended first.":"His name must be on your next vote.",kept:"You kept your word.",broken:"You voted otherwise.",excused:"You had no vote."})[result]);
  });
}
function draw(el,s,name,save){
  if(year===1061||!s.playerId)return;
  const candidates=seats().filter(c=>present(s,c.id)),others=candidates.filter(c=>c.id!==s.playerId);
  const make=(tag,parent,txt)=>{const node=document.createElement(tag);node.textContent=txt;parent.append(node);return node};
  const section=make("details",el,"");
  make("summary",section,"Old friends and favours");
  make("p",section,"Give one man your word before the scrutiny. Name him on your first vote and he owes you a favour. "+(year===1378?"The room will hear you. ":"An accession comes too late. ")+"When you collect, he can still refuse.");
  const select=(where,caption,roster)=>{
    const row=make("label",where,caption),picker=make("select",row,"");
    for(const c of roster)make("option",picker,name(c.id)).value=c.id;
    return picker;
  };
  const picker=select(section,"Speak to",others);
  const display=make("div",section,"");display.setAttribute("aria-live","polite");
  function render(){
    display.replaceChildren();
    const id=picker.value;if(!id)return;
    const a=assess(s,id);
    const list=make("div",display,"");list.className="eo-attitudes";
    for(const [axis,title] of Object.entries({regard:"Regard",trust:"Trust",debt:"Owes you",fear:"Fear",viability:"Your chances"})){
      const n=a[axis];
      const rating=n<15?"very low":n<35?"low":n<60?"middling":n<80?"high":"very high";
      const p=make("div",list,title);
      make("strong",p,difficulty(s)==="historian"?String(n)+"/100":difficulty(s)==="machiavellian"&&axis!=="debt"?"unclear":rating);
    }
    make("small",display,"Your secretary’s estimates. Chances reflect the last count and the size of the College. Fear includes the risk of scandal.");
    const previous=lines(s,name);
    if(previous.length)make("p",display,previous.at(-1));
    if(s.counsel?.letters?.at(-1)?.round===book(s).length)return;
    if(!b.safe()||s.pending||s.accession?.phase==="live"||s.oral||!present(s,s.playerId)){
      make("p",display,"Finish the business before the College first.");return;
    }
    const act=(text,target,call)=>{
      const btn=make("button",display,text);btn.type="button";
      btn.onclick=()=>{
        if(s!==b.read()||!transact(s,id,target(),call)){make("p",display,"Wait until the next scrutiny.");return}
        save();render();
      };
    };
    act("Promise to name "+name(id),()=>id,false);
    if(a.debt>=40){
      const ask=select(display,"Ask him to support",candidates.filter(c=>c.id!==id));
      ask.value=s.playerId;
      act("Call in a favour",()=>ask.value,true);
    }
  }
  picker.onchange=render;render();
}
function bind(rounds,historicalWinner){
  const engine=window.__om;
  const supports=[];
  const powers=Object.entries(engine.POWERS||{}).filter(([id,p])=>Object.keys(p.grip||{}).length&&
    !(year===1268&&["viterbo","england"].includes(id))).map(([id])=>id);
  if(year===1378)powers.push("Romans");
  if([1061,1268,1378,1417,1458].includes(year))supports.push("history");
  if(year!==1061)supports.push("difficulty","faction");
  if(powers.length)supports.push("power");
  if([1268,1492].includes(year))supports.push("extra");
  if(year===1492)supports.push("ill");
  const roster=seats().map(c=>({id:c.id,name:c.short||c.name,faction:faction(c),absent:!!c.optional}));
  function run(seed,opts={}){
    const prev=window.EOOptions;
    window.EOOptions={...options(new URLSearchParams()),...opts};
    const mode=opts.history===0?"open":"historical";
    const extra=roster.filter(c=>c.absent&&opts.extra?.includes(c.id)).map(c=>c.id);
    try{
      if(year===1061){
        const v=engine.runHeadless(seed,"hildebrand",mode);
        const outcomes={fall:"Dismissed",cityLost:"Rome lost",sine:"No rival election",una:"Unity at Mantua",recog:"Recognition",duae:"Two obediences",perdita:"Defeat"};
        const final=b.read();
        return {winner:v.ending,rounds:[],detail:outcomes[v.ending],turns:v.turns,score:v.score,
          conference:final.flags.liturgy?.conference||[],chronicle:final.chronicle,endingText:final.endingText};
      }
      const auto=({1378:"deluna",1417:"colonna",1458:"mella",1559:"medici"})[year]||null;
      const s=year===1268?engine.runHeadless(seed,null,extra,{historicalMode:mode==="historical"}):
        year===1492?engine.runHeadless(seed,null,"open",extra):
        year===1559?engine.runHeadless(seed,auto):engine.runHeadless(seed,auto,mode);
      return {winner:s.electedId||s.winner||null,rounds:rounds(s)};
    }finally{window.EOOptions=prev}
  }
  window.EOSandbox={roster,historicalWinner,supports,powers,run,
    powerNames:Object.fromEntries(powers.map(id=>[id,engine.POWERS?.[id]?.name||"Crowd outside the palace"])),
    names:{prignano:"Prignano",visconti:"Visconti",benizi:"Benizi",bonaventure:"Bonaventure",vicedomino:"Vicedomino"}};
}
window.EOPolitics={init,weight,assess,draw,transact,bind,lines};
})();
