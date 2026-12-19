(function () {
"use strict";
const E=window.EO1503, C=E.cardinals, name=E.label, $=q=>document.querySelector(q);
const search=new URLSearchParams(location.search);
const key="eo.1503.v1";
const monthLabel=month=>month==="october"?"October":"September";
const isSep=()=>s.month==="september";
const escape=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const join=a=>a.map(name).join(", ");
const load=k=>{try{return JSON.parse(localStorage.getItem(k));}catch{return null;}};
const legacy=search.get("career")==="1"?load("eo.legacy.1503"):null;
let params={month:search.get("month"),mode:search.get("mode"),player:search.get("player"),secret:search.get("secret")==="1",
    seed:search.get("seed")||E.readLegacy(legacy)?.seed||String(Math.floor(Math.random()*90000+10000)),legacy};
let s=null,checkpoints=[],paper=[],notice="",active=null;
const dialog=$("#detail"),app=$("#app");
const btn=(act,text,value="",kind="",disabled=false)=>'<button type="button" data-do="'+act+'" data-id="'+escape(value)+'" class="'+kind+'"'+(disabled?' disabled':'')+'>'+text+'</button>';
const introArt='<svg class="rome" viewBox="0 0 520 204" aria-hidden="true"><use href="#rome"/></svg>';
const crest='<svg class="crest" viewBox="0 0 100 100" aria-hidden="true"><use href="#arms"/></svg>';
const head=(label,title)=>'<div class="rubric">'+label+'</div><h1>'+title+'</h1>';
const tag=(label,extra="")=>'<span class="tag '+extra+'">'+escape(label)+'</span>';
const note=text=>'<div class="note">'+text+'</div>';
const p=text=>'<p>'+text+'</p>';
const selectOption=(id,title,selected)=>'<option value="'+escape(id)+'"'+(id===selected?' selected':'')+'>'+escape(title)+'</option>';
const names=Object.fromEntries(Object.entries(C).map(([id,c])=>[id,c.short]));
const ordered=state=>[...state.ids].sort((a,b)=>name(a).localeCompare(name(b)));
const picker=(state,id)=>'<select id="'+id+'">'+ordered(state).map(v=>selectOption(v,name(v)+(v===state.player?" · you":""),state.sponsor)).join("")+'</select>';
const stringList=a=>a.length?'<ul>'+a.map(item=>'<li>'+escape(item)+'</li>').join("")+'</ul>':p("None yet.");
const subhead=(label,text)=>'<h3>'+label+'</h3>'+text;
const lastRound=()=>s.rounds.at(-1);
function saved(){
    const book=load(key);
    if(!book||!E.valid(book.state)||!Array.isArray(book.checkpoints)||book.checkpoints.length>14)return null;
    if(!book.checkpoints.every(c=>typeof c?.title==="string"&&E.valid(c.state)&&c.state.seed===book.state.seed&&c.state.month===book.state.month))return null;
    return book;
}
function save(){
    try{localStorage.setItem(key,JSON.stringify({state:s,checkpoints,paper}));$("#status").textContent="Saved in this browser · "+s.seed;}
    catch{$("#status").textContent="Storage unavailable · keep this page open";}
}
function checkpoint(title){
    checkpoints.push({title,state:E.clone(s)});
}
function popup(title,content){
    $("#modal-title").textContent=title;
    $("#body").innerHTML=content;
    dialog.querySelectorAll("a").forEach(a=>{a.target="_blank";a.rel="noopener noreferrer";});
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
}
function aim(state) {
    const role=E.roles[state.player];
    if(state.player==="sforza"&&!state.ids.includes("amboise"))return "Back the winner and keep the French court out of the papacy.";
    if(["medici","grimani"].includes(state.player)){
        const ally=name(role.contact),avoid=state.ids.includes(role.rival)?" Keep "+name(role.rival)+" out.":"";
        if(!state.ids.includes(role.contact))return ally+" is absent. Name the winner on your paper."+avoid;
        if(state.secret)return "Name the winner and keep "+ally+" friendly. Nobody will see his vote."+avoid;
        if(!state.ids.includes(role.rival))return "You and "+ally+" must both name the winner on your last papers.";
    }
    return role.aim;
}
function rating(state){
    const {level,papacy}=E.roleGuide(state);
    const difficulty=["","Forgiving","Manageable","Moderate","Demanding","Very hard"][level];
    return '<span title="Difficulty of the household aim">Role <span class="role-stars" role="img" aria-label="'+level+' out of 5">'+
        '★'.repeat(level)+'☆'.repeat(5-level)+'</span> '+difficulty+'</span><span>Papacy · '+papacy+'</span>';
}
function terms(){
    const role=E.roles[s.player];
    if(s.player==="soderini")return p(E.frenchConcession(s)?
        "You have secured a French concession.":"France still wants a hearing. A broken promise will not count.");
    if(s.secret&&["medici","grimani"].includes(s.player)&&s.ids.includes(role.contact))
        return p(name(role.contact)+" is "+attitude(role.contact).toLowerCase()+". "+(s.trust[role.contact]>=2?
            "You have his confidence.":"He needs to be friendly when a pope is chosen."));
    return "";
}
function inheritance(state) {
    const l=state.legacy;
    if(!l)return "";
    const allies=state.ids.filter(id=>l.friends[id]>0),enemies=state.ids.filter(id=>l.friends[id]<0);
    const family=l.kin.map(k=>({cesare:"Cesare",gandia:"Gandía",lucrezia:"Lucrezia"})[k]).filter(Boolean);
    return '<details class="record"><summary>The Borgia inheritance</summary>'+
        p(l.alternate?"Your 1492 election took a different course. We keep the 1503 calendar and the Borgia household as a political force.":"Rodrigo’s career has ended. His papers have reached your household.")+
        p("Earlier popes excluded from this roll · "+(join(l.removed)||"none"))+
        p("Old friends · "+(join(allies)||"none")+". Old enemies · "+(join(enemies)||"none")+".")+
        p("Debts you can collect · "+(join(state.oldDebts)||"none")+". Family ties · "+(family.join(", ")||"none")+".")+
        p("The old purse provides "+Math.min(300,Math.floor(l.money/1000)*100)+" extra ducats at the start.")+'</details>';
}
function setup(resetFocus=true) {
    s=null;notice="";paper=[];checkpoints=[];
    const d=E.initState(params),book=saved();
    const sep=d.month==="september";
    $("#tools").innerHTML="";
    $("#status").textContent="";
    document.body.dataset.place="gate";
    app.innerHTML='<div class="gate"><article class="illumination"><div>'+crest+
       '<div class="motto">Extra omnes · MDIII</div><h1>The two <br>conclaves</h1><div class="ornament">✦</div>'+
       '<p class="lead">'+(sep?"Louis XII has sent his chief minister to be elected pope. The cardinals he counts on have been meeting in private.":
       "Twenty-six days after his election, Pius III is dead. His old rival needs the votes of the men he threatened to ruin.")+'</p></div>'+
       introArt+'<div class="motto">Roma · '+(sep?"September":"October")+' 1503</div></article>'+
       '<section class="writing"><div class="rubric">Choose your election</div>'+
       '<div class="tabs">'+["september","october"].map((m,i)=>'<button data-do="month" data-id="'+m+'" aria-pressed="'+(d.month===m)+'">'+(i?"II":"I")+' · '+monthLabel(m)+'</button>').join("")+'</div>'+
       '<p class="muted">'+(sep?(d.legacy?.alternate?"Take over the Borgia papers in your own version of Rome. You can continue into October.":"Take your alliances into October if you wish."):"Start afresh after the death of Pius III.")+'</p>'+
       '<label for="role">Your place in the College</label><select id="role">'+Object.keys(E.roles).filter(id=>d.ids.includes(id)).map(id=>selectOption(id,C[id].name,d.player)).join("")+
       '</select><div aria-live="polite"><div class="role-rating">'+rating(d)+'</div><p class="aim">'+escape(aim(d))+'</p></div>'+
       '<label for="initial">Whom will you work for?</label>'+picker({...d,sponsor:d.ids.includes(params.sponsor)?params.sponsor:d.sponsor},"initial")+
       '<div class="split"><div><label for="mode">Course of play</label><select id="mode">'+selectOption("historical","Historical",d.mode)+selectOption("open","Open",d.mode)+'</select></div>'+
       '<div><label for="seed">Seed</label><input id="seed" maxlength="'+E.seedLimit+'" value="'+escape(d.seed)+'"></div></div>'+
       '<label class="check"><input type="checkbox" id="secret"'+(d.secret?' checked':'')+'> Keep the papers secret after counting</label>'+
       inheritance(d)+(search.get("career")==="1"&&!d.legacy?note("No Borgia career found in this browser. You can still play either election."):"")+
       btn("start","Enter Rome &nbsp; →","","primary full")+(book?btn("resume","Resume "+monthLabel(book.state.month)+" · "+name(book.state.player)+" · "+escape(book.state.seed),"","full quiet"):"")+
       '</section></div>';
    if(resetFocus)app.focus({preventScroll:true});
}
function readSettings() {
    params={...params,mode:$("#mode").value,seed:$("#seed").value||"Roma",player:$("#role").value,
        secret:$("#secret").checked,sponsor:$("#initial").value};
}
function calendar(){
    const labels=isSep()?["10 Sep","16 Sep","20 Sep","21 Sep","22 Sep"]:["21 Oct","24 Oct","29 Oct","31 Oct","1 Nov"];
    const index=(s.phase==="ballot"||s.phase==="count")?(isSep()&&s.scene===2?3:4):s.scene;
    return '<div class="calendar" aria-label="Course of the election">'+labels.map((l,i)=>'<span class="'+(i<=index?"past":"")+'"'+(i===index?' aria-current="step"':'')+'>'+l+'</span>').join("")+'</div>';
}
function memo() {
    return '<div class="notebook"><div class="rubric">Your household</div><h2>'+name(s.player)+'</h2>'+p(aim(s))+(s.phase==="ballot"?"":terms())+
        '<dl><div><dt>Ducats</dt><dd>'+s.money+'</dd></div><div><dt>Favours</dt><dd>'+s.credit+'</dd></div><div><dt>Needed</dt><dd>'+E.goal(s)+'/'+s.ids.length+'</dd></div></dl>'+
        (s.phase==="scene"||s.phase==="audience"?'<label for="sponsor">Canvass for</label>'+picker(s,"sponsor"):'<p>Canvassing for <b>'+name(s.sponsor)+'</b></p>')+
        (s.sponsor===s.player?note("A man cannot put his own name on his paper. Seek allies in several circles. Once a man has pleaded your case, speak to somebody else."+
            (s.player!=="sforza"||!s.ids.includes("amboise")?" If elected, you can hear your allies’ petition in place of naming yourself. The other terms still stand.":"")):"")+
        '<div class="buttons">'+btn("college","The College")+btn("book","Your papers")+'</div>'+
        (s.promises.some(q=>!q.status&&q.kind==="paper")?subhead("On your next paper",stringList(s.promises.filter(q=>!q.status&&q.kind==="paper").map(q=>name(q.id)+(q.id===q.to?"":" for "+name(q.to))))):"")+
        (s.history.length&&s.history.at(-1)!==notice?'<div class="dispatch"><b>Last report</b>'+p(escape(s.history.at(-1)))+'</div>':"")+
        '</div>';
}
function carried() {
    const a=s.carried;
    if(!a)return "";
    return note('<b>From September</b> · '+name(a.winner)+(a.winner!=="francesco"?" has died in this imagined second vacancy.":" was elected as Pius III and died on 18 October.")+
        (a.player!==s.player?" You now play "+name(s.player)+".":"")+
        '<br>Friends · '+(join(a.allies)||"none")+'. Opponents · '+(join(a.foes)||"none")+
        '. Your household brings '+a.purse+' unspent ducats.'+(a.pacts.limit?" The limit on new hats still stands.":""));
}
function grievances(){
    const a=s.carried;
    if(!a?.grievances?.length||s.scene!==0)return "";
    const lines=a.grievances.map(w=>{
        const p=a.promises.find(p=>p.to===w&&p.status==="broken");
        return '<li>'+escape(E.promiseText(p))+(a.amends===w?" · escort accepted":"")+'</li>';
    });
    return '<section class="request"><div class="rubric">Your word in September</div><ul>'+lines.join("")+'</ul>'+
        p("Every man you crossed has told his friends."+(s.ids.includes("giuliano")?" Della Rovere has been listening.":""))+
        (a.amends?p("You paid for "+name(a.amends)+"’s household to cross the river. The others must find their own way."):
        p("Pay for one household’s crossing to recover some trust, or go on and leave the quarrel open.")+
        '<div class="buttons">'+a.grievances.map(w=>btn("amends","Escort "+name(w)+" · 100 ducats",w,"",s.money<100)).join("")+'</div>')+
        '<small>The flooding is recorded. The quarrel and the offer are imagined.</small></section>';
}
function rival(){
    if(s.scene!==3||isSep())return "";
    if(s.bid)return note(escape(s.decisions.at(-1)));
    const offer=E.overture(s);
    if(!offer)return "";
    const {who,id,chance}=offer;
    return '<section class="request"><div class="rubric">A message from della Rovere</div>'+
        p(name(who)+" has promised to name "+name(id)+". Now the bishop of Ostia offers him a place at the head of the procession. Will you keep him?")+
        p(chance===100?"Your written agreement and the guard on the river have convinced him to stay. You could still ask for his friends.":
            "Go straight to the evening meeting and there is a "+chance+"% chance he stays with you. If he defects, he takes his paper to della Rovere.")+
        '<div class="buttons">'+btn("counter","Escort his friends · 100 ducats","escort","",s.money<100)+btn("counter","Promise him a place on your paper","word")+
        btn("counter","Leave him to decide","wait")+'</div>'+
        '<small>Either commitment secures his paper and improves your standing with his friends. This approach is imagined. <a href="https://www.csun.edu/~hcfll004/SV1503b.html" target="_blank" rel="noopener">Burchard describes the visits that evening.</a></small></section>';
}
function scene() {
    const ev=E.current(s);
    return head(ev.date+" · 1503",escape(ev.title))+(s.scene===0?carried():"")+
        p(escape(ev.text))+(!isSep()&&s.scene===4?note("Historically the election ended on 1 November. A second scrutiny here is imagined."):"")+grievances()+rival()+(!isSep()&&s.scene===0?note("If you mean to resist the favourite, get men from different circles to promise their votes before 31 October."):"")+
        '<div class="choices">'+ev.options.map((o,i)=>btn("choice",
         '<b>'+escape(o.title)+'</b><span>'+escape(o.hint)+(o.cost>s.money?" You cannot afford this.":"")+'</span>',i,"choice",o.cost>s.money)).join("")+
        '</div><small>Each decision leaves time for '+(s.scene===0||s.scene===3?"two visits.":"one visit.")+'</small>';
}
function attitude(id) {
    const t=s.trust[id];return t>=2?"Friendly":t<0?"Hostile":t===1?"Receptive":"Guarded";
}
function approach(id) {
    const available=E.available(s,id),spent=s.spent.includes(id);
    return btn("meet",'<span><strong>'+name(id)+'</strong><small>'+C[id].faction+'</small></span>'+
        tag(id===s.player?"You":!available?"En route":spent?"Seen":s.oldDebts.includes(id)?"Owes you":s.backers[id]?"Pledged":attitude(id),s.trust[id]>=2?"green":""),id,"person");
}
function audience() {
    const ap=s.appeal;
    const options=s.ids.filter(id=>E.available(s,id)&&!s.spent.includes(id));
    const favoured=[...new Set([...s.oldDebts,E.roles[s.player].contact,"carvajal","amboise","riario","sangiorgio","medici","soderini",...options])].filter(id=>options.includes(id)).slice(0,4);
    const latest=s.visits.filter(v=>v.scene===s.scene);
    const allies=!isSep()&&s.scene<3?E.delegation(s,s.sponsor):null;
    return head(E.current(s).date,(s.actions?s.actions===1?"One visit left":"Two visits left":"The hour is up"))+
        (notice?note(escape(notice)):"")+
        (allies?.men.length?p("Willing to speak for "+name(s.sponsor)+" on 31 October · "+join(allies.men)+"."):"")+
        (ap?'<section class="request"><div class="rubric">'+(ap.old?"A promise from September":"A caller · no visit required")+'</div>'+(ap.old?p("His petition went unanswered when the pope died. Refuse him again and his friends will hear about it."):"")+p('<b>'+name(ap.who)+'</b> will canvass for '+name(ap.for)+' if you put '+name(ap.id)+' on your next paper. His steward would also accept money for expenses.')+
        '<div class="buttons">'+btn("reply","Give your word","promise")+btn("reply","Pay 200 ducats","pay","",s.money<200)+btn("reply","Decline","decline")+'</div></section>':"")+
        (s.actions?'<h3>Whom will you see?</h3><div class="people">'+favoured.map(approach).join("")+'</div>'+
        btn("college","View all "+s.ids.length+" electors →","","quiet full"):"")+
        (latest.length&&s.actions===0?'<div class="small">'+latest.filter(v=>v.result!==notice).map(v=>p(escape(v.result))).join("")+'</div>':"")+
        btn("finish",s.scene<(isSep()?2:3)?"Move on to "+E.current({...s,scene:s.scene+1}).date+" →":"Prepare your paper →","","primary full")+
        (s.actions||ap?'<small>'+(s.actions?"Unused visits lapse. ":"")+(ap?"An unanswered request counts as a refusal.":"")+'</small>':"");
}
function directory(){
    popup("The College",'<label for="find">Search by name or circle</label><input id="find" type="search" autocomplete="off" placeholder="Try Rouen or Carafa">'+
        '<div class="people" id="list">'+ordered(s).map(approach).join("")+'</div>'+
        subhead("Absent in "+monthLabel(s.month),p([...E.absent,...(isSep()?["Pietro Isvalies","Ippolito d’Este"]:[])].join(", ")+"."))
        +(s.legacy?.removed.length?p("Elected earlier in your campaign · "+join(s.legacy.removed)):""));
}
function meet(id){
    active=id;
    const c=C[id],opts=E.options(s,id);
    popup(c.name,tag(c.faction)+" "+tag(id===s.player?"You":attitude(id))+
        p(escape(c.bio))+(s.backers[id]?note("Has offered to name "+name(s.backers[id])+" on his next paper."):"")+
        (s.replies[id]?p(escape(s.replies[id])):"")+
        (opts.length?'<label for="approach">Canvass for</label>'+picker(s,"approach")+
            '<div class="choices">'+opts.map(o=>btn("visit","<b>"+escape(o.title)+"</b><span>"+escape(o.text)+"</span>",o.key,"choice")).join("")+'</div>':
            p(id===s.player?"This is your own household.":!E.available(s,id)?"He has yet to reach Rome.":s.spent.includes(id)?"You have already spoken today.":"You can arrange visits after a decision."))+
        btn("college","← All electors","","quiet full"));
}
function papers() {
    popup("Your papers",subhead("Your undertaking",p("You set out to elect "+name(s.mandate)+". "+escape(aim(s))))+
        subhead("Your word",stringList(s.promises.map(E.promiseText)))+
        subhead("Pledges for this scrutiny",stringList(Object.entries(s.backers).map(([id,f])=>name(id)+" for "+name(f))))+
        subhead("The diary",stringList(s.decisions))+
        subhead("Private reports",stringList(s.visits.map(v=>name(v.id)+" · "+v.result)))+
        subhead("The count",s.rounds.map((r,i)=>btn("old",escape(r.label),i)).join("")||p("No count yet."))+
        carried()+(s.carried?stringList(s.carried.promises.map(E.promiseText)):"")+inheritance(s));
}

function ballot() {
    const owed=s.promises.filter(p=>!p.status&&p.kind==="paper").map(p=>p.id);
    const priority=[...new Set([...owed,s.sponsor,...E.rank(lastRound()?.counts||{}),"francesco","giuliano","carafa","amboise","carvajal","pallavicini","costa","riario"])].filter(id=>s.ids.includes(id)&&id!==s.player);
    return head(E.scrutinyDate(s),"Your paper")+
        p("Write up to "+E.cap(s)+" names, in order. Each counts once. "+E.goal(s)+" papers elect.")+terms()+
        (owed.length?'<div class="note">You gave your word to name '+join([...new Set(owed)])+'.</div>':"")+
        '<section class="slip"><div class="rubric">'+(s.secret?"Unsigned paper":C[s.player].name)+'</div>'+
        '<div class="chips">'+(paper.map((id,i)=>btn("omit",(i+1)+". "+name(id)+" ×",id)).join("")||"<em>Choose the first name below.</em>")+'</div>'+
        btn("seal","Seal the paper and hear the count →","","primary full",!paper.length)+'</section>'+
        '<label for="add">Add a name</label><div class="row"><select id="add"'+(paper.length>=E.cap(s)?' disabled':'')+'>'+
        [...new Set([...priority.slice(0,7),...ordered(s)])].filter(id=>id!==s.player&&!paper.includes(id)).map(id=>selectOption(id,C[id].name)).join("")+
        '</select>'+btn("add","Add","","",paper.length>=E.cap(s))+'</div>'+
        '<div class="buttons">'+priority.filter(id=>!paper.includes(id)).slice(0,8).map(id=>btn("plus","+ "+name(id),id,"quiet",paper.length>=E.cap(s))).join("")+'</div>'+
        '<small>Remove a name by selecting it on your paper. '+(s.secret?"Only totals will be read.":"Your fellow cardinals will hear what you wrote.")+'</small>';
}
function tally(round) {
    return '<table><caption>'+escape(round.label)+' · '+round.threshold+' needed</caption><thead><tr><th>Name</th><th>First</th><th>Papers</th></tr></thead><tbody>'+
        E.rank(round.counts).map(id=>'<tr><td>'+name(id)+'<span class="stroke" style="width:'+Math.round(100*round.counts[id]/s.ids.length)+'%"></span></td><td>'+(round.firsts[id]||0)+'</td><td><b>'+round.counts[id]+'</b></td></tr>').join("")+
        '</tbody></table>'+
        p("<b>Your paper</b> · "+join(round.roll[s.player]))+
        (s.secret?note("The other papers are unsigned."):'<details><summary>Read all '+s.ids.length+' papers</summary><ol class="roll">'+s.ids.map(id=>'<li><b>'+name(id)+'</b> · '+join(round.roll[id])+'</li>').join("")+'</ol></details>');
}
function count() {
    const r=lastRound(),lead=E.rank(r.counts)[0];
    const tooMany=E.rank(r.counts).filter(id=>r.counts[id]>=r.threshold).length>1;
    const message=s.winner?name(s.winner)+" is elected":s.over?"A divided College":tooMany?"Two majorities":"No election";
    const line=s.winner?r.counts[s.winner]+" of "+s.ids.length+" papers name "+name(s.winner)+".":tooMany?
        "More than one man has reached two thirds. No one is proclaimed.":
        name(lead)+" still needs "+(r.threshold-r.counts[lead])+" more papers.";
    return head("Scrutiny "+s.rounds.length,message)+p(line)+
        btn("next",s.over?"See the outcome →":"Return to the cells →","","primary full")+tally(r);
}
function reckoning() {
    const r=lastRound(),w=s.winner;
    if(!w)return "";
    const lead=r.counts[w]-r.threshold;
    const yours=r.roll[s.player].includes(w);
    const support=Object.keys(r.pledges||{}).filter(id=>r.pledges[id]===w);
    const confirmed=support.filter(id=>r.roll[id]?.includes(w));
    const named=confirmed.length+Number(yours);
    let line="";
    if(!lead&&yours)line="Without your vote the winner would have fallen one short.";
    else if(!s.secret&&named&&named>lead)line="The majority depended on papers you helped secure.";
    else if(!yours&&w!==s.player)line=name(w)+" was elected without your vote.";
    else line="The winner had "+(lead?lead+" more than the required "+r.threshold+" papers.":"exactly the required "+r.threshold+" papers.");
    if(s.secret&&support.length)line+=" You had "+support.length+(support.length===1?" pledge":" pledges")+" for him. The signatures cannot be checked.";
    if(!s.secret&&confirmed.length)line+=" "+join(confirmed)+(confirmed.length===1?" kept his word.":" kept their word.");
    return note(escape(line));
}
function audienceInOffice() {
    if(!s.settlement&&!E.needsSettlement(s))return "";
    const envoy=({soderini:"The Florentine envoy asks you to confirm the terms offered to France.",
        sforza:"Your Milanese friends ask for a hearing before you receive the French embassy.",
        grimani:"The Venetian ambassador wants you to hear the republic’s claims.",
        medici:"Your family asks you to hear its case for a return to Florence."})[s.player];
    if(s.settlement)return note(envoy+" "+(s.settlement==="honour"?"You received the deputation.":"You sent the petition back unopened."));
    return '<h3>Your first audience</h3>'+p(envoy)+
        p("You could hardly have named yourself on your paper. Hearing the petition will count in its place. You must still have met the other terms.")+
        '<div class="buttons">'+btn("settle","Hear the petition","honour","primary")+btn("settle","Send it back","refuse")+'</div>';
}
function verdict() {
    const win=s.winner,correct=win===E.historicalWinner(s.month);
    const title=correct?(isSep()?"Pius III":"Julius II"):win?name(win):"The keys remain with the College";
    const historical=isSep()?"Piccolomini appeared on only four papers in an account of the first scrutiny. After a night of visits, 32 men put him first and 36 named him on 22 September. He took his uncle’s name, Pius III.":"On 1 November Giuliano della Rovere received 36 first places. D’Amboise named Carafa first and della Rovere named d’Amboise. The new Julius II already had a ring made.";
    const ending=!win?"Five scrutinies have failed to give a single candidate the required majority. We leave the cardinals at their desks.":
        correct?(isSep()?"A deacon has been elected pope. Piccolomini must be ordained priest and consecrated bishop before his coronation. By 18 October the College will have to meet again.":"Della Rovere brings his own ring. The master of ceremonies has been promised a bishopric and a mule. Cesare has rather more at stake."):
        C[win].name+" has been elected by "+lastRound().counts[win]+" of "+s.ids.length+" cardinals. This is a departure from the surviving accounts.";
    const score=E.ambition(s);
    const result=win&&s.promises.some(p=>p.status==="due")?"The new pope’s secretary has asked for a list of the favours still to be granted.":
        win===s.mandate?"Your first candidate has the keys.":"Your first undertaking was to "+name(s.mandate)+".";
    return '<article class="verdict"><div class="ending">'+crest+head(monthLabel(s.month)+" 1503 · "+s.rounds.length+" "+(s.rounds.length===1?"scrutiny":"scrutinies"),title)+p(ending)+
        '</div><div class="review">'+tag(win===s.mandate?"Candidate elected":"Candidate missed",win===s.mandate?"green":"")+" "+tag(E.needsSettlement(s)?"Household waiting":score?"Household aim met":"Household aim missed",score?"green":"")+
        p(escape(aim(s))+" "+result)+audienceInOffice()+reckoning()+
        (isSep()&&win&&!E.needsSettlement(s)?btn("continue","Continue to October →","","primary full")+
            '<small>'+(correct?"Take your allies, enemies and unspent money with you.":"For this continuation we imagine another vacancy on 18 October. "+name(win)+" will not attend.")+'</small>':"")+
        '<div class="row"><select id="replay" aria-label="Return to a decision">'+checkpoints.map((c,i)=>selectOption(i,c.title)).join("")+'</select>'+
        btn("replay","Replay from here")+'</div><div class="buttons">'+btn("book","Your papers")+btn("new","New game")+'</div></div></article>'+
        '<section id="eo-after"></section><div hidden id="historical">'+escape(historical)+'</div>';
}
function render(start=true) {
    document.body.dataset.place=s.phase;
    document.title=monthLabel(s.month)+" 1503 · "+name(s.player)+" · Extra Omnes";
    $("#tools").innerHTML=btn("new","New game");
    if(s.phase==="end"){
        app.innerHTML=verdict();
        if(!E.needsSettlement(s))window.EOFolio?.recordAutumn?.(s);
        window.EOAnalysis?.mount($("#eo-after"),{rounds:s.rounds,year:monthLabel(s.month)+" 1503",winner:s.winner,player:s.player,names,
            decisions:s.decisions,promises:s.promises.map(E.promiseText),historical:$("#historical").textContent});
    } else {
        const content=({scene,audience,ballot,count})[s.phase]();
        app.innerHTML='<div class="page-top"><div>'+monthLabel(s.month)+' 1503 <span>· '+(s.mode==="historical"?"Historical":"Open")+(s.secret?" · Secret":"")+'</span></div>'+
        calendar()+'</div><div class="mobile-account"><span>'+name(s.player)+' · '+s.money+' ducats</span>'+btn("house","For "+name(s.sponsor)+" ↓")+'</div><div class="desk"><section class="writing">'+content+'</section><aside>'+memo()+'</aside></div>';
    }
    if(start){app.focus({preventScroll:true});window.scrollTo(0,0);}
}
function change(fn) {
    const before=s?.phase;
    if(fn()===false)return;
    if(dialog.open)dialog.close();
    if(s.phase!==before) {
        notice=s.phase==="audience"?s.history.at(-1):"";paper=[];
        if(s.phase==="scene")checkpoint(E.current(s).date);
        if(s.phase==="ballot")checkpoint("Before ballot "+(s.rounds.length+1));
    }else notice=s.history.at(-1);
    save();render();
}
function resume(book) {
    if(!book)return;
    s=book.state;checkpoints=book.checkpoints;
    paper=s.phase==="ballot"&&Array.isArray(book.paper)&&book.paper.length<=E.cap(s)&&
        new Set(book.paper).size===book.paper.length&&book.paper.every(id=>s.ids.includes(id)&&id!==s.player)?[...book.paper]:[];
    notice=s.phase==="audience"?s.history.at(-1):"";render();save();
}
function play() {
    readSettings();s=E.initState(params);E.sponsor(s,params.sponsor);
    checkpoints=[];checkpoint(E.current(s).date);save();render();
}
function act(action,id) {
    if(action==="close")return dialog.close();
    if(action==="guide"||action==="sources")return popup(action==="guide"?"How to play":"The evidence",$("#"+action).innerHTML);
    if(action==="month"){readSettings();params.month=id;params.sponsor=null;setup(false);return;}
    if(action==="start")return play();
    if(action==="resume")return resume(saved());
    if(!s)return;
    if(action==="new"){
        params={...params,month:s.month,mode:s.mode,seed:s.seed,secret:s.secret,player:s.player,sponsor:null};
        setup();window.scrollTo(0,0);return;
    }
    if(action==="amends")return change(()=>E.makeAmends(s,id));
    if(action==="counter")return change(()=>E.counter(s,id));
    if(action==="choice")return change(()=>E.resolve(s,Number(id)));
    if(action==="reply")return change(()=>E.reply(s,id));
    if(action==="college")return directory();
    if(action==="book")return papers();
    if(action==="house"){const field=$("#sponsor")||$("aside button");field.focus({preventScroll:true});$("aside").scrollIntoView({block:"start"});return;}
    if(action==="old")return popup("The scrutiny",tally(s.rounds[Number(id)])+btn("book","← Your papers"));
    if(action==="meet")return meet(id);
    if(action==="visit")return change(()=>E.visit(s,active,id));
    if(action==="finish")return change(()=>E.finishVisits(s));
    if(action==="add"||action==="plus"||action==="omit"){
        if(action==="omit")paper=paper.filter(v=>v!==id);
        else paper.push(action==="add"?$("#add").value:id);
        save();render(false);
        app.querySelector('[data-do="seal"]:not(:disabled),#add')?.focus({preventScroll:true});
        return;
    }
    if(action==="seal")return change(()=>E.vote(s,paper));
    if(action==="next")return change(()=>E.next(s));
    if(action==="settle")return change(()=>E.settle(s,id));
    if(action==="continue"){
        s=E.october(s);checkpoints=[];notice="";checkpoint(E.current(s).date);save();render();return;
    }
    if(action==="replay"){
        const index=Number($("#replay").value);
        resume({state:E.clone(checkpoints[index].state),checkpoints:checkpoints.slice(0,index+1)});
    }
}
document.addEventListener("click",e=>{
    const button=e.target.closest("button[data-do]");
    if(button&&!button.disabled)act(button.dataset.do,button.dataset.id);
});
document.addEventListener("change",e=>{
    if(["role","mode","secret"].includes(e.target.id)){
        readSettings();
        const preview=E.initState(params);
        $(".aim").textContent=aim(preview);
        $(".role-rating").innerHTML=rating(preview);
    }
    if(e.target.id==="sponsor"||e.target.id==="approach"){
        E.sponsor(s,e.target.value);save();render(false);
        if(e.target.id==="approach"){meet(active);$("#approach").focus({preventScroll:true});}
        else $("#sponsor").focus({preventScroll:true});
    }
});
document.addEventListener("input",e=>{
    if(e.target.id!=="find")return;
    const normal=t=>t.toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replaceAll("’","'");
    const q=normal(e.target.value.trim());
    $("#list").innerHTML=ordered(s).filter(id=>normal([C[id].name,C[id].faction,C[id].bio].join(" ")).includes(q)).map(approach).join("")||"<p>No matching elector.</p>";
});
dialog.addEventListener("click",event=>{
    if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}
});
window.EO1503Game={read:()=>E.clone(s),key};
const stored=search.get("resume")==="1"&&saved();
if(stored)resume(stored);else setup(false);
})();
