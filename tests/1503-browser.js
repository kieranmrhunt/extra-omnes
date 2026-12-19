#!/usr/bin/env node
"use strict";
const assert=require("node:assert/strict");
const {chromium,startServer,addressOf,preparePage}=require("./browser-smoke");

async function play(browser,url,compact){
    const {context,page,pageErrors}=await preparePage(browser,compact?{width:390,height:844}:{width:1200,height:800});
    page.setDefaultTimeout(4800);
    const button=(act,id)=>page.locator('[data-do="'+act+'"]'+(id===undefined?"":'[data-id="'+id+'"]')).first();
    const click=(act,id)=>button(act,id).click();
    const read=()=>page.evaluate(()=>window.EO1503Game.read());
    const fits=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    async function choose(index,visits){
        await click("choice",index);
        if(visits)await visits();
        await click("finish");
    }
    async function seal(...ids){
        for(const id of ids){await page.locator("#add").selectOption(id);await click("add");}
        await click("seal");await fits();await click("next");
    }
    async function checkWin(winner){
        await page.locator("#eo-after .eo-analysis").waitFor();
        const state=await read();
        assert.equal(state.winner,winner);
        assert.equal(state.phase,"end");
        await fits();
        return state;
    }
    try{
        const root=url+"/1503.html";
        if(compact){
            await page.goto(root+"?month=september&seed=1503");
            await fits();
            assert.ok(await button("start").evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight));
            assert.match(await page.innerText(".role-rating"),/Papacy/);
            await page.selectOption("#role","medici");
            assert.equal(await page.locator(".role-stars").getAttribute("aria-label"),"2 out of 5");
            await page.check("#secret");
            assert.match(await page.innerText(".aim"),/Colonna friendly/);
            assert.equal(await page.locator(".role-stars").getAttribute("aria-label"),"3 out of 5");
            await page.selectOption("#mode","open");await fits();
            assert.equal(await page.locator(".role-stars").getAttribute("aria-label"),"4 out of 5");
            await page.uncheck("#secret");await page.selectOption("#mode","historical");
            await page.selectOption("#role","sforza");
            await click("sources");
            assert.ok(await page.locator("dialog a").count()>=8);
            await page.keyboard.press("Escape");await click("start");
            await choose(0,async()=>{
                await click("meet","sanseverino");
                await click("visit","pledge");
                await click("college");await page.locator("#find").fill("Castro");
                await page.locator('dialog [data-do="meet"][data-id="castro"]').click();
                await click("visit","ask");
            });
            await choose(0,()=>click("reply","promise"));
            await choose(0);
            assert.equal((await read()).phase,"ballot");
            assert.equal(await page.locator('#add option[value="sforza"]').count(),0);
            await click("plus","amboise");
            const before=await read();
            await page.goto(root+"?resume=1");
            assert.deepEqual(await read(),before);
            assert.equal(await button("omit","amboise").count(),1);
            await seal("pallavicini");
            assert.equal((await read()).rounds[0].roll.sforza.join(" "),"amboise pallavicini");
            await choose(0);
            const second=await read();
            await seal("francesco","amboise");
            const pope=await checkWin("francesco");
            assert.equal(pope.rounds.length,2);
            await page.locator("#replay").selectOption({label:"Before ballot 2"});
            await click("replay");assert.deepEqual(await read(),second);
            await seal("francesco");
            const revised=await checkWin("francesco");
            assert.deepEqual(revised.rounds[0],pope.rounds[0]);
            assert.deepEqual(revised.rounds[1].roll.sforza,["francesco"]);
            await click("continue");
            const october=await read();
            assert.equal(october.month,"october");assert.equal(october.ids.length,38);
            assert.equal(october.carried.winner,"francesco");
            await choose(2,async()=>{
                assert.equal((await read()).appeal.old,true);
                await click("reply","pay");
            });
            await choose(0);await choose(0);await choose(0);
            await seal("giuliano","amboise");
            const end=await checkWin("giuliano");
            assert.equal(end.rounds[0].threshold,26);
            assert.ok(end.carried.promises.some(p=>p.kind==="italy"&&p.status==="kept"));
            await page.goto(root);await click("resume");
            assert.deepEqual(await read(),end);

            // A pope cannot have named himself. Keep the first audience
            // pending through reload and record the answer just once.
            await page.goto(root+"?month=october&mode=open&player=soderini&seed=choir-4");
            await page.selectOption("#role","soderini");
            await page.selectOption("#initial","soderini");
            await page.selectOption("#mode","open");
            await click("start");
            const visit=async (id,act)=>{
                await click("college");
                await page.locator('dialog [data-do="meet"][data-id="'+id+'"]').click();
                await click("visit",act);
            };
            await choose(0,async()=>{await visit("carafa","pledge");await visit("grimani","pledge");});
            await choose(0,async()=>{await click("reply","promise");await visit("carvajal","pledge");});
            await choose(2,()=>visit("costa","plead"));
            await choose(2,async()=>{
                await click("reply","promise");await visit("cibo2","plead");await visit("pallavicini","plead");
            });
            await seal("amboise");
            await choose(2,()=>visit("carafa","plead"));
            await seal("amboise");
            const own=await checkWin("soderini");
            assert.deepEqual(own.rounds.map(r=>r.counts.soderini),[19,28]);
            await page.goto(root+"?resume=1");
            await click("settle","honour");
            await page.goto(root+"?resume=1");
            assert.equal((await read()).settlement,"honour");
            assert.equal(await button("settle").count(),0);
            assert.match(await page.innerText(".review"),/Household aim met/i);
            await fits();
        }else{
            await page.goto(root+"?month=october&seed=1503&secret=1");
            assert.equal(await page.evaluate(()=>window.EOSandbox.roster.length),38);
            await click("start");
            await page.locator("#sponsor").selectOption("carafa");
            await choose(1);await choose(2);await choose(1);await choose(1);
            for(let n=0;n<5;n++){
                await seal("carafa");
                if((await read()).over)break;
                await choose(0);
            }
            const end=await checkWin("carafa");
            assert.ok(end.rounds.every(r=>Object.keys(r.roll).length===1));
            await page.goto(root+"?month=october&seed=review-0");
            await click("start");
            await page.selectOption("#sponsor","carafa");
            await choose(1);
            await click("choice",2);
            await click("college");await click("meet","sangiorgio");await click("visit","pledge");
            const late=await read();
            assert.equal(late.actions,0);assert.ok(late.appeal);
            await page.goto(root+"?resume=1");assert.deepEqual(await read(),late);
            await click("reply","promise");assert.equal((await read()).appeal,null);
            await click("finish");await choose(1);
            assert.match(await button("choice",1).innerText(),/Sangiorgio and Sanseverino/);
            await click("choice",1);await fits();
            assert.match(await page.innerText(".writing"),/Curia and the Italian courts/);
            await page.evaluate(()=>localStorage.setItem("eo.legacy.1503",JSON.stringify({
                winners:["siena","pietro","friar","giuliano","sforza"],mode:"open",seed:'"><img src=x onerror=alert(1)>',
                house:{kin:{cesare:true}},owed:{riario:1492}
            })));
            await page.goto(root+"?career=1&player=sforza");
            assert.equal(await page.locator("#role").inputValue(),"medici");
            assert.equal(await page.locator("img").count(),0);
            assert.equal(await page.evaluate(()=>window.EOSandbox.roster.length),35);
            await click("start");
            const inherited=await read();
            assert.equal(inherited.player,"medici");assert.ok(!inherited.ids.includes("giuliano"));
            assert.deepEqual(inherited.oldDebts,["riario"]);
        }
        assert.deepEqual(pageErrors,[]);
        console.log("ok 1503 · "+(compact?"mobile, September to October through an unpaid petition, save and replay":"desktop, a secret scrutiny, alternate pope and imported career"));
    }catch(e){
        console.error("1503",pageErrors,(await page.locator("body").innerText()).slice(0,540));
        throw e;
    }finally{await context.close();}
}
async function main(){
    const server=await startServer();
    let browser;
    try{
        browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined});
        await play(browser,addressOf(server),true);
        await play(browser,addressOf(server),false);
    }finally{
        if(browser)await browser.close();
        await new Promise(resolve=>server.close(resolve));
    }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
