/* Shared career record. Elections retain their own state, random stream and save format.
   Checkpoints are local records, never accepted from a link. */
(function(){
"use strict";
const $=s=>document.querySelector(s);
const safe=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const page=new URL(location.href);
const params=page.searchParams;
const html=(tag,cls,body)=>{const el=document.createElement(tag);el.className=cls;el.innerHTML=body;return el};
const get=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch(_){return null}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(_){return false}};
const remove=k=>{try{localStorage.removeItem(k)}catch(_){}};
const files={
  1061:["in-nomine-domini-1061","In Nomine Domini","anselm","Anselm of Baggio was elected Alexander II. His claim was contested until Mantua.","inomine1061.save.v2"],
  1268:["viterbo-1268","Viterbo","visconti","In 1271 a committee of six chose Tebaldo Visconti, who was away at Acre.","extraOmnesViterbo1268"],
  1378:["april-1378","The Broken Conclave","prignano","Prignano became Urban VI after the one documented scrutiny. The later election at Fondi began the schism.","eo-1378-save-v1"],
  1417:["constance-1417","Constance","colonna","Oddone Colonna became Martin V. All six bodies had to give him two thirds separately.","extra-omnes-1417-v1"],
  1458:["accession-1458","The Accession","piccolomini","Piccolomini became Pius II after accessions on the second scrutiny.","extra-omnes-1458-v1"],
  1492:["1492","The Keys of Heaven","borgia","Borgia became Alexander VI on 11 August. The cardinals entered on 6 August.","extra-omnes-1492-save"],
  1559:["carafa-winter-1559","The Carafa Winter","medici","Giovanni Angelo Medici was elected on Christmas Day as Pius IV after more than three months.","extra-omnes-1559-v1"],
  1800:["venice-1800","The Island Conclave","chiaramonti","Barnaba Chiaramonti became Pius VII at San Giorgio Maggiore on 14 March 1800.","extra-omnes-venice-1800-v4"],
  1903:["1903","The Last Veto","sarto","Giuseppe Sarto was elected Pius X on the seventh scrutiny after the veto against Rampolla.","extra-omnes-1903-v1"],
  1978:["october-1978","October 1978","wojtyla","Karol Wojtyła became John Paul II on the eighth ballot. Individual papers are simulated.","extra-omnes-1978-v2"],
  2025:["may-2025","The College of Strangers","prevost","Robert Francis Prevost became Leo XIV on the fourth ballot. Individual votes remain secret.",null]
};
const catalogue=Object.entries(files);
const recordKey="eo.history.v1";
const careerKey="eo.borgia.1";
function remember(row){
  const list=get(recordKey);
  const all=Array.isArray(list)?list.filter(x=>x&&x.id!==row.id):[];
  return put(recordKey,[row,...all].slice(0,300));
}
function recordCareer(s){
  for(const [index,r] of s.results.entries()){
    const id="career-"+s.seed+"-"+r.year;
    const actual=["siena","pietro","friar","cibo","borgia"][index];
    const name=window.Borgia?.names[r.winner]||r.winner||"Unresolved";
    remember({id,at:Date.now(),year:r.year,player:"Borgia · career",winner:name,won:r.winner==="borgia",maker:r.broker,matched:r.winner===actual,seed:s.seed});
  }
}
function passLegacy(s){
  if(!s||s.results?.length!==5)return false;
  const {seed,friends,debts,owed,house,mode}=s;
  const last=s.results[4],money=last.long?last.money:s.money;
  return put("eo.legacy.1503",{seed,winners:s.results.map(r=>r.winner||null),money,friends,debts,owed,house,mode,
    family:house?.kin||{},trust:Object.fromEntries(Object.entries(house?.politics||{}).map(([k,v])=>[k,v.trust]))});
}
function recordAutumn(s){
  const e=window.EO1503;
  if(!e||!s?.over)return;
  const month=s.month==="october"?"October":"September";
  const id=JSON.stringify(["autumn",s.seed,s.month,s.mode,s.player]);
  const r={id,at:Date.now(),year:1503,player:month+" · "+e.label(s.player),
    winner:s.winner?e.label(s.winner):"No election",won:s.winner===s.player,
    matched:s.winner===e.historicalWinner(s.month),seed:s.seed,mandate:e.ambition(s)};
  return remember(r);
}
// Keep the latest entries whole, even as line lengths change on a phone.
function showRecent(log){
  log.classList.add("eo-log");
  const entries=Array.from(log.children);
  if(entries.length<=3)return;
  const older=entries.slice(0,-3);
  const history=document.createElement("details");
  const summary=document.createElement("summary");
  summary.textContent=older.length===1?"One earlier entry":older.length+" earlier entries";
  const pages=document.createElement("div");
  pages.append(...older);
  history.append(summary,pages);
  log.prepend(history);
  history.ontoggle=()=>{if(history.open)pages.scrollTop=pages.scrollHeight};
}
window.EOFolio={recordCareer,passLegacy,recordAutumn,showRecent};
function directory(){
  const paths=$(".paths");
  if(!paths)return;
  const zone=$("#records"),pending=$("#unfinished");
  const close=()=>{const el=zone.querySelector("details");if(el)el.open=false};
  document.addEventListener("click",e=>{if(!zone.contains(e.target))close()});
  zone.addEventListener("keydown",e=>{if(e.key==="Escape"){close();zone.querySelector("summary")?.focus()}});
  function refresh(){
    const items=get(recordKey),history=Array.isArray(items)?items.filter(x=>x&&typeof x==="object"):[];
    const unfinished=[];
    for(const [year,[file,title,,,native]] of catalogue){
      const row=get("eo.continue."+year);
      const old=native&&get(native);
      if(row?.active)unfinished.push({at:row.at,label:title+" · "+row.player+" · "+row.label,url:file+".html?resume=folio"});
      else if(!row&&old&&!old.over&&!old.S?.over)unfinished.push({at:0,label:title+" · saved game",url:file+".html?resume=native"});
    }
    const career=get(careerKey);
    if(career?.state&&career.state.results?.length<5)unfinished.push({at:career.at,label:"Borgia · "+[1458,1464,1471,1484,1492][career.state.index],url:"borgia.html?continue=1"});
    const autumn=get("eo.1503.v1")?.state;
    if(autumn&&["september","october"].includes(autumn.month)&&!["end","verdict","done"].includes(autumn.phase))
      unfinished.push({at:0,label:"1503 · "+(autumn.month==="october"?"October":"September"),url:"1503.html?resume=1"});
    unfinished.sort((a,b)=>b.at-a.at);
    const resumes=unfinished.map(x=>`<a href="./${x.url}">${safe(x.label)} →</a>`).join("");
    const won=history.filter(x=>x.won).length, made=history.filter(x=>x.maker).length, matched=history.filter(x=>x.matched).length;
    pending.innerHTML=resumes?'<details open><summary>Continue playing</summary><div class="eo-links">'+resumes+'</div></details>':"";
    zone.innerHTML=`<details><summary>My elections${history.length?" ("+history.length+")":""}</summary><div class="results">
      <p>${won} elected pope · ${made} as pope-maker · ${matched} historical winners</p>
      <p>Your last 300 results stay in this browser. Replaying a decision updates the same entry.</p>
      ${history.map(r=>`<div class="eo-line"><b>${safe(r.year)} · ${safe(r.player)}</b><span>${safe(r.winner)}${r.goal?" · "+(r.success?"challenge met":"challenge missed"):""}${r.won?" · elected":r.maker?" · pope-maker":r.mandate?" · personal aim met":""}${r.matched?" · historical":""}</span></div>`).join("")}
      </div></details>`;
  }
  refresh();window.addEventListener("pageshow",refresh);window.addEventListener("storage",refresh);
}
const b=window.EOBinding;
if(!b){directory();return}
const y=b.year, [file,title,historicalId,historical]=files[y];
const ownKey="eo.continue."+y;
const objectives={
  history:"Elect the historical candidate",
  seat:"Become pope",
  back:"Back the winner on the last valid paper",
  other:"Elect someone else"
};
if(y===1061){delete objectives.seat;delete objectives.back;objectives.history="Secure Alexander’s claim"}
let people=[],names={},runId="",checkpoints=[],timeline=[],finished=null,game=null,loading=false;
let activeChallenge="",initial=null;
let inputLabel="",priorLog=0,signature="",stamp="";
const keyFor=c=>y===2025?c.key:c.id;
const playerOf=s=>y===1061?"hildebrand":y===2025?s.electors[s.player]?.key:s.playerId;
const winnerOf=s=>y===1061?(s.elected?s.candidate:null):y===2025?s.electors[s.pope]?.key:s.electedId;
const labelFor=id=>names[id]||String(id||"No election");
const rawRounds=s=>s.scrutinies||s.history||(Array.isArray(s.ballots)?s.ballots:[]);
const ballotCount=s=>rawRounds(s).filter(r=>!r.void).length;
const xhtml=text=>String(text||"").replace(/<[^>]+>/g,"").replace(/&amp;/g,"&").replace(/&[rl]dquo;/g,'"').replace(/&#39;/g,"’").replace(/\s+/g," ").trim();
const asArray=x=>Array.isArray(x)?x.filter(Boolean):x?[x]:[];
function rounds(s){
  const out=[];
  rawRounds(s).forEach((r,i)=>{
    if(!r||r.void)return;
    const roll={},counts={};
    const papers=r.roll||r.votes||{};
    function record(v,c){
      if(v==null)return;
      roll[v]=asArray(c).filter(id=>id!=="blank"&&id!=="_blank");
    }
    if(Array.isArray(papers))for(const p of papers)record(p.voter,p.candidate??p.picks);
    else for(const [v,c] of Object.entries(papers))record(v,c);
    for(const a of r.accessions||[]){
      const v=a.from||a.voter||a.id;
      if(!v||!a.to)continue;
      const before=roll[v]||[];
      // These editions retain the written paper when a name is added in public.
      if(!before.includes(a.to))roll[v]=before.concat(a.to);
    }
    const tally=r.final||r.counts||r.running||r.tally||{};
    for(const [key,v] of Object.entries(tally)){
      const id=y===2025?s.electors[Number(key)]?.key:key;
      if(id&&Number.isFinite(v))counts[id]=v;
    }
    if(!Object.keys(counts).length)for(const votes of Object.values(roll))for(const id of votes)counts[id]=(counts[id]||0)+1;
    out.push({label:"Ballot "+(r.n||r.ballot||r.number||i+1),counts,roll,threshold:y===1417?null:r.threshold||({1903:42,1978:75,1378:11}[y]||null)});
  });
  return out;
}
const makeId=()=>globalThis.crypto?.randomUUID?.()||String(Date.now())+"-"+Math.random().toString(36).slice(2);
function roundKey(s){
  if(y===1061)return "Turn "+(1+s.turnIndex)+" · "+(s.cal?.date||s.phase);
  if(y===2025&&s.phase==="act1")return "Congregations · day "+s.day;
  if(y===1492&&s.day<3)return "Day "+s.day+" · before voting";
  if(y===1378&&s.epilogue?.stage)return "After the election · "+s.epilogue.stage;
  if(y===1268&&s.compact?.formed)return "Committee · "+(s.compact.round||1);
  return "Before ballot "+(ballotCount(s)+1);
}
function archive(action,value){
  // The large 2025 matrices and checkpoint sets don't fit in localStorage.
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open("extra-omnes-checkpoints",1);
    request.onupgradeneeded=()=>request.result.createObjectStore("seals");
    request.onerror=()=>reject(request.error);
    request.onsuccess=()=>{
      const db=request.result,tx=db.transaction("seals",action==="read"?"readonly":"readwrite");
      const table=tx.objectStore("seals");
      const op=action==="read"?table.get(y):action==="forget"?table.delete(y):table.put(value,y);
      tx.oncomplete=()=>{db.close();resolve(op.result)};
      tx.onabort=()=>{db.close();reject(tx.error)};
    };
  });
}
function notice(text){
  const msg=$("#eo-notice")||html("div","eo-notice","");
  msg.id="eo-notice";msg.setAttribute("role","status");msg.textContent=text;
  document.body.append(msg);clearTimeout(notice.timer);notice.timer=setTimeout(()=>msg.remove(),4500);
}
let saving=Promise.resolve();
window.EOFolio.forget=()=>{
  clearTimeout(watch.saveTimer);
  runId="";game=null;finished=null;activeChallenge="";
  remove(ownKey);
  $("#eo-setup")?.remove();
  saving=saving.then(()=>archive("forget")).catch(()=>{});
};
function write(s,manual=false){
  if(loading||!game||!b.safe())return manual&&notice("Finish the current choice before saving.");
  const record={id:runId,raw:b.serialise(),checkpoints:checkpoints.slice(),timeline:timeline.slice(),initial};
  const state={at:Date.now(),active:true,id:runId,player:labelFor(playerOf(s)),label:roundKey(s)};
  saving=saving.then(async()=>{
    if(finished===game||record.id!==runId)return;
    try{
      await archive("write",record);
      if(finished===game||record.id!==runId)return;
      if(!put(ownKey,state))throw new Error();
      if(manual)notice("Saved in this browser. Continue from the directory.");
    }catch(_){
      if(manual||!write.warned)notice("Couldn’t save a replay here. Keep this tab open or use the game’s own save.");
      write.warned=true;
    }
  });
}
function startTracking(s,existing){
  game=s;finished=null;
  runId=existing?.id||makeId();timeline=existing?.timeline||[];checkpoints=existing?.checkpoints||[];
  initial=existing?.initial||{rules:s.counsel?.rules||s.politics?.rules||window.EOOptions,player:playerOf(s),seed:s.seed,mode:s.mode||(y===2025?(s.open?"open":"historical"):(s.historicalMode?"historical":"open")),extra:s.extraElectors||s.extra||[],goal:activeChallenge};
  priorLog=0;signature="";stamp="";inputLabel="";
}
function restore(record){
  if(!record?.raw)return notice("No saved position was found.");
  const previous=b.read();
  try{
    loading=true;
    b.source=record.raw;b.restore();
    const s=b.read();
    if(!s||s===previous&&y!==1061)throw new Error();
    startTracking(s,record);
    history.replaceState(null,"",location.pathname);
    notice("Resumed your saved game.");
  }catch(_){notice("This position could not be restored. The previous record is still available.")}
  finally{loading=false;delete b.source;schedule()}
}
function jump(index){
  const point=checkpoints[index];
  if(!point)return;
  const rec={id:runId,initial,raw:point.raw,checkpoints:checkpoints.slice(0,index+1),timeline:timeline.slice(0,point.actions)};
  // Reload to clear queued animations and closures from the completed election.
  const id=makeId();
  try{sessionStorage.setItem("eo.jump."+id,JSON.stringify(rec));location.assign(file+".html?jump="+id)}
  catch(_){
    archive("write",rec).then(()=>location.assign(file+".html?resume=folio"),()=>notice("This browser cannot store the replay."));
  }
}
function safePoint(s){
  if(!b.safe()||s.over||s.ended||s.pendingScrutiny||s.awaitAccept)return false;
  if(y===1458&&s.accession?.phase==="live")return false;
  if(y===1417&&s.pendingBallot)return false;
  if(y===2025&&(s.phase==="done"||s.electedIx!=null))return false;
  if(y===1378&&s.oral)return false;
  return true;
}
function logOf(s){return [s.log,s.chron,s.chronicle].find(Array.isArray)||[]}
function lineOf(r){return xhtml(typeof r==="string"?r:r.html||r.text||r.msg||r.b||r.message||r.line)}
function trackAction(s){
  const logs=logOf(s);
  const signatureNow=[s.day,s.turnIndex,s.session,s.ap,s.slot,s.ballotNo,logs.length,s.actionsLeft,s.stage,rawRounds(s).length,s.pending?.id].join("/");
  if(signature!==signatureNow&&inputLabel&&signature){
    const entries=logs.slice(priorLog).map(lineOf).filter(Boolean);
    const prose=entries.filter(line=>!/^(?:scrutiny|ballot|smoke|black smoke|white smoke|result|sunday morning|monday morning|the count|at the count)\b/i.test(line));
    const narrative=prose.find(line=>/\byou(r)?\b/i.test(line)&&line.length<320&&/give|agr|accept|offer|ask|refus|rebuff|declin|reject|join|defen|urge|propos|pay|spend|paid|promis|approach|denounc|support|defy|meet|persu|writ|counsel|warn|releas|interven|vote for|arrange|tend|nurs|endorse|pledg|canvass/i.test(line));
    if(narrative||(!/^(?:close|dossier|skip|continue|rules|hide|open|show|tally|view|scrutiny|cast|next|proceed|begin|the count|go to|go on)/i.test(inputLabel)&&/offer|refus|pay|assent|protest|pledge|support|endorse|guarantee|agree|witness|intervene|release|promise|decline|campaign|spend|tend|withdraw|vow/i.test(inputLabel))){
      const weight=/promise|release|refus|veto|pay|bargain|accession|withdr|office|assent|protest|pledge|support|candidate|endorse|guarantee|agree|witness|debt/i.test(inputLabel+" "+narrative)?4:1;
      const text=narrative||inputLabel;
      if(!timeline.some(t=>t.text===text))timeline.push({round:ballotCount(s)+1,text,weight});
    }
  }
  priorLog=logs.length;signature=signatureNow;
}

