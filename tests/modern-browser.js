#!/usr/bin/env node
"use strict";

// Play through the real controls. Only the assertions inspect the saved state.
const assert = require("node:assert/strict");
const { chromium, startServer, addressOf, preparePage } = require("./browser-smoke");

const action = (page, key) => page.locator('#actionsBox [data-a="' + key + '"]').click();
const reply = (page, text) => page.locator(".overlay .choices button").filter({ hasText: text }).click();

async function vote1903(page) {
    await page.locator("#ballotBtn").click();
    if (await page.locator(".overlay .choices").count())
        await reply(page, "Oppose the veto in the name of liberty");
    await page.locator("#pickerGrid button").filter({ hasText: "Giuseppe Melchiorre Sarto" }).click();
    await reply(page, "Cast ballot for Sarto");
    await reply(page, /Return to the conclave|Witness the acceptance/);
    if (await page.locator(".overlay .choices").count())
        await reply(page, "Ask Satolli to secure his submission");
}

async function open1903(page) {
    for (let i = 0; i < 4; i++) await vote1903(page);
}

async function finish1903(page, replay) {
    const before = await page.evaluate(() => window.EOBinding.read().flags);
    assert.ok(before.vetoDelivered && !before.protest, "Expected an unanswered veto protest");
    await page.locator("#decision button").click();
    await reply(page, "Circulate a joint declaration");
    await reply(page, "Ask for the first signature");
    await page.locator("#pickerGrid button").filter({ hasText: "Georg von Kopp" }).click();
    await reply(page, "Ask another cardinal");
    await page.locator("#pickerGrid button").filter({ hasText: "Almeida Neto" }).click();
    if (replay) await reply(page, "Add Rampolla");
    await reply(page, "Leave the draft as it stands");
    for (let i = 0; i < 8 && await page.locator("#ballotBtn").isVisible(); i++) await vote1903(page);
    await page.locator("#endBody").getByText("Monday’s declaration").waitFor();
    const draft = await page.evaluate(() => window.EOBinding.read().flags.declaration);
    assert.equal(draft.endorse, replay);
    assert.ok(Array.isArray(draft.signed));
}

async function vote2025(page) {
    await action(page, "scrutiny");
    await page.locator("#pkl button").filter({ hasText: "Robert Francis Prevost" }).click();
    await page.locator("#confirmVote2025").click();
    await page.locator(".countcontinue").click();
    if (!await page.evaluate(() => window.EOBinding.read().over)) await page.locator("#tab-stage").click();
}

async function release2025(page) {
    await action(page, "release");
    await page.locator("#pkl button").filter({ hasText: "Robert Francis Prevost" }).click();
}

async function open2025(page) {
    for (let i = 0; i < 20 && !await page.locator('[data-a="enter"]').count(); i++)
        await action(page, "endday");
    await action(page, "enter");
    await action(page, "votenow");
    await vote2025(page);
    await release2025(page);
    await action(page, "tonight");
    await vote2025(page);
    await vote2025(page);
}

async function finish2025(page, replay) {
    const before = await page.evaluate(() => {
        const s = window.EOBinding.read();
        return [s.session, s.lunchTable.route, s.releases.length];
    });
    assert.deepEqual(before, ["lunch", "open", 1], "Thursday lunch was already settled");
    if (!replay) await release2025(page);
    const route = replay ? "rally" : "back";
    await action(page, "lunchTable");
    await page.locator("#modalcontent [data-host]").first().click();
    await page.locator('#modalcontent [data-lunch="' + route + '"]').click();
    await action(page, "toafternoon");
    await vote2025(page);
    await page.locator("#finale").getByText("Where your votes went").waitFor();
    const outcome = await page.evaluate(() => {
        const s = window.EOBinding.read();
        return [s.lunchTable.route, s.releases.length, s.ballots.filter(r => r.void).length];
    });
    assert.deepEqual(outcome, [route, replay ? 1 : 2, 1]);
}

// Comparing the entire earlier roll catches a fresh start that happens to
// reach the same ballot number. A void attempt is never a decision.
async function earlierRolls(page) {
    return page.evaluate(() => {
        const s = window.EOBinding.read();
        return JSON.stringify((s.history || s.ballots).filter(r => !r.void).map(r => r.votes || r.roll));
    });
}

async function checkResult(page, year) {
    const box = page.locator("#eo-after");
    await box.locator(".eoa-current").waitFor();
    assert.match(await box.locator(".eoa-history").innerText(), new RegExp(String(year)));
    const n = JSON.parse(await earlierRolls(page)).length;
    const picker = box.locator(".eo-analysis select");
    assert.equal(await picker.locator("option").count(), n, "Retrospective includes an invalid paper");
    assert.equal(await picker.inputValue(), String(n - 1));
    await picker.selectOption("0");
    assert.match(await box.locator(".eoa-copy").first().innerText(), year === 1903 ? /Sarto/ : /Prevost/);
    const choices = await box.locator(".eo-scrutiny option").allTextContents();
    assert.equal(choices.at(-1), "Before ballot " + n, "Last checkpoint must precede the winning ballot");
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("eo.history.v1")));
    assert.equal(stored.length, 1, "Replay created another election");
    assert.equal(stored[0].year, year);
    assert.equal(stored[0].seed, "test");
    assert.equal(stored[0].goal, "history");
    assert.ok(stored[0].id && stored[0].winner);
    return stored[0].id;
}

async function checkElection(browser, url, { year, file, player, open, finish }) {
    const { context, page, pageErrors } = await preparePage(browser, { width: 390, height: 844 });
    page.setDefaultTimeout(8000);
    try {
        await page.goto(url + "/" + file + "?challenge=history&seed=test&player=" + player);
        await page.locator('#eo-setup [data-act="play"]').click();
        await page.locator("#eo-inplay").waitFor();
        await open(page);
        const rolls = await earlierRolls(page);
        const point = "Before ballot " + (JSON.parse(rolls).length + 1);
        await page.locator("#eo-inplay").click();
        await page.locator('.eo-menu [data-act="save"]').click();
        await page.locator("#eo-notice").filter({ hasText: "Saved in this browser" }).waitFor();
        await page.goto(url + "/index.html");
        await page.locator('.eo-links a[href*="' + file + '"]').click();
        await page.locator("#eo-inplay").waitFor();
        assert.ok(await earlierRolls(page) === rolls, "Directory resume changed the earlier votes");

        await finish(page, false);
        const id = await checkResult(page, year);
        await page.locator("#eo-after .eo-scrutiny").selectOption({ label: point });
        await Promise.all([
            page.waitForEvent("domcontentloaded"),
            page.locator('#eo-after [data-act="jump"]').click(),
        ]);
        await page.locator("#eo-inplay").waitFor();
        assert.ok(await earlierRolls(page) === rolls, "Replay changed the earlier votes");
        await finish(page, true);
        assert.equal(await checkResult(page, year), id, "Replay lost its original identity");
        assert.deepEqual(pageErrors, []);
        console.log("ok", year, "· directory resume, retrospective, replay from", point, "and one stored result");
    } finally {
        await context.close();
    }
}

async function main() {
    const server = await startServer();
    const url = addressOf(server);
    let browser;
    try {
        browser = await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined });
        await checkElection(browser, url, { year: 1903, file: "1903.html", player: "gibbons", open: open1903, finish: finish1903 });
        await checkElection(browser, url, { year: 2025, file: "may-2025.html", player: "parolin", open: open2025, finish: finish2025 });
    } finally {
        if (browser) await browser.close();
        await new Promise(resolve => server.close(resolve));
    }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
