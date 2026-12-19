(() => {
"use strict";
const B=window.Borgia, N=B.names, $=id=>document.getElementById(id);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const params=new URLSearchParams(location.search);
let s=null, points=[], visit="", invalid=false, saveError=false;
const idName=id=>esc(N[id]||"No election");
const year=()=>B.chapter(s).year;
const money=n=>n.toLocaleString("en-GB")+" ducats";
const dateOf=x=>x.stage==="interlude"?B.interlude(x).year:B.chapter(x).year;
const correspondent=v=>s.house.year<1480&&["colonna","savelli","orsini","conti"].includes(v)?
  "House of "+({colonna:"Colonna",orsini:"Orsini"}[v]||N[v]):N[v];
const source=ref=>{
  const [title,url]=B.sources[ref];
  return `<a href="${url}" target="_blank" rel="noopener">${esc(title)}</a>`;
};
const clone=x=>JSON.parse(JSON.stringify(x));
const people=ids=>ids.map(idName).join(", ");
const list=items=>items.length?"<ul>"+items.map(x=>"<li>"+esc(x)+"</li>").join("")+"</ul>":"";
const linkFor=(name,seed)=>name+"?"+new URLSearchParams({seed});
function read(){
  try{
    const raw=localStorage.getItem(B.key);
    if(!raw)return null;
    const record=JSON.parse(raw);
    if(B.valid(record.state)&&Array.isArray(record.points))return record;
    invalid=true;
  }catch(_){invalid=true}
  return null;
}
function store(manual=false){
  try{
    localStorage.setItem(B.key,JSON.stringify({state:s,points,at:Date.now()}));
    $("saved").textContent=manual?"Saved · "+dateOf(s):"";saveError=false;
  }catch(_){$("saved").textContent="Couldn’t save. Keep this tab open.";saveError=true}
}
function bookmark(){
  const name=B.lastOffers(s).length?"A last offer":s.stage==="interlude"?B.interlude(s).title:s.stage==="opening"?"Opening":"Before ballot "+(s.rounds.length+1);
  points.push({label:dateOf(s)+" · "+name,state:clone(s)});
}
function strip(){
  $("years").innerHTML=B.chapters.map((c,i)=>`<span class="${!s?"":s.index===i?"now":i<s.index?"done":""}" ${s?.index===i?'aria-current="step"':""}>${c.year}${s?.index===i&&s.stage==="interlude"?" →":""}</span>`).join("");
}
function home(){
  s=null;
  document.body.classList.remove("playing");
  const r=read();
  strip();
  $("record").innerHTML="";$("saved").textContent="";
  $("scene").innerHTML=`<div class="shell"><article>
    <p id="intro">At twenty-seven you have the Vice-Chancellery, a dead uncle and rather a lot of people who’d like your job. Can you keep it long enough to trade it for the papacy?</p>
    <p>Between elections you’ll have fifteen decisions to make. You can mortgage your palace to pay for a galley, find a post for a friend’s clerk or buy your son a duchy. Try explaining the bill to whoever gets elected next.</p>
    ${r?`<div class="continue"><button class="primary" data-go="continue">${r.state.results.length===5?"Read your completed career":"Continue in "+dateOf(r.state)}</button><span class="tag">${money(r.state.money)} · ${esc(r.state.seed)}</span></div>`:""}
    <div class="start"><button class="${r?"":"primary"}" data-go="new">Begin in 1458</button>
    <label>Seed <input id="seed" maxlength="100" value="${esc((params.get('seed')||'').slice(0,100))}" placeholder="Optional"></label></div>
    ${r||invalid?'<p class="tag">A new career replaces this browser’s campaign. Your standalone saves are separate.</p>':""}
    ${invalid?'<p role="alert">We couldn’t read your previous career.</p>':""}
    </article><aside class="contents"><small>Five elections in Rome</small>${B.chapters.map(c=>`<p><span class="date">${c.year}</span>${esc(c.title)}</p>`).join("")}</aside></div>`;
  if((params.get("continue")==="1"||params.get("completed")==="1"&&r?.state.results.length===5)&&r)resume(r);
}
function resume(r){if(!r)return home();s=B.upgrade(r.state);points=r.points.filter(p=>p&&B.valid(p.state));visit="";render()}
function accounts(){
  const h=s.house;
  const r=s.results.at(-1);
  if(r?.long)return `<small>After the full election</small><h2>${money(r.money)}</h2>
    <p class="tag">You took ${money(s.money)} in household savings into the full game. The balance above includes your election funds.</p>`;
  const entries=B.receipts(s).map(([title,amount])=>`<div><span>${esc(title)}</span><b>${amount}</b></div>`).join("");
  const recent=h.accounts.at(-1);
  const years=recent&&recent.to===h.year?`<p class="tag">${recent.from}–${recent.to} · ${money(recent.amount)} received</p>`:"";
  return `<small>Household accounts</small><h2>${money(s.money)}</h2>
    <details class="income"><summary>${money(B.annual(s))} a year</summary><div class="entries">${entries}</div>
      <p>Annual sums are estimates for play, after ordinary expenses.</p></details>${years}
    <p>${s.vc?"Vice-Chancellor":"You lost the Vice-Chancellery."}${s.abbey?"<br>Abbey of Subiaco":""}${h.mortgage?"<br>Palace under mortgage":""}</p>`;
}
function household(){
  const h=s.house, entries=[];
  if(h.kin.gandia)entries.push((h.year>=1488?"Giovanni":"Pedro Luis")+" · Duke of Gandía");
  if(h.kin.cesare)entries.push("Cesare · at Pisa");
  if(h.kin.lucrezia)entries.push("Lucrezia · Centelles agreement honoured");
  if(h.doubleContract)entries.push("Lucrezia · two contracts outstanding");
  const deals=Object.entries(h.alliances).map(([id,a])=>correspondent(id)+" · "+({kept:"allied",broken:"trust broken",retired:"no longer voting"})[a]);
  return (entries.length?"<h3>Family</h3>"+list(entries):"")+(deals.length?"<h3>Alliances</h3>"+list(deals):"");
}
function sidebar(){
  const rows=s.roll.filter(v=>v!=="borgia"&&(s.friends[v]||s.owed[v]||s.debts[v])).map(v=>N[v]+" · "+relationship(v));
  if(s.stage==="interlude"){
    const reign=B.patron(s);
    const heading=reign.winner?"Under "+idName(reign.winner):"An unsettled election";
    return `<aside>${accounts()}<h3>${heading}</h3><p>${esc(reign.note)}${reign.winner?" He’ll help pay for work involving "+esc(B.interests[reign.topic])+".":""}</p>
      ${household()}<h3>Next conclave</h3><p>${B.chapters[s.index+1].year} · aged ${B.chapters[s.index+1].age}</p></aside>`;
  }
  return `<aside>${accounts()}${s.results.length===5?"":household()}
  ${rows.length?`<details><summary>In the chapel · ${rows.length} ${rows.length===1?"contact":"contacts"}</summary>${list(rows)}</details>`:""}
  <details><summary>All ${s.roll.length} electors</summary><p>${people(s.roll)}</p>${s.index?`<p><b>New to this election</b><br>${people(s.newcomers)}</p><p><b>No longer present</b><br>${people(s.left)}</p>`:""}</details>
  <p class="note">${esc(B.chapter(s).note)} <a href="https://www.csun.edu/~hcfll004/SV${year()}.html" target="_blank" rel="noopener">Read the account</a></p>
  </aside>`;
}
function relationship(v){
  const p=B.assessment(s,v);
  return [p.regard>50?"friendly":p.regard<50?"hostile":"uncommitted",p.trust<35?"doubts your word":"",s.owed[v]?"owes you since "+s.owed[v]:"",s.debts[v]?"you owe a hearing":""].filter(Boolean).join(", ");
}
function longFinale(){
  if(s.index!==4)return "";
  const url="1492.html?"+new URLSearchParams({player:"borgia",seed:s.seed,career:"1"});
  return `<p class="note">Prefer the full election? Take your household, your allies and any outstanding debts into the longer game with three names per paper.</p><a class="cta" data-go="full" href="${esc(url)}">Play the full 1492 finale</a><p id="handoff" role="alert"></p>`;
}
function effectText(o){
  const parts=[];
  if(o.post)parts.push(B.offices[o.post][0]+" · +"+B.offices[o.post][1]+" a year");
  if(o.mortgage!==undefined)parts.push(o.mortgage?"−24 a year until redeemed":"+24 a year");
  if(o.keep)parts.push("Ally with "+correspondent(o.keep));
  if(o.breakWith)parts.push("Break with "+correspondent(o.breakWith));
  if(o.favour)parts.push(N[o.favour]+(s.owed[o.favour]?" still owes a favour":" owes a favour"));
  if(o.owe)parts.push((s.debts[o.owe]?"Still owe ":"Owe ")+N[o.owe]+" an hour");
  if(o.kin==="gandia")parts.push("A hereditary title");
  if(o.flag==="florence")parts.push("Florentine support in 1492");
  const words={regard:"regard",trust:"trust",debt:"obligation",viability:"prospects",fear:"fear"};
  for(const [v,diff] of Object.entries(o.effects||{})){
    if(s.results.some(r=>r.winner===v))continue;
    parts.push(correspondent(v)+" · "+Object.entries(diff).map(([k,n])=>words[k]+(n>0?" +":" ")+n).join(", "));
  }
  return parts.join("   /   ");
}
function intervalBody(page){
  const responses=page.options.map((o,i)=>{
    const price=o.cost-o.grant;
    const bill=price>0?money(price):price<0?"Receive "+money(-price):"No cost";
    return `<button class="option decision" data-go="interlude" data-i="${i}" ${o.enabled?"":"disabled"}>
      <span class="row"><b>${esc(o.title)}</b><em>${bill}</em></span>
      ${o.grant?`<span class="grant">Includes ${money(o.grant)} from the pope · prospects +3</span>`:""}
      <span>${esc(effectText(o))}</span>${o.enabled?"":"<span>Short by "+money(price-s.money)+"</span>"}</button>`;
  }).join("");
  return `<p>${esc(page.text)}</p>
    <div class="row purse"><span>Available · ${money(s.money)}</span><span>+${money(B.annual(s))} a year</span></div>
    ${responses}
    <details class="source"><summary>What happened in ${page.year}?</summary>
      <p>${esc(page.note)}</p><p>These particular offers, prices and replies are invented.</p>
      <div class="links">${page.refs.map(source).join("")}</div></details>`;
}
function opening(c){
  const prior=s.results.filter(r=>r.winner).map(r=>r.winner);
  const missing=[...prior].filter(v=>c.roll.split(" ").includes(v));
  let story=c.story;
  if(s.index===1&&missing.length)story="The older cardinals want to elect one of their own. You qualify, by date of creation. Ammannati and the younger men could use a friend on the other side of the chapel.";
  if(s.index===2&&missing.includes("bessarion"))story="Gonzaga and Orsini are wondering which of the Venetians will accept conditions. The Franciscan from Savona will at least look at their terms.";
  if(s.index===4&&!s.vc)story="You lost the Vice-Chancellery years ago. Milan has little interest in your word alone. You’ll have to find another way to get elected.";
  const already=missing.length?"<p class='note'>Already elected in your career and no longer here · "+people(missing)+".</p>":"";
  return `<p>${esc(story)}</p>${already}
    ${c.choices.map(([action,sub,id,,,,cost],i)=>`<button data-go="opening" data-i="${i}" class="option" ${B.possible(s,i)?"":"disabled"}><span class="row"><b>${esc(action)}</b>${cost&&B.possible(s,i)?"<em>"+money(cost)+"</em>":""}</span><span>${esc(!s.contenders.includes(id)?"Already elected in your career.":s.index===4&&i===0&&!s.vc?"You no longer hold this office.":s.money<cost?"You need "+cost+" ducats.":sub)}</span></button>`).join("")}
    ${!c.choices.some((_,i)=>B.possible(s,i))?'<button data-go="neutral">Make no promises</button>':""}${longFinale()}`;
}
function audience(){
  const men=B.callers(s),family=B.familyPetition(s);
  if(men.length>1||family)return `<p>Several petitions for the last hour before chapel. There is time to hear just one. Anyone you turn away will speak against ${idName(s.focus)}.</p>
    ${men.map(v=>`<button class="option" data-go="answer" data-i="1" data-who="${v}">Receive ${idName(v)}<span>Speak for ${idName(s.debts[v])}. ${esc(relationship(v))}. One hour.</span></button>`).join("")}
    ${family?`<button class="option" data-go="answer" data-who="family" ${s.money<150?"disabled":""}>Summon the family notaries<span>Defend ${family}. Reassure the College about your family’s claims. One hour and 150 ducats.</span></button>`:""}
    <button class="option" data-go="answer" data-who="none">Keep both hours for the election<span>Break your word to ${men.map(idName).join(" and ")}.</span></button>
    <small>This clash is imagined. <a target="_blank" rel="noopener" href="https://ora.ox.ac.uk/objects/uuid%3A5c8b67df-2fea-4104-baae-c3fbf5adb096">Fellows on Borgia’s households and clients</a></small>`;
  return `<p>${idName(s.caller)} wants the hour you owe him. Will you use it to canvass for ${idName(s.debts[s.caller])}?</p>
    ${attitude(s.caller)}
    <button class="option" data-go="answer" data-i="1">Give him the hour<span>Gain his trust and an ally.</span></button><button class="option" data-go="answer" data-i="0">Send him away<span>Break with him. He’ll speak against your candidate.</span></button>`;
}
function options(ids,chosen,info){
  return ids.map(v=>`<option value="${esc(v)}" ${chosen===v?"selected":""}>${idName(v)}${info?" · "+esc(relationship(v)):""}</option>`).join("");
}
function attitude(v){
  const p=B.assessment(s,v);
  const brief={regard:"Regard",trust:"Trust",debt:"Owed",fear:"Fear",viability:"Prospects"};
  return `<div class="axes"><span class="byline">How ${idName(v)} sees you</span>
    ${Object.entries(B.axes).map(([key,label])=>`<div class="axis" title="${label}"><span class="full">${label}</span><span class="brief">${brief[key]}</span><b>${p[key]}</b><meter aria-label="${label}" class="${key}" min="0" max="100" value="${p[key]}"></meter></div>`).join("")}</div>`;
}
function canvass(c){
  const available=s.roll.filter(v=>v!=="borgia"&&!s.visited.includes(v)).sort((a,b)=>Number(!!s.owed[b])-Number(!!s.owed[a]));
  if(!available.includes(visit))visit=available.includes(c.contact)?c.contact:available[0];
  const last=s.rounds.at(-1);
  return `${last?`<p class="tally">${Object.entries(last.counts).map(([id,n])=>idName(id)+" "+n).join(" · ")}</p>`:""}
  ${s.rounds.length===4?`<p class="lineage">Last ordinary ballot. If nobody wins, ${B.prices(s).length?"you can back another man for "+B.prices(s).map(o=>o.price).join(" or ")+" or leave the election unresolved.":"you lack the funds for a sixth ballot."}</p>`:""}
  ${s.hours?`<div class="meeting">
  <label>Canvass for<select id="cause">${options(s.contenders,s.focus)}</select></label>
  <label>Meet<select id="visit">${options(available,visit,true)}</select></label></div>
  <div id="visits"></div>`:"<p>The scrutators are ready.</p>"}
  ${s.house.pact?`<p class="lineage">You promised ${idName(s.house.pact.v)} you’d vote for ${idName(s.house.pact.id)}. Voting otherwise will cost you his trust.</p>`:""}
  <div class="paper"><div class="ballot"><label>Your own paper<select id="vote"><option value="">Leave it blank</option>${options(s.contenders.filter(v=>v!=="borgia"),s.focus)}</select></label>
  <button data-go="vote" class="primary">Cast ballot ${s.rounds.length+1}</button></div>${s.hours?'<p class="tag">Unused hours expire.</p>':""}</div>`;
}
function updateActions(){
  const id=$("cause").value,v=$("visit").value;
  const acts=[
    ["speak","Make the case for "+N[id],"Use your standing with "+N[v]+" to canvass his friends.",v===id],
    ["pact",s.house.alliances[v]==="kept"?"Renew your alliance":"Agree a joint vote",B.canPact(s,v,id)?
      "Pledge your next vote to "+N[id]+" in return for his. Once per man in this election.":
      s.house.pact?"You have already given your word.":v===id||id==="borgia"?"Choose a third man you can both vote for.":B.assessment(s,v).trust<35?"He no longer trusts you.":"You’ve already made a pact with him in this election.",!B.canPact(s,v,id)],
    ["ask",s.owed[v]?"Call in the favour from "+s.owed[v]:"Offer 250 ducats for his support",s.owed[v]?"Ask for a place on his ballot.":s.index===4?"He may refuse.":"He may want your help in a later election.",v===id||!s.owed[v]&&s.money<250],
    ["favour","Find a post for his clerk","Spend 150 ducats. He’ll owe you a favour.",s.money<150||s.owed[v]],
    ["listen","Sound him out","Find out which candidate he favours. He may mislead you.",false]
  ];
  $("visits").innerHTML=attitude(v)+acts.map(([k,label,tip,no])=>`<button data-go="visit" data-kind="${k}" class="option" ${no?"disabled":""}>${esc(label)}<span>${esc(tip)}</span></button>`).join("");
}
function deadlock(r){
  const offers=B.lastOffers(s), paper=r.rounds.at(-1);
  if(paper?.concession)return `<p class="lineage">On a sixth ballot you backed ${idName(paper.roll.borgia)} and ${paper.concession==="cash"?"spent 450 ducats on clerks":"gave up 16 ducats a year in chancery fees"}.</p>`;
  if(!offers.length)return "";
  const eligible=s.contenders.filter(id=>id!=="borgia").sort((a,b)=>paper.counts[b]-paper.counts[a]);
  return `<div class="lineage"><h3>One more ballot?</h3>
    <p>Offer to meet part of another man’s household expenses and cast your vote for him. His rivals may still hold out. You pay either way.</p>
    <label>Your candidate<select id="settlement">${eligible.map(id=>`<option value="${esc(id)}">${idName(id)} · ${paper.counts[id]} of ${paper.threshold} needed</option>`).join("")}</select></label>
    ${offers.map(o=>`<button class="option" data-go="settle" data-kind="${o.kind}">${esc(o.label)}<span>${esc(o.price)}</span></button>`).join("")}
    <p class="note">Or keep your income and leave the election unresolved. This last offer is an invention for the short campaign.</p></div>`;
}
function finalPaper(r){
  if(r.long||r.year!==1492)return "";
  const paper=r.rounds.at(-1),t=B.pledgeTally(paper,"borgia");
  const lines=["Your last ballot brought you "+t.total+" votes. You needed "+paper.threshold+"."];
  const previous=r.rounds.at(-2);
  if(previous&&t.total>=paper.threshold){
    const moved=Object.keys(paper.roll).filter(v=>previous.roll[v]!=="borgia"&&paper.roll[v]==="borgia");
    if(moved.length>t.total-paper.threshold)lines.push("The men who put you over two thirds on this count were "+people(moved)+".");
  }
  if(t.kept.length)lines.push("Promises kept by "+people(t.kept)+".");
  if(t.lost.length)lines.push("You lost the promised support of "+people(t.lost)+".");
  if(t.decisive)lines.push("Without those promised votes you would have fallen short.");
  if(t.short===1)lines.push("One more elector would have done it. You could never supply that last vote yourself.");
  return '<p class="lineage">'+lines.join(" ")+"</p>";
}
function verdict(c){
  const r=s.results.at(-1);
  return `${deadlock(r)}${finalPaper(r)}<p>${r.winner===c.actual?"The historical choice, "+c.pope+".":"The historical choice was "+idName(c.actual)+", "+c.pope+"."}
    ${r.broker?r.long?"You helped make the pope in the full election.":"Without you and the men you brought with you, he’d have fallen short of two thirds.":""}
    ${!s.vc&&s.index===0?"Rouen has given Avignon your office. Your income will fall.":""}${s.index===2&&s.abbey?"The new pope grants you Subiaco. Its revenues will help pay for your next election.":""}</p>
    ${s.index<4?`<p class="lineage">${esc(B.patron(s).note)}${r.winner?" He’ll contribute "+money(B.patron(s).grant)+" towards projects that interest him.":""}</p>
    <button data-go="advance" class="primary">Between elections · ${year()}–${B.chapters[s.index+1].year} →</button>`:
    `<h3>Thirty-four years in the College</h3><p>${s.results.filter(r=>r.broker).length} decisive interventions · ${s.results.filter((r,i)=>r.winner===B.chapters[i].actual).length} historical winners · ${Math.min(100,B.score(s))}/100</p>
    ${household()}
    <a class="cta" role="button" data-go="legacy" href="1503.html?career=1">Continue to September 1503</a>
    <p id="handoff" role="alert"></p>
    <button data-go="again">Another career</button>`}
    <div id="analysis"></div>`;
}
function report(container,r){
  const c=B.chapters.find(x=>x.year===r.year);
  window.EOAnalysis?.mount(container,{year:r.year,rounds:r.rounds.map((v,i)=>({...v,label:"Ballot "+(i+1)})),names:N,winner:r.winner,player:"borgia",
    decisions:[r.choice,...r.rounds.flatMap(v=>v.notes||[]).filter(str=>!str.startsWith(r.choice)&&/you |your |takes |hears |sends |repays |earlier /i.test(str)&&!/accumulated income|remembers how/.test(str)),...r.rounds.map((v,i)=>"Ballot "+(i+1)+" · "+(v.roll.borgia?.length?"You voted for "+[].concat(v.roll.borgia).map(id=>N[id]||id).join(", ")+".":"You left your paper blank."))].slice(0,3),
    promises:r.rounds.flatMap((v,i)=>[...Object.entries(v.pledges||{}).map(([x,id])=>"Ballot "+(i+1)+" · "+N[x]+(v.roll[x]===id?" kept his word for ":" failed to support ")+N[id]+"."),...(v.rumours||[]).map(t=>N[t.v]+" suggested "+N[t.id]+" and voted for "+(N[v.roll[t.v]]||"nobody")+".")]),
    historical:N[c.actual]+" became "+c.pope+". "+c.note});
}
function archivedDecision(e){
  const {note,refs}=B.archive(e);
  return `<section><small>${e.year} · ${esc(e.title)}</small><p><b>${esc(e.choice)}</b> ${esc(e.outcome)}</p>
    <p class="tag">${money(e.before)} − ${e.cost} expenses + ${e.grant} grant = ${money(e.balance)}</p>
    <details class="source"><summary>What happened in ${e.year}?</summary><p>${esc(note)}</p>
    <div class="links">${refs.map(source).join("")}</div></details></section>`;
}
function annals(){
  const h=s.house;
  return B.chapters.slice(0,s.results.length).map((c,i)=>{
    const r=s.results[i], events=h.events.filter(e=>e.index===i), pacts=h.pacts.filter(p=>p.year===c.year);
    const votes=pacts.map(p=>`<p>Ballot ${p.ballot} · You ${p.kept?"kept":"broke"} your promise to ${idName(p.v)} to vote for ${idName(p.id)}.</p>`).join("");
    return `<details data-result="${i}"><summary>${r.year} · ${idName(r.winner)} · ${money(r.money)}</summary><p>${esc(r.choice)}</p>${r.rounds.at(-1)?.concession?deadlock(r):""}${votes}<div class="report"></div></details>`+
      (events.length?`<details class="between"><summary>${c.year}–${B.chapters[i+1].year} · Household papers (${events.length})</summary>
        ${events.map(archivedDecision).join("")}</details>`:"");
  }).join("");
}
function chapterHeading(c,page){
  const phase=s.stage, last=s.results.at(-1);
  let title=c.title,where="Rome · "+year()+" · aged "+c.age,extra="";
  if(page){
    title=page.title;
    where=page.place+" · "+page.date+(String(page.date).includes(page.year)?"":" "+page.year);
    extra=page.number+" of "+page.total;
  }else if(phase==="caller"){
    title=B.callers(s).length>1||B.familyPetition(s)?"The same hour twice":"An old debt";
  }else if(phase==="canvass"){
    title="Ballot "+(s.rounds.length+1)+" of 5";
    extra=(s.hours?s.hours+(s.hours===1?" hour":" hours")+" left · ":"")+Math.ceil(s.roll.length*2/3)+" needed";
  }else if(phase==="verdict"){
    title=last.winner==="borgia"?"Habemus papam. You are elected.":last.winner?N[last.winner]+" is elected":"The College is still divided";
    extra=last.rounds.length+(last.rounds.length===1?" ballot":" ballots");
  }else if(s.index===4&&!s.vc)title="One last offer";
  else if(s.index===1&&s.roll.length<20)title="The senior agreement";
  return `<div class="row location"><small>${esc(where)}</small>${extra?`<small>${esc(extra)}</small>`:`<small class="balance">${money(s.money)}</small>`}</div>
    <h2 id="heading" tabindex="-1">${esc(title)}</h2>`;
}
function render(){
  strip();document.body.classList.add("playing");
  const c=B.chapter(s);
  const page=B.interlude(s);
  const body=page?intervalBody(page):s.stage==="opening"?opening(c):s.stage==="caller"?audience():s.stage==="canvass"?canvass(c):verdict(c);
  const notes=s.notes.length?`<p class="dispatch">${s.notes.map(esc).join(" ")}</p>`:"";
  $("scene").innerHTML=`<div class="shell"><article class="${s.stage}">${chapterHeading(c,page)}${notes}${body}</article>${sidebar()}</div>`;
  if($("visits"))updateActions();
  $("record").innerHTML=`<div class="panel"><h3>Family papers</h3>
  ${annals()}
  <div class="replay"><label>Replay from a decision<select id="point">${points.map((p,i)=>`<option value="${i}" ${i===points.length-1?"selected":""}>${esc(p.label)}</option>`).join("")}</select></label>
  <button data-go="replay">Return to this point</button> <span class="tag">Replaces later progress.</span></div>
  <div class="row share"><span class="tag">Seed · ${esc(s.seed)}</span><button data-go="share" class="link">Copy campaign link</button> <a href="./index.html">Back to the directory</a></div><span role="status" id="message"></span></div>`;
  for(const el of document.querySelectorAll("[data-result]"))el.ontoggle=()=>{if(el.isConnected&&el.open&&!el.querySelector(".report").children.length)report(el.querySelector(".report"),s.results[Number(el.dataset.result)])};
  if($("analysis"))report($("analysis"),s.results.at(-1));
  if(s.results.length===5)window.EOFolio?.recordCareer(s);
  $("heading").focus({preventScroll:true});
}
document.addEventListener("change",e=>{
  if(["visit","cause"].includes(e.target.id)){
    visit=$("visit").value;updateActions();
    if(e.target.id==="cause")$("vote").value=e.target.value==="borgia"?"":e.target.value;
  }
});
document.addEventListener("click",async e=>{
  const b=e.target.closest("[data-go]");
  if(!b||b.disabled)return;
  const op=b.dataset.go,i=Number(b.dataset.i);
  if(op==="full"||op==="legacy"){
    store();
    if(op==="full"&&saveError){
      e.preventDefault();$("handoff").textContent="This browser couldn’t save your household for the longer game. You can still finish the election here.";
    }
    if(op==="legacy"&&window.EOFolio?.passLegacy?.(s)===false){
      e.preventDefault();$("handoff").textContent="The papers couldn’t be passed on in this browser. Your campaign is still here.";
    }
    return;
  }
  if(op==="continue")return resume(read());
  if(op==="save")return store(true);
  if(op==="again"){history.replaceState(null,"","borgia.html");home();return}
  if(op==="new"){
    if((read()||invalid)&&!confirm("Replace the previous campaign?"))return;
    s=B.create($("seed").value.trim()||"Rome-"+Date.now().toString(36));points=[];bookmark();
  }else if(op==="opening"){if(!B.open(s,i))return;bookmark()}
  else if(op==="neutral"){B.neutral(s);bookmark()}
  else if(op==="settle"){if(!B.lastOffers(s).length)return;bookmark();if(!B.compromise(s,$("settlement").value,b.dataset.kind)){points.pop();return}}
  else if(op==="advance"){if(!B.advance(s))return;bookmark()}
  else if(op==="interlude"){if(!B.decide(s,i))return;visit="";bookmark()}
  else if(op==="answer"){if(!B.audience(s,b.dataset.who||(i===1?s.caller:"none")))return}
  else if(op==="visit"){if(!B.action(s,$("visit").value,$("cause").value,b.dataset.kind))return}
  else if(op==="vote"){if(!B.cast(s,$("vote").value))return;if(s.stage!=="verdict")bookmark()}
  else if(op==="replay"){
    const k=Number($("point").value);if(!points[k]||!confirm("Go back to "+points[k].label+" and discard the later turns?"))return;
    s=B.upgrade(clone(points[k].state));points=points.slice(0,k+1);visit="";
  }else if(op==="share"){
    const u=new URL(linkFor("borgia.html",s.seed),location.href).href;
    try{await navigator.clipboard.writeText(u);$("message").textContent="Link copied. It starts in 1458 with your seed."}catch(_){$("message").textContent=u}return;
  }
  store();render();
  if(op==="visit")$("scene").scrollIntoView({block:"start"});
  else window.scrollTo(0,0);
});
$("sources").innerHTML=B.chapters.map(c=>`<a href="https://www.csun.edu/~hcfll004/SV${c.year}.html" target="_blank" rel="noopener">${c.year} · Adams</a>`).join("")+
  Object.keys(B.sources).map(source).join("");
home();
})();
