#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const { chromium, startServer, addressOf, preparePage } = require("./browser-smoke");

const editions = [
    ["venice-1800", 1800, 35, "chiaramonti", ["albani", "stuart"]],
    ["1903", 1903, 62, "sarto", []],
    ["october-1978", 1978, 111, "wojtyla", []],
    ["may-2025", 2025, 133, "prevost", ["parolin", "filoni"]],
];

function checkRolls(result, year, ids, delayed = []) {
    assert.ok(result.rounds.length, "The observer saw no scrutinies");
    for (const [index, round] of result.rounds.entries()) {
        const expected = ids.filter(id => index || !(delayed.includes(id) || (year === 1800 && id === "herzan")));
        const size = expected.length;
        assert.ok(round.label);
        assert.equal(round.threshold, year === 1978 ? 75 : Math.ceil(size * 2 / 3));
        assert.deepEqual(Object.keys(round.roll).sort(), expected.sort());
        const count = {};
        for (const [from, to] of Object.entries(round.roll)) {
            assert.notEqual(from, to, "An observer cast a self-vote");
            assert.ok(ids.includes(to) || (year === 1903 && to === "_blank"), "Unknown name on a paper");
            count[to] = (count[to] || 0) + 1;
        }
        assert.deepEqual(round.counts, count);
        const elected = Object.keys(count).find(id => id !== "_blank" && count[id] >= round.threshold);
        if (index + 1 < result.rounds.length) assert.equal(elected, undefined);
        else assert.equal(result.winner, elected || null);
    }
}

