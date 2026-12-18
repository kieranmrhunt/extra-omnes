// Diagnostic, not a win-rate prediction. One row per seat and common seeds within each election.
// node tests/role-study.js 1978 20
"use strict";
const {describe}=require("../assets/roles");
const {VARIANTS,loadVariant}=require("./harness");
const year=Number(process.argv[2]), n=Number(process.argv[3]||5);
const file=VARIANTS.find(v=>v.file.endsWith(year+".html"))?.file;
if(!file||[1061,1503].includes(year)||!Number.isInteger(n)||n<1)throw Error("Choose a roster year from 1268 to 2025 and a positive number of seeds. For 1503 use tests/1503.js.");
const api=loadVariant(file);
const people=(api.ELECTORS||api.CARDINALS).filter(c=>!c.optional);
const modes=[1378,1417,1458,1903].includes(year)?["historical","open"]:["default"];
function check(c,mode,i){
  const seat=c.key||c.id, seed="ratings-"+i;
  const run=api.runHeadless(seed,seat,...(mode==="default"?[]:[mode]));
  const winner=run.electedId||run.winner;
  let aim=null, points=null;
  if(year===1268||year===1492)aim=Boolean(api.OBJECTIVES[seat].check(run).done);
  else if(year===1559)aim=Boolean(api.objective1559().done);
  else if(year===1800)aim=api.evaluateObjective(api.getState()).achieved;
  else if(year===2025)points=run.score.total;
  else {
    const score=api.scoreGame(year===1978?api.getState():run);
    points=score.seriesScore;
    if(year===1903||year===1978)aim=score.achieved;
  }
  if(aim==null&&!Number.isFinite(points))throw Error(seat+" has no measured outcome");
  return {won:winner===seat,aim:aim==null?null:Boolean(aim),points};
}
console.log("year,mode,role,seeds,elected,aims_met,mean_series_score,role_stars,papal_prospects");
for(const c of people)for(const mode of modes){
  const guide=describe(year,c,api.objectiveFor?.(c),mode==="open");
  const rows=Array.from({length:n},(_,i)=>check(c,mode,i));
  const count=field=>rows.filter(r=>r[field]).length;
  const avg=rows.every(r=>Number.isFinite(r.points))?(rows.reduce((t,r)=>t+r.points,0)/n).toFixed(1):"";
  console.log([year,mode,c.key||c.id,n,count("won"),rows[0].aim==null?"":count("aim"),avg,guide.difficulty,guide.papacy].join(","));
}
