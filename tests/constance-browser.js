#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const { chromium, startServer, addressOf, preparePage } = require("./browser-smoke");

async function playConstance(browser, url) {
    const { context, page, pageErrors } = await preparePage(browser, { width: 390, height: 844 });
    page.setDefaultTimeout(6500);
    const decision = name => page.locator("#decision").getByRole("button", { name, exact: true }).click();
    const modal = page.locator("#modalhost");
    const after = page.locator("#eo-after");
    const read = () => page.evaluate(() => window.EOBinding.read());

    async function vote(name) {
        await page.locator("#ballotBtn").click();
        if (name) {
            await modal.getByRole("searchbox").fill(name);
            await modal.locator(".chooser-row .choose", { hasText: name }).click();
            await modal.locator(".pickchip", { hasText: name }).waitFor();
        }
        await modal.getByRole("button", { name: "Seal and read the cedula" }).click();
        await modal.locator(".scrutiny-table").waitFor();
        await modal.getByText(/Public cedula roll/).click();
        assert.equal(await modal.locator(".roll-line").count(), 53);
        const mine = modal.locator(".roll-line", { hasText: "— you" });
        assert.equal(await mine.locator("span").innerText(), name || "blank cedula");
        await modal.locator(".closebar button").click();
    }

    async function checkResult(total) {
        await after.locator(".eo-analysis").waitFor();
        assert.match(await page.locator("#endSub").innerText(), /Oddone Colonna/);
        const state = await read();
        assert.equal(state.over, true);
        assert.equal(state.electedId, "colonna");
        assert.equal(state.electedVia, "accessio");
        assert.equal(state.history.length, 2);
        const ballot = state.history[1];
        assert.equal(ballot.locks.colonna.length, 6);
        assert.equal(ballot.counts.colonna, total);
        assert.equal(state.flags.unanimous, total === 52);
        assert.equal(await after.locator(".eoa-name", { hasText: "Colonna" }).locator("b").innerText(), String(total));
        assert.equal(await after.locator(".eoa-controls option").count(), 2);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2));
        return state;
    }

    try {
        await page.goto(url + "/constance-1417.html");
        await page.locator("#modeSelect").selectOption("historical");
        await page.locator("#selgrid .name", { hasText: "d'Ailly" }).click();
        await page.locator("#seedin").fill("test0");
        await page.locator("#startbtn").click();
        await page.locator("#eo-inplay").waitFor({state: "attached"});
        await decision("Say nothing");
        await vote();
        const before = await read();
        assert.equal(before.pending.key, "veni");
        await decision("Steady your bench");
        await vote();
        await decision("Accede to Colonna");
        const original = await checkResult(52);
        assert.ok(original.history[1].accessions.some(move => move.from === "dailly" && move.to === "colonna"));

        // Replay performs a navigation. The shared checkpoint is taken as soon
        // as the first count finishes, before the Veni Creator decision.
        await after.locator(".eo-scrutiny").selectOption({ label: "Before ballot 2" });
        await after.getByRole("button", {name: "Replay from here"}).click();
        await page.locator("#decision").getByRole("button", { name: "Steady your bench" }).waitFor();
        const restored = await read();
        assert.deepEqual(restored, before, "The first ballot or its random state changed on replay");
        assert.equal(await after.count(), 0);

        await decision("Steady your bench");
        await vote("Saluzzo");
        await decision("Hold your peace");
        const revised = await checkResult(51);
        assert.deepEqual(revised.history[0], original.history[0]);
        assert.deepEqual(revised.history[1].votes.find(v => v.voter === "dailly").candidate, ["saluzzo"]);
        assert.ok(!revised.history[1].accessions.some(move => move.from === "dailly"));
        assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem("eo.history.v1")).length), 1,
            "Replay counted the same election twice");
        assert.deepEqual(pageErrors, []);
        console.log("ok Constance 1417 · six majorities, historical election, replay before ballot two and changed vote");
    } catch (error) {
        console.error("Constance browser check", pageErrors, (await page.locator("body").innerText()).slice(0, 350));
        throw error;
    } finally {
        await context.close();
    }
}

async function main() {
    const server = await startServer();
    let browser;
    try {
        browser = await chromium.launch({
            headless: true,
            executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined
        });
        await playConstance(browser, addressOf(server));
    } finally {
        if (browser) await browser.close();
        await new Promise(resolve => server.close(resolve));
    }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