async function checkEdition(browser, url, [stem, year, seats, historicalWinner, delayed]) {
    const { context, page, pageErrors } = await preparePage(browser, { width: 390, height: 844 });
    try {
        const params = new URLSearchParams({ scenario: "1", history: ".65", difficulty: "historian" });
        for (const id of delayed) params.append("ill", id);
        const path = url + "/" + stem + ".html";
        await page.goto(path + "?" + params, { waitUntil: "domcontentloaded" });

        // The laboratory reads the election inside an invisible same-origin frame.
        await page.evaluate(src => new Promise(resolve => {
            const frame = document.createElement("iframe");
            frame.hidden = true;
            frame.name = "observer";
            frame.onload = () => resolve();
            frame.src = src;
            document.body.append(frame);
        }), path + "?observe=1");
        const trial = await page.frame("observer").evaluate(delays => {
            const { roster, supports, powers, run, historicalWinner } = window.EOSandbox;
            const baseline = run("stella", {});
            const alternative = run("stella", { history: 0 });
            const pressure = run("stella", { power: powers[0], pressure: 2 });
            const faction = run("stella", { faction: roster[0].faction, factionWeight: 2 });
            const late = run("stella", { ill: [...delays, ...delays, "not-an-elector"] });
            const repeat = run("stella", { history: 1, factionWeight: 0, pressure: 1 });
            return { roster, supports, powers, historicalWinner, baseline, alternative, pressure, faction, late, repeat };
        }, delayed);
        const ids = trial.roster.map(p => p.id);
        assert.equal(new Set(ids).size, seats);
        assert.equal(trial.historicalWinner, historicalWinner);
        assert.ok(trial.roster.every(p => p.name && p.faction));
        assert.equal(trial.supports.includes("ill"), delayed.length > 0);
        assert.deepEqual(trial.baseline, trial.repeat);
        for (const result of [trial.alternative, trial.pressure, trial.faction]) {
            checkRolls(result, year, ids);
            assert.notDeepEqual(result.rounds, trial.baseline.rounds, "A variation had no effect");
        }
        checkRolls(trial.baseline, year, ids);
        checkRolls(trial.late, year, ids, delayed);

        const player = ids[2];
        await page.evaluate(id => {
            document.querySelector("#seedin,#seed").value = "maris";
            window.EOBinding.launch(id, [], "historical");
        }, player);
        const notes = page.locator("#eo-private-notes");
        await notes.click();
        const dialog = page.locator(".eo-contacts");
        const man = dialog.locator('[name="man"]');
        const id = await man.inputValue();
        assert.notEqual(id, player);
        assert.equal(await dialog.locator(".eo-contacts-grid b").count(), 5);
        assert.ok(await dialog.evaluate(d => d.scrollWidth <= d.clientWidth + 1), "Phone dialog overflows");
        assert.match(await dialog.locator('[data-call="ask"]').innerText(), /%/);
        await dialog.locator('[data-call="favour"]').click();
        assert.ok(await dialog.locator('[data-call="listen"]').isDisabled(), "A second approach was free");
        const cause = await page.evaluate(() => window.EOBinding.read().politics.appeals[0].target);
        const next = await man.evaluate((select, ignore) => [...select.options].find(o => !ignore.includes(o.value)).value, [id, cause]);
        await man.selectOption(next);
        await dialog.locator('[name="cause"]').selectOption(cause);
        assert.match(await dialog.locator(".eo-contacts-opinion").innerText(), /already going round/);
        await dialog.locator("form button").click();
        const pending = await page.evaluate(() => {
            const { read, serialise } = window.EOBinding;
            const live = read();
            const before = JSON.stringify(live.politics);
            const rng = () => live.rng?.count?.() ?? live.rng?.state ?? live.seed;
            const at = rng();
            window.EOSandbox.run("unrelated", { history: 2 });
            const unchanged = live === read() && before === JSON.stringify(read().politics) && at === rng();
            return { unchanged, book: read().politics, raw: serialise(), cost: live.ap ?? live.slot };
        });
        assert.ok(pending.unchanged, "Running the observer altered the live game");
        assert.equal(pending.book.rules.history, .65);
        assert.equal(pending.book.rules.difficulty, "historian");
        assert.equal(pending.book.contacts[id].debt, 17);
        assert.equal(pending.book.contacts[id].calls, 1);
        assert.equal(pending.book.appeals.length, 1);
        assert.equal(pending.cost, year === 2025 ? 1 : 2);
        const restored = await page.evaluate(raw => {
            const api = window.EOBinding;
            window.EOOptions = { difficulty: "machiavellian", history: 2 };
            api.source = raw;
            const original = api.read();
            api.restore();
            if (api.read() === original) throw Error("Save refused");
            const state = api.read();
            const saved = JSON.parse(JSON.stringify(state.politics));
            const game = window.__om;
            if (api.year === 2025) {
                while (state.phase === "act1") game.endDay();
                state.eve1Asked = true;
                game.runScrutiny(state.byKey.prevost.ix);
            } else if (api.year === 1903) {
                window.__om1903.simulateBallot(state, "sarto");
            } else {
                state.headless = true;
                if (api.year === 1800) game.conductBallot("mattei");
                else game.runBallot("siri");
                state.headless = false;
            }
            const ballot = (state.ballots || state.history)[0];
            api.source = api.serialise();
            api.restore();
            if (state === api.read()) throw Error("Save after scrutiny refused");
            return { saved, book: api.read().politics, seats: Object.keys(ballot.roll || ballot.votes).length };
        }, pending.raw);
        assert.deepEqual(restored.saved, pending.book);
        assert.equal(restored.seats, seats - delayed.length - Number(year === 1800));
        assert.equal(restored.book.appeals.length, 0);
        assert.equal(restored.book.contacts[id].debt, 17);
        assert.equal(restored.book.contacts[id].result.target, pending.book.appeals[0].target);
        assert.equal(restored.book.contacts[id].result.ballot, 1);
        assert.equal(restored.book.rules.difficulty, "historian");

        await page.goto(path + "?scenario=1&difficulty=machiavellian", { waitUntil: "domcontentloaded" });
        await page.evaluate(player => {
            document.querySelector("#seedin,#seed").value = "maris";
            window.EOBinding.launch(player, [], "historical");
        }, player);
        await notes.click();
        await man.selectOption(id);
        assert.doesNotMatch(await dialog.locator('[data-call="ask"]').innerText(), /%/);
        await dialog.locator('[data-call="listen"]').click();
        const hard = await page.evaluate(id => window.EOBinding.read().politics.contacts[id], id);
        assert.equal(hard.debt, 0);
        assert.equal(hard.event, "discreet");
        assert.ok(hard.trust < pending.book.contacts[id].trust);
        assert.deepEqual(pageErrors, []);
        console.log("ok", year, "· observer, variations, contacts, difficulty and two native saves");
    } finally {
        await context.close();
    }
}

async function main() {
    const server = await startServer();
    let browser;
    try {
        browser = await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined });
        for (const edition of editions) await checkEdition(browser, addressOf(server), edition);
    } finally {
        if (browser) await browser.close();
        await new Promise(resolve => server.close(resolve));
    }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