function promiseReport(s,report){
  const out=[],name=labelFor;
  const {rounds,player,winner}=report;
  const final=rounds.at(-1)?.roll||{};
  const voted=(v,c)=>asArray(final[v]).includes(c);
  for(const p of s.promisesMade||[]){
    const recipient=p.to;
    const contingent=p.contingent&&player!==winner;
    const terms=p.label||"private terms";
    out.push(name(recipient)+" · "+terms+(contingent?" fell through when you lost.":p.contingent?" falls due now.":" was offered during the election.")+
      (p.forWhom&&final[recipient]?" His last paper "+(voted(recipient,p.forWhom)?"included ":"omitted ")+name(p.forWhom)+".":""));
  }
  if(Array.isArray(s.promises))for(const p of s.promises){
    if(p.by!==player&&p.to!==player)continue;
    out.push(name(p.by)+" promised "+name(p.to)+" the "+(window.__om?.OFFICE?.[p.office]?.label||p.office||"office")+". "+(p.exposed?"The bargain became public.":p.by===winner?"The winner must answer for it.":"The promiser was not elected."));
  }
  if(y===1559)for(const [v,t] of Object.entries(s.cards||{})){
    const p=t.promisesFrom?.[player];
    if(p?.cause)out.push(name(v)+" · "+(p.label||"agreement")+" · "+(final[v]?voted(v,p.cause)?"backed ":"did not back ":"absent from the last roll for ")+name(p.cause)+".");
  }
  const flags=s.flags||{};
  for(const r of rawRounds(s)){
    const g=r.gallery,call=r.sickCall;
    if(call?.choice==="promise")out.push(name(call.sender)+" · "+(call.kept===true?"you put him on your paper.":call.kept===false?"you broke your undertaking.":"no vote was due."));
    if(g)out.push(name(g.envoy)+" · "+name(g.target)+" · "+({kept:"you kept your promise.",broken:"you left him off your ballot.",paper:"your ally had already voted for him.",refused:"your ally declined at the count."}[g.result]||"private agreement."));
  }
  if(flags.declaration?.signed){
    for(const v of flags.declaration.invited)out.push(name(v)+(flags.declaration.signed.includes(v)?" signed the declaration.":" withdrew before the declaration was read."));
  }
  for(const p of [flags.exchange,flags.rescue]){
    if(p?.status)out.push(name(p.partner||p.id)+" · ballot promise "+({owed:"still outstanding",kept:"kept",broken:"broken"}[p.status]||p.status)+".");
  }
  for(const entry of logOf(s)){
    const line=lineOf(entry);
    if(/(?:broke (?:your|his)|kept (?:your|his)|broken promise|honour(?:ed)? (?:your|the)|went back on|released? (?:you|him) from|pledge laps|kept faith|reneged|withdrew his|changed his pledge|fulfil(?:led)? your)/i.test(line)&&line.length<320)out.push(line);
  }
  return [...new Set(out)];
}
function summary(s){
  const player=playerOf(s),winner=winnerOf(s),history=rounds(s),last=history.at(-1);
  const evidence=y===1492?window.__om?.computeEnding(s)?.support:null;
  let maker=!!evidence?.kingmaker;
  if(y!==1492&&winner&&winner!==player){
    maker=/pope.maker|kingmaker/i.test(($("#endtitle,#endTitle")?.textContent||"").trim())||[s.ending?.kind,s.finale?.score?.kind,s.score?.kind].includes("kingmaker");
  }
  let modern;
  if([1903,1978].includes(y)&&winner){
    modern=(y===1903?window.__om1903:window.__om)?.scoreGame?.(s);
    if(modern)maker=modern.kind==="kingmaker";
  }
  if(y===1800)maker=window.__om?.scoreGame?.(s)?.verdict?.grade==="Kingmaker";
  if(y===1559&&player!==winner)maker=!!s.cards[player]?.promisesFrom[winner];
  const data={year:y,names,player,winner,rounds:history,historical,decisions:[],promises:[],maker};
  const keyLines=[];
  if(maker&&modern?.support?.reason)keyLines.push(modern.support.reason);
  if(evidence?.delivered?.length){
    keyLines.push(evidence.delivered.map(labelFor).join(", ")+" backed "+labelFor(winner)+" after agreeing to help you. The winning margin was "+evidence.margin+".");
  }
  if(s.flags?.anagni)keyLines.push("At Anagni the defence of the election stood at "+s.flags.anagni.defence+". It needed "+s.flags.anagni.needed+".");
  for(const r of rawRounds(s))if(r.counteroffer)keyLines.push(labelFor(r.counteroffer.cardinal)+" brought a counteroffer to the floor. "+(r.counteroffer.exposed?"Your intervention became public.":"The terms stayed private."));
  if(s.flags?.declaration?.signed)keyLines.push((s.flags.declaration.endorse?"You endorsed Rampolla. ":"You opposed the veto without choosing a candidate. ")+s.flags.declaration.signed.length+" of the "+s.flags.declaration.invited.length+" cardinals you approached signed.");
  if(y===1978&&s.flags?.visit?.backed)keyLines.push("After hearing "+labelFor(s.flags.visit.visitor)+" at lunch, you backed "+labelFor(s.flags.visit.backed)+" for the third ballot.");
  if(y===1978&&s.flags?.supper?.id)keyLines.push("You raised "+labelFor(s.flags.supper.id)+" at Sunday supper with "+s.flags.supper.network+".");
  if(y===2025&&s.lunchTable?.route&&s.lunchTable.route!=="open"){
    const {host,target,route,answer}=s.lunchTable;
    keyLines.push("Over lunch with "+s.electors[host].surname+", you "+(route==="question"?(answer?"secured an answer to your question.":"couldn’t get an answer to your question."):(route==="rally"?"rallied support for ":"urged the table to back ")+s.electors[target].surname+"."));
  }
  if(y===2025&&s.releases?.length)keyLines.push(...window.__EO2025.releaseReport(s));
  const top=timeline.map((t,i)=>{
    const before=history[t.round-2]?.counts||{},after=history[t.round-1]?.counts||{};
    const move=(after[winner]||0)-(before[winner]||0);
    return {...t,i,weight:t.weight+(t.round>1&&after[winner]&&before[winner]?Math.min(2,Math.abs(move)/5):0)};
  }).sort((a,b)=>b.weight-a.weight||b.i-a.i);
  const similar=(a,b)=>{const terms=v=>new Set(v.toLowerCase().match(/[a-zà-ž]{5,}/gu)||[]);const x=terms(a),z=terms(b);return a===b||a.includes(b)||b.includes(a)||Array.from(x).filter(w=>z.has(w)).length>=Math.max(2,Math.min(x.size,z.size)*.6)};
  for(const t of top)if(!keyLines.some(line=>similar(t.text,line)))keyLines.push(t.text);
  if(last&&winner){
    const support=history.filter(r=>asArray(r.roll[player]).includes(winner));
    if(support.length)keyLines.push("You first backed "+labelFor(winner)+" on "+support[0].label.toLowerCase()+". You supported him on "+support.length+" of "+history.length+" valid papers.");
  }
  if(history.length){
    let previous="";
    for(const r of history){
      const onPaper=asArray(r.roll[player]);
      const text=onPaper.map(labelFor).join(", ");
      if(onPaper.length&&text!==previous)keyLines.push(r.label+" · You backed "+text+".");
      previous=text;
    }
  }
  data.decisions=keyLines.slice(0,3);
  data.promises=promiseReport(s,data).concat(window.EOPolitics?.lines(s,labelFor)||[]);
  return data;
}
function finishCampaign(s,report){
  const saved=get(careerKey);
  const c=saved?.state;
  if(!s.flags?.careerStart||c?.index!==4||c.seed!==s.flags.careerStart||!report.winner||!report.rounds.length)return false;
  if(c.stage==="verdict"&&c.results?.[4]?.long)c.results.pop();
  else if(c.stage!=="opening")return false;
  const convert=id=>({piccolomini:"francesco",cibo:"cibo2",dellaporta:"porta"}[id]||id);
  const rewrite=(o,map)=>Object.fromEntries(Object.entries(o).map(([k,v])=>[convert(k),map(v)]));
  const rounds=report.rounds.map(r=>({...r,counts:rewrite(r.counts,v=>v),roll:rewrite(r.roll,v=>asArray(v).map(convert))}));
  // Work from the household at the beginning of the chapter. A replay can
  // replace a result, but can never collect the same favour twice.
  if(c.house?.politics&&window.EOPolitics){
    if(!saved.beforeLong)saved.beforeLong={house:c.house,debts:c.debts,owed:c.owed};
    const {house,debts,owed}=JSON.parse(JSON.stringify(saved.beforeLong));
    c.house=house;c.debts=debts;c.owed=owed;
    for(const id of s.initialElectors){
      const key=convert(id);
      if(id==="borgia"||!house.politics[key])continue;
      const next=window.EOPolitics.assess(s,id);
      if(owed[key]&&!s.flags.favours?.[id])delete owed[key];
      if(debts[key]&&!s.flags.debts?.[id])delete debts[key];
      house.politics[key]=next;
    }
  }
  c.results.push({year:1492,winner:convert(report.winner),broker:report.maker,long:true,rounds,
    money:Math.max(0,s.cash||0),vc:c.vc,abbey:c.abbey,choice:"You played the full 1492 election."});
  c.stage="verdict";saved.at=Date.now();
  return put(careerKey,saved);
}
function challengeURL(options){
  const url=new URL(file+".html",location.href),q=url.searchParams;
  q.set("challenge",options.goal||"history");q.set("player",options.player);q.set("seed",options.seed);
  if(options.mode)q.set("mode",options.mode);
  for(const id of options.extra||[])q.append("extra",id);
  const rules=options.rules||window.EOOptions;
  if(rules){
    q.set("scenario","1");
    for(const key of ["faction","factionWeight","difficulty","power","pressure","history"])if(rules[key]!=null)q.set(key,rules[key]);
    for(const id of rules.ill||[])q.append("ill",id);
  }
  return url.href;
}
// These links replay a short, fixed path through the native game. A link
// never contains an imported save or a player's private ballot history.
const moments={
  1268:["March 1271","Orsini","Sixteen scrutinies have failed. Two kings have come to Viterbo. Can you persuade the College to give six men the decision?","Secure the election of Visconti"],
  1378:["8 April 1378","Robert of Geneva","The officials were admitted and you have lodged a protest. Your turn to speak in the chapel is coming. In the summer you must defend your account of what happened.","Become the rival pope at Fondi"],
  1458:["19 August 1458","Rodrigo de Borja","Your paper went to Rouen. The written count gives Siena nine votes and Rouen six. Three more voices would elect Siena. You can speak first, wait or get up to leave.","Elect someone other than Piccolomini"],
  1559:["25 December 1559","Carlo Carafa","Medici has promised to protect your family. Ten counts have failed. Can you persuade him to spare the Romans as well?","Secure a promise of pardon and see Medici elected"],
  1800:["28 December 1799","Bellisomi","You sent a courier to Vienna and wrote Valenti twice. Your own support has slipped from sixteen to ten. What will you make of the Emperor’s silence?","Recover the lead and become pope"],
  1903:["2 August 1903","Puzyna","You wrote Gotti twice. Rampolla has 23 votes. The Emperor’s instruction is in your pocket. When will you speak?","Get Sarto at least twelve votes on the fourth scrutiny and see him elected"],
  1978:["15 October 1978","Basil Hume","You have written Benelli’s name four times. Nine men now favour you. Find a supper table where someone will make your case on Monday.","Become pope"],
  2025:["8 May 2025","Timothy Radcliffe","Over lunch, ask a colleague to put your question about safeguarding to the leading candidate. Consider who knows you and who understands the issue.","Get a hearing at the first consistory and see that man elected"]
};
const moment=moments[y];
function objectiveLabel(goal){return goal==="moment"?moment?.[3]:objectives[goal]}
function momentResult(s,data){
  if(y===1378)return !!s.flags.playerAntipope;
  if(y===1559)return data.winner===historicalId&&s.flags.intercession?.agreed===true;
  if(y===1458)return !!data.winner&&data.winner!==historicalId;
  if(y===1903)return data.winner===historicalId&&s.history[3]?.counts.sarto>=12;
  if(y===1800||y===1978)return data.player===data.winner;
  if(y===2025)return !!s.lunchTable?.answer&&s.lunchTable.target===s.pope;
  return data.winner===historicalId;
}
function addMoment(picker,panel){
  if(!moment||!b.moment)return;
  const direct=params.get("moment")==="1"&&!params.has("challenge");
  const box=html("section","eo-moment",
    '<strong>Short challenge · '+safe(moment[0])+'</strong><p>'+safe(moment[2])+'</p>'+
    '<p><b>Your aim</b> · '+safe(moment[3])+'.</p>'+
    '<small>The opening moves are reconstructed. Starting replaces the current game in this election.</small>'+
    '<div class="eo-row"><button type="button" class="eo-take" data-act="moment">Play as '+safe(moment[1])+' →</button>'+
    (direct?'<a href="./'+file+'.html">Start at the beginning</a>':'')+'</div>');
  if(direct){picker.prepend(box);requestAnimationFrame(()=>box.scrollIntoView({block:"center"}))}
  else panel.append(box);
  box.querySelector("button").onclick=()=>{
    activeChallenge="moment";
    try{b.moment()}
    catch(error){activeChallenge="";console.error(error);notice("This challenge could not start.");return}
    schedule();
  };
}
function momentReview(s){
  let copy="";
  if(y===1458){
    const switches=s.history[1]?.accessions||[];
    const borja=switches.find(a=>a.id==="borgia");
    copy="<p>"+(borja?"You rose for "+safe(labelFor(borja.to))+".":"You made no public accession on the second scrutiny.")+
      " In his account of his own election, Piccolomini has Borja speak first, then Tebaldi, then Colonna. Those three voices gave Siena twelve. The written papers here are a reconstruction. "+
      '<a href="https://www.csun.edu/~hcfll004/SV1458.html" target="_blank" rel="noopener">Read the evidence for 1458</a>.</p>';
  }
  const readings={
    1268:["The compromise of September 1271 left the election to six cardinals. Their choice was at Acre. The sixteen failed counts in your opening are imagined.","https://www.csun.edu/~hcfll004/SV1268.html","The agreement and the letters from Viterbo"],
    1378:["The cardinals who repudiated Urban VI had already treated him as pope. In their account, fear explains both decisions. Your hearing compresses a dispute that ran for months.","https://sourcebooks.web.fordham.edu/source/grtschism1.asp","Read the case against Urban"],
    1559:["Firmano places the plea for the Romans on the way to the chapel. Carafa and Farnese asked together. Medici agreed. Here you had to decide before you knew the result.","https://www.csun.edu/~hcfll004/1559_Firmano.html","Firmano’s diary"],
    1800:["Lorenzana sounded out Herzan about Valenti in December. The authority to exclude Mattei came later. Spain never used it.","https://www.csun.edu/~hcfll004/SV1800.html","The diplomatic correspondence"],
    1903:["On your fourth scrutiny Sarto had "+(s.history?.[3]?.counts?.sarto??0)+" votes. Twelve is a target for this challenge. In the French account Rampolla actually gained a vote between the two Sunday counts, despite the veto.","https://fr.wikisource.org/wiki/Les_Derniers_jours_de_L%C3%A9on_XIII_et_le_Conclave_de_1903","Read the French account"],
    1978:["Wojtyła later recalled Wyszyński urging him to accept election on Monday, the feast of St Hedwig. Your Sunday conversation and the votes are imagined.","https://www.vatican.va/content/john-paul-ii/en/speeches/1998/october/documents/hf_jp-ii_spe_19981016_xx-pontificate.html","John Paul II remembers the election"],
    2025:["The cardinals had discussed abuse and the Church’s finances before the conclave. The lunch, the question put to the favourite and his reply are imagined.","https://press.vatican.va/content/salastampa/en/comunicazioni/2025/05/02/250502a.html","The Vatican briefing of 2 May"]
  };
  if(readings[y]){
    const [note,url,link]=readings[y];
    copy='<p>'+safe(note)+' <a href="'+url+'" target="_blank" rel="noopener">'+safe(link)+'</a>.</p>';
  }
  return copy+'<p><a href="./'+file+'.html?moment=1">Try the same position again</a> · <a href="./index.html#moments">Other challenges</a></p>';
}
function achieved(data,s){
  if(initial.goal==="moment")return momentResult(s,data);
  if(!data.winner)return false;
  switch(initial.goal){
    case "seat":return data.player===data.winner;
    case "back":return asArray(data.rounds.at(-1)?.roll[data.player]).includes(data.winner);
    case "other":return data.winner!==historicalId;
    case "history":return data.winner===historicalId&&(y!==1061||["una","recog","sine"].includes(s.ending));
    default:return false;
  }
}
function rememberEnding(s,target){
  if($("#eo-after"))return;
  const report=summary(s);
  const {winner,player,maker}=report;
  const matched=winner===historicalId;
  const isCareer=finishCampaign(s,report);
  const goal=initial.goal;
  const success=achieved(report,s);
  const ok=remember({id:isCareer?"career-"+s.seed+"-1492":runId,year:y,at:Date.now(),player:labelFor(player),winner:labelFor(winner),won:player===winner,maker,matched,goal,success,seed:s.seed});
  put(ownKey,{active:false,id:runId});
  const box=html("section","eo-archive",`<h2>The election in retrospect</h2>
    ${goal?`<p>${safe(objectiveLabel(goal))} · <strong>${success?"Achieved":"Missed"}</strong></p>`:""}
    ${goal==="moment"?momentReview(s):""}
    ${!ok?"<p>Your browser couldn’t add this result to your record.</p>":""}
    ${isCareer?'<a class="eo-link" href="./borgia.html?continue=1">Read your five-election career →</a>':""}
    <div class="eo-report-host"></div><div class="eo-replay"></div>`);
  box.id="eo-after";
  target.append(box);
  finished=game;
  const host=box.querySelector(".eo-report-host");
  if(y===1061){
    host.innerHTML=`<p>${safe(historical)}</p><p>${safe(s.endingText)}</p><h3>The bishops at the conference</h3><ul>${(s.flags?.liturgy?.conference||[]).map(row=>"<li>"+safe(row.name)+(row.assents?" gave his assent.":" objected.")+"</li>").join("")}</ul><ol>${report.decisions.map(line=>"<li>"+safe(line)+"</li>").join("")}</ol>`;
  }else if(window.EOAnalysis)window.EOAnalysis.mount(host,report);
  else host.innerHTML=`<p>${safe(historical)}</p>`;
  renderMenu(box.querySelector(".eo-replay"),true);
}
function fieldOptions(items,picked){return items.map(([id,name])=>`<option value="${safe(id)}" ${picked===id?"selected":""}>${safe(name)}</option>`).join("")}
function shareFields(el,opts,setup){
  const seed=String(opts.seed||"rome-"+makeId().slice(0,7));
  const ids=people.filter(c=>!c.optional||opts.extra?.includes(keyFor(c))||keyFor(c)===opts.player).map(c=>[keyFor(c),c.name||c.short]);
  el.innerHTML=`<div class="eo-fields">
  ${setup?`<label>Play as<select data-field="player">${fieldOptions(ids,opts.player)}</select></label>
  <label>Seed<input data-field="seed" maxlength="100" value="${safe(seed)}"></label>`:""}
  <label>Objective<select data-field="goal">${fieldOptions(Object.entries(objectives),opts.goal)}</select></label>
  </div>
  <div class="eo-row">${setup?'<button type="button" data-act="play">Start challenge</button>':""}<button type="button" data-act="copy">Copy challenge link</button></div>
  <span role="status" class="eo-feedback"></span>`;
  const getOpts=()=>({...opts,player:el.querySelector('[data-field="player"]')?.value||opts.player,
    seed:el.querySelector('[data-field="seed"]')?.value.trim()||seed,goal:el.querySelector('[data-field="goal"]').value});
  el.querySelector('[data-act="play"]')?.addEventListener("click",()=>launch(getOpts()));
  el.querySelector('[data-act="copy"]').onclick=async()=>{
    const url=challengeURL(getOpts()),status=el.querySelector(".eo-feedback");
    try{await navigator.clipboard.writeText(url);status.textContent="Copied. The link includes the player, seed and objective."}
    catch(_){status.innerHTML='<input aria-label="Challenge link" readonly>';const input=status.firstChild;input.value=url;input.select()}
  };
}
function renderMenu(element,after){
  element.innerHTML=`<div class="eo-row">${after?"":'<button type="button" data-act="save">Save in this browser</button>'}
    <a href="./index.html">All elections</a></div>
    ${checkpoints.length?`<label>Return to an earlier decision<select class="eo-scrutiny">${fieldOptions(checkpoints.map((p,i)=>[i,p.label]),checkpoints.length-1)}</select></label><button type="button" data-act="jump">Replay from here</button>
    <p>Your earlier actions and the draw stay the same. This replaces later progress in this run.</p>`:'<p>Complete the opening decisions to set your first replay point.</p>'}
    <details><summary>Set a challenge as ${safe(labelFor(initial.player))}</summary><div class="eo-share"></div></details>`;
  const save=element.querySelector('[data-act="save"]');
  if(save)save.onclick=()=>{write(b.read(),true);element.closest("dialog")?.close()};
  const rewind=element.querySelector('[data-act="jump"]');
  if(rewind)rewind.onclick=()=>{if(after||confirm("Replay from this decision? Later progress in this run will be replaced."))jump(+element.querySelector(".eo-scrutiny").value)};
  if(!after&&window.EOPolitics&&y!==1061){
    const actions=html("div","eo-meet","");
    element.prepend(actions);
    window.EOPolitics.draw(actions,b.read(),labelFor,()=>write(b.read()));
  }
  if(initial.goal==="moment"){
    const details=element.querySelector(".eo-share").parentElement;
    details.outerHTML='<a href="./'+file+'.html?moment=1">Link to this opening</a>';
  }else shareFields(element.querySelector(".eo-share"),initial,false);
}
function openMenu(){
  const dialog=html("dialog","eo-archive eo-dialog",`<div class="eo-row"><strong>${safe(title)}</strong><button class="eo-x" type="button" aria-label="Close record">×</button></div>
  <p>${safe(labelFor(initial.player))} · ${safe(initial.seed)}${initial.goal?" · "+safe(objectiveLabel(initial.goal)):""}</p><div class="eo-menu"></div>`);
  document.body.append(dialog);
  dialog.querySelector(".eo-x").onclick=()=>dialog.close();
  dialog.onclose=()=>dialog.remove();
  renderMenu(dialog.querySelector(".eo-menu"),false);dialog.showModal();
}
function menuLabel(topic){
  if(!window.EOPolitics||y===1061)return "Save & replay";
  return (topic||"Favours")+($("#savebtn,#saveBtn")?" & replay":" · save & replay");
}
function addControl(){
  if($("#eo-inplay"))return;
  const button=html("button","eo-small","");button.textContent=menuLabel();
  button.id="eo-inplay";button.type="button";button.onclick=openMenu;
  const anchor=$("#savebtn,#saveBtn,#rulesbtn2,#quitLink,#btnCode,#rulesBtn2");
  if(anchor)anchor.after(button);
  else $("#screen-game")?.prepend(button);
}

