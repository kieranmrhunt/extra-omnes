(function(){
"use strict";
const $=id=>document.getElementById(id);
const years={
  1061:["in-nomine-domini-1061","Rome and Mantua","Who can make a pope?","The papal text of Nicholas II’s decree gives the cardinal bishops the initiative. The imperial text gives the crown a larger part. The observer follows Hildebrand as he backs Anselm. The result is the fate of the claim, measured at Mantua or at an earlier defeat.","The two texts of the decree","https://avalon.law.yale.edu/medieval/papalel.asp"],
  1268:["viterbo-1268","Viterbo","Send for the archdeacon","In 1271 six cardinals settled a dispute that had lasted nearly three years. They chose Tebaldo Visconti, away at Acre. The historical course directs an eligible committee towards him. Try the open course to see whom the six might choose instead."],
  1378:["april-1378","Rome","An Italian, at least","The cardinals had to make themselves heard above a Roman crowd. Later, when the validity of the election was at stake, witnesses disagreed about how much the shouting had mattered. The crowd setting changes fear and anger at the outset."],
  1417:["constance-1417","Constance","Six majorities","One man could lead the count and lose the election. He needed sixteen cardinals and four deputies from each of five nations. In this experiment a faction is a voting body. Choose the open course to give its preferences greater scope."],
  1458:["accession-1458","The Accession","A twelfth vote","By Piccolomini’s own account, two of his rivals tried to drag Prospero Colonna away as he rose to join him. Colonna’s public accession gave him the twelve votes he needed."],
  1492:["1492","The Keys of Heaven","Can Milan make a pope?","On the first three surviving counts, Ascanio Sforza named both Carafa and Borgia. Borgia became pope and Sforza took the chancery. Try weakening Milan’s influence, then run the same seeds with Mendoza in Rome."],
  1503:["1503","September 1503","A fortnight of bargaining","Alexander VI is dead. The French interest has a candidate in Georges d’Amboise. Can a coalition keep him out without handing the papacy to Giuliano della Rovere? In September the College settled on Francesco Piccolomini."],
  "1503b":["1503","October 1503","Back behind the doors","It was scarcely a month since the last election. This time della Rovere reached terms with Cesare Borgia and was elected on 1 November. Begin here for the historical succession, or play September first to carry your own bargains across.","Treccani · Julius II","https://www.treccani.it/enciclopedia/giulio-ii_%28Enciclopedia-dei-Papi%29/"],
  1559:["carafa-winter-1559","The Carafa Winter","A long autumn","Philip II wanted a friendlier pope after Paul IV’s hostility to Spanish rule in Naples. The Spanish ambassador had months to make his case. Raise or lower the weight of Madrid’s advice to its clients."],
  1800:["venice-1800","Venice","Under Austrian eyes","The cardinals met on a Venetian island in territory controlled by Austria. Vienna had strong preferences. No formal veto was delivered. How far can influence alone take a court?"],
  1903:["1903","The Last Veto","A message from Vienna","Cardinal Puzyna spoke against Rampolla in the name of the Austrian emperor. A veto could provoke indignation as well as obedience. Try increasing resistance in the College."],
  1978:["october-1978","October 1978","Beyond Italy","The College elected the archbishop of Kraków on 16 October. Change the pull of an Italian succession or of East–West affairs. The exchanges and individual votes are imagined.","John Paul II · biographical profile","https://www.vatican.va/special/canonizzazione-27042014/documents/biografia_gpii_canonizzazione_en.html"],
  2025:["may-2025","May 2025","Who knows whom?","Robert Prevost’s years in Peru, leadership of the Augustinians and service in Rome brought him into several different circles. Which connections matter in this College? The ballots are secret. The votes below belong to the simulation.","Leo XIV · biography","https://www.vatican.va/content/leo-xiv/en/biography/documents/biografia_leone-xiv.html"]
};
const presets={1061:"hildebrand",1268:"orsini",1378:"deluna",1417:"colonna",1458:"borgia",1492:"carafa",1503:"sforza","1503b":"sforza",1559:"medici",1800:"bellisomi",1903:"gibbons",1978:"villot",2025:"prevost"};
const add=(parent,tag,txt="",cls="")=>{const n=document.createElement(tag);n.textContent=txt;n.className=cls;parent.append(n);return n};
const option=(p,id,label)=>{const o=add(p,"option",label);o.value=id;return o};
const prettify=s=>s?String(s).replaceAll("_"," ").replace(/^./,x=>x.toUpperCase()):"No election";
const y=$("year"),result=$("result"),report=$("report"),form=$("options");
const query=new URL(location.href).searchParams;
const maxBaseSeed=$("seed").maxLength;
const suffixLength=("-"+Math.max(...Array.from($("batch").options,o=>Number(o.value)))).length;
const sorted=Object.keys(years).sort((a,b)=>parseInt(a)-parseInt(b));
for(const id of sorted)option(y,id,id.startsWith("1503")?years[id][1]:id+" · "+years[id][1]);
y.value=Object.hasOwn(years,query.get("year"))?query.get("year"):"1492";
let frame,api,names={},previous=null,token=0;
const name=id=>id==="_blank"?"Blank":Object.hasOwn(names,id)?names[id]:prettify(id);
const year=()=>parseInt(y.value);
const modern=()=>year()>=1800;
const gameURL=()=>{
  const u=new URL(years[y.value][0]+".html",location.href);
  if(year()===1503)u.searchParams.set("month",y.value==="1503b"?"october":"september");
  return u;
};
function note(){
  const [,label,title,body,source,href]=years[y.value];
  const box=$("note");box.replaceChildren();
  add(box,"span",year()===1503?label:year()+" · "+label,"rubric");
  add(box,"h2",title);add(box,"p",body);
  add(box,"a",(source||"Evidence and accounts · "+year())+" ↗").href=href||"https://www.csun.edu/~hcfll004/SV"+year()+".html";
  if(year()===1492){
    const detail=add(box,"details");add(detail,"summary","Compare the first three scrutinies");
    const t=add(detail,"table"),head=add(t,"tr");
    for(const label of ["Candidate","I","II","III"])add(head,"th",label);
    for(const row of [["Carafa",9,9,10],["Borgia",7,8,8],["Michiel",7,7,10],["da Costa",7,8,7],["della Rovere",5,5,6]]){
      const tr=add(t,"tr");for(const val of row)add(tr,"td",val);
    }
    add(detail,"p","Selected names on the surviving papers, before any public accessions. The game limits a paper to three names for play. Contemporary lists sometimes give more.");
  }
}
function pick(parent,id,title,pairs,value){
  const input=add(add(parent,"label",title),"select");input.id=id;
  for(const [v,txt] of pairs)option(input,v,txt);
  if(pairs.some(([v])=>String(v)===String(value)))input.value=value;
  return input;
}
function readings(group){return [...document.querySelectorAll('input[name="'+group+'"]:checked')].map(el=>el.value)}
function ruleSet(){
  return {history:Number($("history")?.value??1),faction:$("faction")?.value||"",factionWeight:Number($("factionWeight")?.value||0),
    power:$("power")?.value||"",pressure:Number($("pressure")?.value??1),difficulty:$("difficulty")?.value||"cardinal",
    extra:readings("extra"),ill:readings("ill")};
}
function controls(q){
  const root=$("rules");root.replaceChildren();
  const supports=k=>api.supports.includes(k);
  $("batch").value=["10","25","50","100"].includes(q.get("batch"))?q.get("batch"):"100";
  // Reserve the longest draw suffix even when the player changes batch size.
  const limit=Math.min(maxBaseSeed,(api.seedLimit??Infinity)-suffixLength);
  $("seed").maxLength=limit;
  $("seed").value=q.get("seed")?.trim().slice(0,limit).replace(/[\uD800-\uDBFF]$/,"")||"vespers";
  if(supports("history"))pick(root,"history",modern()?"Historical pull":"Course",modern()?
    [[0,"None"],[.5,"Weaker"],[1,"Usual"],[1.5,"Stronger"],[2,"Double"]]:
    [[1,"Historical"],[0,"Open"]],q.get("history")??(q.get("mode")==="open"?"0":"1"));
  const factions=[...new Set(api.roster.map(c=>c.faction).filter(Boolean))];
  if(supports("faction")&&factions.length){
    const row=add(root,"div","","pair");
    pick(row,"faction",year()===1417?"Bench":"Faction",factions.map(v=>[v,prettify(v)]),q.get("faction"));
    pick(row,"factionWeight","Standing",[[-2,"Disgraced"],[-1,"Weaker"],[0,"Usual"],[1,"Stronger"],[2,"Ascendant"]],q.get("factionWeight")??0);
  }
  if(supports("power")&&api.powers?.length){
    const row=add(root,"div","","pair");
    pick(row,"power","Influence",api.powers.map(k=>[k,({Romans:"Roman crowd",charles:"Charles of Anjou",empire:"Empire"})[k]||prettify(k)]),q.get("power")||(year()===1492?"milan":""));
    pick(row,"pressure","Pressure",[[0,"None"],[.5,"Half"],[1,"Usual"],[1.5,"Stronger"],[2,"Double"]],q.get("pressure")??1);
  }
  for(const id of ["extra","ill"]){
    if(!supports(id))continue;
    const group=add(root,"details");add(group,"summary",id==="extra"?"Invite absent or disputed electors":"Miss the first vote · up to two");
    const list=add(group,"div","","choices");
    for(const c of api.roster.filter(c=>!!c.absent===(id==="extra"))){
      const label=add(list,"label"),check=add(label,"input");
      check.type="checkbox";check.name=id;check.value=c.id;check.checked=q.getAll(id).includes(c.id)&&(id==="extra"||readings(id).length<2);
      if(check.checked)group.open=true;
      label.append(c.name);
    }
  }
  if(supports("difficulty")||modern())pick(root,"difficulty","Difficulty when playing",[["historian","Historian"],["cardinal","Cardinal"],["machiavellian","Machiavellian"]],q.get("difficulty")||"cardinal");
  update(q.get("player")||presets[y.value]);
}
function params(){
  const p=new URLSearchParams({year:y.value,seed:$("seed").value.trim()||"vespers",player:$("player").value,batch:$("batch").value});
  for(const [k,v] of Object.entries(ruleSet()))if(Array.isArray(v)){for(const id of v)p.append(k,id)}else p.set(k,v);
  return p;
}
function link(seed){
  const u=gameURL(),p=params();p.delete("year");p.delete("batch");
  p.set("scenario","1");p.set("mode",p.get("history")==="0"?"open":"historical");
  if(seed)p.set("seed",seed);
  for(const [k,v] of p)u.searchParams.append(k,v);
  return u.href;
}
function update(who){
  // A seed field can lose focus while a different election is still loading.
  if(!api)return;
  const {extra,ill}=ruleSet(),picker=$("player"),id=who||picker.value;
  for(const box of document.querySelectorAll('input[name="ill"]'))box.disabled=!box.checked&&ill.length>=2;
  picker.replaceChildren();
  for(const c of api.roster)if(c.playable!==false&&(!c.absent||extra.includes(c.id))&&!ill.includes(c.id))option(picker,c.id,c.name);
  if([...picker.options].some(o=>o.value===id))picker.value=id;
  $("play").href=link();
  $("simulate").textContent="Run "+$("batch").value;
  $("status").textContent="";
  const u=new URL(location.href);u.search=params();history.replaceState(null,"",u);
}
function change(q){
  token++;api=null;previous=null;frame?.remove();form.hidden=true;result.replaceChildren();report.replaceChildren();note();
  $("status").textContent="Opening the election…";$("progress").hidden=true;
  const f=frame=document.createElement("iframe");
  f.title="Simulation engine";f.hidden=true;
  const url=gameURL();url.searchParams.set("observe","1");f.src=url.href;
  f.onload=()=>{
    if(frame!==f)return;
    try{
      api=f.contentWindow.EOSandbox;
      if(!api?.roster?.length)throw Error("Missing game");
      names={...api.names,...Object.fromEntries(api.roster.map(c=>[c.id,c.name]))};
      controls(q);form.hidden=false;
    }catch(e){
      $("status").textContent=location.protocol==="file:"?"Your browser isolates local files. Use the web edition to compare elections. ":"The election failed to open. ";
      add($("status"),"a","Play the standalone election").href=gameURL().href;
      if(location.protocol==="file:")add($("status"),"a"," · Web edition").href="https://kieranmrhunt.github.io/extra-omnes/sandbox.html?year="+y.value;
    }
  };
  document.body.appendChild(f);
}
function bar(parent,id,n,total,old){
  const row=add(parent,"div","","track");
  add(row,"span",name(id));
  const line=add(row,"div","","rule");add(line,"b","",api.historicalWinner===id?"real":"").style.width=(100*n/total)+"%";
  if(old!=null)add(line,"b","","compare").style.width=(100*old/total)+"%";
  add(row,"span",String(n)+(old==null?"":" / "+old),"num");
}
function explainDivision(round,front){
  const bodies=new Map();
  for(const voter of api.roster){
    if(!Object.hasOwn(round.roll,voter.id))continue;
    const group=voter.faction||"Independent";
    if(!bodies.has(group))bodies.set(group,[]);
    bodies.get(group).push(voter);
  }
  if(!bodies.size||!front.length)return;
  const panel=add(report,"details");
  const council=year()===1417;
  panel.open=council;
  add(panel,"summary",council?"The six majorities":"Where did the votes come from?");
  const picker=pick(panel,"inspectName","Candidate",front.map(([id,n])=>[id,name(id)+" · "+n]),front[0][0]);
  const figures=add(panel,"div");
  function recount(){
    figures.replaceChildren();
    for(const [group,members] of bodies){
      const voters=members.filter(v=>[round.roll[v.id]].flat().includes(picker.value));
      const need=council?group==="cardinals"?16:4:members.length;
      const row=add(figures,"details");
      const caption=prettify(group)+" · "+voters.length+(council?(voters.length>=need?" ✓":" · short by "+(need-voters.length)):" of "+need);
      add(row,"summary",caption);
      add(row,"small",voters.map(v=>v.name).join(", ")||"No support.");
    }
  }
  add(panel,"small",council?"Sixteen cardinals and four deputies on each bench are needed.":"Simulated papers grouped by the affiliations used in the game. Select a group to see names.");
  picker.onchange=recount;recount();
}
function review(run,step=0){
  report.replaceChildren();
  const rows=run.rounds,last=step>=rows.length-1,round=rows[step];
  add(report,"span","Draw · "+run.seed,"rubric");
  add(report,"small",run.conditions);
  if(year()===1061){
    add(report,"h3",run.detail);
    add(report,"small",run.turns+" turns · "+run.score+" points");
    const plain=s=>String(s||"").replace(/<[^>]+>/g,"");
    add(report,"p",plain(run.endingText));
    if(run.conference.length){
      add(report,"h3","The bishops at the conference");
      for(const row of run.conference)add(report,"small",row.name+" · "+(row.assents?"assented":"objected"));
    }
    const history=add(report,"details");add(history,"summary","Follow Hildebrand’s decisions");
    for(const event of run.chronicle)add(history,"p",event.date+" · "+plain(event.text));
  }else{
    if(round){
      add(report,"h3","Scrutiny "+(step+1)+(last?" · final count":""));
      add(report,"small",year()===1417?"Each of the six bodies must consent separately.":round.threshold?"Needed for election · "+round.threshold:"Votes received");
      const top=Object.entries(round.counts).filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]).slice(0,7);
      for(const [id,n] of top)bar(report,id,n,Math.max(round.threshold||0,top[0][1],1));
      explainDivision(round,Object.entries(round.counts).filter(([id,n])=>n>0&&id!=="_blank").sort((a,b)=>b[1]-a[1]));
    }
    if(last){
      add(report,"h3",run.winner?"Elected · "+name(run.winner):"No election");
      add(report,"small","Historical result · "+name(api.historicalWinner));
    }
  }
  const nav=add(report,"div","","controls");
  if(step>0)add(nav,"button","← Back").onclick=()=>review(run,step-1);
  if(!last){
    add(nav,"button","Next scrutiny →").onclick=()=>review(run,step+1);
    add(nav,"button","See the result").onclick=()=>review(run,rows.length-1);
  }
  add(nav,"a","Play this draw →","btn").href=run.link;
  if(last&&rows.length)window.EOAnalysis.mount(report,{year:year(),names,winner:run.winner,rounds:rows});
}
const tally=runs=>runs.reduce((m,r)=>m.set(r.winner,(m.get(r.winner)||0)+1),new Map());
function display(batch,prev){
  const {list,seed}=batch;
  const data=tally(list),old=prev?tally(prev.list):null;
  const n=list.length,dates=year()===1061;
  const durations=list.map(r=>dates?r.turns:r.rounds.length).sort((a,b)=>a-b);
  const median=(durations[Math.floor((n-1)/2)]+durations[Math.floor(n/2)])/2;
  const changed=list.filter((r,i)=>prev&&prev.list[i].winner!==r.winner).length;
  const summary=add(result,"div","","score");
  function stat(label,value){const p=add(summary,"div");add(p,"small",label);add(p,"strong",value)}
  stat("Seed",seed);stat("Runs",n);stat(dates?"Median turns":"Median ballots",median);
  if(prev)stat("Changed",changed+" / "+n);
  add(result,"small",batch.description);
  if(prev)add(result,"small","Previous · "+prev.description);
  add(result,"h3",dates?"Outcomes":"Elections won");
  if(!dates)add(result,"small","Gold marks the historical winner · "+name(api.historicalWinner));
  if(prev)add(result,"small","This batch / previous batch in green. Same seeds in the same order.");
  const keys=[...new Set([...data.keys(),...(old?.keys()||[]),...(dates?[]:[api.historicalWinner])])];
  for(const id of keys.sort((a,b)=>(data.get(b)||0)-(data.get(a)||0)))bar(result,id,data.get(id)||0,n,old?old.get(id)||0:null);
  if(!prev)add(result,"small","Change a setting and run this batch size again to compare the same draws.");
  const picker=add(result,"div","","controls");
  const select=add(picker,"select");select.setAttribute("aria-label","Inspect a run");
  list.forEach((r,i)=>option(select,i,(i+1)+" · "+name(r.winner)+(prev&&prev.list[i].winner!==r.winner?" (was "+name(prev.list[i].winner)+")":"")));
  add(picker,"button","Inspect").onclick=()=>review(list[Number(select.value)]);
  select.onchange=()=>review(list[Number(select.value)]);
}
function busy(active){
  $("progress").hidden=!active;
  $("changes").disabled=active;y.disabled=active;
  for(const id of ["reset","copy"])$(id).disabled=active;
  $("play").hidden=active;
}
function description(o){
  const words=[];
  for(const id of ["history","faction","factionWeight","power","pressure"]){
    const node=$(id);if(!node)continue;
    if(id.startsWith("faction")&&!o.factionWeight||["power","pressure"].includes(id)&&o.pressure===1)continue;
    words.push((id==="history"&&modern()?"Historical pull · ":"")+node.selectedOptions[0].textContent);
  }
  if(o.extra.length)words.push("Present · "+o.extra.map(name).join(", "));
  if(o.ill.length)words.push("First vote missed · "+o.ill.map(name).join(", "));
  return words.join(" · ")||"Usual conditions";
}
async function run(n){
  if(!api||$("changes").disabled)return;
  const generation=++token,o=ruleSet(),seed=params().get("seed");
  const batch={list:[],seed,description:description(o)};
  const prev=previous?.seed===seed&&previous.list.length===n?previous:null;
  result.replaceChildren();report.replaceChildren();$("status").textContent="";
  $("meter").max=n;$("meter").value=0;$("done").textContent="0 / "+n;busy(true);
  if(innerWidth<781)$("progress").scrollIntoView({block:"center"});
  try{
    let tick=0;
    for(let i=0;i<n;i++){
      if(performance.now()-tick>45||i===0){
        await new Promise(resolve=>setTimeout(resolve,8));
        if(generation!==token)return;
        tick=performance.now();
      }
      const draw=i?seed+"-"+(i+1):seed;
      const row=api.run(draw,{...o,difficulty:"cardinal"});
      if(row.detail)names[row.winner]=row.detail;
      batch.list.push({...row,seed:draw,link:link(draw),conditions:batch.description});
      $("meter").value=i+1;$("done").textContent=(i+1)+" / "+n;
    }
    if(n===1)review(batch.list[0]);
    else{display(batch,prev);previous=batch}
    $("status").textContent=n===1?"Draw complete.":n+" runs complete.";
    if(innerWidth<781)(n===1?report:result).scrollIntoView({block:"start"});
  }catch(err){
    $("status").textContent="The election stopped at draw "+(batch.list.length+1)+". No partial result was added.";
    console.error(err);
  }finally{if(generation===token)busy(false)}
}
$("cancel").onclick=()=>{token++;busy(false);$("status").textContent="Stopped. The last complete batch is still available for comparison."};
$("reset").onclick=()=>controls(new URLSearchParams({seed:$("seed").value,batch:$("batch").value}));
$("copy").onclick=async()=>{
  const u=new URL(location.href);u.search=params();
  try{await navigator.clipboard.writeText(u.href);$("status").textContent="Experiment link copied."}
  catch{const i=add($("status"),"input");i.value=u.href;i.readOnly=true;i.select()}
};
form.onchange=e=>{if(e.target.id!=="player")update();else update(e.target.value)};
$("seed").oninput=()=>{$("play").href=link()};
form.onsubmit=e=>{e.preventDefault();run(1)};
$("simulate").onclick=()=>run(+$("batch").value);
y.onchange=()=>change(new URLSearchParams({seed:$("seed").value,batch:$("batch").value}));
change(query);
})();
