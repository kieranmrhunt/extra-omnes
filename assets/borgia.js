/* Five short elections. One name per elector for this campaign, including the
   two years with a separate full game. No claim that individual papers survive. */
(function (host) {
"use strict";
const chapters=[
 {year:1458,age:27,pope:"Pius II",actual:"siena",title:"Your signature on the pact",
 roll:"fieschi isidore bessarion rouen torquemada pietro cerda latino coetivy calandrini mila mella castiglione siena tebaldi prospero jaime borgia",
 contenders:["rouen","siena","bessarion"], contact:"latino", ally:"prospero",
 story:"Your uncle has been dead a fortnight. Rouen is collecting signatures and there’s a rumour he’s offered your job to Avignon. Piccolomini would like you to be the first to change sides in public.",
 note:"Piccolomini describes a meeting in the latrines and Borgia’s public accession. He won the election and subsequently wrote the account. Bear both facts in mind.",
 choices:[
 ["Stand up for Piccolomini","Defy Rouen. Latino Orsini will remember who went first.","siena",1.12,"latino","rouen",0],
 ["Get Rouen’s guarantee in writing","You’ll keep your office if Rouen wins. Avignon will be furious.","rouen",1.15,"rouen","coetivy",300],
 ["Ask Bessarion to mediate","Keep your name off the pact. You’ll owe Bessarion a hearing at the next election.","bessarion",.95,"bessarion","latino",0]],
 after:["Orsini walks out beside you. Rouen leaves by another door.","The seal is hardly dry when a message arrives from Avignon asking you to return the letter.","Bessarion puts the pact away. He’ll want you to return the kindness."]},
 {year:1464,age:33,pope:"Paul II",actual:"pietro",title:"Twelve senior men",
 roll:"bessarion rouen carvajal torquemada scarampi pietro latino coetivy calandrini mella tebaldi longueil capranica eroli roverella albret ammannati borgia francesco gonzaga",
 contenders:["pietro","bessarion","rouen","ammannati"],contact:"francesco",ally:"gonzaga",
 story:"You’re thirty-three and, by date of creation, one of the old men. The senior cardinals have met privately. Will you agree to keep the eight younger creations out of the running?",
 note:"Ammannati reports the seniors’ agreement and twelve votes for Pietro Barbo before a rush of accessions. The accounts disagree on the count. We use the twenty names on Adams’s attendance list.",
 choices:[
 ["Keep the seniors’ agreement","Back Pietro Barbo and shut Ammannati out. His friend Francesco Piccolomini will take it personally.","pietro",1.15,"latino","francesco",0],
 ["Show Ammannati the list","Let the younger men organise before the scrutiny. They’ll know who helped them.","ammannati",1.36,"francesco","latino",100],
 ["Propose Bessarion instead","Give the seniors another name. Gonzaga will help if you pay his messenger.","bessarion",1.05,"gonzaga","pietro",250]],
 after:["Pietro Barbo sends a note thanking you for your discretion. It arrives by way of Francesco Piccolomini.","Ammannati counts the names twice. He had thought two of them were his.","Gonzaga orders his secretary to fetch the Greek cardinal."]},
 {year:1471,age:40,pope:"Sixtus IV",actual:"friar",title:"The conditions",
 roll:"bessarion rouen latino calandrini capranica eroli fortiguerra roverella ammannati carafa agnifili marco friar zeno borgia gonzaga paleologo michiel",
 contenders:["bessarion","friar","roverella","rouen"],contact:"carafa",ally:"gonzaga",
 story:"Latino Orsini and Gonzaga have been to see Bessarion. He’ll listen to an offer of support. He objects to the piece of paper they want him to sign in return.",
 note:"One account has Bessarion refusing terms and Francesco della Rovere accepting them. Adams questions that story. We don’t know the conditions. The specific demands below are invented.",
 choices:[
 ["Tear up the conditions","Bessarion gets your support without any promises. Gonzaga loses his bargain.","bessarion",1.0,"bessarion","gonzaga",0],
 ["Take the paper to the Franciscan","If della Rovere wins, ask for Subiaco. Carafa will know what you paid for it.","friar",1.24,"gonzaga","carafa",350],
 ["Ask Carafa to canvass for Ravenna","Roverella gets a hearing. Reach an understanding with Naples.","roverella",1.28,"carafa","latino",100]],
 after:["Bessarion watches the fragments settle in the brazier before he says anything.","Della Rovere asks for a pen. His nephew Giuliano will hear who brought him the paper.","Carafa remembers your generosity when you have to deal with Naples."]},
 {year:1484,age:53,pope:"Innocent VIII",actual:"cibo",title:"A knock after supper",
 roll:"giuliano borgia carafa marco zeno nardini cibo arcimboldi hugonet michiel costa basso rangoni foscari aragona domenico conti margarit sclafenati francesco riario savelli colonna orsini sforza",
 contenders:["marco","cibo","carafa","giuliano"],contact:"sforza",ally:"riario",
 story:"The rumour that Marco Barbo is pope dies when the servants bring up supper for the whole College. Giuliano della Rovere knocks on your door. Will you spend the night with him collecting votes for Cibò?",
 note:"The meals and the rumour appear in Pontano. Infessura describes an approach to Marco Barbo and the overnight canvass. The promises in that account are allegations.",
 choices:[
 ["Go round the cells with Giuliano","Find votes for Cibò. Giuliano expects you to return the favour in 1492.","cibo",1.24,"giuliano","marco",300],
 ["Warn Marco Barbo","Stand by the Venetian. He won’t have to promise his fortified house to Naples.","marco",1.04,"zeno","giuliano",0],
 ["Send for Sforza instead","Offer Milan the cost of a legation to help Carafa. Sforza will remember it.","carafa",1.18,"sforza","giuliano",550]],
 after:["By Matins the wax has run down the candlestick and the first undertakings have changed hands.","Barbo stations one of his own men in the passage. He wants to know who goes into Cibò’s cell.","Sforza writes to his brother in Milan. A copy comes back to you."]},
 {year:1492,age:61,pope:"Alexander VI",actual:"borgia",title:"The Vice-Chancellor’s last offer",
 roll:"borgia carafa giuliano zeno michiel costa basso domenico fregoso conti sclafenati cibo2 porta pallavicini gherardo francesco riario savelli colonna orsini sforza medici sanseverino",
 contenders:["carafa","giuliano","borgia","costa"],contact:"sforza",ally:"riario",
 story:"Thirty-four years after your first conclave, Sforza wants to discuss the price of Milan’s votes. At last you have an excellent reason to give up your job.",
 note:"Borgia was elected on 11 August. The surviving reports associate Sforza with the Vice-Chancellery. Details of payments are disputed. For three-name papers and the full night negotiations, play the separate 1492 election.",
 choices:[
 ["Give Sforza first refusal","Pledge the Vice-Chancellery. Milan will canvass for you.","borgia",1.15,"sforza","riario",1200],
 ["Call in your Roman debts","Send your household to ask the Roman barons for their support.","borgia",.68,"colonna","orsini",600],
 ["Offer Carafa your backing","Give up your own claim in return for a quiet retirement and influence in Naples.","carafa",.97,"carafa","sforza",0]],
 after:["Sforza reads the inventory of your palace before he looks at the seal.","The household leaves in pairs so that one man can keep watch while the other knocks.","Carafa’s secretary asks which rooms in Naples you would prefer."]}
];
const names={fieschi:"Fieschi",isidore:"Isidore",bessarion:"Bessarion",rouen:"d’Estouteville",torquemada:"Torquemada",pietro:"Pietro Barbo",cerda:"La Cerda",latino:"Latino Orsini",coetivy:"Coëtivy",calandrini:"Calandrini",mila:"del Milà",mella:"Mella",castiglione:"Castiglione",siena:"Enea Piccolomini",tebaldi:"Tebaldi",prospero:"Prospero Colonna",jaime:"Jaime",borgia:"Borgia",carvajal:"Carvajal",scarampi:"Scarampi",longueil:"Longueil",capranica:"Capranica",eroli:"Eroli",roverella:"Roverella",albret:"d’Albret",ammannati:"Ammannati",francesco:"Francesco Piccolomini",gonzaga:"Gonzaga",fortiguerra:"Fortiguerra",carafa:"Carafa",agnifili:"Agnifili",marco:"Marco Barbo",friar:"Francesco della Rovere",zeno:"Zeno",paleologo:"Paleologo",michiel:"Michiel",giuliano:"Giuliano della Rovere",nardini:"Nardini",cibo:"Cibò",arcimboldi:"Arcimboldi",hugonet:"Hugonet",costa:"da Costa",basso:"Basso",rangoni:"Rangoni",foscari:"Foscari",aragona:"d’Aragona",domenico:"Domenico della Rovere",conti:"Conti",margarit:"Margarit",sclafenati:"Sclafenati",riario:"Riario",savelli:"Savelli",colonna:"Giovanni Colonna",orsini:"Giovanni Battista Orsini",sforza:"Sforza",cibo2:"Lorenzo Cibò",porta:"della Porta",pallavicini:"Pallavicini",gherardo:"Gherardo",fregoso:"Fregoso",medici:"de’ Medici",sanseverino:"Sanseverino"};
const key="eo.borgia.1";
const chapter=s=>chapters[s.index];
const limit=x=>Math.min(5,Math.max(-5,x));
function tie(s,id,n){s.friends[id]=limit((s.friends[id]||0)+n)}
function random(s){
  s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;
  return s.rng/4294967296;
}
function create(seed){
  const s={version:1,seed:String(seed),rng:2166136261,index:0,money:1800,vc:true,abbey:false,friends:{},owed:{},debts:{},results:[],notes:[]};
  for(const c of s.seed)s.rng=Math.imul(s.rng^c.charCodeAt(0),16777619)>>>0;
  enter(s);
  return s;
}
function electorate(index,results){
  return chapters[index].roll.split(" ").filter(id=>!results.slice(0,index).some(r=>r.winner===id));
}
function enter(s){
  const c=chapter(s), old=s.roll||[];
  // A previous counterfactual pope cannot attend a later election.
  s.roll=electorate(s.index,s.results);
  s.contenders=c.contenders.filter(id=>s.roll.includes(id));
  const gone=old.filter(id=>!s.roll.includes(id));
  s.newcomers=s.roll.filter(id=>!old.includes(id));
  s.left=gone;
  s.rounds=[];s.stage="opening";s.choice=null;s.bonus={};s.instructions={};s.notes=[];
  s.caller=null;s.hours=0;s.visited=[];s.rumours=[];s.opening="";
  s.tastes={};
  for(const v of s.roll){
    s.tastes[v]={};
    for (const id of s.contenders)s.tastes[v][id]=random(s)*2.65;
  }
  s.focus=s.contenders[0];
  const favourite=s.contenders[Math.floor(random(s)*s.contenders.length)];
  s.bonus[favourite]=.18+random(s)*.30;
  s.notes.push("The bankers make "+names[favourite]+" a slight favourite.");
  s.step=0;
  if(s.index>0){
    // The man asking can have missed a conclave. His original candidate
    // may have been elected in the meantime, or left the College.
    for(const [v,debt] of Object.entries(s.debts)){
      if(s.results.some(r=>r.winner===v)){delete s.debts[v];continue}
      if(!s.roll.includes(v)){if(s.index===4)delete s.debts[v];continue}
      if(typeof debt!=="string"&&debt.due>s.index)continue;
      const id=typeof debt==="string"?debt:debt.id;
      s.debts[v]=s.contenders.includes(id)?id:s.contenders.find(t=>t!==v&&t!=="borgia")||s.contenders[0];
    }
    for(const r of s.results)if(r.winner)delete s.owed[r.winner];
    const years=c.year-chapters[s.index-1].year;
    const income=years*((s.vc?120:45)+(s.abbey?65:0));
    s.money+=income;
    s.notes.push("Your accumulated income since the last election comes to "+income+" ducats.");
    for(const [from,to] of [["latino","orsini"],["prospero","colonna"],["siena","francesco"],["friar","giuliano"],["pietro","marco"],["cibo","cibo2"]]){
      if(s.newcomers.includes(to)&&s.friends[from]&&!chapters.slice(0,s.index).some(p=>p.roll.split(" ").includes(to))){
        tie(s,to,Math.sign(s.friends[from]));
        s.notes.push(names[to]+" remembers how you treated "+names[from]+".");
      }
    }
  }
}
function possible(s,i){
  if(!Number.isInteger(i)||i<0||i>=chapter(s).choices.length)return false;
  const option=chapter(s).choices[i];
  return !!option&&s.stage==="opening"&&s.money>=option[6]&&s.contenders.includes(option[2])&&!(s.index===4&&i===0&&!s.vc);
}
function open(s,i){
  const c=chapter(s), opt=c.choices[i];
  if(!possible(s,i))return false;
  const [title,,id,amount,friend,enemy,cost]=opt;
  s.choice=i;s.focus=id;s.bonus[id]=(s.bonus[id]||0)+amount*(s.index===4?.36:.30);s.money-=cost;
  tie(s,friend,2);tie(s,enemy,-2);tie(s,id,1);
  if(s.index===0&&i===2)s.debts.bessarion={id:"bessarion",due:1};
  if(s.index===2&&i===1)tie(s,"giuliano",1);
  if(s.index===3&&i===0)s.debts.giuliano={id:"giuliano",due:4};
  if(s.index===4&&i===2){
    s.contenders=s.contenders.filter(x=>x!=="borgia");
    for(const v of s.roll)if(s.debts[v]==="borgia")s.debts[v]="carafa";
  }
  s.notes.push(title+". "+c.after[i]);
  s.opening=title;
  nextPaper(s);
  return true;
}
function neutral(s){
  if(s.stage!=="opening"||chapter(s).choices.some((_,i)=>possible(s,i)))return false;
  s.opening="No undertaking";s.notes.push("You decline all proposals and take your seat.");nextPaper(s);return true;
}
function nextPaper(s){
  s.stage="canvass";s.hours=2;s.visited=[];s.instructions={};s.rumours=[];
  const candidates=s.roll.filter(v=>v!=="borgia"&&typeof s.debts[v]==="string"&&s.contenders.includes(s.debts[v]));
  s.caller=candidates[0]||null;
  if(s.caller)s.stage="caller";
}
function answer(s,yes){
  if(s.stage!=="caller"||typeof yes!=="boolean")return false;
  const v=s.caller, id=s.debts[v];delete s.debts[v];
  tie(s,v,yes?2:-3);
  if(yes){s.bonus[id]=(s.bonus[id]||0)+.35;s.hours--}
  else s.bonus[s.focus]=(s.bonus[s.focus]||0)-.18;
  s.notes.push(names[v]+(yes?" gets the hour you promised for "+names[id]+".":" leaves empty-handed and speaks against your candidate."));
  s.caller=null;s.stage="canvass";return true;
}
function order(s,v,focus=s.focus){
  const last=s.rounds.at(-1), rank=s.contenders.filter(id=>id!==v).map(id=>{
    const lead=last?last.counts[id]/s.roll.length:0;
    const tieToYou=(s.friends[v]||0);
    const weight=s.tastes[v][id]+(s.bonus[id]||0)+lead*(.74+s.rounds.length*.82)
      +(id===focus?tieToYou*.18:0)+(id==="borgia"?(s.vc?.08:0)+(s.abbey?.10:0):0)
      +(id===chapter(s).actual?.05:0)+(s.instructions[v]===id?1.8:0);
    return {id,weight};
  });
  return rank.sort((a,b)=>b.weight-a.weight);
}
function action(s,v,id,kind){
  if(s.stage!=="canvass"||!s.hours||v==="borgia"||!s.roll.includes(v)||!s.contenders.includes(id)||s.visited.includes(v))return false;
  const regard=s.friends[v]||0;
  if(kind==="ask"){
    if(id===v||(!s.owed[v]&&s.money<250))return false;
    if(s.owed[v]){delete s.owed[v];s.instructions[v]=id;s.notes.push(names[v]+" repays an old favour and promises to support "+names[id]+".")}
    else {
      s.money-=250;
      if(regard>=0||random(s)<.38){
        s.instructions[v]=id;tie(s,v,1);
        s.notes.push("The secretary of "+names[v]+" takes your 250 ducats. You have his word for "+names[id]+".");
        const due=chapters.findIndex((c,i)=>i>s.index&&c.roll.split(" ").includes(v));
        if(due!==-1&&!s.debts[v]){
          s.debts[v]={id:chapterAhead(s,v,due),due};
          s.notes.push("You owe him an hour in "+chapters[due].year+".");
        }
      }else s.notes.push(names[v]+" takes the money and gives no undertaking.");
    }
  }else if(kind==="favour"){
    if(s.money<150||s.owed[v])return false;
    s.money-=150;s.owed[v]=chapter(s).year;tie(s,v,2);
    s.notes.push("You find a place for a clerk of "+names[v]+". He owes you a favour.");
  }else if(kind==="speak"){
    if(id===v)return false;
    // The same argument has less force after each inconclusive round.
    const against=random(s)<.30-regard*.04;
    const gain=Math.max(.01,Math.min(.10,.05+regard*.013))/(s.rounds.length+1);
    s.bonus[id]=(s.bonus[id]||0)+(against?-.06:gain);
    tie(s,v,1);s.notes.push(names[v]+" hears your case for "+names[id]+(against?" and argues against it.":" and speaks to his friends."));
  }else if(kind==="listen"){
    const reports=order(s,v,id), truth=random(s)<Math.min(.94,.64+regard*.09);
    const source=truth?reports[0]:reports[1]||reports[0];
    s.notes.push(names[v]+" suggests "+names[source.id]+". "+(regard<0?"You have quarrelled before.":regard>1?"He has dealt fairly with you before.":"You have only his word for it."));
    s.rumours.push({v,id:source.id});tie(s,v,1);
  }else return false;
  s.focus=id;s.hours--;s.visited.push(v);return true;
}
function chapterAhead(s,v,due){
  const c=chapters[due];
  return c.contenders.find(id=>id!==v&&id!==chapter(s).actual&&!s.results.some(r=>r.winner===id))||c.actual;
}
function decisiveSupport(r,won){
  if(!won||r.roll.borgia!==won)return false;
  const kept=Object.entries(r.pledges).filter(([v,id])=>id===won&&r.roll[v]===id).length;
  return kept>0&&kept+1>r.counts[won]-r.threshold;
}
function cast(s,pick){
  if(s.stage!=="canvass"||pick==="borgia"||!(pick==null||pick===""||s.contenders.includes(pick)))return false;
  const counts=Object.fromEntries(s.contenders.map(id=>[id,0])),roll={};
  const need=Math.ceil(s.roll.length*2/3);
  for(const v of s.roll){
    const id=v==="borgia"?pick:order(s,v).map(t=>({...t,weight:t.weight+random(s)*.85})).sort((a,b)=>b.weight-a.weight)[0].id;
    if(id)counts[id]++;roll[v]=id||null;
  }
  const first=s.contenders.slice().sort((a,b)=>counts[b]-counts[a])[0];
  const r={counts,roll,threshold:need,first,notes:s.notes.splice(0),rumours:s.rumours,pledges:s.instructions};
  s.rounds.push(r);
  if(counts[first]>=need||s.rounds.length===5){
    const won=counts[first]>=need?first:null;
    if(s.index===0&&won==="rouen"&&s.choice!==1)s.vc=false;
    if(s.index===2&&won==="friar"&&s.choice===1)s.abbey=true;
    if(won&&won!=="borgia")tie(s,won,pick===won?2:-2);
    const broker=decisiveSupport(r,won);
    s.results.push({year:chapter(s).year,winner:won,rounds:s.rounds,broker,choice:s.opening,vc:s.vc,abbey:s.abbey,money:s.money});
    s.stage="verdict";
  }else{
    s.notes.push(names[first]+" leads with "+counts[first]+". Another "+(need-counts[first])+" would do it.");
    const second=s.contenders.filter(id=>id!==first).sort((a,b)=>counts[b]-counts[a])[0];
    if(second!=="borgia"&&random(s)<.27){
      s.bonus[second]=(s.bonus[second]||0)+.14;
      s.notes.push(names[second]+"’s household has spent the evening asking for second thoughts.");
    }
    nextPaper(s);
  }
  return true;
}
function advance(s){
  if(s.stage!=="verdict"||s.index>=4)return false;
  s.index++;enter(s);return true;
}
function score(s){
  return s.results.reduce((n,r)=>n+(r.winner==="borgia"?36:r.broker?12:r.winner?5:0),0)+(s.abbey?7:0)+(s.vc?8:0)+Math.min(12,Math.floor(s.money/500));
}
const record=x=>!!x&&typeof x==="object"&&!Array.isArray(x);
const known=id=>typeof id==="string"&&Object.hasOwn(names,id);
const textList=a=>Array.isArray(a)&&a.every(x=>typeof x==="string");
const sameList=(a,b)=>Array.isArray(a)&&a.length===b.length&&a.every((x,i)=>x===b[i]);
const mapOK=(obj,fn)=>record(obj)&&Object.entries(obj).every(([k,v])=>fn(k,v));
const cash=x=>Number.isInteger(x)&&x>=0;
function validMeetings(roll,ids,pledges,rumours){
  const possible=(v,id)=>v!=="borgia"&&v!==id&&roll.includes(v)&&ids.includes(id);
  return mapOK(pledges,possible)&&Array.isArray(rumours)&&rumours.every(r=>record(r)&&possible(r.v,r.id));
}
function validPapers(papers,roll,ids,complete,winner){
  if(!Array.isArray(papers)||papers.length>(complete?5:4)||complete&&!papers.length)return false;
  const need=Math.ceil(roll.length*2/3);
  return papers.every((p,i)=>{
    if(!record(p)||!record(p.roll)||!record(p.counts)||!textList(p.notes)||
       p.threshold!==need||Object.keys(p.roll).length!==roll.length||Object.keys(p.counts).length!==ids.length||
       !validMeetings(roll,ids,p.pledges,p.rumours))return false;
    const totals=Object.fromEntries(ids.map(id=>[id,0]));
    for(const v of roll){
      const pick=p.roll[v];
      if(v==="borgia"&&pick===null)continue;
      if(pick===v||!ids.includes(pick))return false;
      totals[pick]++;
    }
    if(!ids.every(id=>totals[id]===p.counts[id]))return false;
    const first=ids.slice().sort((a,b)=>totals[b]-totals[a])[0];
    if(p.first!==first)return false;
    if(totals[first]>=need)return complete&&i===papers.length-1&&winner===first;
    return !complete||i<papers.length-1||papers.length===5&&winner===null;
  });
}
// The full game uses multi-name papers, illness, public accessions and a
// possible committee ballot. Its own engine checks the detailed arithmetic.
function validLongResult(r){
  const seat=id=>chapters[4].roll.split(" ").includes(id)||["piccolomini","dellaporta","cibo","mila","mendoza","despinay","daubusson"].includes(id);
  return seat(r.winner)&&Array.isArray(r.rounds)&&r.rounds.length>0&&r.rounds.length<=30&&
    r.rounds.every(p=>record(p)&&mapOK(p.counts,(id,n)=>seat(id)&&cash(n)&&n<=27)&&
      mapOK(p.roll,(v,ballot)=>seat(v)&&(ballot===null||(Array.isArray(ballot)?ballot:[ballot]).every(seat)))&&
      (p.notes===undefined||textList(p.notes))&&(p.pledges===undefined||record(p.pledges))&&
      (p.rumours===undefined||Array.isArray(p.rumours)&&p.rumours.every(record)));
}
function valid(s){
  if(!record(s)||s.version!==1||!Number.isInteger(s.index)||!chapter(s)||typeof s.seed!=="string"||
    !cash(s.rng)||s.rng>0xffffffff||!cash(s.money)||!["opening","caller","canvass","verdict"].includes(s.stage)||
    !Array.isArray(s.results)||s.results.length!==s.index+Number(s.stage==="verdict")||
    !textList(s.notes)||typeof s.vc!=="boolean"||typeof s.abbey!=="boolean")return false;
  let vc=true,abbey=false;
  for(const [index,r] of s.results.entries()){
    const c=chapters[index];
    if(!record(r)||r.year!==c.year||!cash(r.money)||typeof r.choice!=="string"||typeof r.broker!=="boolean"||
       typeof r.vc!=="boolean"||typeof r.abbey!=="boolean")return false;
    if(r.long===true){
      if(index!==4||!validLongResult(r))return false;
      continue;
    }
    const roster=electorate(index,s.results);
    const retired=index===4&&r.choice===c.choices[2][0];
    const ids=c.contenders.filter(id=>roster.includes(id)&&!(retired&&id==="borgia"));
    if(!validPapers(r.rounds,roster,ids,true,r.winner)||r.broker!==decisiveSupport(r.rounds.at(-1),r.winner))return false;
    if(index===0&&r.winner==="rouen"&&r.choice!==c.choices[1][0])vc=false;
    if(index===2&&r.winner==="friar"&&r.choice===c.choices[1][0])abbey=true;
    if(r.abbey!==abbey||r.vc!==vc)return false;
  }
  if(s.abbey!==abbey||s.vc!==vc)return false;
  const c=chapter(s), roll=electorate(s.index,s.results);
  const ids=c.contenders.filter(id=>roll.includes(id)&&!(s.index===4&&s.choice===2&&id==="borgia"));
  if(!sameList(s.roll,roll)||!sameList(s.contenders,ids)||!ids.includes(s.focus)||!Array.isArray(s.rounds)||
     !textList(s.newcomers)||!s.newcomers.every(id=>roll.includes(id))||!textList(s.left)||!s.left.every(known)||
     !mapOK(s.bonus,(id,n)=>c.contenders.includes(id)&&Number.isFinite(n))||
     !mapOK(s.friends,(id,n)=>known(id)&&Number.isFinite(n)&&Math.abs(n)<=5)||
     !mapOK(s.owed,(id,y)=>known(id)&&chapters.some(p=>p.year===y&&y<=c.year))||
     !mapOK(s.debts,(id,d)=>known(id)&&(typeof d==="string"?known(d):
       record(d)&&known(d.id)&&Number.isInteger(d.due)&&d.due>s.index&&d.due<chapters.length))||
     !record(s.tastes)||!roll.every(v=>record(s.tastes[v])&&ids.every(id=>Number.isFinite(s.tastes[v][id]))))return false;
  if(s.stage==="opening")return s.choice===null&&!s.rounds.length;
  if(s.stage==="verdict")return s.results.at(-1).long===true||validPapers(s.rounds,roll,ids,true,s.results.at(-1).winner);
  if(!validPapers(s.rounds,roll,ids,false)||typeof s.opening!=="string"||!cash(s.hours)||s.hours>2||
     !Array.isArray(s.visited)||s.visited.length+s.hours>2||new Set(s.visited).size!==s.visited.length||
     !s.visited.every(id=>id!=="borgia"&&roll.includes(id))||!validMeetings(roll,ids,s.instructions,s.rumours))return false;
  return s.stage!=="caller"||s.hours===2&&roll.includes(s.caller)&&s.caller!=="borgia"&&ids.includes(s.debts[s.caller]);
}
const engine={chapters,names,chapter,create,possible,open,neutral,answer,action,cast,advance,score,key,valid};
if(typeof module!=="undefined")module.exports=engine;else host.Borgia=engine;
})(globalThis);