function nativeMode(){
  return $("#modeSelect")?.value||$("#modeOpen.on")?.id?.replace("modeOpen","open")||$("[data-mode].on")?.dataset.mode||($("#histmode")?($("#histmode").checked?"historical":"open"):"historical");
}
function seedBox(){return $("#seedin,#seedIn,#seed,#seedinput,#seedInput")}
function launch(opts){
  if(!people.some(c=>keyFor(c)===opts.player))return notice("Choose a player in this election.");
  if(seedBox())seedBox().value=opts.seed;
  const mode=opts.mode==="open"?"open":"historical";
  const selector=$("#modeSelect");
  if(selector&&[...selector.options].some(x=>x.value===mode))selector.value=mode;
  $("#modeSeg [data-mode='"+mode+"'],#screen-select [data-mode='"+mode+"']")?.click();
  if(y===1378)$(mode==="open"?"#modeOpen":"#modeHist")?.click();
  activeChallenge=opts.goal||"";
  b.launch(opts.player,opts.extra||[],mode);
  schedule();
}
const displaced=[];
function removeSetup(){
  // Native radio buttons, labels and handlers stay with the same DOM nodes.
  while(displaced.length){
    const [marker,node]=displaced.pop();
    if(marker.isConnected)marker.replaceWith(node);
  }
  $("#eo-setup")?.remove();
}
function renderSetup(){
  if($("#eo-setup"))return;
  const anchor=y===1061?$(".title-go"):$("#selgrid");
  if(!anchor)return;
  const picker=html("div","eo-setup",`<div class="eo-row eo-summary">
    <span class="eo-resume"></span>
    <button type="button" class="eo-disclose" aria-controls="eo-settings" aria-expanded="false">Game options</button>
    </div><div class="eo-settings" id="eo-settings" hidden>
    <div class="eo-tools eo-row">
    ${y===1061?"":'<button type="button" class="eo-random">Play a random cardinal</button>'}
    <button type="button" aria-expanded="false" class="eo-challenge">Set a challenge</button>
    </div><div class="eo-compose" hidden></div></div>`);
  picker.id="eo-setup";anchor.before(picker);
  const settings=window.EOOptions;
  const summary=picker.querySelector(".eo-summary");
  const controls=picker.querySelector(".eo-tools");
  const reveal=picker.querySelector(".eo-disclose"),panel=picker.querySelector(".eo-settings");
  const setOpen=open=>{panel.hidden=!open;reveal.setAttribute("aria-expanded",String(open))};
  reveal.onclick=()=>setOpen(panel.hidden);
  for(const node of document.querySelectorAll("[data-eo-options],[data-eo-summary]")){
    const marker=document.createComment("election setup");
    node.before(marker);displaced.push([marker,node]);
    if(node.hasAttribute("data-eo-summary"))summary.insertBefore(node,reveal);
    else panel.insertBefore(node,controls);
  }
  const lab=html("a","eo-lab","Alternative history");lab.href="./sandbox.html?year="+y;controls.append(lab);
  if(y!==1061){
    const level=html("select","eo-level",fieldOptions([["historian","Historian"],["cardinal","Cardinal"],["machiavellian","Machiavellian"]],settings?.difficulty||"cardinal"));
    level.setAttribute("aria-label","Difficulty");level.title="Historian gives you a friendlier hearing. Machiavellian makes canvassing harder and information scarcer.";
    level.onchange=()=>{window.EOOptions={...window.EOOptions,difficulty:level.value}};
    const label=html("label","eo-difficulty","Difficulty ");
    label.append(level);controls.prepend(label);
    panel.insertBefore(html("p","eo-role-guide","The stars estimate how hard it is to meet your own aim on Cardinal. One star is forgiving, five very hard. Papacy rates your chances of being elected."),controls);
  }
  const regular=people.filter(c=>!c.optional&&c.playable!==false);
  const random=picker.querySelector(".eo-random");
  if(random)random.onclick=()=>{
    const c=regular[Math.floor(Math.random()*regular.length)];
    const seed=seedBox()?.value.trim()||"draw-"+makeId().slice(0,8);
    launch({player:keyFor(c),seed,mode:nativeMode()});
  };
  const opts={player:params.get("player")||keyFor(regular[0]),seed:params.get("seed")||seedBox()?.value,goal:params.get("challenge")||"history",mode:params.get("mode")||nativeMode(),
    extra:params.getAll("extra").filter(id=>people.some(c=>c.optional&&keyFor(c)===id))};
  if(people.some(c=>keyFor(c)===opts.player&&c.optional)&&!opts.extra.includes(opts.player))opts.extra.push(opts.player);
  const compose=picker.querySelector(".eo-compose");
  const toggle=picker.querySelector(".eo-challenge");
  toggle.onclick=()=>{
    compose.hidden=!compose.hidden;toggle.setAttribute("aria-expanded",String(!compose.hidden));
    if(!compose.hidden&&!compose.children.length)shareFields(compose,{...opts,seed:params.get("seed")||seedBox()?.value||opts.seed,mode:params.get("mode")||nativeMode()},true);
  };
  if(settings&&params.get("scenario")==="1"&&opts.seed&&people.some(c=>keyFor(c)===opts.player)&&!params.has("challenge")){
    const go=html("button","eo-take","Play as "+safe(labelFor(opts.player))+" · "+safe(opts.seed));
    go.type="button";go.onclick=()=>launch({...opts,goal:""});
    const brief=html("p","eo-brief","What if… · "+[
      params.get("mode")==="open"?"Open course":null,
      settings.factionWeight?settings.faction+" "+(settings.factionWeight>0?"+":"")+settings.factionWeight:null,
      settings.power?settings.power+" ×"+settings.pressure:null,
      settings.ill.length?"Sitting out the first vote · "+settings.ill.map(labelFor).join(", "):null,
      opts.extra.length?"Additional electors · "+opts.extra.map(labelFor).join(", "):null,
      y>=1800?"Historical pull ×"+settings.history:null
    ].filter(Boolean).map(safe).join(" · "));
    brief.append(" ",go);picker.prepend(brief);
    lab.href="./sandbox.html?year="+y+"&"+params.toString();
  }
  if(Object.hasOwn(objectives,params.get("challenge")||"")&&opts.seed){
    setOpen(true);toggle.click();
    // The received link is a particular draw. To set up another, return to the ordinary chooser.
    for(const control of compose.querySelectorAll("[data-field]"))control.disabled=true;
    compose.append(html("a","eo-new","Set a different challenge"));
    compose.lastChild.href="./"+file+".html";
    compose.prepend(html("p","eo-brief",`Challenge · <strong>${safe(labelFor(opts.player))}</strong> · ${safe(opts.seed)} · ${safe(objectives[opts.goal])}`));
  }
  addMoment(picker,panel);
  const row=get(ownKey);
  if(row?.active){
    const resume=html("button","eo-return","Continue as "+safe(row.player));resume.type="button";
    resume.onclick=()=>archive("read").then(restore,()=>notice("Saved game unavailable."));
    picker.querySelector(".eo-resume").append(resume);
  }
}
function visible(el){return el&&!el.hidden&&!el.classList.contains("hidden")&&el.getClientRects().length>0}
function watch(){
  if(loading)return;
  const start=y===1061?$("#startBtn"):y===2025?$("#cover"):$("#screen-select");
  if(visible(start)){
    if(game){game=null;activeChallenge="";removeSetup()}
    renderSetup();return
  }
  const s=b.read();if(!s)return;
  if(!game||y!==1061&&game!==s||y===1061&&(game.seed!==s.seed||finished&&!s.ended))startTracking(s);
  const target=y===1061?$("#replayBtn")?.parentElement:y===1458?$(".finale"):y===2025?$("#finale"):$("#screen-end");
  const ended=s.over||s.ended||s.phase==="done";
  if(ended){
    if(visible(target)){
      trackAction(s);
      rememberEnding(s,target);
    }
    return;
  }
  addControl();
  const letters=s.counsel?.letters;
  if(window.EOPolitics&&$("#eo-inplay")&&letters?.length){
    const pledge=letters.at(-1);
    const label=pledge.round===rawRounds(s).length?(pledge.call?"Asked ":"Promised ")+labelFor(pledge.to):"Favours";
    const button=$("#eo-inplay"),text=menuLabel(label);
    if(button.textContent!==text)button.textContent=text;
  }
  if(!safePoint(s))return;
  trackAction(s);
  const label=roundKey(s);
  if(!checkpoints.some(p=>p.label===label)){
    checkpoints.push({label,raw:b.serialise(),actions:timeline.length});
    write(s);stamp=signature;
  }else if(stamp!==signature){
    stamp=signature;clearTimeout(watch.saveTimer);
    watch.saveTimer=setTimeout(()=>{const state=b.read();if(state&&!loading&&safePoint(state)&&finished!==game)write(state)},350);
  }
}
let timer;
function schedule(){clearTimeout(timer);timer=setTimeout(watch,30)}
function boot(){
  people=b.people();
  window.EOPolitics?.bind(rounds,historicalId);
  if(params.get("observe")==="1"&&window!==window.parent)return;
  names={...Object.fromEntries(people.map(c=>[keyFor(c),c.short||c.name])),prignano:"Prignano",visconti:"Visconti",anselm:"Anselm of Baggio",hildebrandus:"Hildebrand"};
  document.addEventListener("click",e=>{
    if(!(e.target instanceof Element)||e.target.closest(".eo-archive,.eo-setup,.eo-small,.eo-notice"))return;
    const btn=e.target.closest('button,[role="button"]');
    if(btn)inputLabel=xhtml(btn.innerText||btn.textContent).slice(0,190);
    const s=b.read();
    if(s&&game&&!finished&&safePoint(s)&&!visible($("#screen-select")))watch();
    if(btn&&/^(?:savebtn|saveBtn|btnCode)$/.test(btn.id)&&s&&game&&!finished&&safePoint(s))write(s);
    schedule();
  },true);
  const observer=new MutationObserver(records=>{
    if(records.some(r=>!r.target.closest?.(".eo-archive,.eo-setup,.eo-notice")))schedule();
  });
  observer.observe(document.body,{childList:true,subtree:true});
  window.addEventListener("pageshow",schedule);
  document.addEventListener("visibilitychange",()=>{
    if(!document.hidden)return;
    const s=b.read();if(s&&game&&!finished&&safePoint(s))write(s);
  });
  if(params.has("jump")){
    const key="eo.jump."+params.get("jump");
    try{const r=JSON.parse(sessionStorage.getItem(key));sessionStorage.removeItem(key);restore(r)}
    catch(_){notice("Couldn’t retrieve the earlier position.")}
  }else if(params.get("resume")==="folio"){
    if(get(ownKey)?.active)archive("read").then(restore,()=>notice("The last saved position was unavailable."));else notice("No saved election is in progress.");
  }else if(params.get("resume")==="native"){
    $("#continueBtn,#continuebtn,#resumeBtn,#resumebtn,#contBtn")?.click();
    history.replaceState(null,"",location.pathname);
  }
  watch();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);
else boot();
})();
