#!/usr/bin/env node
"use strict";
const assert=require("node:assert/strict");
const {chromium,startServer,addressOf,preparePage}=require("./browser-smoke");

const starts=[
  ["accession-1458","borgia","siena-1",2],
  ["viterbo-1268","orsini","council-0",16],
  ["april-1378","geneva","test",0],
  ["carafa-winter-1559","ccarafa","door-1",10],
  ["venice-1800","bellisomi","lagoon-2",2],
  ["1903","puzyna","secretum",2],
  ["october-1978","hume","outsider-127",4],
  ["may-2025","radcliffe","santa-marta-1",3]
];
async function play(browser,url){
  const {context,page:p,pageErrors}=await preparePage(browser,{width:390,height:844});
  p.setDefaultTimeout(7500);
  const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),p.url());
  const click=selector=>p.locator(selector).first().click();
  const action=name=>click('#actionsBox [data-a="'+name+'"]');
  try{
    await p.goto(url+"/index.html");
    await click("#moments summary");
    const links=await p.locator("#moments a").evaluateAll(els=>els.map(e=>e.href));
    assert.equal(links.length,starts.length);
    await fits();
    for(const [file,who,seed,count] of starts){
      const target=url+"/"+file+".html?moment=1";
      assert(links.includes(target),file);
      await p.goto(target);
      await click('[data-act="moment"]');
      await p.locator("#eo-inplay").waitFor({state:"attached"});
      await fits();
      const position=await p.evaluate(()=>{
        const s=window.EOBinding.read();
        return [s.playerId||s.electors[s.player].key,s.seed,(s.history||s.scrutinies||s.ballots||[]).filter(b=>!b.void).length];
      });
      assert.deepEqual(position,[who,seed,count],file);
      if(file==="accession-1458"){
        await click(".acc-controls .ghost");
        await p.selectOption("#votesel","estouteville");
        await click(".votepanel .primary");
        await click(".count-skip");
        if(await p.locator(".count-skip").isVisible())await click(".count-skip");
        for(let i=0;i<8&&await p.locator(".acc-controls").isVisible();i++){
          await p.getByRole("button",{name:/Hold .*let the room move/}).click();
        }
        await p.getByRole("button",{name:/Witness it/}).click();
        for(let i=0;i<4&&await p.locator("#centre .decision").isVisible();i++)await click("#centre .dec-btn");
        await p.locator("#eo-after").waitFor();
        assert.match(await p.innerText("#eo-after"),/Achieved/);
        assert.match(await p.innerText("#eo-after"),/Tebaldi/);
      }
      if(file==="may-2025"){
        await action("lunchTable");
        await p.locator("[data-host]").filter({hasText:"Roche"}).click();
        await click('[data-lunch="question"]');
        await action("toafternoon");
        for(let i=0;i<2;i++){
          await action("scrutiny");
          await p.locator("#pkl button").filter({hasText:"Robert Francis Prevost"}).click();
          await click("#confirmVote2025");
          await click(".countcontinue");
          if(await p.evaluate(()=>window.EOBinding.read().over))break;
          await click("#tab-stage");
        }
        await p.locator("#eo-after").waitFor();
        assert.match(await p.innerText("#eo-after"),/Achieved/);
      }
      console.log(file,"opening checked");
    }
    await p.goto(url+"/may-2025.html");
    await click(".eo-disclose");
    await p.selectOption("#modeSelect","open");
    await p.fill("#seed","agenda");
    await click('[data-k="ambongo"]');
    await action("diary");
    await p.locator("[data-visit]").first().waitFor();
    assert.match(await p.innerText("#notebook"),/Council of Cardinals/);
    await fits();
    await click('[data-visit="2"]');
    await action("diary");
    assert.equal(await p.evaluate(()=>window.EOBinding.read().day),3);
    assert.deepEqual(pageErrors,[]);
  }catch(error){
    console.error(p.url(),pageErrors,(await p.locator("body").innerText()).slice(0,540));
    throw error;
  }finally{await context.close()}
}
async function main(){
  const server=await startServer();
  let browser;
  try{
    browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined});
    await play(browser,addressOf(server));
  }finally{
    if(browser)await browser.close();
    server.close();
  }
}
main().catch(e=>{console.error(e);process.exitCode=1});
