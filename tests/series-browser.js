"use strict";
const assert=require("node:assert/strict");
const {chromium,startServer,addressOf,preparePage,VARIANTS}=require("./browser-smoke");
const players=["hildebrand","orsini","deluna","colonna","borgia","carafa","medici","bellisomi","gibbons","villot","prevost"];

async function checkGame(browser,url,file,index){
 const year=Number(file.match(/(\d{4})\.html/)[1]);
 const {context,page:p,pageErrors}=await preparePage(browser,{width:390,height:844});
 p.setDefaultTimeout(6000);
 try{
  await p.goto(url+"/"+file+"?seed=roundtrip&challenge=history&player="+players[index]);
  await p.locator('#eo-setup [data-act="play"]').click();
  await p.locator("#eo-inplay").waitFor({state:"attached"});
  for(let i=0;i<8;i++){
    const ready=await p.evaluate(()=>!!localStorage.getItem("eo.continue."+window.EOBinding.year));
    if(ready)break;
    const modal=p.locator('[role="dialog"]:visible, .modal:visible').first();
    if(await modal.count()){
      const buttons=modal.locator("button:visible:not(:disabled)");
      if(await buttons.count())await buttons.first().click();
    }
    await p.waitForTimeout(130);
  }
  const read=()=>p.evaluate(()=>{
    const s=window.EOBinding.read();
    return s&&[s.playerId??s.electors?.[s.player]?.key??"hildebrand",s.seed];
  });
  assert.deepEqual(await read(),[players[index],"roundtrip"],"challenge start");
  const record=await p.evaluate(y=>JSON.parse(localStorage.getItem("eo.continue."+y)),year);
  assert.ok(record?.active,"no saved start");
  await p.goto(url+"/index.html");
  await p.locator('.eo-links a[href*="'+file+'"]').click();
  await p.locator("#eo-inplay").waitFor({state:"attached"});
  assert.deepEqual(await read(),[players[index],"roundtrip"],"saved position");
  assert.deepEqual(pageErrors,[]);
  const width=await p.evaluate(()=>document.documentElement.scrollWidth);
  assert.ok(width<=392,"width after resume "+width);
  if(year===1458){
   p.once("dialog",d=>d.accept());
   await p.locator("#abandonbtn").click();
   await p.locator("#screen-select").waitFor();
   assert.equal(await p.evaluate(()=>localStorage.getItem("eo.continue.1458")),null,"abandon must also clear directory save");
   assert.equal(await p.locator("#eo-setup .eo-return").count(),0);
  }
  console.log("ok",year,"challenge & resume");
 }catch(e){
  const detail=await p.evaluate(()=>[document.body.innerText.slice(0,100),window.EOBinding?.read()?.seed,window.EOBinding?.read()?.phase,document.querySelector(".eo-notice")?.textContent]);
  console.error("FAIL",year,e.message.slice(0,350),pageErrors,detail);process.exitCode=1;
 }finally{await context.close()}
}
async function checkCampaign(browser,url){
 const {context,page:p,pageErrors}=await preparePage(browser,{width:375,height:810});
 p.setDefaultTimeout(5500);
 p.on("dialog",d=>d.accept());
 try{
  await p.goto(url+"/borgia.html?seed=career-roundtrip");
  const go=async op=>p.locator('[data-go="'+op+'"]:not(:disabled)').first().click();
  const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("eo.borgia.1")).state);
  await go("new");await go("opening");await go("visit");
  const before=await read();
  await p.reload();await go("continue");assert.deepEqual(await read(),before);
  for(let step=0;step<85;step++){
   const s=await read();
   assert.ok(await p.evaluate(()=>Borgia.valid(JSON.parse(localStorage.getItem(Borgia.key)).state)),s.stage+" "+s.index);
   if(s.results.length===5)break;
   await go(({opening:"opening",caller:"answer",canvass:"vote",verdict:"advance",interlude:"interlude"})[s.stage]);
  }
  assert.equal((await read()).results.length,5);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=377));
  assert.ok(await p.locator("#analysis").evaluate(n=>n.children.length>0));
  await p.locator("#point").selectOption("1");await go("replay");
  assert.equal((await read()).index,0);assert.equal((await read()).rounds.length,0);
  assert.deepEqual(pageErrors,[]);
  console.log("ok Borgia · all five chapters, save, analysis, replay");
  await p.goto(url+"/borgia.html?seed=last-2");
  await go("new");await go("opening");
  for(let i=0;i<5;i++){
   if((await read()).stage==="caller")await go("answer");
   await go("vote");
  }
  const split=await read();
  assert.equal(split.results[0].winner,null);
  await p.reload();await go("continue");
  const pick=await p.locator("#settlement").inputValue();
  const cash=p.locator('[data-go="settle"][data-kind="cash"]');
  await cash.click();
  const sixth=await read();
  assert.equal(sixth.money,split.money-450);
  assert.equal(sixth.rounds[5].roll.borgia,pick);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=377));
  await p.reload();await go("continue");
  assert.deepEqual(await read(),sixth);
  await go("replay");
  assert.deepEqual(await read(),split);
  await cash.click();
  assert.deepEqual(await read(),sixth);
  assert.deepEqual(pageErrors,[]);
  console.log("ok Borgia · last offer, reload and replay");
 }catch(e){console.error("Campaign",pageErrors,e);process.exitCode=1}finally{await context.close()}
}
async function longFinale(browser,url){
 const {context,page:p,pageErrors}=await preparePage(browser,{width:1024,height:780});
 p.setDefaultTimeout(6000);
 try{
   await p.goto(url+"/borgia.html?seed=career-0");
   const click=op=>p.locator('[data-go="'+op+'"]').first().click();
   await click("new");
   for(const i of [2,1,1,0]){
     await p.locator('[data-go="opening"][data-i="'+i+'"]').click();
     for(let j=0;j<10;j++){
       if(await p.locator('[data-go="advance"]').count())break;
       await click(await p.locator('[data-go="answer"]').count()?"answer":"vote");
     }
     await click("advance");
     for(let n=0;n<8&&await p.locator('[data-go="interlude"]').count();n++)
       await p.locator('[data-go="interlude"]:not(:disabled)').first().click();
   }
   await p.locator("a.cta").click();
   await p.locator("#startbtn").click();
   assert.equal(await p.evaluate(()=>EOBinding.read().flags.careerStart),"career-0");
   const dialog=p.getByRole("dialog"),first=dialog.locator(".choices button").first();
   for(let i=0;i<220;i++){
     if(await p.locator("#screen-end").isVisible())break;
     if(await dialog.isVisible()){
       const title=await dialog.locator("h3").first().innerText();
       if(title.includes("Your Ballot"))await dialog.getByRole("button",{name:/Cast a blank ballot/}).click();
       else if(title.includes("Will You Accede"))await dialog.getByRole("button",{name:/I keep my seat/}).click();
       else if(await first.isVisible())await first.click();
       else await dialog.locator("button:visible:not(:disabled)").last().click();
     }else if(await p.locator("#ceremony").isVisible()){
       await p.locator("#cer-controls button, .overlay .choices button").first().waitFor();
       if(!await dialog.isVisible())await p.locator("#cer-controls button").click();
     }else await p.locator("#daybtn").click();
   }
   await p.locator("#eo-after .eo-link").click();
   await p.locator("#analysis .eo-analysis").waitFor();
   const data=await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem(Borgia.key)).state;return [Borgia.valid(s),s.results.length,s.results.at(-1).long,s.results.at(-1).winner,JSON.parse(localStorage.getItem("eo.history.v1")).length]});
   assert.deepEqual(data.slice(0,3),[true,5,true]);
   assert.equal(data[4],5);
   await p.locator('[data-go="legacy"]').click();
   await p.locator('[data-do="start"]').click();
   const legacy=await p.evaluate(()=>EO1503Game.read().legacy);
   assert.equal(legacy.seed,"career-0");
   assert.equal(legacy.alternate,data[3]!=="borgia");
   assert.deepEqual(pageErrors,[]);
   console.log("ok Borgia · full 1492 finale,",data[3],"elected");
 }catch(e){console.error("Full election",e.message,pageErrors,(await p.locator("body").innerText()).slice(-450));process.exitCode=1}
 finally{await context.close()}
}
async function main(){
 const server=await startServer(),url=addressOf(server);
 let browser;
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined});
  await checkCampaign(browser,url);
  await longFinale(browser,url);
  for(let i=0;i<VARIANTS.length;i+=3)await Promise.all(VARIANTS.slice(i,i+3).map((file,j)=>checkGame(browser,url,file,i+j)));
 }finally{
  if(browser)await browser.close();
  await new Promise(resolve=>server.close(resolve));
 }
}
main().catch(error=>{console.error(error);process.exitCode=1});
