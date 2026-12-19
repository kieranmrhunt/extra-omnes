/* Extra Omnes, 1503. Deterministic simulation shared by the page and the
 * hands-off election runner. No clock, storage or DOM in this file. */
(function (root, data) {
"use strict";
const {cardinals:C,roles,circles,shared,issues,absent}=data;
const months=["september","october"];
const circleName=group=>group==="curia"?"old Curia":circles[group];
const september=s=>s.month==="september";
const cap=s=>september(s)?5:3;
const goal=s=>Math.ceil(2*s.ids.length/3);
const historicalWinner=month=>month==="october"?"giuliano":"francesco";
const has=(o,k)=>!!o && Object.prototype.hasOwnProperty.call(o,k);
// An observer draw may contain all 80 characters of the batch seed plus "-100".
const seedLimit=100;
const cleanSeed=value=>typeof value==="string"||typeof value==="number"?String(value).trim().slice(0,seedLimit):"";
const clipped=(x,min,max,d=0)=>Number.isFinite(x)?Math.max(min,Math.min(max,x)):d;
const bump=(m,id,n)=>{m[id]=(m[id]||0)+n};
const label=id=>C[id]?.short||"the College";
const last=s=>s.rounds.at(-1);
const nextPaper=s=>s.rounds.length+1;
const rank=counts=>Object.keys(counts).sort((a,b)=>counts[b]-counts[a]||a.localeCompare(b));
const clone=s=>JSON.parse(JSON.stringify(s));
const eligible=(s,id)=>s.ids.includes(id);
const first=(s,...choices)=>[...choices,...s.ids].find(x=>eligible(s,x));
const maxRounds=5;
function hash(value) {
    let h=2166136261;
    for (const ch of String(value)) h=Math.imul(h^ch.codePointAt(0),16777619);
    return h>>>0;
}
function random(s) {
    let x=s.rng;
    x^=x<<13;x^=x>>>17;x^=x<<5;
    s.rng=x>>>0;
    return s.rng/4294967296;
}
const any=(s,arr)=>arr[Math.floor(random(s)*arr.length)];
const roster=(month="september",winner="francesco",past=[])=>Object.values(C).filter(c=>
    !past.includes(c.id) && (month==="october"?c.id!==winner:!["este","isvalies"].includes(c.id)));
function readLegacy(raw) {
    if(!raw || !Array.isArray(raw.winners)||raw.winners.length!==5)return null;
    const record={seed:cleanSeed(raw.seed),mode:raw.mode==="open"?"open":"historical",
        removed:[],friends:{},owed:[],alliances:{},offices:[],kin:[],money:Math.floor(clipped(raw.money,0,30000)),
        alternate:raw.winners[4]!=="borgia"};
    for(const k of ["gandia","cesare","lucrezia"]) if((raw.house?.kin||raw.family)?.[k]===true)record.kin.push(k);
    for(const id of shared) {
        if(raw.winners.includes(id)) {record.removed.push(id);continue}
        const p=raw.house?.politics?.[id];
        const flag=raw.house?.alliances?.[id];
        const regard=clipped(p?.regard,0,100,50+6*clipped(raw.friends?.[id],-4,4));
        const trust=clipped(p?.trust,0,100,clipped(raw.trust?.[id],0,100,50));
        if(flag==="broken"||flag==="kept")record.alliances[id]=flag;
        if(Number.isFinite(raw.house?.offices?.[id]))record.offices.push(id);
        record.friends[id]=Math.round(clipped((regard+trust-100)/25+(flag==="broken"?-2:flag==="kept"?1:0)
          +(record.offices.includes(id)?1:0),-3,3));
        if((raw.owed?.[id]===true||clipped(raw.owed?.[id],0,99)>0||clipped(p?.debt,0,100)>=30)&&flag!=="broken")
            record.owed.push(id);
    }
    return record;
}
function initState(o={}) {
    const legacy=readLegacy(o.legacy);
    const month=o.month==="october"?"october":"september";
    const seed=cleanSeed(o.seed)||legacy?.seed||"Roma";
    const previous=o.previous;
    const removed=legacy?.removed||previous?.legacy?.removed||[];
    const prior=previous?.winner||(!removed.includes("francesco")?"francesco":null);
    const ids=roster(month,prior,removed).map(c=>c.id);
    const player=has(roles,o.player)&&ids.includes(o.player)?o.player:Object.keys(roles).find(id=>ids.includes(id));
    const mode=(o.mode||legacy?.mode)==="open"?"open":"historical";
    const s={version:1,month,mode,seed,rng:hash(seed+"|"+month)||1,player,ids,
      phase:"scene",scene:0,actions:0,history:[],rounds:[],visits:[],decisions:[],promises:[],replies:{},intelligence:{},
      pulse:{},favour:{},trust:{},vows:{},backers:{},signals:{},pacts:{frenchTerms:false},oldDebts:[],
      money:600,credit:3,secret:o.secret===true,legacy:legacy||previous?.legacy||null,prior:month==="october"?prior:null,
      carried:null,winner:null,over:false,mandate:null,sponsor:null,appeal:null,spent:[],front:null};
    s.sponsor=first(s,historicalWinner(month),"carafa","pallavicini");
    s.mandate=s.sponsor;
    for(const id of ids) {
        const ally=id===roles[player].contact;
        s.trust[id]=ally?2:C[id].group===C[player].group?1:0;
        s.favour[id]={}; s.pulse[id]=(random(s)-.5)*(mode==="open"?3.5:1.1);
        s.signals[id]=Math.floor(random(s)*3);
    }
    if(s.legacy) {
        const l=s.legacy;
        s.money+=Math.min(300,Math.floor(l.money/1000)*100);
        s.oldDebts=l.owed.filter(id=>eligible(s,id)&&id!==s.player);
        for(const id of ids) {
            if(l.friends[id])bump(s.trust,id,l.friends[id]);
            if(l.kin.includes("cesare")&&C[id].group==="spain")bump(s.trust,id,1);
            if(l.kin.includes("lucrezia")&&id==="este")bump(s.trust,id,2);
            if(l.kin.includes("gandia")&&id==="colonna")bump(s.trust,id,-1);
        }
    }
    if(previous) {
        s.carried={winner:prior,rounds:previous.rounds.length,player:previous.player,
          purse:previous.money,allies:[],foes:[],promises:previous.promises.map(p=>({...p})),
          pacts:{...previous.pacts},mandate:previous.mandate,grievances:[]};
        s.money=300+Math.min(800,previous.money);
        s.credit=clipped(previous.credit,1,5);
        s.oldDebts=previous.oldDebts.filter(id=>eligible(s,id)&&id!==s.player);
        for(const id of ids) {
            if(id===s.player||!eligible(previous,id))continue;
            const score=previous.trust[id];
            s.trust[id]=clipped(score,-4,4);
            if(score>=2)s.carried.allies.push(id);
            if(score<0)s.carried.foes.push(id);
            if(C[id].group==="france"&&frenchConcession(previous))bump(s.trust,id,1);
            if(previous.pacts.rome&&C[id].group==="rome")bump(s.trust,id,1);
        }
        // Only a known breach can follow the household. A secret paper
        // leaves no public witness, even if its author knows he broke faith.
        if(prior!==previous.player)for(const p of previous.promises){
            if(p.status!=="broken"||p.kind==="paper"&&previous.secret||
               !eligible(s,p.to)||p.to===s.player||s.carried.grievances.includes(p.to))continue;
            s.carried.grievances.push(p.to);
            const circle=C[p.to].group;
            court(s,circle,-1);
            if(eligible(s,"giuliano"))move(s,"giuliano",circle,.9);
        }
        if(previous.pacts.limit)s.pacts.limit=true;
        if(previous.pacts.safe)s.pacts.safe=true;
        s.history.push("Since September · "+label(prior)+" has died. You have "+s.money+" ducats and "+s.carried.allies.length+" friends in the College.");
    }
    return s;
}
function october(previous) {
    if(!previous||!september(previous)||!previous.over||!previous.winner)throw Error("Finish September first.");
    return initState({month:"october",seed:previous.seed,player:previous.player,secret:previous.secret,mode:previous.mode,previous});
}
function available(s,id) {
    if(!eligible(s,id)||id===s.player)return false;
    return september(s)||!((id==="isvalies"&&s.scene<1)||(id==="este"&&s.scene<2));
}
const chosen=(s,...ids)=>[...ids,...s.ids].find(id=>id!==s.player&&available(s,id));
const front=s=>rank(last(s)?.counts||{})[0]||s.sponsor;
function frenchConcession(s) {
    // Old saves used one flag for public terms and private promises. Recover
    // the former from the dated choices when the two were recorded together.
    const publicTerms=s.pacts.frenchTerms??(s.pacts.france&&s.decisions.some(line=>
        / · (Leave the number open|Offer France the legation|Go to .+’s cell)$/.test(line)));
    return !!publicTerms||s.promises.some(p=>p.kind==="france"&&(!p.status||p.status==="due"));
}
function delegation(s,id) {
    const men=Object.keys(s.backers).filter(who=>s.backers[who]===id&&s.trust[who]>=0&&available(s,who));
    const circles=[...new Set(men.map(who=>C[who].group))];
    const names=men.slice(0,2).map(label).join(" and ")+(men.length>2?" and their friends":"");
    return {men,circles,names,reach:Math.min(2,circles.length)};
}
// An invented second scrutiny for October. The first choices on the papers
// can stand while two households seek a common second name.
function secondNames(s){
    if(september(s)||s.mode!=="open"||s.phase!=="scene"||s.rounds.length!==1||s.credit<2||s.over)return null;
    const counts=last(s).counts,gap=counts[s.front]-(counts[s.sponsor]||0);
    if(gap<1||gap>5)return null;
    const men=Object.values(s.vows).filter(v=>v.for===s.sponsor&&v.who!==s.player&&v.who!==s.sponsor&&s.trust[v.who]>0);
    if(men.length<2)return null;
    return men.sort((a,b)=>s.trust[b.who]-s.trust[a.who]).slice(0,2).map(v=>v.who);
}
function current(s) {
    const n=s.scene;
    const dean=first(s,"carafa","costa"), oak=first(s,"giuliano","riario","basso","colonna","pallavicini");
    const senior=first(s,"francesco","costa","sangiorgio");
    const main=front(s);
    const french=first(s,"amboise","trivulzio"),spanish=first(s,"carvajal","castro"),jurist=first(s,"sangiorgio","costa");
    const other=first(s,...[dean,"carvajal","amboise"].filter(id=>id!==main));
    const order=september(s)?["10 September","16 September","20 September","21 September · night"]:
        ["21 October","24 October","29 October","31 October · evening"];
    const date=order[n]||"After scrutiny "+s.rounds.length;
    const opt=(title,hint,candidate,group,weight,pact,cost=0)=>({title,hint,candidate,group,weight,pact,cost});
    const pair=secondNames(s);
    if(n>3)return {date,title:"A second list",text:label(main)+" has "+last(s).counts[main]+" names on the papers. A fresh scrutiny is possible. The men in the adjoining cells want to know which way you will go.",
        options:[
            opt("Bring the waverers to "+label(main),"Help the leader. Risk losing the men you canvassed for someone else.",main,"all",1.15,"rally"),
            opt("Send for "+label(other),"Ask the College to start again. The leader loses ground.",other,"all",2.5,"block"),
            opt("Hold out for "+label(s.sponsor),s.pacts.letters?
                "Spend another 100 ducats. Most of your friends have already seen the list.":
                "Spend 100 ducats on a final round of letters to your friends.",s.sponsor,"all",s.pacts.letters ? .55 : 2.9,"letters",100),
            ...(pair?[opt("Ask for a second name",
                label(s.sponsor)+" trails by "+(last(s).counts[main]-last(s).counts[s.sponsor])+". Spend two favours. Name "+pair.map(label).join(" and ")+" on your next paper. They will ask their friends to add "+label(s.sponsor)+" to theirs.",
                s.sponsor,"all",1.1,"seconds")]:[])
        ]};
    if(september(s))return [
        {date,title:"The price of a passage",text:!eligible(s,"sforza")?"D’Amboise and d’Aragona arrive in Rome. The French minister expects his journey to end in the papal palace. The Italians have other plans.":"Three cardinals enter Rome together. D’Amboise has brought Sforza and d’Aragona with him. The French minister believes their friends will elect him. Outside, the crowd is cheering for Milan.",
            options:[
                opt("Give Rouen your own vote","Name d’Amboise on your first paper. His friends will listen to you.","amboise","france",1.7,"word"),
                opt("Pass on Venice’s advice","Urge the Italian courts to back "+label(oak)+". Rouen will hear of it.",oak,"italy",2.2,"rome"),
                opt("Pay for an escort","Spend 200 ducats to bring the Spaniards safely through the streets. Carvajal will speak for you.","carvajal","spain",1.5,"safe",200)
            ]},
        {date,title:"Two adjoining cells",text:"The Mass of the Holy Spirit is over. Pallavicini, who expects to be pope, objects to sleeping beside "+label(senior)+". Burchard is redrawing the plan. There is time to send him a note.",
            options:[
                opt("Arrange the exchange","Bring Pallavicini closer to the Spaniards. He owes you a visit.","pallavicini","spain",2.6,"rooms"),
                opt("Keep the older men together","Give "+label(dean)+" the evening to agree a list with the Curia.",dean,"curia",2.4,"elders"),
                opt("Take the spare cell","Let your own name circulate as a compromise. Your rivals will know why.",s.player,"all",2.2,"self")
            ]},
        {date,title:"Nine copies of the articles",text:"The secretaries are copying the terms the next pope will swear to. One proposal would forbid him to make new cardinals until the College has fallen below twenty-four. Three households have already asked for hats.",
            options:[
                opt("Insist on the limit","Help "+label(senior)+". No more petitions for red hats."+(s.promises.some(p=>p.kind==="hat"&&!p.status)?" This breaks your word to a family.":""),senior,"curia",2.2,"limit"),
                opt("Leave the number open","Offer the French a hearing for their nominees. D’Amboise can still count on them.","amboise","all",1.45,"france"),
                opt("Back the dean’s list","Argue for "+label(dean)+" in return for a hearing for the Roman families.",dean,"rome",2.5,"rome")
            ]},
        {date,title:"After supper",text:"The count is over. Servants carry notes along the passage. Some say "+label(senior)+" would give "+(eligible(s,"sforza")?"Rouen and Milan":"Rouen")+" rooms in the palace. Others reckon the Spaniards can still name the next pope.",
            options:[
                opt("Go to "+label(senior)+"’s cell","Bring the two parties together. A place in the palace for Rouen may settle it.",senior,"all",3.6,"france"),
                opt("Knock at "+label(main)+"’s door","Give the leader a night to finish what he began. Risk a second refusal.",main,"all",3.2,"rally"),
                opt("Offer "+label(s.sponsor)+" to the Spaniards","Pay 200 ducats for messengers. Ask Carvajal to bring his following.",s.sponsor,"spain",5.3,"counter",200)
            ]}
    ][n];
    const opposition=delegation(s,dean),list=delegation(s,s.sponsor);
    return [
        {date,title:"The Tiber rises",text:"The water has reached the road to the Vatican. Yesterday the cardinals ordered the Orsini out of the Borgo. This morning some of the French and Spaniards dare not cross it for Mass."+
            (s.pacts.safe?" The men you escorted in September have sent for you.":""),
            options:[
                opt("Pay for guarded boats","Spend 200 ducats. The Spaniards will deal with you directly.",spanish,"spain",2,"safe",200),
                opt("Go in with the Roman barons","They want "+label(dean)+" to defend their estates. His rivals will remember the company you kept.",dean,"rome",2.8,"rome"),
                opt("Take the road with "+label(oak),"Show the Curia who can keep order in the Borgo.",oak,"curia",1.7,"road")
            ]},
        {date,title:"News from Hungary",text:"Pietro Isvalies is back from his legation. By the time the College receives him formally, he will have heard three versions of what the French have been promised. Yours could be the first.",
            options:[
                opt("Offer France the legation","Ask "+label(oak)+" to let "+label(french)+" handle French affairs. He might withdraw.",oak,"france",3.2,"france"),
                opt("Ask "+label(french)+" to stand","Persuade his friends to keep their first choice. Give him a place on your paper.",french,"france",3.3,"word"),
                opt("Send Isvalies to "+label(dean),"Build an alternative among the older cardinals. Leave France waiting.",dean,"curia",3.2,"elders")
            ]},
        {date,title:"Cesare comes to terms",text:"D’Este arrived late last night. Now Cesare Borgia wants a guarantee. Give him the Church’s banner and command of its troops, and he will ask the Spanish cardinals to support "+label(oak)+". They have interests of their own.",
            options:[
                opt("Witness the agreement","Cesare keeps his command. "+label(oak)+" gains Spanish support and the barons turn on you.",oak,"spain",5.8,"banner"),
                opt("Offer safe conduct instead","Guarantee his passage without the command. Your Spanish friends can stay together.",spanish,"spain",4.5,"passage"),
                opt("Put a rival agreement in writing","Spend 200 ducats. Offer Cesare your protection if he speaks for "+label(s.sponsor)+".",s.sponsor,"spain",6,"counter",200)
            ]},
        {date,title:"Congratulations before the vote",text:"The doors are sealed. The men outside "+label(oak)+"’s cell are already addressing him as pope. "+label(jurist)+" has stayed away. The written scrutiny is tomorrow.",
            options:[
                opt("Join the procession","Many of the undecided men will follow you.",oak,"all",2.6,"rally"),
                opt("Wait with "+label(jurist),opposition.men.length?
                    "Call a meeting for "+label(dean)+". Count on "+opposition.names+" to bring friends.":
                    "Ask the others to meet at "+label(dean)+"’s cell. Nobody has agreed to bring friends.",
                    dean,"all",.08+.35*opposition.reach,"block"),
                opt("Read out your own list","Spend 100 ducats on the clerks. "+(list.men.length?
                    "Put "+list.names+" at the head of the appeal for "+label(s.sponsor)+".":
                    "Only your name stands behind "+label(s.sponsor)+"."),
                    s.sponsor,"all",.35+.5*list.reach,"letters",100)
            ]}
    ][n];
}

const stateCanAct=s=>s.phase==="audience"&&s.actions>0&&!s.over;
function sponsor(s,id) {
    if(s.over||s.phase==="count"||!eligible(s,id))return false;
    s.sponsor=id;
    if(!s.decisions.length)s.mandate=id;
    return true;
}
function move(s,id,group,delta) {
    if(!eligible(s,id))return;
    for(const v of s.ids) if(v!==id&&(group==="all"||C[v].group===group))bump(s.favour[v],id,delta);
}
function court(s,group,amount) {
    for(const id of s.ids)if(C[id].group===group)bump(s.trust,id,amount);
}
function bind(s,id,to,kind="paper") {
    const existing=s.promises.find(x=>x.to===to&&x.id===id&&x.kind===kind&&!x.status);
    if(!existing)s.promises.push({id,to,kind,round:nextPaper(s),status:null});
}
function report(s,who,message) {
    s.history.push(message);
    if(who)s.replies[who]=message;
    return true;
}
function makeAmends(s,who){
    const a=s.carried;
    if(!a||s.scene!==0||s.phase!=="scene"||!a.grievances?.includes(who)||a.amends||s.money<100)return false;
    const circle=C[who].group;
    s.money-=100;
    a.amends=who;
    court(s,circle,1);bump(s.trust,who,2);
    if(eligible(s,"giuliano"))move(s,"giuliano",circle,-.9);
    s.decisions.push("21 October · Paid for "+label(who)+"’s household to cross the river.");
    return report(s,who,label(who)+" accepts your escort. His friends will listen again.");
}
// Della Rovere hears of a rival list before the procession. Choose the most
// exposed man across all rival claims, even if the player changes sponsor.
function overture(s){
    if(september(s)||s.mode!=="open"||s.scene!==3||s.phase!=="scene"||s.bid||
       !eligible(s,"giuliano"))return null;
    const party=Object.keys(s.backers).filter(w=>w!=="giuliano"&&s.backers[w]!=="giuliano"&&available(s,w));
    if(party.length<2)return null;
    const who=party.sort((a,b)=>s.trust[a]-s.trust[b])[0];
    const secure=!!(s.pacts.safe&&s.pacts.counter&&s.trust[who]>=1);
    const chance=secure?100:clipped(25+s.trust[who]*15+s.credit*4,5,89);
    return {who,id:s.backers[who],chance};
}
function counter(s,reply){
    const offer=overture(s);
    if(!offer||!["escort","word","wait"].includes(reply)||reply==="escort"&&s.money<100)return false;
    const {who,id,chance}=offer,group=C[who].group;
    const stays=reply!=="wait"||hash(s.seed+"|procession|"+who)%100<chance;
    s.bid={...offer,reply,stays};
    if(reply==="escort"){
        s.money-=100;move(s,id,group,.8);bump(s.trust,who,1);
    }else if(reply==="word"){
        bind(s,who,who);move(s,id,group,.55);bump(s.trust,who,1);
    }else if(!stays){
        s.backers[who]="giuliano";move(s,id,group,-1.2);move(s,"giuliano",group,.8);
        bump(s.trust,who,-1);
    }
    const text=label(who)+(stays?" keeps his word to "+label(id)+".":" crosses the passage to della Rovere. The "+circleName(group)+" follow his lead.")+
        (reply==="word"?" You owe him a place on your next paper.":reply==="escort"?" Your men escort his household.":"");
    s.decisions.push("31 October · "+text);
    return report(s,who,text);
}
function resolve(s,index) {
    if(s.phase!=="scene"||s.over||!Number.isInteger(index))return false;
    const event=current(s), choice=event.options[index];
    if(!choice||choice.cost>s.money)return false;
    if(overture(s)){
        // Moving directly to the procession leaves the ally to decide.
        // Rebuild the list and its reach if he has changed sides.
        counter(s,"wait");
        return resolve(s,index);
    }
    const {pact,candidate:id,group,weight}=choice;
    const seconds=pact==="seconds"?secondNames(s):null;
    if(pact==="seconds"&&!seconds)return false;
    s.money-=choice.cost;
    move(s,id,group,weight);
    if(group!=="all")move(s,id,"all",weight*.17);
    if(s.mode==="open")move(s,id,"all",.17);
    s.pacts[pact]=true;
    const effect=[label(id)+" gains ground"+(group==="all"?" across the College":" with the "+circleName(group))+"."];
    if(s.scene===3&&s.bid)effect.unshift(label(s.bid.who)+(s.bid.stays?" resists della Rovere’s invitation.":" deserts "+label(s.bid.id)+" for della Rovere."));
    if(seconds){
        s.credit-=2;
        for(const who of seconds){
            bind(s,who,who);
            s.backers[who]=id;
            move(s,id,C[who].group,3.5);
        }
        move(s,front(s),"all",-2);
        s.seconds={men:seconds,id};
        effect.push(seconds.map(label).join(" and ")+" take your list to their friends. Both expect a place on your next paper.");
    }
    if(pact==="word"){
        bind(s,id,id);court(s,"france",1);
        effect.push("You owe "+label(id)+" a place on your next paper.");
    }
    if(pact==="safe"||pact==="passage")court(s,"spain",1);
    if(pact==="safe"&&s.carried?.pacts.safe){s.credit++;effect.push("Your Spanish friends recognise the escort you paid for in September.");}
    if(pact==="france"){s.pacts.frenchTerms=true;court(s,"france",1);}
    if(pact==="rome"){court(s,"rome",1);bump(s.trust,"amboise",-1);}
    if(pact==="rooms"&&!s.oldDebts.includes("pallavicini")){s.oldDebts.push("pallavicini");effect.push("You can call in a favour from Pallavicini.");}
    if(pact==="elders"||pact==="limit")court(s,"curia",1);
    if(pact==="limit")for(const p of s.promises){
        if(p.kind!=="hat"||p.status)continue;
        p.status="broken";
        delete s.backers[p.to];bump(s.trust,p.to,-3);
        s.credit=Math.max(0,s.credit-1);
        effect.push(label(p.to)+" has heard about the limit on red hats. He tears up your petition.");
    }
    if(pact==="self") {s.sponsor=s.player;court(s,"curia",-1);}
    if(pact==="banner"){court(s,"rome",-1);court(s,"spain",1);}
    if(pact==="counter"){
        s.pacts.backed=id;
        if(s.pacts.safe) {
            move(s,id,"spain",1.2);
            effect.push("The men you brought through the streets vouch for your word.");
        }
        if(eligible(s,"carvajal")&&id!=="carvajal")s.backers.carvajal=id;
    }
    if(!september(s)&&s.scene===3&&(pact==="block"||pact==="letters")){
        // Only men who had already promised a paper can bring a circle to the
        // meeting. A second voice from the same circle cannot move it twice.
        const supporters=delegation(s,id);
        const rival=first(s,"giuliano","riario","basso","colonna","pallavicini");
        if(pact==="block"&&rival!==id)move(s,rival,"all",-.08-.3*supporters.reach);
        for(const circle of supporters.circles){
            move(s,id,circle,1.15);
            if(rival!==id)move(s,rival,circle,-.5);
        }
        effect.push(supporters.men.length?
            "Word spreads to the "+supporters.circles.map(circleName).join(" and the ")+", thanks to "+supporters.names+".":
            "Few men stop to listen. You have two visits left before the vote.");
    }else if(pact==="block"){
        const rival=front(s);
        if(rival!==id)move(s,rival,"all",-1.6);
    }
    s.decisions.push(event.date+" · "+choice.title);
    s.phase="audience";
    s.spent=[];
    s.actions=s.scene===0||s.scene===3?2:1;
    if(s.scene===0&&s.carried){
        const due=s.carried.promises.find(p=>p.status==="due"&&available(s,p.to));
        if(due) {
            const requested=chosen(s,C[due.to].friend,"carafa","amboise");
            s.appeal={who:due.to,id:requested,for:s.sponsor,round:nextPaper(s),old:true};
        }
    }
    if(s.scene===1||s.scene===3) {
        const who=s.scene===1?chosen(s,roles[s.player].contact,"riario","basso"):chosen(s,...["carvajal","castro","serra"].filter(v=>v!==s.bid?.who));
        const target=first(s,C[who].friend,"carafa","amboise");
        const idToAsk=target===s.player||target===s.sponsor?chosen(s,"pallavicini","costa","podocatar"):target;
        s.appeal={who,id:idToAsk,for:s.sponsor,round:nextPaper(s)};
        if(s.appeal.who===s.appeal.for)s.appeal.who=chosen(s,"serra","castro");
    }
    return report(s,null,effect.join(" "));
}
function reply(s,action) {
    // Answering a caller costs no visit, even after the final visit of the day.
    if(s.phase!=="audience"||s.over||!s.appeal||!["promise","pay","decline"].includes(action))return false;
    const {who,id,for:f,old}=s.appeal;
    if(action==="pay"&&s.money<200)return false;
    s.appeal=null;
    let words="";
    if(action==="decline"){
        bump(s.trust,who,old?-3:-1);
        if(old){court(s,C[who].group,-1);s.credit=Math.max(0,s.credit-1);}
        move(s,id,C[who].group,old?1.75:.6);
        words=label(who)+" canvasses for "+label(id)+" without you.";
    } else {
        if(action==="pay")s.money-=200;
        else bind(s,id,who);
        bump(s.trust,who,old?2:1);if(who!==f)s.backers[who]=f;
        move(s,f,C[who].group,action==="promise"?1.5:1);
        words=label(who)+" takes "+label(f)+"’s name to the "+circleName(C[who].group)+
            (action==="promise"?". You owe "+label(id)+" a place on your paper.":" at your expense.");
    }
    if(old){
        const original=s.carried.promises.find(p=>p.status==="due"&&p.to===who);
        if(original)original.status=action==="decline"?"broken":"kept";
        words=(action==="decline"?"The old promise is broken. ":"The old account is settled. ")+words;
    }
    s.decisions.push(current(s).date+" · "+words);
    return report(s,who,words);
}
function chances(s,id) {
    const t=s.trust[id]||0, fav=C[id].friend===s.sponsor?2:0;
    return clipped(Math.round(44+10*t+fav*7+4*s.credit-(s.sponsor===s.player?9:0)),12,94);
}
function options(s,id) {
    if(!stateCanAct(s)||!available(s,id)||s.spent.includes(id))return [];
    const candidate=label(s.sponsor), self=s.sponsor===id,group=C[id].group;
    const reasons=[
        {key:"ask",title:"Ask for a reading",text:"Get a private estimate of support and a possible second name. He may mislead you."},
        {key:"plead",title:"Make the case for "+candidate,text:self?"Ask him to rally his friends.":chances(s,id)+"% chance of a pledge, given his friends and your standing."}
    ];
    // Once he has heard this case, go to another household or change tack.
    if(s.visits.some(v=>v.key==="plead"&&v.id===id&&v.for===s.sponsor))reasons.pop();
    if(s.oldDebts.includes(id)&&!self)
        reasons.push({key:"debt",title:"Call in the debt",text:"He will name "+candidate+". The debt is discharged."});
    const opposing=Object.keys(s.vows).find(k=>(k==="france"&&group==="italy")||(k==="italy"&&group==="france")||
        (k==="spain"&&group==="rome")||(k==="rome"&&group==="spain"));
    if(!has(s.vows,group))reasons.push({key:"pledge",title:"Undertake to "+issues[group],
        text:opposing?"Conflicts with your word to "+label(s.vows[opposing].who)+". He will withdraw his support.":"Win his circle for "+candidate+". You will owe him a hearing after the election."});
    if(!s.pacts.limit&&s.money>=300&&!self)
        reasons.push({key:"hat",title:"Press a kinsman’s claim",text:"Spend 300 ducats on a petition for a red hat. He will support "+candidate+". Word may reach the dean."});
    if(s.credit>0&&!self)reasons.push({key:"warn",title:"Show him a rival list",text:"Spend one favour. Weaken his preferred candidate among his friends. He will resent it."});
    return reasons;
}
const candidates=s=>[...new Set(["carafa","giuliano","amboise","francesco","carvajal","castro","costa","pallavicini","sangiorgio","riario","podocatar","sforza",s.player,s.sponsor,...Object.values(s.backers),...Object.values(s.vows).map(a=>a.for),...Object.keys(s.favour[s.player]||{})])].filter(id=>eligible(s,id));
function preference(s,v,id) {
    if(v===id)return -Infinity;
    const faction=C[v].group;
    const base=({carafa:3.2,giuliano:3,amboise:2.5,francesco:1.25,carvajal:2.8,castro:2.1,
        costa:2.1,pallavicini:2.45,sangiorgio:1.65,riario:1.65,podocatar:1.25,sforza:1.7})[id]||1;
    let value=base+s.pulse[id]+(s.favour[v][id]||0);
    if(C[v].friend===id)value+=1.35;
    if(C[id].group===faction)value+=.65;
    if(faction==="spain"&&id==="castro")value+=1;
    if(faction==="france"&&id==="amboise")value+=.8;
    if(faction==="rome"&&id==="giuliano")value+=1;
    // A promise puts one name on a paper. Convincing the rest of the
    // household takes more, particularly for the young Florentine exile.
    if(id===s.player) {
        const circles=Object.values(s.vows).filter(p=>p.for===id).length;
        const reluctance=({sforza:2.6,grimani:3.1,soderini:3.4,medici:4})[id];
        // Promises, petitions and letters to the same people overlap.
        value-=.48*Math.max(0,(s.favour[v][id]||0)-3);
        value-=reluctance+Math.max(0,3-circles)*.55;
    }
    const weight=s.mode==="historical"?1:.25;
    if(september(s)){
        if(s.rounds.length===0&&id==="francesco")value-=1.4*weight;
        if(s.rounds.length>0&&id==="francesco")value+=6.3*weight;
    }else if(id==="giuliano"){
        value+=weight*(s.pacts.banner?4.8:3.25);
        if(s.pacts.passage&&faction==="spain")value-=1;
    }
    const missed=s.rounds.length-(september(s)?1:0);
    if(missed>0) {
        // Following the last published count is attractive, but not compulsory.
        const counts=last(s).counts, lead=s.front;
        value+=(counts[id]||0)/s.ids.length*missed*3;
        if(id===lead)value+=missed*2.5;
    }
    return value;
}
function ordered(s,v,noise=0) {
    return candidates(s).filter(id=>id!==v).map(id=>({id,score:preference(s,v,id)+(noise?noise*(random(s)-.5):0)}))
        .sort((a,b)=>b.score-a.score).map(row=>row.id);
}
function visit(s,id,key) {
    const action=options(s,id).find(a=>a.key===key);
    if(!action)return false;
    const f=s.sponsor, group=C[id].group, name=label(id);
    let result="";
    s.spent.push(id);s.actions--;
    if(key==="ask") {
        const pool=ordered(s,id);
        const reliable=s.trust[id]>=2||(s.trust[id]>=0&&s.signals[id]!==0);
        const tip=pool[reliable?0:2],second=pool[1];
        const groupMembers=s.ids.filter(v=>C[v].group===group&&v!==tip);
        const certain=groupMembers.filter(v=>s.backers[v]===tip||ordered(s,v)[0]===tip).length;
        const n=clipped(certain+(reliable?0:2),1,groupMembers.length);
        s.intelligence[id]={tip,n,second,scene:s.scene};
        result=name+" reckons "+label(tip)+" can count on "+n+" of the "+circleName(group)+
          ". He also mentions "+label(second)+". "+(s.trust[id]>=2?"You have dealt with him before.":"You have only his word for it.");
        bump(s.trust,id,1);
    }
    if(key==="debt"||key==="hat") {
        if(key==="hat")s.money-=300;
        else s.oldDebts=s.oldDebts.filter(x=>x!==id);
        s.backers[id]=f;bump(s.trust,id,1);
        result=name+" promises to write "+label(f)+" on his next paper.";
        if(key==="hat"){
            bind(s,f,id,"hat");
            if(random(s)<.42) {
                court(s,"curia",-1);move(s,f,"curia",-1.65);s.credit=Math.max(0,s.credit-1);
                result+=" The dean has seen a copy. The older men turn against your candidate.";
            }
        }
    }
    if(key==="pledge"){
        const rival=({france:"italy",italy:"france",spain:"rome",rome:"spain"})[group];
        if(rival&&s.vows[rival]){
            const prior=s.vows[rival];
            move(s,prior.for,rival,-2.6);
            delete s.backers[prior.who];bump(s.trust,prior.who,-3);
            const breached=s.promises.find(p=>p.kind===rival&&!p.status);
            if(breached)breached.status="broken";
            s.credit=Math.max(0,s.credit-1);
            delete s.vows[rival];
            result=label(prior.who)+" withdraws his support. ";
        }
        bind(s,f,id,group);s.vows[group]={who:id,for:f};bump(s.trust,id,2);
        if(f!==id)s.backers[id]=f;
        move(s,f,group,2.6);
        result+=name+" takes your undertaking to his friends. They will hear "+label(f)+" out.";
    }
    if(key==="plead"){
        if(random(s)*100<chances(s,id)){
            if(f!==id)s.backers[id]=f;
            move(s,f,group,f===id?2.3:1.1);bump(s.trust,id,1);
            result=f===id?name+" sends his secretary round the "+circleName(group)+".":name+" promises "+label(f)+" his vote and goes to speak to his friends.";
        }else {
            const own=ordered(s,id).find(x=>x!==f);
            move(s,own,group,.55);bump(s.trust,id,-1);
            result=name+" declines. His friends are already talking about "+label(own)+".";
        }
    }
    if(key==="warn"){
        const rival=ordered(s,id).find(x=>x!==f);
        s.credit--;move(s,rival,group,-3);move(s,f,group,.8);bump(s.trust,id,-2);
        result=name+" cannot account for two names on your list. "+label(rival)+" loses ground. You have made an enemy.";
    }
    s.visits.push({id,key,for:f,scene:s.scene,result});
    return report(s,id,result);
}
function finishVisits(s) {
    if(s.phase!=="audience"||s.over)return false;
    if(s.appeal)reply(s,"decline");
    s.actions=0;
    if(s.scene<(september(s)?2:3)) {s.scene++;s.phase="scene";}
    else s.phase="ballot";
    return true;
}
function aiPaper(s,v) {
    const order=ordered(s,v,s.mode==="open"?4.7:3.5);
    const pledged=s.backers[v];
    const paper=pledged&&pledged!==v?[pledged]:[];
    const density=september(s)&&s.rounds.length===0?[1,2,2,2,3,3,3,4,5]:[1,1,1,1,1,1,1,2,2,3];
    const count=any(s,density);
    for(const id of order)if(paper.length<count&&!paper.includes(id))paper.push(id);
    if(s.seconds&&s.rounds.length===1&&v!==s.seconds.id&&paper.length<cap(s)&&!paper.includes(s.seconds.id)&&
        s.seconds.men.some(w=>C[v].group===C[w].group)&&hash(s.seed+"|second|"+v)%100<65)paper.push(s.seconds.id);
    return paper;
}
function adjudicate(s,paper) {
    for(const p of s.promises) {
        if(p.status||p.round!==nextPaper(s)||p.kind!=="paper")continue;
        const kept=paper.includes(p.id);
        p.status=kept?"kept":"broken";
        if(!s.secret){
            bump(s.trust,p.to,kept?1:-3);
            s.credit=clipped(s.credit+(kept?1:-1),0,6);
            if(!kept) {
                court(s,C[p.to].group,-1);
                move(s,p.id,C[p.to].group,1);
            }
        }
        report(s,null,(kept?"You kept":"You broke")+" your word to "+label(p.to)+(p.id===p.to?"":" over "+label(p.id))+
            (s.secret?". The paper bears no signature.":kept?". He thanks you.":". His friends will hear of it."));
    }
}
const scrutinyDate=s=>september(s)?["21 September","22 September"][s.rounds.length]||"Further scrutiny "+nextPaper(s):
    s.rounds.length?"Further scrutiny "+nextPaper(s):"1 November";
function vote(s,paper,watch=false) {
    if(s.phase!=="ballot"||s.over||(!watch&&(!Array.isArray(paper)||!paper.length||paper.length>cap(s)||
      paper.length!==new Set(paper).size||paper.some(id=>id===s.player||!eligible(s,id)))))return false;
    const counts={},firsts={},roll={};
    for(const v of s.ids){
        const chosen=v===s.player&&!watch?[...paper]:aiPaper(s,v);
        for(const id of chosen)bump(counts,id,1);
        bump(firsts,chosen[0],1);
        if(!s.secret||v===s.player)roll[v]=chosen;
    }
    adjudicate(s,roll[s.player]);
    const qualified=rank(counts).filter(id=>counts[id]>=goal(s));
    const labelDate=scrutinyDate(s);
    s.rounds.push({counts,firsts,roll,threshold:goal(s),label:labelDate,pledges:{...s.backers}});
    s.winner=qualified.length===1?qualified[0]:null;
    s.front=rank(counts)[0];
    s.backers={};
    s.over=!!s.winner||s.rounds.length>=maxRounds;
    s.phase="count";
    if(s.over) {
        for(const p of s.promises)if(!p.status){
            p.status=s.winner===p.id&&!(p.kind==="hat"&&s.pacts.limit)?"due":"lapsed";
        }
    }
    return true;
}
function next(s) {
    if(s.phase!=="count")return false;
    if(s.over)s.phase="end";else {s.scene++;s.phase="scene";}
    return true;
}
function needsSettlement(s) {
    return s.phase==="end"&&s.winner===s.player&&!s.settlement&&
        (s.player!=="sforza"||!eligible(s,"amboise"));
}
function settle(s,choice) {
    if(!needsSettlement(s)||!["honour","refuse"].includes(choice))return false;
    s.settlement=choice;
    s.decisions.push("First audience · "+(choice==="honour"?"Hear the petition of your allies.":"Dismiss the petition."));
    return true;
}
function ambition(s) {
    const w=s.winner;
    if(!w)return false;
    const first=s.rounds[0].roll[s.player];
    const mine=last(s).roll[s.player];
    const backed=w===s.player?s.settlement==="honour":mine.includes(w);
    if(s.player==="sforza")return eligible(s,"amboise")?first.includes("amboise")&&w!=="amboise":backed&&C[w].group!=="france";
    if(s.player==="soderini")return frenchConcession(s)&&backed;
    const role=roles[s.player];
    return w!==role.rival&&backed&&(!eligible(s,role.contact)||(s.secret?s.trust[role.contact]>=2:
        Boolean(last(s).roll[role.contact]?.includes(w))));
}
// Starting effort for the household aim. In an unsigned game, Medici and
// Grimani must secure their contact's trust instead of matching his paper.
function roleGuide(s) {
    const open=s.mode==="open",sep=september(s),role=roles[s.player];
    const partner=["medici","grimani"].includes(s.player)&&eligible(s,role.contact);
    let level=1;
    if(s.player==="sforza")level=eligible(s,"amboise")?1:2;
    if(s.player==="soderini")level=2;
    if(partner)level=2+Number(s.secret);
    if(open&&sep)level++;
    const papacy=open||s.player==="sforza"?"Outside chance":"Long shot";
    return {level,papacy};
}
function promiseText(p) {
    return label(p.to)+" · "+(p.kind==="paper"?"Name "+label(p.id)+" on paper "+p.round:
          p.kind==="hat"?"Seek a red hat for a relative":"Undertake to "+issues[p.kind])+
          " · "+({kept:"kept",broken:"broken",due:"still to honour",lapsed:"lapsed"})[p.status||"due"];
}

function advanceAI(s) {
    if(s.phase==="end")return false;
    if(s.phase==="scene"){
        const options=current(s).options;
        let choice=null;
        if(s.mode==="historical"&&random(s)<(september(s)?.87:.67))
            choice=(september(s)?[0,0,0,0]:[2,0,0,0])[s.scene];
        if(choice==null||options[choice].cost>s.money)
            choice=any(s,options.map((o,i)=>i).filter(i=>options[i].cost<=s.money));
        if(s.mode==="open"||s.scene>=4)sponsor(s,any(s,ordered(s,s.player,4).slice(0,4)));
        else if(!september(s)&&eligible(s,"carafa")&&s.pulse.carafa-s.pulse.giuliano>.7){
            // A few exceptionally well connected deans can assemble an Italian opposition.
            sponsor(s,"carafa");
            choice=([1,2,1,1][s.scene]??0);
        }
        // Changing the candidate can close the meeting of two friendly circles.
        if(options[choice].pact==="seconds"&&!secondNames(s))choice=0;
        return resolve(s,choice);
    }
    if(s.phase==="audience"){
        if(s.appeal)return reply(s,random(s)>.5?"promise":"decline");
        if(!s.actions||random(s)<.27)return finishVisits(s);
        const who=any(s,s.ids.filter(id=>available(s,id)&&!s.spent.includes(id)));
        return visit(s,who,any(s,options(s,who)).key);
    }
    if(s.phase==="ballot")return vote(s,null,true);
    if(s.phase==="count")return next(s);
    return false;
}
function runHeadless(o={}) {
    const s=initState(o);
    let steps=0;
    while(s.phase!=="end"&&++steps<100)if(!advanceAI(s))throw Error("No advance at "+s.phase);
    if(s.phase!=="end")throw Error("Unresolved election");
    return s;
}
function sandbox(month,legacy) {
    month=month==="october"?"october":"september";
    return {
        roster:initState({month,legacy}).ids.map(id=>({id,name:C[id].name,faction:C[id].faction,playable:has(roles,id)})),
        historicalWinner:historicalWinner(month),supports:["history"],seedLimit,
        run(seed,opts={}) {
            const s=runHeadless({month,seed,legacy,mode:Number(opts.history)===0?"open":"historical"});
            return {winner:s.winner,rounds:s.rounds};
        }
    };
}
const object=x=>x&&typeof x==="object"&&!Array.isArray(x);
function valid(s) {
    try {
        const strings=x=>Array.isArray(x)&&x.every(v=>typeof v==="string");
        const ids=x=>strings(x)&&x.every(id=>has(C,id));
        const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
        if(!object(s)||s.version!==1||!months.includes(s.month)||!has(roles,s.player)||
            !["open","historical"].includes(s.mode)||!["scene","audience","ballot","count","end"].includes(s.phase)||
            !s.seed||cleanSeed(s.seed)!==s.seed||!Number.isInteger(s.rng)||s.rng<1||s.rng>4294967295||
            typeof s.secret!=="boolean"||typeof s.over!=="boolean"||!Number.isInteger(s.scene)||s.scene<0||s.scene>8||
            !Number.isInteger(s.actions)||s.actions<0||s.actions>2||!Number.isFinite(s.money)||s.money<0||!Number.isFinite(s.credit)||
            !ids(s.ids)||!ids(s.oldDebts)||!ids(s.spent)||!strings(s.history)||!strings(s.decisions)||
            !Array.isArray(s.promises)||!Array.isArray(s.visits)||!Array.isArray(s.rounds)||s.rounds.length>maxRounds||
            ![s.player,s.sponsor,s.mandate].every(id=>eligible(s,id)))return false;
        if(s.legacy&&(!ids(s.legacy.removed)||!s.legacy.removed.every(id=>shared.includes(id))||
            !ids(s.legacy.owed)||!object(s.legacy.friends)||!strings(s.legacy.kin)))return false;
        if(s.carried&&(!ids(s.carried.allies)||!ids(s.carried.foes)||!object(s.carried.pacts)||
            !Array.isArray(s.carried.promises)||s.carried.winner!==s.prior))return false;
        if(s.carried?.grievances!==undefined&&(!ids(s.carried.grievances)||september(s)||
            s.carried.grievances.some(id=>!eligible(s,id)||!s.carried.promises.some(p=>p.to===id&&p.status==="broken"))||
            new Set(s.carried.grievances).size!==s.carried.grievances.length))return false;
        if(s.carried?.amends!==undefined&&!s.carried.grievances?.includes(s.carried.amends))return false;
        if(s.seconds!==undefined&&(september(s)||s.mode!=="open"||s.scene<4||!eligible(s,s.seconds?.id)||
            !ids(s.seconds.men)||new Set(s.seconds.men).size!==2||s.seconds.men.length!==2||
            !s.seconds.men.every(v=>eligible(s,v)&&s.promises.some(p=>p.kind==="paper"&&p.id===v&&p.round===2))))return false;
        if(s.bid!==undefined&&(!object(s.bid)||september(s)||s.mode!=="open"||s.scene<3||
            !["escort","word","wait"].includes(s.bid.reply)||![s.bid.who,s.bid.id,"giuliano"].every(id=>eligible(s,id))||
            new Set([s.bid.who,s.bid.id,"giuliano"]).size!==3||!Number.isInteger(s.bid.chance)||
            s.bid.chance<5||s.bid.chance>100||s.bid.stays!==(s.bid.reply!=="wait"||hash(s.seed+"|procession|"+s.bid.who)%100<s.bid.chance)))return false;
        if(s.prior&&(!has(C,s.prior)||september(s)||["este","isvalies"].includes(s.prior)))return false;
        if(!equal(s.ids,roster(s.month,s.prior,s.legacy?.removed).map(c=>c.id)))return false;
        if(![s.pulse,s.trust,s.favour,s.signals,s.pacts,s.backers,s.replies,s.intelligence,s.vows].every(object))return false;
        if(!s.ids.every(id=>object(s.favour[id])&&Number.isFinite(s.trust[id])&&Number.isFinite(s.pulse[id])))return false;
        if(!Object.entries(s.backers).every(([v,id])=>eligible(s,v)&&eligible(s,id)&&id!==v))return false;
        if(s.appeal&&![s.appeal.who,s.appeal.id,s.appeal.for].every(id=>eligible(s,id)))return false;
        if(!s.visits.every(v=>eligible(s,v.id)&&typeof v.result==="string")||
            !s.promises.every(p=>eligible(s,p.to)&&eligible(s,p.id)))return false;
        if(s.phase==="end"&&!s.over||s.phase==="count"&&!s.rounds.length)return false;
        if(s.phase==="audience"&&s.actions+s.spent.length!==(s.scene===0||s.scene===3?2:1))return false;
        if(s.phase!=="audience"&&(s.actions||s.appeal))return false;
        const initial=september(s)?2:3;
        const submitted=s.phase==="count"||s.phase==="end";
        if(s.rounds.length!==Math.max(0,s.scene-initial)+Number(submitted))return false;
        if(submitted&&s.scene<initial)return false;
        if(Object.values(s.vows).some(p=>!object(p)||!eligible(s,p.who)||!eligible(s,p.for)))return false;
        if(s.carried?.promises.some(p=>!object(p)||!has(C,p.id)||!has(C,p.to)))return false;
        if(!["count","end"].includes(s.phase)&&s.over)return false;
        if(s.phase==="ballot"&&s.scene<(september(s)?2:3))return false;
        let winner=null;
        for(const r of s.rounds) {
            if(winner||!object(r.counts)||!object(r.firsts)||!object(r.roll)||r.threshold!==goal(s)||
                !Array.isArray(r.roll[s.player])||typeof r.label!=="string"||
                Object.keys(r.roll).length!==(s.secret?1:s.ids.length))return false;
            const tally={},primary={};
            if(r.pledges&&Object.entries(r.pledges).some(([v,id])=>!eligible(s,v)||!eligible(s,id)||v===id))return false;
            for(const [v,paper] of Object.entries(r.roll)){
                if(!eligible(s,v)||!Array.isArray(paper)||!paper.length||paper.length>cap(s)||paper.includes(v)||
                    new Set(paper).size!==paper.length||paper.some(id=>!eligible(s,id)))return false;
                paper.forEach(id=>bump(tally,id,1));bump(primary,paper[0],1);
            }
            if(!s.secret&&(!equal(r.counts,tally)||!equal(r.firsts,primary)))return false;
            if(!Object.entries(tally).every(([id,n])=>r.counts[id]>=n)||
                !Object.entries(primary).every(([id,n])=>r.firsts[id]>=n))return false;
            if(!Object.keys(r.counts).every(id=>eligible(s,id)&&Number.isInteger(r.counts[id])&&
                r.counts[id]>0&&r.counts[id]<s.ids.length&&r.counts[id]>=(tally[id]||0)))return false;
            if(!Object.keys(r.firsts).every(id=>eligible(s,id)&&Number.isInteger(r.firsts[id])&&
                r.firsts[id]>0&&r.firsts[id]<=r.counts[id])||Object.values(r.firsts).reduce((a,b)=>a+b,0)!==s.ids.length)return false;
            const qualified=rank(r.counts).filter(id=>r.counts[id]>=r.threshold);
            winner=qualified.length===1?qualified[0]:null;
        }
        if(s.settlement!=null&&(!["honour","refuse"].includes(s.settlement)||s.winner!==s.player||
            s.phase!=="end"||(s.player==="sforza"&&eligible(s,"amboise"))))return false;
        return winner===s.winner && s.over===(!!winner||s.rounds.length===maxRounds);
    } catch {return false;}
}
const api={...data,seedLimit,roster,readLegacy,initState,october,sponsor,available,resolve,reply,current,visit,options,finishVisits,
    delegation,secondNames,frenchConcession,roleGuide,needsSettlement,settle,makeAmends,overture,counter,
    scrutinyDate,vote,next,valid,goal,cap,ambition,advanceAI,runHeadless,historicalWinner,promiseText,rank,sandbox,label,clone,maxRounds};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
else {
    root.EO1503=api;
    const params=new URLSearchParams(root.location?.search||"");
    let legacy=null;
    if(params.get("career")==="1"){
        try {legacy=JSON.parse(root.localStorage.getItem("eo.legacy.1503"));} catch {}
    }
    root.EOSandbox=sandbox(params.get("month"),legacy);
}
})(typeof window==="undefined"?globalThis:window,typeof module!=="undefined"&&module.exports?
   require("./1503-data.js"):window.EO1503Data);
