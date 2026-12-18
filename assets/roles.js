// Estimates for the opening position on Cardinal. Deliberately outside the voting
// engine. A hard bid for the tiara can coexist with a very forgiving private aim.
(function(){
"use strict";
const words=["","Forgiving","Manageable","Moderate","Demanding","Very hard"];
const seats={
  1268:{odo:5,bancsa:4,toledo:4,hostiensis:4,paltanieri:3,debrie:2,pantaleone:3,
    debray:1,guy:2,annibale:4,riccardo:2,ubaldini:2,orsini:4,fieschi:2,
    coconati:2,savelli:2,goffredo:4,pironti:4,matteo:4,grosparmi:4,ayglier:4},
  1378:{corsini:2,decros:3,aigrefeuille:3,tebaldeschi:2,lagier:4,geneva:5,borsano:2,
    montelais:4,malsec:4,sortenac:4,dupuy:3,orsini:3,flandrin:4,noellet:4,devergne:3,deluna:2},
  1458:{fieschi:3,isidore:4,bessarion:4,estouteville:5,torquemada:3,barbo:2,lacerda:2,
    orsini:3,coetivy:5,calandrini:3,mila:2,mella:2,castiglione:2,piccolomini:1,
    tebaldi:2,colonna:4,jaime:1,borgia:4},
  1492:{borgia:4,carafa:4,giuliano:4,zeno:1,michiel:3,costa:2,basso:2,domenico:2,
    fregoso:4,conti:3,sclafenati:2,cibo:2,dellaporta:3,pallavicini:4,gherardo:3,
    piccolomini:1,riario:2,savelli:4,colonna:3,orsini:4,sforza:4,medici:4,sanseverino:2},
  1559:{medici:1,ccarafa:2,acarafa:2,vitelli:2,dcarafa:2,tournon:3,madruzzo:3,
    morone:5,pacheco:5,carpi:4,guise:4,deste:4,afarnese:4,ghislieri:3,dolera:3}
};
const byAim={
  1417:{colonna:2,papabile:4,gregorian:2,broker:2,college:3,consummation:3,doctors:4,
    traba:4,order:2,courts:2,hispania:4,healing:1,anglia:3,gallia:3,germania:3,italia:2,religious:4},
  1800:{win_late:1,bellisomi:2,mattei:4,austria:5,broker:2,bourbon:2,curia:2,college:1},
  1903:{rampolla:5,sarto:1,gotti:4,puzyna:2,oreglia:4,continuity:4,pastoral:1,
    religious:4,independence:4,influence:3},
  1978:{win_or_bridge:2,block_benelli:3,montinian:2,nonitalian:2,suffering:2,
    wojtyla_bridge:2,reluctant:2,doctrine:1,curia:4,world:2,council:2,influence:4}
};
const inOpen={
  1378:{lagier:3,montelais:3,flandrin:3,tebaldeschi:4,decros:2,devergne:2,aigrefeuille:2},
  1417:{colonna:4,broker:4,gregorian:3,hispania:3},
  1458:{estouteville:4,torquemada:4,borgia:5},
  1903:{rampolla:4,gotti:2,oreglia:2,independence:2,pastoral:2,continuity:3}
};
function effort(year,c,goal,open){
  if(year===2025){
    // The largest part of the grade is proximity to the winner. A sociable
    // elector with standing can more readily win a hearing for other names.
    const distance=Math.abs(c.lean-.65);
    const access=c.grav+c.soc;
    const base=distance<.4?2:distance<1?3:distance<1.8?4:5;
    return Math.min(5,Math.max(1,base+(access<=8?1:access>=14?-1:0)));
  }
  if(year===1417&&["brogny","bertrands"].includes(c.id))return 2;
  const key=byAim[year]?goal.kind:c.id;
  const normal=(byAim[year]||seats[year])[key]||3;
  return open?inOpen[year]?.[key]||normal:normal;
}
const favourites={
  1417:["colonna"],1458:["piccolomini"],1492:["borgia"],1559:["medici"],
  1800:["chiaramonti"],1903:["sarto"],1978:["wojtyla"],2025:["prevost"]
};
function prospect(year,c,open){
  const id=c.key||c.id;
  if(year===1378){
    if(!open)return "Long shot";
    return ["malsec","sortenac","orsini","corsini","tebaldeschi"].includes(id)?"Outside chance":"Long shot";
  }
  if(favourites[year]?.includes(id))return open?"Contender":"Favourite";
  if(year===1458){
    if(id==="estouteville")return open?"Favourite":"Contender";
    return ["bessarion","calandrini","barbo","fieschi"].includes(id)?"Outside chance":"Long shot";
  }
  if(year===2025)return c.pap>=60?"Contender":c.pap>=25?"Outside chance":"Long shot";
  if(year===1903&&id==="rampolla")return open?"Favourite":"Contender";
  if(year===1268&&c.dies)return "Long shot";
  if(year===1268&&id==="paltanieri")return "Contender";
  if(year===1492&&id==="sforza")return "Long shot";
  if(year===1492&&["savelli","zeno"].includes(id))return "Contender";
  return c.papabile>=7?"Contender":c.papabile>=5?"Outside chance":"Long shot";
}
function describe(year,c,goal,open=false){
  const difficulty=effort(year,c,goal,open);
  return {difficulty,label:words[difficulty],papacy:prospect(year,c,open)};
}
function stars(difficulty){return "★".repeat(difficulty)+"☆".repeat(5-difficulty)}
const updates=new WeakMap();
function isOpen(){
  return !!document.querySelector("#modeOpen.on,[data-mode='open'].on,#histmode:not(:checked)")||
    document.querySelector("#modeSelect")?.value==="open";
}
function attach(year,node,c,goal){
  const aim=typeof goal==="string"?goal:goal?.text||goal?.desc||"Back the winner or win the election.";
  const line=document.createElement("span"),level=document.createElement("span"),chance=document.createElement("span");
  line.className="eo-rating";
  level.className="eo-stars";
  level.setAttribute("role","img");
  line.append(level,chance);
  node.append(line);
  if(![1417,1559,2025].includes(year)){
    const text=document.createElement("span");
    text.className="eo-aim";
    text.textContent="Aim · "+aim;
    node.append(text);
  }
  const name=node.getAttribute("aria-label");
  const update=open=>{
    const {difficulty,label,papacy}=describe(year,c,goal,open);
    const alt="Role difficulty "+difficulty+" of 5, "+label;
    level.textContent="Role "+stars(difficulty);
    level.title=alt;
    level.setAttribute("aria-label",alt);
    chance.textContent="Papacy · "+papacy;
    if(name)node.setAttribute("aria-label",name+". "+alt+". Papacy, "+papacy+". Aim, "+aim);
  };
  updates.set(node,update);
  update(isOpen());
}
function refresh(){
  const open=isOpen();
  document.querySelectorAll(".eo-rating").forEach(line=>updates.get(line.parentNode)?.(open));
}
if(typeof document!=="undefined"){
  document.addEventListener("change",e=>{if(e.target.matches("#modeSelect,#histmode"))refresh()});
  document.addEventListener("click",e=>{if(e.target.closest("#modeOpen,#modeHist,[data-mode]"))refresh()});
  window.EORoles={attach,describe};
}
if(typeof module!=="undefined")module.exports={describe,stars};
})();
