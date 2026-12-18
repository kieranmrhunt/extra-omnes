(() => {
"use strict";
const B=window.Borgia, N=B.names, $=id=>document.getElementById(id);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const params=new URLSearchParams(location.search);
let s=null, points=[], visit="", invalid=false, saveError=false;
const idName=id=>esc(N[id]||"No election");
const year=()=>B.chapter(s).year;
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
function store(){
  try{
    localStorage.setItem(B.key,JSON.stringify({state:s,points,at:Date.now()}));
    $("saved").textContent="Saved · "+year();saveError=false;
  }catch(_){$("saved").textContent="Couldn’t save. Keep this tab open.";saveError=true}
}
function bookmark(){
  points.push({label:year()+" · "+(s.stage==="opening"?"Opening":"Before ballot "+(s.rounds.length+1)),state:clone(s)});
}
function strip(){
  $("years").innerHTML=B.chapters.map((c,i)=>`<span class="${!s?"":s.index===i?"now":i<s.index?"done":""}">${c.year}</span>`).join("");
}
function home(){
  s=null;
  const r=read();
  strip();
  $("intro").hidden=false;$("record").innerHTML="";
  $("scene").innerHTML=`<div class="shell"><article><h2>Five elections in Rome</h2>
    ${r?`<button class="option primary" data-go="continue">${r.state.results.length===5?"Read your completed career":"Continue in "+B.chapter(r.state).year}<span>${r.state.money} ducats · ${esc(r.state.seed)}</span></button>`:""}
    <p>Decide whom to trust at twenty-seven, and find out whether it was wise at sixty-one.</p>
    <label>Seed <input id="seed" maxlength="100" value="${esc((params.get('seed')||'').slice(0,100))}" placeholder="Optional"></label>
    <button class="primary" data-go="new">Begin in 1458</button>
    ${r||invalid?'<p class="tag">A new career replaces this browser’s campaign. Your standalone saves are separate.</p>':""}
    ${invalid?'<p role="alert">We couldn’t read your previous career.</p>':""}
    </article><aside><h3>Appointments</h3>${B.chapters.map(c=>`<p><small>${c.year}</small><br>${esc(c.title)}</p>`).join("")}</aside></div>`;
  if(params.get("continue")==="1"&&r)resume(r);
}
function resume(r){s=r.state;points=r.points.filter(p=>B.valid(p.state));visit="";render()}
function sidebar(){
  const rows=s.roll.filter(v=>v!=="borgia"&&(s.friends[v]||s.owed[v]||s.debts[v])).map(v=>N[v]+" · "+relationship(v));
  return `<aside><small>Household accounts</small><h2>${s.money.toLocaleString("en-GB")} ducats</h2>
  <p>${s.vc?"Vice-Chancellor":"You lost the Vice-Chancellery."}${s.abbey?"<br>Abbey of Subiaco":""}</p>
  <h3>In the chapel</h3>${rows.length?list(rows):"<p>You have no outstanding business here.</p>"}
  <details><summary>All ${s.roll.length} electors</summary><p>${people(s.roll)}</p>${s.index?`<p><b>New to this election</b><br>${people(s.newcomers)}</p><p><b>No longer present</b><br>${people(s.left)}</p>`:""}</details>
  <p class="note">${esc(B.chapter(s).note)} <a href="https://www.csun.edu/~hcfll004/SV${year()}.html" target="_blank" rel="noopener">Read the account</a></p>
  </aside>`;
}
function relationship(v){
  const regard=s.friends[v]||0;
  return [regard>0?"friendly":regard<0?"hostile":"untried",s.owed[v]?"owes you since "+s.owed[v]:"",s.debts[v]?"you owe a hearing":""].filter(Boolean).join(", ");
}
function longFinale(){
  if(s.index!==4)return "";
  if(!s.vc)return '<p class="note">The longer game starts with Borgia in office. Since you lost the Vice-Chancellery, you’ll finish here.</p>';
  const absent=s.results.some(r=>B.chapter(s).roll.split(" ").includes(r.winner));
  if(absent||saveError)return '<p class="note">The full 1492 game needs the historical College and a saved campaign. Continue here with your own College.</p>';
  const url="1492.html?"+new URLSearchParams({player:"borgia",seed:s.seed,career:"1"});
  return `<p class="note">Prefer the full election? Take your household and your obligations into the longer game with three names per paper.</p><a class="cta" href="${esc(url)}">Play the full 1492 finale</a>`;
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
    ${c.choices.map(([action,sub,id,,,,cost],i)=>`<button data-go="opening" data-i="${i}" class="option" ${B.possible(s,i)?"":"disabled"}>${esc(action)}${cost&&B.possible(s,i)?" · "+cost.toLocaleString("en-GB")+" ducats":""}<span>${esc(!s.contenders.includes(id)?"Already elected in your career.":s.index===4&&i===0&&!s.vc?"You no longer hold this office.":s.money<cost?"You need "+cost+" ducats.":sub)}</span></button>`).join("")}
    ${!c.choices.some((_,i)=>B.possible(s,i))?'<button data-go="neutral">Make no promises</button>':""}${longFinale()}`;
}
function audience(){
  return `<h3>An old debt</h3><p>${idName(s.caller)} wants the hour you owe him. Will you use it to canvass for ${idName(s.debts[s.caller])}?</p>
    <button class="option" data-go="answer" data-i="1">Give him the hour</button><button class="option" data-go="answer" data-i="0">Send him away<span>He’ll speak against your candidate.</span></button>`;
}
function options(ids,chosen,info){
  return ids.map(v=>`<option value="${esc(v)}" ${chosen===v?"selected":""}>${idName(v)}${info?" · "+esc(relationship(v)):""}</option>`).join("");
}
function canvass(c){
  const available=s.roll.filter(v=>v!=="borgia"&&!s.visited.includes(v)).sort((a,b)=>Number(!!s.owed[b])-Number(!!s.owed[a]));
  if(!available.includes(visit))visit=available.includes(c.contact)?c.contact:available[0];
  const last=s.rounds.at(-1);
  return `<div class="row"><h3>Ballot ${s.rounds.length+1} of 5</h3><small>${Math.ceil(s.roll.length*2/3)} needed</small></div>
  ${last?`<p>${Object.entries(last.counts).map(([id,n])=>idName(id)+" "+n).join(" · ")}</p>`:""}
  ${s.hours?`<div><small>${s.hours} ${s.hours===1?"hour":"hours"} left</small>
  <label>Whose election are you working for?<select id="cause">${options(s.contenders,s.focus)}</select></label>
  <label>Arrange a meeting with<select id="visit">${options(available,visit,true)}</select></label>
  <div id="visits"></div></div>`:"<p>The scrutators are ready.</p>"}
  <label class="note">Your own paper<select id="vote"><option value="">Leave it blank</option>${options(s.contenders.filter(v=>v!=="borgia"),s.focus)}</select></label>
  <button data-go="vote" class="primary">Cast ballot ${s.rounds.length+1}</button>${s.hours?' <span class="tag">Unused hours expire.</span>':""}`;
}
function updateActions(){
  const id=$("cause").value,v=$("visit").value;
  const acts=[
    ["speak","Make the case for "+N[id],"Use your standing with "+N[v]+" to canvass his friends.",v===id],
    ["ask",s.owed[v]?"Call in the favour from "+s.owed[v]:"Offer 250 ducats for his support",s.owed[v]?"Ask for a place on his ballot.":s.index===4?"He may refuse.":"He may want your help in a later election.",v===id||!s.owed[v]&&s.money<250],
    ["favour","Find a post for his clerk","Spend 150 ducats. He’ll owe you a favour.",s.money<150||s.owed[v]],
    ["listen","Sound him out","Find out which candidate he favours. He may mislead you.",false]
  ];
  $("visits").innerHTML=acts.map(([k,label,tip,no])=>`<button data-go="visit" data-kind="${k}" class="option" ${no?"disabled":""}>${esc(label)}<span>${esc(tip)}</span></button>`).join("");
}
function verdict(c){
  const r=s.results.at(-1);
  return `<small>${year()} · ${r.rounds.length} ${r.rounds.length===1?"ballot":"ballots"}</small><h2>${r.winner==="borgia"?"Habemus papam. You are elected.":r.winner?idName(r.winner)+" is elected":"The College is still divided"}</h2>
    <p>${r.winner===c.actual?"The historical choice, "+c.pope+".":"The historical choice was "+idName(c.actual)+", "+c.pope+"."}
    ${r.broker?"Your declared supporters and your own vote covered the winning margin.":""}
    ${!s.vc&&s.index===0?"Rouen has given Avignon your office. Your income will fall.":""}${s.index===2&&s.abbey?"The new pope grants you Subiaco. Its revenues will help pay for your next election.":""}</p>
    ${s.index<4?`<button data-go="advance" class="primary">Continue to ${B.chapters[s.index+1].year} →</button>`:
    `<h3>Thirty-four years in the College</h3><p>${s.results.filter(r=>r.broker).length} decisive interventions · ${s.results.filter((r,i)=>r.winner===B.chapters[i].actual).length} historical winners · ${Math.min(100,B.score(s))}/100</p>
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
function render(){
  strip();$("intro").hidden=true;
  const c=B.chapter(s);
  const body=s.stage==="opening"?opening(c):s.stage==="caller"?audience():s.stage==="canvass"?canvass(c):verdict(c);
  $("scene").innerHTML=`<div class="status row"><span>${year()} · aged ${c.age} · ${esc(s.seed)}</span><button data-go="save">Save career</button></div>
    <div class="shell"><article><h2 id="heading" tabindex="-1">${esc(c.title)}</h2>${list(s.notes)}${body}</article>${sidebar()}</div>`;
  if($("visits"))updateActions();
  $("record").innerHTML=`<div class="panel"><h3>Family papers</h3>
  ${s.results.map((r,i)=>`<details data-result="${i}"><summary>${r.year} · ${idName(r.winner)} · ${r.money} ducats</summary><p>${esc(r.choice)}</p><div></div></details>`).join("")}
  <label>Replay from a decision<select id="point">${points.map((p,i)=>`<option value="${i}" ${i===points.length-1?"selected":""}>${esc(p.label)}</option>`).join("")}</select></label>
  <button data-go="replay">Return to this point</button> <span class="tag">Replaces later progress.</span>
  <p><button data-go="share">Copy campaign link</button> <a href="./index.html">Back to the directory</a></p><span role="status" id="message"></span></div>`;
  for(const el of document.querySelectorAll("[data-result]"))el.ontoggle=()=>{if(el.open&&!el.querySelector("div").children.length)report(el.querySelector("div"),s.results[Number(el.dataset.result)])};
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
  if(op==="continue")return resume(read());
  if(op==="again"){history.replaceState(null,"","borgia.html");home();return}
  if(op==="new"){
    if((read()||invalid)&&!confirm("Replace the previous campaign?"))return;
    s=B.create($("seed").value.trim()||"Rome-"+Date.now().toString(36));points=[];bookmark();
  }else if(op==="opening"){if(!B.open(s,i))return;bookmark()}
  else if(op==="neutral"){B.neutral(s);bookmark()}
  else if(op==="advance"){if(!B.advance(s))return;bookmark()}
  else if(op==="answer")B.answer(s,i===1);
  else if(op==="visit"){if(!B.action(s,$("visit").value,$("cause").value,b.dataset.kind))return}
  else if(op==="vote"){if(!B.cast(s,$("vote").value))return;if(s.stage!=="verdict")bookmark()}
  else if(op==="replay"){
    const k=Number($("point").value);if(!points[k]||!confirm("Go back to "+points[k].label+" and discard the later turns?"))return;
    s=clone(points[k].state);points=points.slice(0,k+1);
  }else if(op==="share"){
    const u=new URL(linkFor("borgia.html",s.seed),location.href).href;
    try{await navigator.clipboard.writeText(u);$("message").textContent="Link copied. It starts in 1458 with your seed."}catch(_){$("message").textContent=u}return;
  }
  store();render();
  if(!["visit","save"].includes(op)){
    const status=document.querySelector(".status");
    status.scrollIntoView({block:"start"});
  }
});
$("sources").innerHTML=B.chapters.map(c=>`<a href="https://www.csun.edu/~hcfll004/SV${c.year}.html">${c.year} · Adams</a>`).join("");
home();
})();
