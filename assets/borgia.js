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
const bounds=x=>Math.max(0,Math.min(100,Math.round(x)));
const axes={regard:"Likes you",trust:"Trusts your word",debt:"Owes you",fear:"Fears your election",viability:"Thinks you can win"};
const baseline={regard:50,trust:50,debt:0,fear:10,viability:20};
const succession=[["latino","orsini"],["prospero","colonna"],["siena","francesco"],["friar","giuliano"],["pietro","marco"],["cibo","cibo2"]];
const hasWon=(s,id)=>s.results.some(r=>r.winner===id);
function assessment(s,id){
  return s.house?.politics[id]||{...baseline,regard:bounds(50+7*(s.friends[id]||0)),debt:s.owed[id]?40:0};
}
// Upgrade old saves at the point of use, without inventing earlier choices,
// paying an interval twice or touching the random stream.
function upgrade(s){
  if(!s.house){
    s.house={year:chapter(s).year,origin:s.index,politics:{},alliances:{},pacts:[],pact:null,
      offices:{valencia:1458},kin:{gandia:false,cesare:false,lucrezia:false},mortgage:false,
      events:[],accounts:[],step:0};
    for(const id of new Set([...s.roll,...Object.keys(s.friends),...Object.keys(s.owed)])){
      if(id!=="borgia")s.house.politics[id]=assessment(s,id);
    }
  }
  return s;
}
function alter(s,id,diff){
  if(!id||id==="borgia")return;
  const p=assessment(s,id);
  for(const [key,delta] of Object.entries(diff))p[key]=bounds(p[key]+delta);
  s.house.politics[id]=p;
}
function tie(s,id,n){
  upgrade(s);
  alter(s,id,{regard:7*n});
  s.friends[id]=limit((s.friends[id]||0)+n);
}
function bond(s,id,kept){
  s.house.alliances[id]=kept?"kept":"broken";
  alter(s,id,kept?{trust:16,debt:12}:{trust:-32,fear:13});
}
function canPact(s,v,id){
  return s.stage==="canvass"&&s.hours>0&&v!=="borgia"&&id!=="borgia"&&id!==v&&s.roll.includes(v)&&
    s.contenders.includes(id)&&!s.visited.includes(v)&&!s.house?.pact&&assessment(s,v).trust>=35&&
    !s.house?.pacts.some(p=>p.year===chapter(s).year&&p.v===v);
}
function settlePact(s,r){
  const h=s.house,p=h.pact;
  if(!p)return;
  const {v,id}=p,kept=r.roll.borgia===id;
  const consequence=kept?"You kept your promise to "+names[v]+" and voted for "+names[id]+".":
    "You promised "+names[v]+" a vote for "+names[id]+" and broke your word.";
  bond(s,v,kept);tie(s,v,kept?1:-2);
  if(!kept)for(const t of s.roll)if(t!==v)alter(s,t,{trust:-3});
  h.pacts.push({...p,year:chapter(s).year,ballot:s.rounds.length,kept});
  r.notes.push(consequence);s.notes.push(consequence);h.pact=null;
}
function random(s){
  s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;
  return s.rng/4294967296;
}
// The documents support the circumstances of each decision. The bargains,
// prices, political reactions and the policies of alternative popes are play.
const dbi="https://www.treccani.it/enciclopedia/";
const sources={
  fellows:["K. Fellows, The Long Apprenticeship (Oxford, 2020)","https://ora.ox.ac.uk/objects/uuid%3A5c8b67df-2fea-4104-baae-c3fbf5adb096"],
  career:["Treccani · Alessandro VI",dbi+"alessandro-vi_%28Enciclopedia-dei-Papi%29/"],
  brother:["Treccani · Rodrigo’s brother",dbi+"pier-luigi-borgia_%28Dizionario-Biografico%29/"],
  palace:["Palazzo Sforza Cesarini · The origins","https://www.palazzosforzacesarini.it/en/the-origins/"],
  clerks:["Treccani · Bartolomeo Sacchi",dbi+"sacchi-bartolomeo-detto-il-platina_%28Dizionario-Biografico%29/"],
  valencia:["Institut d’Estudis Catalans · Fernando II de Aragón y el papa Alejandro VI, n. 5","https://publicacions.iec.cat/repository/pdf/00000395/00000059.pdf#page=3"],
  duke:["Treccani · Rodrigo’s eldest son",dbi+"pier-luigi-borgia_res-9f3b542d-87e8-11dc-8e9d-0016357eee51_%28Dizionario-Biografico%29/"],
  heir:["Treccani · Giovanni, Duke of Gandía",dbi+"borgia-giovanni-duca-di-gandia_%28Dizionario-Biografico%29/"],
  florence:["Treccani · Lorenzo de’ Medici",dbi+"lorenzo-de-medici_%28Dizionario-Biografico%29/"],
  cesare:["Treccani · Cesare",dbi+"cesare-borgia_%28Dizionario-Biografico%29/"],
  lucrezia:["Treccani · Lucrezia",dbi+"lucrezia-borgia-duchessa-di-ferrara_%28Dizionario-Biografico%29/"]
};
const offices={
  valencia:["Valencia",45],palace:["Rents at the old Mint",12],fees:["Chancery fees",16],
  exemption:["Valencian appeals",12],market:["Subiaco market",15],
  porto:["Bishopric of Porto",25],cartagena:["Cartagena",25],mallorca:["Majorca",22]
};
const interests={court:"the Curia",letters:"learning",peace:"diplomacy",family:"the great houses"};
const patrons={
  siena:["peace","The pope wants ships for the Adriatic. He’ll pay handsomely for a useful introduction."],
  rouen:["court","The French household wants its men at the desks where the fees are collected."],
  bessarion:["letters","The pope has a weakness for Greek manuscripts. So, suddenly, does everybody else."],
  pietro:["court","The new pope means to decide who draws up his letters. Having paid for the job is no protection."],
  ammannati:["letters","The new pope knows what a good secretary costs. He’ll share the expense."],
  friar:["family","A surprising number of the pope’s relations have turned up in Rome. They all need introductions."],
  roverella:["peace","Ravenna’s former archbishop wants a fair hearing for Naples."],
  marco:["court","The Venetian wants two copies of every account. The second is for him."],
  cibo:["family","The pope would like a little help establishing his family."],
  giuliano:["peace","Giuliano wants friends abroad and an envoy he can trust."],
  carafa:["letters","Carafa will pay for men who can read canon law as well as quote it."]
};
function patron(s){
  const result=s.results[s.index], winner=result.winner;
  if(!winner)return {winner:null,topic:null,grant:0,note:"No candidate reached two thirds. Until the next chapter you’ll have to meet every bill yourself."};
  const [topic,note]=patrons[winner],backed=result.rounds.at(-1).roll.borgia===winner;
  return {winner,topic,note,grant:result.broker?160:backed?110:55};
}
function receipts(s){
  const rows=Object.keys(s.house.offices).map(k=>offices[k]);
  if(s.vc)rows.push(["Vice-Chancellery",75]);
  if(s.abbey)rows.push(["Subiaco",65]);
  if(s.house.mortgage)rows.push(["Mortgage on the palace", -24]);
  return rows;
}
function annual(s){return receipts(s).reduce((sum,[,n])=>sum+n,0)}
function collect(s,year){
  const h=s.house,years=year-h.year;
  if(!years)return;
  const rate=annual(s),amount=years*rate;
  h.accounts.push({index:s.index,from:h.year,to:year,rate,amount});
  s.money+=amount;h.year=year;
}
function scene(year,date,place,title,text,note,refs,choices){
  return {year,date,place,title,text,note,refs:refs.split(" "),choices};
}
function offer(title,topic,cost,outcome,terms={}){
  return {title,topic,cost,outcome,...terms};
}
// Each effect applies to the named man or household. The player may be
// dealing with relatives of a future elector, never with a child as a broker.
const intervals=[
[
  scene(1458,"26 September","Civitavecchia","Your brother’s accounts",
    "Your brother Pedro Luis is dead. You’re his heir. Among his papers are a list of unpaid men and the plans for your house on the site of the papal Mint. Both lots have come to the door.",
    "Pedro Luis commanded papal troops. On his death in 1458 he left Rodrigo his estate. A bull of February that year records Rodrigo’s purchase of the old Mint.",
    "brother palace",[
      offer("Pay the men first.","peace",180,"Latino Orsini has seen a good many changes of government. This is the first time he’s seen the losing side meet the payroll.",{keep:"latino",effects:{latino:{regard:9},calandrini:{trust:7}}}),
      offer("Finish the street frontage and let the shops.","court",320,"The shop rents begin to come in. Orsini counts the number of doors your new house has on his street.",{post:"palace",effects:{latino:{fear:15},prospero:{viability:12}}}),
      offer("Keep the money. Offer the clerks work.","letters",0,"A copyist finds a place for his son at your desk. The men with the wage list go to Orsini.",{effects:{latino:{trust:-13},torquemada:{debt:15}}})
    ]),
  scene(1460,"June","Siena","The second letter",
    "A christening has given the court a week’s entertainment. Reports of the dancing reached the pope before you got home. His first letter is bad enough. Your secretary wants to know who ought to see your reply.",
    "Pius II rebuked Borgia in June 1460 and acknowledged his reply. Historians dispute what happened at the gathering. A papal reprimand establishes what Pius had heard.",
    "fellows career",[
      offer("Answer privately and apologise.","court",0,"Your secretary puts the draft on the fire. He keeps the second letter, which is considerably kinder.",{effects:{francesco:{trust:12},torquemada:{regard:6}}}),
      offer("Send a full account to the cardinals.","letters",65,"Your version goes round the College. So does the invitation list.",{effects:{francesco:{trust:-6},calandrini:{regard:12},latino:{viability:8}}}),
      offer("Let Orsini’s household take the blame.","family",0,"An Orsini messenger returns your note. His master has underlined the word ‘private’.",{breakWith:"latino",effects:{torquemada:{trust:10}}})
    ]),
  scene(1464,"10 July","Fabriano","A galley from Venice",
    "The fleet is supposed to meet at Ancona. You’ve been asked to fit out a galley. Venice wants payment before the oars go in. Your steward thinks the palace will stand a mortgage.",
    "Borgia paid for a trireme from the Venetian Arsenal. On 10 July 1464 Pius authorised a mortgage on part of his palace. He and Borgia were travelling to Ancona.",
    "fellows career",[
      offer("Pay the Arsenal out of pocket.","peace",490,"The ship is paid for. The banker waits for you to leave before he asks your steward how much you have left.",{effects:{pietro:{debt:24},gonzaga:{trust:12},francesco:{viability:12}}}),
      offer("Mortgage part of the palace.","court",0,"The notary takes the rents on one wing. You may buy them back in 1468.",{mortgage:true,effects:{pietro:{debt:18},francesco:{trust:8}}}),
      offer("Send your blessing to the crew.","family",0,"The admiral replies that he has a chaplain.",{effects:{pietro:{trust:-15},gonzaga:{regard:-8},francesco:{fear:-4}}})
    ])
],
[
  scene(1464,"October","Rome","The dismissed clerks",
    s=>s.results[1].winner==="pietro"?"The new pope has dismissed a roomful of men who paid for their posts. Platina paid a hundred florins for his in March. Gonzaga wants you to find the money.":"The papal chancery is under review. Platina paid a hundred florins for his post in March. Gonzaga asks for a guarantee in case the new administration dismisses him.",
    "Under Paul II the college of abbreviators was dissolved. Its clerks drafted papal documents. Some recovered their money and many returned to work. Platina, a client of Gonzaga’s, wrote a particularly hostile account of Paul.",
    "clerks fellows",[
      offer("Guarantee the clerks’ losses.","letters",230,"Gonzaga sends you a very civil letter and a very long list.",{keep:"gonzaga",effects:{gonzaga:{debt:15},carafa:{trust:5}}}),
      offer("Take a share of the copying fees.","court",145,"Your household gets a fee on each copy. Platina would like you to know that he can still write.",{post:"fees",effects:{gonzaga:{trust:-14},marco:{regard:9}}}),
      offer("Let the new pope settle it.","peace",0,"Gonzaga and his petitioners spend the morning outside somebody else’s door.",{effects:{gonzaga:{regard:-7},marco:{trust:5}}})
    ]),
  scene(1468,"March","Castel Sant’Angelo","A letter from prison",
    s=>"Platina is asking for help again. His letter has come out of the castle folded inside one for your secretary."+(s.house.mortgage?" That same secretary has secured a price for redeeming the wing you mortgaged.":" Gonzaga would like your name on a petition for his release."),
    "Platina was arrested again in 1468. From Castel Sant’Angelo he wrote to several cardinals, including Borgia, and separately to Borgia’s secretary. Rodrigo’s part in the affair is uncertain.",
    "fellows clerks",s=>[
      offer("Join Gonzaga’s petition.","letters",115,"The petition goes in under two seals. Gonzaga offers to return the kindness at the next election.",{keep:"gonzaga",favour:"gonzaga",effects:{marco:{fear:9}}}),
      s.house.mortgage?
        offer("Redeem the mortgage and decline the petition.","court",220,"The palace is yours again. Gonzaga sends the petition without your signature.",{mortgage:false,effects:{gonzaga:{trust:-9}}}):
        offer("Leave the letter with your secretary.","family",0,"The reply goes out without your signature. Your secretary has friends in both camps.",{effects:{gonzaga:{regard:6},marco:{trust:-5}}}),
      offer("Give the letter to the investigators.","court",0,"Marco Barbo remembers your assistance. So does the man who entrusted you with the letter.",{breakWith:"gonzaga",effects:{marco:{debt:24}}})
    ]),
  scene(1470,"1470","Valencia","Where to hear an appeal",
    "Valencia wants its cases heard without reference to Tarragona. A privilege from Rome would do it. Your lawyers are rather more interested in where the fees will go.",
    "In 1470 Paul II exempted the diocese of Valencia from the metropolitan jurisdiction of Tarragona. The division of fees here is invented.",
    "valencia career",[
      offer("Pay the costs and keep the fees.","court",195,"The Valencian chapter gets its exemption. Your steward gets a new column in his accounts.",{post:"exemption",effects:{carafa:{fear:9},marco:{viability:12}}}),
      offer("Leave the fees to the cathedral chapter.","peace",50,"A messenger from the bishop of Girona asks if you’ll put in a word for him in Rome.",{effects:{margarit:{trust:18,debt:20},carafa:{regard:8}}}),
      offer("Take in a canon lawyer recommended by Naples.","letters",0,"The new lawyer proves exceptionally good at answering the archbishop’s letters. His sponsor hears all about it.",{keep:"carafa",effects:{carafa:{debt:9},marco:{fear:6}}})
    ])
],
[
  scene(1472,"13 March","Subiaco","A free market",
    s=>s.abbey?"You have the abbey of Santa Scolastica. The town below it would like a weekly market free of tolls. Your steward brings two estimates of what this will cost. The second allows for the extra custom at his inn.":"The town below Santa Scolastica wants a weekly market free of tolls. The abbey went to somebody else. You can still take their petition to Rome.",
    "Sixtus IV granted Borgia the abbey on 30 August 1471. On 13 March 1472 Borgia authorised a free weekly market in the town. The rents here come from property round the market.",
    "fellows career",s=>[
      s.abbey?offer("Grant the market and buy the warehouses.","family",190,"The tolls go. A row of storehouses along the road brings the money back.",{post:"market",effects:{colonna:{fear:14},savelli:{viability:8}}}):
        offer("Give the townsmen introductions in Rome.","peace",70,"The townsmen have a hearing. The Colonna offer you the use of their couriers.",{effects:{colonna:{debt:19},savelli:{trust:9}}}),
      offer("Share the cost of the road with the Colonna.","peace",125,"The family agrees to keep the road open. Their messengers will use it too.",{keep:"colonna",effects:{savelli:{regard:8}}}),
      offer("Leave the account to the monks.","court",0,"The monks find patrons of their own among the Savelli.",{effects:{savelli:{debt:8},colonna:{regard:-8}}})
    ]),
  scene(1473,"February","Segovia","The first instalment",
    "You’ve come to Castile as papal legate. The bishops will agree to a magnificent subsidy. The difficulty is getting them to name a date when they’ll pay any of it.",
    "Sixtus sent Rodrigo to the Iberian kingdoms in 1472. The Segovia assembly negotiated a subsidy for a crusade and discussed clerical education. The sum was later reduced. Fellows found little evidence of actual payment.",
    "fellows career",[
      offer("Insist on the full sum.","court",0,"The subsidy looks splendid on parchment. You send the parchment to Rome.",{effects:{giuliano:{regard:12},margarit:{trust:-12}}}),
      offer("Accept instalments through Girona.","peace",75,"Margarit offers his help in Rome. Your treasurer asks whether he can pay the boatman with the second instalment.",{keep:"margarit",favour:"margarit",effects:{giuliano:{trust:-6}}}),
      offer("Pay for an examination of parish priests.","letters",165,"The bishops agree on a syllabus. There is no agreement about who should sit the first examination.",{effects:{costa:{trust:17},carafa:{regard:13},margarit:{debt:11}}})
    ]),
  scene(1476,"24 July","Porto","A see by the sea",
    s=>"The bishopric of Porto is within reach. You can pay for a resident deputy, or devote your attention to the hills east of Rome."+(s.abbey?" The abbot’s fortress at Subiaco needs work.":" The Colonna want help with the roads round Subiaco."),
    "Rodrigo moved from the see of Albano to Porto on 24 July 1476. He also rebuilt the fortress at Subiaco. The choice between those expenses is part of the game.",
    "career fellows",s=>[
      offer("Take Porto and pay a deputy.","court",240,"Your deputy goes out to inspect the diocese. The petitioners continue coming to Rome.",{post:"porto",effects:{costa:{regard:9},carafa:{fear:10},giuliano:{viability:12}}}),
      s.abbey?offer("Put the fortress in order.","family",s.house.offices.market?115:245,"The new walls command the road. The Colonna would prefer a lower wall.",{effects:{colonna:{fear:20},savelli:{regard:14},orsini:{viability:16}},keep:"savelli"}):
        offer("Send your men to the Colonna road.","peace",115,"The Colonna find stabling for your men. The Orsini enquire how long they intend to stay.",{keep:"colonna",effects:{orsini:{fear:12}}}),
      offer("Recommend a Roman instead.","letters",0,"The Roman’s family sends a present. You return it and keep the letter.",{effects:{conti:{debt:28},costa:{trust:8},giuliano:{viability:-8}}})
    ]),
  scene(1482,"October","Rome","Seven men and two envoys",
    "The king of Naples has had troops near Rome. Two Aragonese envoys want peace. Colonna and Savelli have spent part of the year in the castle under suspicion of helping the enemy. One of them would rather his letters stayed out of the discussion.",
    "In October 1482 Borgia, Giuliano della Rovere and Costa sat on a committee that met Aragonese envoys. Colonna and Savelli had been detained earlier in the war. Borgia also obtained the administration of Cartagena in 1482.",
    "fellows career",[
      offer("Ask for Cartagena while the envoys are here.","court",265,"The sees you administer now stretch from the Tiber to the Spanish coast. Naples has a list of them.",{post:"cartagena",effects:{carafa:{fear:13},margarit:{regard:9}}}),
      offer("Leave the letters out and ask for peace.","peace",45,"Savelli offers his vote at the next vacancy. Colonna has your word that his correspondence will remain private.",{keep:"colonna",favour:"savelli",effects:{savelli:{trust:15},costa:{regard:8}}}),
      offer("Give Giuliano the letters.","family",0,"Giuliano sends the originals back with his thanks. He keeps the copies.",{breakWith:"colonna",keep:"giuliano",effects:{savelli:{trust:-12},giuliano:{debt:18}}})
    ])
],
[
  scene(1485,"December","Gandía","A duchy for sale",
    "Your eldest son, Pedro Luis, has served Ferdinand in the Granada campaign. The king is prepared to sell you Gandía and make it a duchy for him. The agents have left an alarming space on the deed for the purchase price.",
    "Rodrigo’s son Pedro Luis, distinct from his late brother of the same name, campaigned at Ronda in 1485. Rodrigo bought Gandía that year. Ferdinand raised it to a duchy.",
    "duke heir",[
      offer("Buy Gandía for Pedro Luis.","family",850,"The first Duke of Gandía has a fine seal. Your banker has the receipt.",{kin:"gandia",effects:{sforza:{fear:16,viability:12},costa:{regard:-8},riario:{viability:10}}}),
      offer("Settle the soldiers’ accounts instead.","peace",225,"A captain who expected to be kept waiting gets his money before Christmas.",{effects:{costa:{trust:15},sforza:{fear:-6},francesco:{regard:10}}}),
      offer("Keep the money for Rome.","court",0,"Your steward has a rare opportunity to send an encouraging report.",{effects:{sforza:{viability:8},riario:{fear:8}}})
    ]),
  scene(1488,"September","Civitavecchia","A second death at Civitavecchia",
    s=>"Thirty years after your brother died at Civitavecchia, your son Pedro Luis has died there too. "+(s.house.kin.gandia?"His younger brother Giovanni inherits Gandía. He is still a boy. Somebody must oversee the estate.":"There is no duchy for his younger brother Giovanni in this household. He is still a boy. Somebody must see to his provision."),
    "Pedro Luis died in 1488. His younger brother Giovanni inherited his Spanish lands and ducal title. Accounts differ over Giovanni’s year of birth. Here all decisions are taken by his father and the stewards.",
    "duke heir",s=>[
      offer(s.house.kin.gandia?"Retain the Valencian stewards.":"Provide for Giovanni from Valencia.","family",s.house.kin.gandia?105:225,"The accounts will come to you in Rome. The first packet includes a bill for the messenger.",{effects:{costa:{trust:8},sforza:{viability:12},riario:{fear:8}}}),
      offer("Let Milan recommend a steward.","peace",50,"Sforza sends a man whose references omit his excellent memory for figures.",{keep:"sforza",effects:{sforza:{debt:14},riario:{trust:-6}}}),
      offer("Ask the Camerlengo’s clerks to help.","court",0,"Riario’s clerks now know exactly what you can afford. So does Riario.",{keep:"riario",effects:{sforza:{trust:-7},riario:{viability:8}}})
    ]),
  scene(1489,"March","Rome","Lorenzo’s petition",
    "Lorenzo de’ Medici wants a red hat for his thirteen-year-old son. His envoy is ready to say the kindest things about your own prospects. In private, naturally.",
    "In 1489 the Florentine envoy sought Borgia’s help. Innocent VIII created Giovanni de’ Medici a cardinal in March. His appointment was kept private until 1492. This game keeps his later place in the College whatever you decide.",
    "florence career",[
      offer("Speak for the boy’s appointment.","family",85,"Lorenzo’s envoy keeps a careful note of who helped. Your name is near the top.",{flag:"florence",effects:{francesco:{trust:-10},sforza:{regard:8}}}),
      offer("Ask the pope to delay publication.","letters",0,"Rome will have time to get used to the idea. Piccolomini is relieved.",{effects:{francesco:{trust:13},costa:{regard:8}}}),
      offer("Use your audience to ask for Majorca.","court",245,"You gain the revenues of another see. The Florentine envoy has to find somebody else.",{post:"mallorca",effects:{sforza:{fear:9},costa:{trust:-9}}})
    ]),
  scene(1491,"1491","Pisa","Your son’s law books",
    "Your son Cesare has been studying in Perugia. Pisa can offer him a distinguished teacher of canon law. The letter proposing the move comes with estimates for books, board, servants and, rather optimistically, a horse.",
    "Cesare was born in 1475. He studied at Perugia from 1489 and moved to Pisa in 1491. His father arranged his education. The terms offered here are imaginary.",
    "cesare",[
      offer("Pay for Pisa. Strike out the horse.","letters",195,"The books go to Pisa. The horse remains a matter for correspondence.",{kin:"cesare",effects:{francesco:{regard:10},costa:{trust:10}}}),
      offer("Ask Sforza to arrange the move.","peace",70,"Milan finds the lodgings. Ascanio asks for an hour of your time at the next election.",{kin:"cesare",owe:"sforza",effects:{sforza:{trust:12},riario:{fear:8}}}),
      offer("Keep the tutors in Perugia.","court",0,"The tutors are pleased. Your secretary has to write to Pisa.",{effects:{francesco:{regard:-5},costa:{fear:-5}}})
    ]),
  scene(1492,"April","Rome","Two sets of papers",
    "A Valencian family already holds a contract concerning your daughter Lucrezia. She is twelve. Another set of terms has arrived, this time from the family of the Count of Procida. Your notary would very much like to see the first agreement cancelled.",
    "Lucrezia was born on 18 April 1480. Her father arranged a contract with the Centelles family in February 1491. Another followed in late April 1492, before the earlier agreement had been annulled. These were family negotiations.",
    "lucrezia",[
      offer("Honour the Centelles contract.","family",160,"One family has your word. For once the notary has an easy morning.",{kin:"lucrezia",effects:{costa:{trust:15},francesco:{trust:10},sforza:{viability:-6}}}),
      offer("Seek a release before considering Procida.","peace",280,"A courier leaves for Valencia carrying an offer of compensation. Naples agrees to wait.",{effects:{costa:{regard:12},sforza:{fear:-8},riario:{trust:12}}}),
      offer("Let the second contract stand beside the first.","court",0,"Your notary files both copies. In Rome the news travels faster than the courier.",{flag:"doubleContract",effects:{costa:{trust:-25},francesco:{trust:-16},sforza:{fear:10,viability:14}}})
    ])
]
];
function archive(e){
  const {note,refs}=intervals[e.index][e.step];
  return {note,refs};
}
function interlude(s){
  if(s.stage!=="interlude")return null;
  const h=s.house, page=intervals[s.index][h.step], reign=patron(s);
  const expand=x=>typeof x==="function"?x(s):x;
  const options=expand(page.choices).map(o=>{
    const grant=reign.topic===o.topic?reign.grant:0;
    return {...o,grant,enabled:s.money+grant>=o.cost};
  });
  return {...page,text:expand(page.text),options,reign,number:h.step+1,total:intervals[s.index].length};
}
function decide(s,i){
  const page=interlude(s);
  if(!page||!Number.isInteger(i)||!page.options[i]?.enabled)return false;
  const h=s.house,o=page.options[i],{year}=page;
  const before=s.money;
  s.money+=o.grant-o.cost;
  if(o.post)h.offices[o.post]=year;
  if(o.kin)h.kin[o.kin]=true;
  if(o.flag)h[o.flag]=true;
  if(o.mortgage!==undefined)h.mortgage=o.mortgage;
  for(const [id,diff] of Object.entries(o.effects||{})){
    if(hasWon(s,id))continue;
    if(diff.regard)s.friends[id]=limit((s.friends[id]||0)+Math.sign(diff.regard));
    alter(s,id,diff);
  }
  if(o.keep&&!hasWon(s,o.keep))bond(s,o.keep,true);
  if(o.breakWith&&!hasWon(s,o.breakWith)){
    bond(s,o.breakWith,false);
    delete s.owed[o.breakWith];
    alter(s,o.breakWith,{debt:-40});
  }
  if(o.favour&&!hasWon(s,o.favour)&&!s.owed[o.favour]){
    s.owed[o.favour]=year;alter(s,o.favour,{debt:40});
  }
  if(o.owe&&!s.debts[o.owe]){
    const cause=chapterAhead(s,o.owe,s.index+1);
    s.debts[o.owe]={id:cause,due:s.index+1};
  }
  h.events.push({index:s.index,step:h.step,year,title:page.title,choice:o.title,option:i,
    outcome:o.outcome,winner:page.reign.winner,before,cost:o.cost,grant:o.grant,balance:s.money});
  s.notes=[o.outcome];
  h.step++;
  if(h.step===intervals[s.index].length){
    collect(s,chapters[s.index+1].year);
    s.index++;h.step=0;enter(s);
  }else collect(s,intervals[s.index][h.step].year);
  return true;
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
  upgrade(s);
  for(const id of s.roll)alter(s,id,{});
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
    const h=s.house;
    for(const [id,status] of Object.entries(h.alliances)){
      if(status==="retired"||chapters.slice(s.index).some(e=>e.roll.split(" ").includes(id))&&!hasWon(s,id))continue;
      h.alliances[id]="retired";
      s.notes.push(names[id]+" will no longer sit in the College. His personal undertaking lapses.");
    }
    for(const [from,to] of succession){
      if(!s.newcomers.includes(to)||chapters.slice(0,s.index).some(p=>p.roll.split(" ").includes(to)))continue;
      const old=assessment(s,from), favour=Math.sign(s.friends[from]||0);
      const trust=Math.round((old.trust-50)/2), fear=Math.round((old.fear-10)/3);
      if(favour||trust||fear){
        tie(s,to,favour);alter(s,to,{trust,fear});
        s.notes.push(names[to]+" remembers how you treated "+names[from]+".");
      }
    }
    const recent=h.events.filter(e=>e.index===s.index-1);
    // Charge each project to the outgoing pontificate. Only ask the next
    // set of electors what they thought of it when they take their seats.
    const patronage=recent.filter(e=>e.grant).length*3;
    for(const id of s.roll)alter(s,id,{viability:4+(s.vc?2:-1)+patronage});
    if(s.index===4&&h.florence){
      alter(s,"medici",{trust:15,debt:30});
      s.notes.push("The Medici household remembers your intervention in 1489.");
    }
    const last=recent.at(-1);
    if(last)s.notes.push(last.outcome);
    const income=h.accounts.filter(a=>a.index===s.index-1).reduce((total,a)=>total+a.amount,0);
    s.notes.push("Income since "+chapters[s.index-1].year+" came to "+income.toLocaleString("en-GB")+" ducats.");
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
  // In 1492 the electors have already watched you for up to 34 years.
  // Give that history room to compete with a single offer to Milan.
  s.choice=i;s.focus=id;s.bonus[id]=(s.bonus[id]||0)+amount*(s.index===4?.26:.30);s.money-=cost;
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
  upgrade(s);
  s.stage="canvass";s.hours=2;s.visited=[];s.instructions={};s.rumours=[];
  const candidates=s.roll.filter(v=>v!=="borgia"&&typeof s.debts[v]==="string"&&s.contenders.includes(s.debts[v]));
  s.caller=candidates[0]||null;
  if(s.caller)s.stage="caller";
}
// The audience is the last hour before chapel. Both men want the same
// introduction. The other hour remains available for a private visit.
function callers(s){
  if(s.stage!=="caller")return [];
  const second=s.roll.find(v=>v!=="borgia"&&v!==s.caller&&typeof s.debts[v]==="string"&&s.contenders.includes(s.debts[v]));
  return second?[s.caller,second]:[s.caller];
}
function familyPetition(s){
  if(s.stage!=="caller"||s.index!==4||s.house?.familyHeard)return "";
  const kin=s.house?.kin;
  return kin?.lucrezia?"Lucrezia’s marriage contract":kin?.cesare?"Cesare’s benefices":kin?.gandia?"the title to Gandía":"";
}
function audience(s,choice){
  const men=callers(s),family=choice==="family";
  if(!men.length||!(choice==="none"||men.includes(choice)||family&&familyPetition(s)&&s.money>=150))return false;
  upgrade(s);
  for(const v of men){
    const id=s.debts[v],kept=choice===v;
    delete s.debts[v];
    tie(s,v,kept?2:-3);
    bond(s,v,kept);
    if(kept){s.bonus[id]=(s.bonus[id]||0)+.35;s.hours--}
    else s.bonus[s.focus]=(s.bonus[s.focus]||0)-.18;
    s.notes.push(names[v]+(kept?" gets the hour you promised for "+names[id]+".":" leaves empty-handed and speaks against your candidate."));
  }
  if(family){
    s.notes.push("The notaries receive 150 ducats to defend "+familyPetition(s)+". You send a copy to every household.");
    s.house.familyHeard=true;s.money-=150;s.hours--;
    // The family has a public title to show, so a Borgia election looks
    // less likely to lead to claims against other estates.
    for(const v of s.roll)alter(s,v,{fear:-9});
  }
  s.caller=null;s.stage="canvass";return true;
}
function answer(s,yes){
  return typeof yes==="boolean"&&audience(s,yes?s.caller:"none");
}
function order(s,v,focus=s.focus){
  const p=assessment(s,v);
  const last=s.rounds.at(-1), rank=s.contenders.filter(id=>id!==v).map(id=>{
    const lead=last?last.counts[id]/s.roll.length:0;
    const goodwill=(p.regard-50)*.020+(p.trust-50)*.009+p.debt*.006;
    const personal=(p.viability-40)*.008-(p.fear-10)*.013;
    const weight=s.tastes[v][id]+(s.bonus[id]||0)+lead*(.74+s.rounds.length*.82)
      +(id===focus?goodwill:0)+(id==="borgia"?personal+(s.vc?.08:0)+(s.abbey?.10:0):0)
      +(id===chapter(s).actual?.05:0)+(s.instructions[v]===id?1.8+(p.trust-50)*.012:0);
    return {id,weight};
  });
  return rank.sort((a,b)=>b.weight-a.weight);
}
function action(s,v,id,kind){
  if(s.stage!=="canvass"||!s.hours||v==="borgia"||!s.roll.includes(v)||!s.contenders.includes(id)||s.visited.includes(v))return false;
  const p=assessment(s,v),regard=(p.regard-50)/7;
  if(kind==="pact"){
    if(!canPact(s,v,id))return false;
    upgrade(s);
    s.house.pact={v,id};s.instructions[v]=id;
    s.notes.push("You and "+names[v]+" agree to vote for "+names[id]+" on the next paper.");
  }else if(kind==="ask"){
    if(id===v||(!s.owed[v]&&s.money<250))return false;
    if(s.owed[v]){upgrade(s);delete s.owed[v];alter(s,v,{debt:-40});s.instructions[v]=id;s.notes.push(names[v]+" repays an old favour and promises to support "+names[id]+".")}
    else {
      s.money-=250;
      if(p.trust>=50&&regard>=0||random(s)<.38+(p.trust-50)*.007+p.debt*.004){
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
    s.money-=150;tie(s,v,2);s.owed[v]=chapter(s).year;alter(s,v,{debt:40});
    s.notes.push("You find a place for a clerk of "+names[v]+". He owes you a favour.");
  }else if(kind==="speak"){
    if(id===v)return false;
    // The same argument has less force after each inconclusive round.
    const against=random(s)<.30-regard*.04-(p.trust-50)*.003;
    const gain=Math.max(.01,Math.min(.10,.05+regard*.013))/(s.rounds.length+1);
    s.bonus[id]=(s.bonus[id]||0)+(against?-.06:gain);
    tie(s,v,1);s.notes.push(names[v]+" hears your case for "+names[id]+(against?" and argues against it.":" and speaks to his friends."));
  }else if(kind==="listen"){
    const reports=order(s,v,id), truth=random(s)<Math.max(.10,Math.min(.94,.64+regard*.055+(p.trust-50)*.004-p.fear*.002));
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
function pledgeTally(r,id){
  const promised=Object.keys(r.pledges||{}).filter(v=>r.pledges[v]===id);
  const kept=promised.filter(v=>r.roll[v]===id);
  const lost=promised.filter(v=>r.roll[v]!==id);
  const total=r.counts[id]||0;
  return {kept,lost,total,short:Math.max(0,r.threshold-total),decisive:total>=r.threshold&&total-kept.length<r.threshold};
}
function decisiveSupport(r,won){
  if(!won||r.roll.borgia!==won)return false;
  const kept=pledgeTally(r,won).kept.length;
  return kept>0&&kept+1>r.counts[won]-r.threshold;
}
function cast(s,pick){
  if(s.stage!=="canvass"||pick==="borgia"||!(pick==null||pick===""||s.contenders.includes(pick)))return false;
  upgrade(s);
  const counts=Object.fromEntries(s.contenders.map(id=>[id,0])),roll={};
  const need=Math.ceil(s.roll.length*2/3);
  for(const v of s.roll){
    const id=v==="borgia"?pick:order(s,v).map(t=>({...t,weight:t.weight+random(s)*.85})).sort((a,b)=>b.weight-a.weight)[0].id;
    if(id)counts[id]++;roll[v]=id||null;
  }
  const first=s.contenders.slice().sort((a,b)=>counts[b]-counts[a])[0];
  const r={counts,roll,threshold:need,first,notes:s.notes.splice(0),rumours:s.rumours,pledges:s.instructions};
  s.rounds.push(r);
  settlePact(s,r);
  if(s.contenders.includes("borgia")){
    for(const v of s.roll){
      const p=assessment(s,v);
      alter(s,v,{viability:(counts.borgia/need*100-p.viability)*.45});
    }
  }
  if(counts[first]>=need||s.rounds.length>=5){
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
// A divided fifth count may stand. Alternatively Rodrigo can put his
// household behind one other candidate on a final, unpledged paper.
function lastOffers(s){
  const r=s.results.at(-1);
  if(s.stage!=="verdict"||!r||r.winner||r.long||r.rounds.length!==5)return [];
  return prices(s);
}
function prices(s){
  const offers=[];
  if(s.money>=450)offers.push({kind:"cash",label:"Pay the new household’s clerks",price:"450 ducats"});
  if(s.index<chapters.length-1&&s.house?.offices.fees)offers.push({kind:"fees",label:"Give up your chancery fees",price:"16 ducats a year"});
  return offers;
}
function compromise(s,id,kind){
  const offer=lastOffers(s).find(o=>o.kind===kind);
  if(!offer||id==="borgia"||!s.contenders.includes(id))return false;
  const prior=s.results.pop();
  s.rounds=prior.rounds;
  if(kind==="fees")delete s.house.offices.fees;
  else s.money-=450;
  s.stage="canvass";s.instructions={};s.rumours=[];s.focus=id;
  s.notes=["You offered "+offer.price+" to settle the household of "+names[id]+"."];
  // The last count still matters. Men who distrust Rodrigo may resist.
  s.bonus[id]=(s.bonus[id]||0)+.27;
  cast(s,id);
  const paper=s.rounds.at(-1);
  paper.concession=kind;
  return true;
}
function advance(s){
  if(s.stage!=="verdict"||s.index>=4)return false;
  upgrade(s);
  s.stage="interlude";s.house.step=0;s.notes=[];
  collect(s,intervals[s.index][0].year);
  return true;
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
  if(!Array.isArray(papers)||papers.length>(complete?6:4)||complete&&!papers.length)return false;
  const need=Math.ceil(roll.length*2/3);
  return papers.every((p,i)=>{
    if(!record(p)||!record(p.roll)||!record(p.counts)||!textList(p.notes)||
       p.threshold!==need||Object.keys(p.roll).length!==roll.length||Object.keys(p.counts).length!==ids.length||
       !validMeetings(roll,ids,p.pledges,p.rumours))return false;
    if(i===5){
      if(!["cash","fees"].includes(p.concession)||!p.roll.borgia||
        Object.keys(p.pledges).length||p.rumours.length)return false;
    }else if(p.concession!==undefined)return false;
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
    return !complete||i<papers.length-1||papers.length>=5&&winner===null;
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
function validHouse(s){
  const h=s.house;
  if(h===undefined)return s.stage!=="interlude";
  if(!record(h)||!cash(h.origin)||h.origin>s.index||!cash(h.year)||h.year<chapter(s).year||h.year>1492||
    typeof h.mortgage!=="boolean"||!record(h.kin)||!["gandia","cesare","lucrezia"].every(k=>typeof h.kin[k]==="boolean")||
    !["florence","doubleContract","familyHeard"].every(k=>h[k]===undefined||typeof h[k]==="boolean")||
    h.kin.gandia&&h.year<1485||h.kin.cesare&&h.year<1491||h.kin.lucrezia&&h.year<1492||
    !mapOK(h.offices,(id,year)=>Object.hasOwn(offices,id)&&cash(year)&&year>=1458&&year<=h.year)||
    !mapOK(h.politics,(id,p)=>known(id)&&record(p)&&Object.keys(axes).every(k=>cash(p[k])&&p[k]<=100))||
    !mapOK(h.alliances,(id,v)=>known(id)&&["kept","broken","retired"].includes(v))||
    !Array.isArray(h.events)||!Array.isArray(h.pacts)||!Array.isArray(h.accounts)||!cash(h.step))return false;
  const mid=s.stage==="interlude";
  if(mid?intervals[s.index]?.[h.step]?.year!==h.year:h.year!==chapter(s).year||h.step!==0)return false;
  const pact=p=>record(p)&&known(p.v)&&known(p.id)&&p.v!=="borgia"&&p.id!=="borgia"&&p.v!==p.id;
  if(h.pact!==null&&(!pact(h.pact)||s.stage!=="canvass"||s.instructions?.[h.pact.v]!==h.pact.id||
     !Array.isArray(s.visited)||!s.visited.includes(h.pact.v)))return false;
  if(h.familyHeard&&(s.index!==4||!Object.values(h.kin).some(Boolean)))return false;
  if(h.pacts.length>25||!h.pacts.every(p=>pact(p)&&chapters.some(c=>c.year===p.year)&&
    cash(p.ballot)&&p.ballot>=1&&p.ballot<=5&&typeof p.kept==="boolean"))return false;
  const expected=intervals.slice(h.origin,s.index).flat().concat(mid?intervals[s.index].slice(0,h.step):[]);
  if(h.events.length!==expected.length||!h.events.every((e,i)=>record(e)&&e.year===expected[i].year&&
    intervals[e.index]?.[e.step]===expected[i]&&cash(e.option)&&e.option<3&&
    typeof e.title==="string"&&typeof e.choice==="string"&&typeof e.outcome==="string"&&
    cash(e.before)&&cash(e.cost)&&cash(e.grant)&&cash(e.balance)&&e.balance===e.before+e.grant-e.cost&&
    e.winner===s.results[e.index]?.winner))return false;
  let year=chapters[h.origin].year;
  for(const a of h.accounts){
    if(!record(a)||!cash(a.index)||a.index>=4||a.from!==year||!cash(a.to)||a.to<=a.from||
      !cash(a.rate)||a.amount!==a.rate*(a.to-a.from))return false;
    year=a.to;
  }
  return year===h.year;
}
function valid(s){
  if(!record(s)||s.version!==1||!Number.isInteger(s.index)||!chapter(s)||typeof s.seed!=="string"||
    !cash(s.rng)||s.rng>0xffffffff||!cash(s.money)||!["opening","caller","canvass","verdict","interlude"].includes(s.stage)||
    !Array.isArray(s.results)||s.results.length!==s.index+Number(["verdict","interlude"].includes(s.stage))||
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
     !mapOK(s.owed,(id,y)=>known(id)&&(chapters.some(p=>p.year===y&&y<=c.year)||
       Array.isArray(s.house?.events)&&s.house.events.some(e=>e?.year===y&&[1468,1473,1482].includes(y))))||
     !mapOK(s.debts,(id,d)=>known(id)&&(typeof d==="string"?known(d):
       record(d)&&known(d.id)&&Number.isInteger(d.due)&&d.due>s.index&&d.due<chapters.length))||
     !record(s.tastes)||!roll.every(v=>record(s.tastes[v])&&ids.every(id=>Number.isFinite(s.tastes[v][id]))))return false;
  if(!validHouse(s))return false;
  if(s.stage==="opening")return s.choice===null&&!s.rounds.length;
  if(s.stage==="verdict"||s.stage==="interlude")return s.results.at(-1).long===true||validPapers(s.rounds,roll,ids,true,s.results.at(-1).winner);
  if(!validPapers(s.rounds,roll,ids,false)||typeof s.opening!=="string"||!cash(s.hours)||s.hours>2||
     !Array.isArray(s.visited)||s.visited.length+s.hours>2||new Set(s.visited).size!==s.visited.length||
     !s.visited.every(id=>id!=="borgia"&&roll.includes(id))||!validMeetings(roll,ids,s.instructions,s.rumours))return false;
  return s.stage!=="caller"||s.hours===2&&roll.includes(s.caller)&&s.caller!=="borgia"&&ids.includes(s.debts[s.caller]);
}
const engine={chapters,names,chapter,create,pledgeTally,possible,open,neutral,answer,callers,familyPetition,audience,action,cast,prices,lastOffers,compromise,advance,score,key,valid,
  upgrade,interlude,archive,decide,receipts,annual,offices,assessment,axes,canPact,patron,sources,interests};
if(typeof module!=="undefined")module.exports=engine;else host.Borgia=engine;
})(globalThis);
