"use strict";
const assert=require("node:assert/strict");
const {chromium,startServer,addressOf,preparePage}=require("./browser-smoke");
async function test(browser,url){
  const {context,page:p,pageErrors}=await preparePage(browser,{width:375,height:812});
  p.setDefaultTimeout(12000);
  try{
    await p.goto(url+"/sandbox.html");
    await p.locator("#observe").waitFor();
    const years=await p.locator("#year option").evaluateAll(rows=>rows.map(x=>x.value));
    assert.equal(years.length,13);
    await p.evaluate(()=>localStorage.setItem("eo.history.v1","[]"));
    for(const y of years){
      await p.selectOption("#year",y);
      await p.locator("#observe").waitFor();
      if(await p.locator("#history").count())await p.selectOption("#history","0");
      await p.click("#observe");
      await p.locator("#report h3").first().waitFor();
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=376),y+" screen width");
      const options=await p.locator("#player option").count();
      assert.ok(options>0);
      if(y.startsWith("1503"))assert.equal(options,4);
      const link=new URL(await p.getAttribute("#play","href"));
      assert.equal(link.searchParams.get("seed"),"vespers");
      assert.equal(link.searchParams.get("player"),await p.inputValue("#player"));
      if(y==="1061")assert.match(await p.innerText("#report"),/turns/);
      if(y==="1417")assert.match(await p.innerText("#report"),/six bodies/);
      if(y==="1492"){
        await p.getByText("See the result").click();
        await p.locator("#report .eo-analysis").waitFor();
        const engine=p.frames().find(f=>f.url().includes("observe=1"));
        const check=await engine.evaluate(()=>{
          const a=EOSandbox.run("evening",{extra:["mendoza"],ill:["sforza","cibo"]});
          return [Object.keys(a.rounds[0].roll).length,a.rounds[0].threshold,"mendoza" in a.rounds[0].roll,
            "sforza" in a.rounds[0].roll,"sforza" in a.rounds[1].roll,
            JSON.stringify(a)===JSON.stringify(EOSandbox.run("evening",{extra:["mendoza"],ill:["sforza","cibo"]}))];
        });
        assert.deepEqual(check,[22,15,true,false,true,true]);
      }
    }
    assert.deepEqual(await p.evaluate(()=>Object.keys(localStorage).sort()),["eo.history.v1"]);
    // The suffix must survive both the observer and the playable game. An
    // earlier 64-character truncation produced 100 copies of one scrutiny.
    for(const y of ["1503","1503b"]){
      await p.selectOption("#year",y);
      await p.locator("#observe").waitFor();
      const base="V".repeat(y==="1503"?64:80);
      await p.fill("#seed",base);await p.selectOption("#history","0");
      await p.selectOption("#batch","100");
      const inspect=async()=>{
        await p.click("#simulate");await p.waitForSelector("#result .score");
        const picker=p.getByRole("combobox",{name:"Inspect a run"});
        const choices=await picker.locator("option").allTextContents();
        assert.equal(choices.length,100);
        assert.ok(new Set(choices.map(v=>v.split(" · ")[1])).size>1);
        const links=[];
        for(const index of [0,99]){
          await picker.selectOption(String(index));
          await p.getByRole("button",{name:"Inspect",exact:true}).click();
          const href=await p.getByRole("link",{name:/Play this draw/}).getAttribute("href");
          assert.equal(new URL(href).searchParams.get("seed"),index?base+"-100":base);
          assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=376));
          links.push(href);
        }
        return {choices,links};
      };
      const first=await inspect();assert.deepEqual(await inspect(),first);
      const replay=await context.newPage();
      for(const href of first.links){
        await replay.goto(href);
        const draw=new URL(href).searchParams.get("seed");
        assert.equal(await replay.inputValue("#seed"),draw);
        await replay.click('[data-do="start"]');
        assert.equal(await replay.evaluate(()=>window.EO1503Game.read().seed),draw);
      }
      await replay.close();
    }
    await p.fill("#seed","vespers");
    await p.selectOption("#year","1492");
    await p.selectOption("#batch","10");
    await p.click("#simulate");
    await p.waitForSelector("#result .score");
    await p.click("#simulate");
    await p.waitForSelector("#result .score");
    assert.match(await p.innerText("#result"),/0 \/ 10/);
    await p.selectOption("#pressure","0");
    await p.click("#simulate");
    await p.waitForSelector("#result .score");
    assert.match(await p.innerText("#result"),/Previous/);
    await p.selectOption("#batch","100");
    await p.click("#simulate");await p.click("#cancel");
    assert.equal(await p.locator("#progress").isVisible(),false);
    await p.selectOption("#difficulty","historian");
    await p.getByText("Invite absent",{exact:false}).click();
    await p.check('input[name=extra][value=mendoza]');
    await p.click("#play");
    await p.click(".eo-take");
    const state=await p.evaluate(()=>{const s=EOBinding.read();return [s.playerId,s.counsel.rules.pressure,s.counsel.rules.difficulty,s.extraElectors]});
    assert.deepEqual(state,["carafa",0,"historian",["mendoza"]]);
    const ledger=await p.evaluate(()=>{
      const g=window.__om,pol=EOPolitics,out=[];
      for(const honour of [true,false]){
        const s=g.initState("carafa","vespers","open");
        const before=pol.assess(s,"sforza"),rng=s.rng.state;
        const first=pol.transact(s,"sforza","sforza",false);
        const second=pol.transact(s,"costa","costa",false);
        const stable=s.rng.state===rng;
        s.day=3;
        g.beginScrutiny(s,honour?["sforza"]:[]);
        g.finalizeScrutiny(s);
        const after=pol.assess(s,"sforza");
        const u=g.utility(s,"sforza","carafa");
        const claim=pol.transact(s,"sforza","carafa",true);
        out.push([first,second,stable,after.trust>before.trust,after.debt>=40,claim,g.utility(s,"sforza","carafa")>u]);
      }
      return out;
    });
    assert.deepEqual(ledger,[[true,false,true,true,true,true,true],[true,false,true,false,false,false,false]]);
    // Read the actual dialogue and persist a promise through the browser archive.
    for(let i=0;i<8&&await p.getByRole("dialog").isVisible();i++)
      await p.getByRole("dialog").locator("button:visible:not(:disabled)").first().click();
    await p.click("#eo-inplay");await p.click(".eo-meet summary");
    await p.getByRole("button",{name:/Promise to name/}).click();
    await p.locator(".eo-dialog .eo-x").click();
    await p.waitForFunction(()=>!!localStorage.getItem("eo.continue.1492"));
    await p.goto(url+"/1492.html?resume=folio");
    await p.waitForFunction(()=>window.EOBinding?.read()?.counsel?.letters.length===1);
    assert.equal(await p.evaluate(()=>EOBinding.read().counsel.rules.difficulty),"historian");
    assert.deepEqual(pageErrors,[]);
    console.log("ok · 13 observer entries, same-seed comparisons, attendance, cancellation, play link, favours and resume");
  }finally{await context.close()}
}
(async()=>{
  const server=await startServer();let browser;
  try{
    browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined});
    await test(browser,addressOf(server));
  }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve))}
})().catch(e=>{console.error(e);process.exitCode=1});
