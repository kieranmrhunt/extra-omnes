#!/usr/bin/env node
"use strict";

const fs = require("fs");
const http = require("http");
const path = require("path");

let chromium;
try {
	({ chromium } = require("playwright"));
} catch (error) {
	try {
		({ chromium } = require("playwright-core"));
	} catch (_) {
		throw error;
	}
}

const ROOT = path.resolve(__dirname, "..");
const VARIANTS = [
	"in-nomine-domini-1061.html",
	"viterbo-1268.html",
	"april-1378.html",
	"constance-1417.html",
	"accession-1458.html",
	"1492.html",
	"carafa-winter-1559.html",
	"venice-1800.html",
	"1903.html",
	"october-1978.html",
	"may-2025.html",
];

function assert(condition, message) {
	if (!condition) throw new Error(message);
}

function contentType(file) {
	return ({ ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".html": "text/html; charset=utf-8", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml" })[path.extname(file).toLowerCase()] || "application/octet-stream";
}

function startServer() {
	return new Promise((resolve, reject) => {
		const server = http.createServer((request, response) => {
			const pathname = decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname);
			const requested = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
			const file = path.resolve(ROOT, requested);
			if (file !== ROOT && !file.startsWith(ROOT + path.sep)) {
				response.writeHead(403).end("Forbidden");
				return;
			}
			fs.readFile(file, (error, data) => {
				if (error) {
					response.writeHead(error.code === "ENOENT" ? 404 : 500).end("Not found");
					return;
				}
				response.writeHead(200, { "Content-Type": contentType(file), "Cache-Control": "no-store" });
				response.end(data);
			});
		});
		server.once("error", reject);
		server.listen(0, "127.0.0.1", () => resolve(server));
	});
}

function addressOf(server) {
	const address = server.address();
	return `http://127.0.0.1:${address.port}`;
}

async function preparePage(browser, viewport, options = {}) {
	const context = await browser.newContext({ viewport, reducedMotion: options.reducedMotion || "reduce" });
	const page = await context.newPage();
	const pageErrors = [];
	page.on("pageerror", (error) => pageErrors.push(error.message));
	await page.route("**/*", async (route) => {
		const url = new URL(route.request().url());
		if (url.hostname === "127.0.0.1") await route.continue();
		else await route.abort();
	});
	return { context, page, pageErrors };
}

async function pageGeometry(page) {
	return page.evaluate(() => ({
		innerWidth: window.innerWidth,
		scrollWidth: document.documentElement.scrollWidth,
		bodyWidth: document.body.scrollWidth,
		scrollY: window.scrollY,
	}));
}

async function assertMobileSafeArea(page, file) {
	const safeArea = await page.evaluate(() => ({
		theme: document.querySelector('meta[name="theme-color"]')?.content || "",
		viewport: document.querySelector('meta[name="viewport"]')?.content || "",
		scheme: document.querySelector('meta[name="color-scheme"]')?.content || "",
		htmlBackground: getComputedStyle(document.documentElement).backgroundColor,
		bodyHeight: document.body.getBoundingClientRect().height,
		viewportHeight: window.innerHeight,
	}));
	assert(/^#[0-9a-f]{6}$/i.test(safeArea.theme), `${file}: mobile browser theme colour is missing or invalid`);
	assert(safeArea.viewport.includes("viewport-fit=cover"), `${file}: mobile viewport does not cover the safe area`);
	assert(safeArea.scheme === "dark", `${file}: mobile browser colour scheme is not dark`);
	assert(safeArea.htmlBackground !== "rgba(0, 0, 0, 0)", `${file}: root background can expose a white mobile safe area`);
	assert(safeArea.bodyHeight >= safeArea.viewportHeight, `${file}: body does not cover the dynamic mobile viewport`);
}

async function smokeSelection(browser, baseUrl, file) {
	const { context, page, pageErrors } = await preparePage(browser, { width: 390, height: 844 });
	try {
		const response = await page.goto(`${baseUrl}/${file}`, { waitUntil: "domcontentloaded" });
		assert(response && response.ok(), `${file}: returned HTTP ${response && response.status()}`);
		await assertMobileSafeArea(page, file);
		const fixedRole = file === "in-nomine-domini-1061.html";
		if (fixedRole) await page.locator("#startBtn").waitFor();
		else await page.waitForFunction(() => document.querySelectorAll("#selgrid > *").length > 0);
		const first = page.locator(fixedRole ? "#startBtn" : "#selgrid > *").first();
		await page.locator(".eo-disclose").waitFor();
		const reachable = await first.evaluate(node => {
			const rect = node.getBoundingClientRect();
			const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + Math.min(32, rect.height / 2));
			return rect.top >= 0 && rect.top < innerHeight && node.contains(hit);
		});
		assert(reachable, `${file}: first choice is off screen or covered on a phone`);
		const disclosure = page.locator(".eo-disclose");
		assert(await page.locator("#eo-settings").isHidden(), `${file}: options cover the roster on entry`);
		await disclosure.press("Enter");
		assert(await disclosure.getAttribute("aria-expanded") === "true" && await page.locator("#eo-settings").isVisible(), `${file}: keyboard could not open options`);
		if (!fixedRole) {
			const ungraded = await page.locator("#selgrid > *").evaluateAll(cards=>cards.filter(card=>{
				const rating=card.querySelector(".eo-rating");
				const aim=card.querySelector(".eo-aim,.objective")||document.getElementById("aim2025")||card.querySelector(".role b");
				return !rating || !/^Role [★☆]{5}$/.test(rating.querySelector(".eo-stars")?.textContent) ||
					!/Role difficulty [1-5] of 5/.test(rating.querySelector(".eo-stars")?.getAttribute("aria-label")) ||
					!/Papacy · (Favourite|Contender|Outside chance|Long shot)/.test(rating.textContent) || !aim?.textContent.trim();
			}).map(card=>card.textContent.slice(0,40)));
			assert(!ungraded.length, file+" missing role guide for "+ungraded.join(", "));
			if(file==="1903.html"){
				const gotti=page.locator("#selgrid > *").filter({hasText:"Gotti"}).locator(".eo-stars").first();
				for(const [mode,level] of [["historical",4],["open",2],["historical",4]]){
					await page.locator("#modeSelect").selectOption(mode);
					assert((await gotti.getAttribute("aria-label")).includes(level+" of 5"), "Gotti's rating did not follow "+mode);
				}
			}
			const difficulty = page.locator(".eo-level");
			await difficulty.selectOption("historian");
			assert(await page.evaluate(() => window.EOOptions.difficulty) === "historian", `${file}: difficulty change lost`);
		}
		await disclosure.press("Space");
		assert(await page.locator("#eo-settings").isHidden(), `${file}: keyboard could not close options`);
		if (await page.locator(".old-college").count()) {
			assert(!await page.locator("#startbtn").isVisible(), `${file}: start bar covers unselected seats`);
			await first.press("Enter");
			assert(await first.getAttribute("aria-pressed") === "true" && await page.locator("#startbtn").isEnabled(), `${file}: keyboard selection failed`);
		}
		const cardCount = fixedRole ? 1 : await page.locator("#selgrid > *").count();
		assert(cardCount > 0, `${file}: selection screen rendered no electors or fixed role`);
		if (!fixedRole) {
			const missingAges = await page.locator("#selgrid > *").evaluateAll((cards) => cards.map((card) => (card.textContent || "").replace(/\s+/g, " ").trim()).filter((text) => !/(?:\bage(?:d)?(?:\s+c\.)?\s+\d{1,3}(?!\d)|æt\.\s*\d{1,3}(?!\d)|\bage unrecorded\b)/i.test(text)).slice(0, 3));
			assert(missingAges.length === 0, `${file}: selection cards omit or do not label age: ${missingAges.join(" | ")}`);
		}
		assert(await page.locator('a[href*="index.html"]').count(), `${file}: no directory link is available`);
		const unlabelledControls = await page.evaluate(() => {
			const root = document.querySelector("#screen-select") || document.querySelector("#cover") || document.querySelector(".title-wrap");
			return [...(root ? root.querySelectorAll("input, select, textarea") : [])].filter((control) => {
			if (control.type === "hidden") return false;
			return !(control.labels && control.labels.length) && !control.getAttribute("aria-label") && !control.getAttribute("aria-labelledby") && !control.getAttribute("title");
			}).map((control) => control.id || control.name || control.outerHTML.slice(0, 80));
		});
		assert(unlabelledControls.length === 0, `${file}: unlabelled selection controls: ${unlabelledControls.join(", ")}`);
		const geometry = await pageGeometry(page);
		assert(geometry.scrollWidth <= geometry.innerWidth + 2 && geometry.bodyWidth <= geometry.innerWidth + 2, `${file}: mobile selection overflows horizontally (${geometry.scrollWidth}px in ${geometry.innerWidth}px)`);
		assert(pageErrors.length === 0, `${file}: browser error: ${pageErrors.join("; ")}`);
		return { file, cardCount, width: geometry.scrollWidth };
	} finally {
		await context.close();
	}
}

async function checkDialogFocus(browser, baseUrl, file, opener) {
	const { context, page, pageErrors } = await preparePage(browser, { width: 390, height: 844 });
	try {
		await page.goto(`${baseUrl}/${file}`, { waitUntil: "domcontentloaded" });
		await page.locator(opener).click();
		await page.locator('#modalhost:not(.hidden)[role="dialog"]').waitFor();
		await page.waitForFunction(() => document.getElementById("modalhost").contains(document.activeElement));
		for (let step = 0; step < 8; step++) {
			const inside = await page.evaluate(() => document.getElementById("modalhost").contains(document.activeElement));
			assert(inside, `${file}: keyboard focus escaped the open dialog at tab step ${step}`);
			await page.keyboard.press("Tab");
		}
		await page.keyboard.press("Escape");
		await page.waitForFunction(() => document.getElementById("modalhost").classList.contains("hidden"));
		const restored = await page.evaluate((selector) => document.activeElement === document.querySelector(selector), opener);
		assert(restored, `${file}: closing the dialog did not restore focus to its opener`);
		assert(pageErrors.length === 0, `${file}: browser error during dialog check: ${pageErrors.join("; ")}`);
	} finally {
		await context.close();
	}
}

async function check1061FixedRole(browser, baseUrl) {
	const file = "in-nomine-domini-1061.html";
	const { context, page, pageErrors } = await preparePage(browser, { width: 390, height: 844 });
	try {
		await page.goto(`${baseUrl}/${file}`, { waitUntil: "domcontentloaded" });
		assert(await page.locator(".series-line, .tag, .chron-f, .act-tag").count() === 0, `${file}: provenance markers or eyebrow headings remain on the opening screen`);
		await page.locator("#startBtn").click();
		await page.locator(".board").waitFor();
		const started = await page.evaluate(() => {
			const centre = document.querySelector(".col-c").getBoundingClientRect();
			const left = document.querySelector(".col-l").getBoundingClientRect();
			return {
				scrollY: window.scrollY,
				scrollWidth: document.documentElement.scrollWidth,
				innerWidth: window.innerWidth,
				centreTop: centre.top,
				leftTop: left.top,
				actSubtitle: document.querySelector(".date-h + .act-sub")?.textContent || "",
				removedUiCount: document.querySelectorAll(".series-line, .tag, .chron-f, .act-tag").length,
			};
		});
		assert(started.scrollY <= 2, `${file}: fixed-role start did not return to the top on mobile`);
		assert(started.scrollWidth <= started.innerWidth + 2, `${file}: mobile campaign overflows horizontally`);
		assert(started.centreTop <= started.leftTop, `${file}: actions and current event are not first on mobile`);
		assert(/^Act I:/.test(started.actSubtitle), `${file}: act context is not a subtitle below the title`);
		assert(started.removedUiCount === 0, `${file}: provenance markers or eyebrow headings remain in play`);
		const pillar = page.locator('[data-pillar="decree"]');
		await pillar.click();
		await page.locator('#modal:not(.hidden)[role="dialog"]').waitFor();
		await page.waitForFunction(() => document.getElementById("modal").contains(document.activeElement));
		await page.keyboard.press("Escape");
		await page.waitForFunction(() => document.getElementById("modal").classList.contains("hidden"));
		assert(await page.evaluate(() => document.activeElement === document.querySelector('[data-pillar="decree"]')), `${file}: pillar dialog did not restore focus`);
		assert(pageErrors.length === 0, `${file}: browser error during fixed-role start: ${pageErrors.join("; ")}`);
	} finally {
		await context.close();
	}
}

async function checkCarafaStart(browser, baseUrl) {
	const file = "carafa-winter-1559.html";
	const { context, page, pageErrors } = await preparePage(browser, { width: 390, height: 844 }, { reducedMotion: "no-preference" });
	try {
		await page.goto(`${baseUrl}/${file}`, { waitUntil: "domcontentloaded" });
		const chooserRead = await page.evaluate(() => ({
			cards: document.querySelectorAll("#selgrid .ccard").length,
			visibleDescriptions: [...document.querySelectorAll("#selgrid .ccard .hook")].filter((element) => getComputedStyle(element).display !== "none" && element.getBoundingClientRect().height > 0).length,
			visibleObjectives: [...document.querySelectorAll("#selgrid .ccard .objective")].filter((element) => getComputedStyle(element).display !== "none").length,
		}));
		assert(chooserRead.cards === 47 && chooserRead.visibleDescriptions === chooserRead.cards && chooserRead.visibleObjectives === 0, `${file}: elector descriptions are not all visible or private objectives are expanded before selection`);
		await page.locator(".eo-disclose").click();
		await page.locator("#seedin").fill("browser-carafa-1559");
		await page.locator("#selgrid .ccard").first().click();
		assert(await page.locator("#selgrid .ccard.sel .objective").count() === 1, `${file}: selecting an elector does not reveal that elector's objective`);
		await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
		await page.locator("#startbtn").click();
		for (let guard = 0; guard < 20; guard++) {
			const choice = page.locator(".overlay .choices button").first();
			if (!await choice.count()) break;
			await choice.click();
			await page.waitForTimeout(20);
		}
		await page.locator("#screen-game:not(.hidden)").waitFor();
		await page.waitForTimeout(100);
		const geometry = await pageGeometry(page);
		assert(geometry.scrollY <= 2, `${file}: a new mobile game opens ${geometry.scrollY}px down the page`);
		assert(geometry.scrollWidth <= geometry.innerWidth + 2, `${file}: mobile game overflows horizontally`);
		const politicalRead = await page.evaluate(() => ({
			brief: document.getElementById("playerbrief")?.textContent || "",
			crisis: document.getElementById("crisisbrief")?.textContent || "",
			factions: document.querySelectorAll("#factionboard .faction-row").length,
			metricButtons: [...document.querySelectorAll('[id^="metric-"]')].map((element) => element.tagName),
		}));
		assert(politicalRead.brief && politicalRead.crisis && politicalRead.factions === 6, `${file}: the political brief or faction pulse is incomplete`);
		assert(/The Dean's Hand|The Dean’s Hand/.test(politicalRead.brief) && /Back him for a personal undertaking/i.test(politicalRead.brief), `${file}: du Bellay's objective does not explain how to make the winner owe him`);
		assert(politicalRead.metricButtons.length === 5 && politicalRead.metricButtons.every((tag) => tag === "BUTTON"), `${file}: explanatory meters are missing or are not native buttons`);
		const mobileTabs = page.locator('#mobiletabs[role="tablist"]');
		await mobileTabs.waitFor();
		assert(await page.locator('#tab-chapel[aria-selected="true"]').count() === 1 && await page.locator("#centercol").isVisible() && !await page.locator("#rightcol").isVisible(), `${file}: the mobile game does not open on the Chapel tab`);

		await page.locator("#tab-position").click();
		assert(await page.locator('#tab-position[aria-selected="true"]').count() === 1 && await page.locator("#rightcol").isVisible() && !await page.locator("#centercol").isVisible(), `${file}: the Position tab does not isolate the standing panel`);
		await page.locator("#metric-heat").click();
		await page.locator(".overlay .modal").waitFor();
		assert(/directly weakens your own candidacy/i.test(await page.locator(".overlay .modal").innerText()), `${file}: heat explanation does not state its mechanical effect`);
		await page.locator(".overlay .choices button", { hasText: "Close" }).click();

		await page.locator("#tab-chapel").click();
		await page.locator("#a-sound").click();
		await page.locator(".overlay .range-row").first().waitFor();
		const ranges = await page.locator(".overlay .range-num").allTextContents();
		assert(ranges.length >= 5 && ranges.every((range) => /^(?:0|[IVXLCDM]+)–(?:0|[IVXLCDM]+)$/.test(range.trim())), `${file}: sounding ranges are missing or malformed`);
		await page.locator(".overlay .choices button", { hasText: "Return to the chapel" }).click();
		await page.locator("#tab-position").click();
		assert(/Soundings for scrutiny I/i.test(await page.locator("#board").innerText()), `${file}: fresh soundings do not persist on the board`);
		await page.locator("#tab-chapel").click();
		await page.locator("#a-colloquy").click();
		await page.locator(".overlay .tgrid button", { hasText: "Morone" }).first().click();
		assert(await page.locator(".overlay .choices button", { hasText: "Back him for a personal undertaking" }).count() === 1, `${file}: an initiated colloquy cannot create the obligation described by du Bellay's objective`);
		await page.locator(".overlay .choices button", { hasText: "Sound him out" }).click();
		await page.locator(".overlay .modal h3", { hasText: "Soundings refined by Morone" }).waitFor();
		assert(await page.locator(".overlay .range-row").count() >= ranges.length && /private colloquy: Morone/i.test(await page.locator(".overlay .modal").innerText()), `${file}: a private sounding replaces or hides the broader sounding`);
		await page.locator(".overlay .choices button", { hasText: "Return to the chapel" }).click();
		await page.locator("#tab-position").click();
		assert(/refined by colloquy with Morone/i.test(await page.locator("#board").innerText()), `${file}: a private colloquy does not update the standing scrutiny sounding`);
		await page.locator("#tab-college").click();
		const moroneLean = await page.locator("#roster .crow", { hasText: "Morone" }).first().locator(".lean").innerText();
		assert(moroneLean.trim().length > 0, `${file}: a private colloquy does not update the cardinal's persistent roster entry`);

		await page.locator("#tab-chapel").click();
		await page.locator("#a-security").click();
		await page.locator(".overlay .modal h3", { hasText: "The night" }).waitFor();
		assert(await page.locator(".overlay .choices button", { hasText: "Disparage a rival" }).count() === 1, `${file}: the night menu does not expose rival disparagement`);
		await page.locator(".overlay .mclose").click();
		await page.locator("#scrutinybtn").click();
		await page.locator('.overlay input[aria-label="Search candidates"]').waitFor();
		assert(await page.locator('.overlay select[aria-label="Filter candidates by faction"]').count() === 1, `${file}: ballot faction filter is missing`);
		const modalScrollbar = await page.locator(".overlay .modal").evaluate((element) => getComputedStyle(element).scrollbarColor);
		assert(modalScrollbar && modalScrollbar !== "auto", `${file}: cedula dialog still uses the unstyled browser scrollbar`);
		const ballotCandidates = page.locator(".overlay .tgrid > button");
		const candidateCount = await ballotCandidates.count();
		assert(candidateCount === 39, `${file}: expected 39 legal first-scrutiny candidates, found ${candidateCount}`);
		await ballotCandidates.first().click();
		assert(await ballotCandidates.first().getAttribute("aria-pressed") === "true", `${file}: ballot selection does not expose pressed state`);
		await page.locator(".overlay .ballot-summary button", { hasText: "Review 1 name" }).click();
		await page.locator(".overlay .modal h3", { hasText: "Review your cedula" }).waitFor();
		assert(/No ballot has yet been cast/i.test(await page.locator(".overlay .modal").innerText()), `${file}: ballot is not reviewed before submission`);
		await page.locator(".overlay .choices button", { hasText: "Cast the sealed ballot" }).click();
		await page.locator("#ceremony:not(.hidden)").waitFor();
		await page.locator("#cer-controls button", { hasText: "Open all cedulae" }).waitFor();
		await page.locator("#cer-title", { hasText: /^Cedula I is read$/ }).waitFor();
		assert((await page.locator("#cer-title").innerText()).trim() === "Cedula I is read", `${file}: scrutiny is still advancing too quickly to follow`);
		assert(await page.locator(".overlay .modal h3", { hasText: "Accessus" }).count() === 0, `${file}: accessus is offered before the ordinary scrutiny has been counted`);
		const deltaVisibilityDuringCount = await page.locator("#tallyzone .trow:not(.thead) .delta-cell").first().evaluate((element) => getComputedStyle(element).visibility);
		assert(deltaVisibilityDuringCount === "hidden", `${file}: scrutiny changes are exposed before the count is complete`);
		await page.locator("#cer-controls button", { hasText: "Open all cedulae" }).click();
		await page.locator(".overlay .modal h3", { hasText: "Accessus follows the scrutiny" }).waitFor();
		assert((await page.locator(".overlay .choices button").first().innerText()).startsWith("Make no accession"), `${file}: the no-accession option is not first`);
		assert(/ordinary scrutiny has been counted/i.test(await page.locator(".overlay .modal").innerText()), `${file}: accessus does not explain its place after scrutiny`);
		await page.locator(".overlay .choices button").first().click();
		await page.waitForFunction(() => {
			const labels = [...document.querySelectorAll("#cer-controls button")].map((button) => button.textContent || "");
			return labels.some((label) => /Declare all accessions|Return to the cells|Habemus Papam/.test(label));
		});
		const declareAll = page.locator("#cer-controls button", { hasText: "Declare all accessions" });
		if (await declareAll.count()) await declareAll.click();
		await page.locator("#tallyzone.count-complete").waitFor();
		const finalCountRead = await page.evaluate(() => {
			const state = window.CARAFA_1559_ENGINE.getState(), record = state.scrutinies[state.scrutinies.length - 1];
			const expected = Object.keys(record.final).sort((a, b) => (record.final[b] || 0) - (record.final[a] || 0) || window.CARAFA_1559_ENGINE.ELECTORS.find((cardinal) => cardinal.id === a).name.localeCompare(window.CARAFA_1559_ENGINE.ELECTORS.find((cardinal) => cardinal.id === b).name));
			const actual = [...document.querySelectorAll("#tallyzone .trow[data-candidate]")].map((row) => row.dataset.candidate);
			const deltasVisible = [...document.querySelectorAll("#tallyzone .delta-cell")].every((element) => getComputedStyle(element).visibility === "visible");
			const movingRows = [...document.querySelectorAll("#tallyzone .trow[data-candidate]")].filter((row) => row.getAnimations().length).length;
			return { expected, actual, deltasVisible, movingRows, progress: document.querySelector("#tallyzone .cedula-progress")?.textContent || "" };
		});
		assert(JSON.stringify(finalCountRead.actual) === JSON.stringify(finalCountRead.expected), `${file}: completed scrutiny rows are not ordered by final vote`);
		assert(finalCountRead.deltasVisible && /blank paper/i.test(finalCountRead.progress), `${file}: final deltas or explicit blank-paper accounting are missing`);
		assert(finalCountRead.movingRows > 0, `${file}: final scrutiny ordering is not animated`);
		assert(await page.locator("#tallyzone .trow:not(.thead) .ct").count() > 0 && await page.locator("#tallyzone .trow:not(.thead) .delta-cell").count() > 0, `${file}: tally votes and changes are not in separate columns`);
		const returnToCells = page.locator("#cer-controls button", { hasText: "Return to the cells" });
		assert(await returnToCells.count() === 1, `${file}: deterministic first scrutiny unexpectedly ended the conclave`);
		await returnToCells.click();
		await page.locator(".overlay .modal h3", { hasText: "requests a private word" }).waitFor();
		assert(/strongest moment to ask what his pontificate would owe you/i.test(await page.locator(".overlay .modal").innerText()), `${file}: incoming colloquy does not explain its bargaining opportunity`);
		assert(await page.locator(".overlay .choices button", { hasText: "Demand his personal undertaking" }).count() === 1, `${file}: an approaching cardinal offers no route to a personal obligation`);
		await page.locator(".overlay .choices button", { hasText: "Hear his case and his numbers" }).click();
		assert(pageErrors.length === 0, `${file}: browser error after starting: ${pageErrors.join("; ")}`);
	} finally {
		await context.close();
	}
}

async function checkCarafaDesktopSoundings(browser, baseUrl) {
	const file = "carafa-winter-1559.html";
	const { context, page, pageErrors } = await preparePage(browser, { width: 1365, height: 768 });
	try {
		await page.goto(`${baseUrl}/${file}`, { waitUntil: "domcontentloaded" });
		await page.locator(".eo-disclose").click();
		await page.locator("#seedin").fill("browser-carafa-rebiba-soundings");
		await page.locator("#selgrid .ccard", { hasText: "Scipione Rebiba" }).click();
		await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
		await page.locator("#startbtn").click();
		for (let guard = 0; guard < 20; guard++) {
			const choice = page.locator(".overlay .choices button").first();
			if (!await choice.count()) break;
			await choice.click();
			await page.waitForTimeout(20);
		}
		await page.locator("#a-sound").click();
		await page.locator(".overlay .range-row").first().waitFor();
		const broadRows = await page.locator(".overlay .range-row").count();
		await page.locator(".overlay .choices button", { hasText: "Return to the chapel" }).click();
		await page.locator("#a-colloquy").click();
		await page.locator(".overlay .tgrid button", { hasText: "Morone" }).first().click();
		await page.locator(".overlay .choices button", { hasText: "Sound him out" }).click();
		await page.locator(".overlay .modal h3", { hasText: "Soundings refined by Morone" }).waitFor();
		const refinedRead = await page.evaluate(() => ({
			rows: document.querySelectorAll(".overlay .range-row").length,
			refined: document.querySelectorAll(".overlay .range-row.refined").length,
			text: document.querySelector(".overlay .modal")?.textContent || "",
		}));
		assert(refinedRead.rows >= broadRows && refinedRead.refined >= 1 && /private colloquy: Morone/i.test(refinedRead.text), `${file}: Rebiba's private sounding does not preserve the full desktop sounding`);
		await page.locator(".overlay .choices button", { hasText: "Return to the chapel" }).click();
		assert(await page.locator("#rightcol").isVisible() && /Soundings for scrutiny I/i.test(await page.locator("#board").innerText()) && /refined by colloquy with Morone/i.test(await page.locator("#board").innerText()), `${file}: the refined sounding is not left visible in the desktop position column`);
		const geometry = await pageGeometry(page);
		assert(geometry.scrollWidth <= geometry.innerWidth + 2, `${file}: desktop sounding flow overflows horizontally`);
		assert(pageErrors.length === 0, `${file}: browser error in desktop sounding flow: ${pageErrors.join("; ")}`);
	} finally {
		await context.close();
	}
}

async function checkCarafaMoroneOpening(browser, baseUrl) {
	const file = "carafa-winter-1559.html";
	const { context, page, pageErrors } = await preparePage(browser, { width: 390, height: 844 });
	try {
		await page.goto(`${baseUrl}/${file}`, { waitUntil: "domcontentloaded" });
		await page.locator(".eo-disclose").click();
		await page.locator("#seedin").fill("browser-carafa-morone-opening");
		await page.locator("#selgrid .ccard", { hasText: "Giovanni Girolamo Morone" }).click();
		await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
		await page.locator("#startbtn").click();
		await page.locator(".overlay .modal h3", { hasText: "The Capitulation" }).waitFor();
		await page.locator(".overlay .choices button").first().click();
		await page.locator(".overlay").waitFor({ state: "detached" });
		assert(await page.locator(".overlay .modal h3", { hasText: "Morone Released" }).count() === 0, `${file}: Morone is still shown a third-person dialog about his own release`);
		assert(/sustains your right to sit/i.test(await page.locator("#log").innerText()), `${file}: Morone's release vanished instead of being recorded from his perspective`);
		assert(pageErrors.length === 0, `${file}: browser error in Morone opening: ${pageErrors.join("; ")}`);
	} finally {
		await context.close();
	}
}

async function checkCarafaTournonCompletion(browser, baseUrl) {
	const file = "carafa-winter-1559.html";
	const { context, page, pageErrors } = await preparePage(browser, { width: 390, height: 844 });
	try {
		await page.goto(`${baseUrl}/${file}`, { waitUntil: "domcontentloaded" });
		assert(await page.locator('meta[name="release"]').getAttribute("content")==="Complete v6", `${file}: missing release metadata`);
		await page.locator(".eo-disclose").click();
		await page.locator("#seedin").fill("browser-carafa-tournon-feast");
		await page.locator("#selgrid .ccard", { hasText: "François de Tournon" }).click();
		await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
		await page.locator("#startbtn").click();
		for (let guard = 0; guard < 20; guard++) {
			const choice = page.locator(".overlay .choices button").first();
			if (!await choice.count()) break;
			await choice.click();
			await page.waitForTimeout(20);
		}
		const crisis = await page.evaluate(() => window.CARAFA_1559_ENGINE.tournonCrisis1559());
		assert(/your own candidacy/i.test(crisis.body + crisis.labels.join(" ")) && !/help the French press on/i.test(crisis.labels.join(" ")), `${file}: Tournon still receives a third-person prompt about backing himself`);
		await page.evaluate(() => {
			const api = window.CARAFA_1559_ENGINE, state = api.getState();
			state.stage = 4;
			state.electedId = "tournon";
			state.over = true;
			state.lastFinal = { tournon: 30 };
			api.endGame1559Regnal();
		});
		await page.locator("#screen-end:not(.hidden)").waitFor();
		const feastButton = page.locator("#endregnal button.feast");
		assert(await feastButton.count() === 1 && /Luke I · feast/.test(await feastButton.innerText()), `${file}: an October Tournon victory has no visible feast-day regnal choice`);
		assert(/18 October election.*Luke I.*St Luke the Evangelist/i.test(await page.locator("#endregnal > p.regnalhint").first().innerText()), `${file}: the feast-day choice does not explain its represented date and saint`);
		const geometry = await pageGeometry(page);
		assert(geometry.scrollWidth <= geometry.innerWidth + 2, `${file}: the expanded mobile regnal choices overflow horizontally`);
		assert(pageErrors.length === 0, `${file}: browser error in the Tournon completion flow: ${pageErrors.join("; ")}`);
	} finally {
		await context.close();
	}
}

async function check1458Filters(browser, baseUrl) {
	const file = "accession-1458.html";
	const { context, page, pageErrors } = await preparePage(browser, { width: 390, height: 844 });
	try {
		await page.goto(`${baseUrl}/${file}`, { waitUntil: "domcontentloaded" });
		await page.locator("#selgrid > *").first().waitFor();
		const result = await page.evaluate(() => {
			const segment = document.querySelector(".filterrow .segment");
			const difficulty = document.querySelector('[role="img"][aria-label^="Role difficulty"][aria-label*=" of 5"]');
			const rect = segment && segment.getBoundingClientRect();
			return { segment: !!segment, difficulty: difficulty && difficulty.getAttribute("aria-label"), left: rect && rect.left, right: rect && rect.right, viewport: innerWidth };
		});
		assert(result.segment && result.difficulty, `${file}: mobile filters or accessible difficulty are missing`);
		assert(result.left >= -1 && result.right <= result.viewport + 1, `${file}: faction filter is clipped outside the viewport`);
		assert(pageErrors.length === 0, `${file}: browser error during filter check: ${pageErrors.join("; ")}`);
	} finally {
		await context.close();
	}
}

async function checkConstanceChooserReturn(browser, baseUrl) {
	const file = "constance-1417.html";
	const { context, page, pageErrors } = await preparePage(browser, { width: 390, height: 844 });
	try {
		await page.goto(`${baseUrl}/${file}`, { waitUntil: "domcontentloaded" });
		await page.locator("#selgrid > *").first().click();
		await page.locator("#startbtn").click();
		for (let guard = 0; guard < 8; guard++) {
			const option = page.locator("#decision .opts button").first();
			if (!await option.count()) break;
			await option.click();
		}
		await page.locator("#actColloquy:not([disabled])").click();
		await page.locator("#modalhost .chooser-list").waitFor();
		await page.locator("#modalhost .chooser-row .profile").first().click();
		await page.locator("#modalhost .closebar button", { hasText: "Back" }).click();
		await page.locator("#modalhost .chooser-list").waitFor();
		assert(await page.locator("#modalhost .chooser-controls").count(), `${file}: closing a dossier did not return to the colloquy chooser`);
		assert(pageErrors.length === 0, `${file}: browser error during chooser-return check: ${pageErrors.join("; ")}`);
	} finally {
		await context.close();
	}
}

async function checkStickyChooser(browser, baseUrl, file) {
	const { context, page, pageErrors } = await preparePage(browser, { width: 390, height: 844 });
	try {
		await page.goto(`${baseUrl}/${file}`, { waitUntil: "domcontentloaded" });
		const card = page.locator("#selgrid > *").first();
		if (file === "october-1978.html") {
			await card.press("Enter");
			assert(await card.evaluate(el => el === document.activeElement && el.getAttribute("aria-pressed") === "true"), file + " lost focus on keyboard selection");
		} else await card.click();
		await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
		const hit = await page.evaluate(() => {
			const button = document.getElementById("startbtn");
			const rect = button.getBoundingClientRect();
			const target = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
			return { buttonVisible: rect.width > 0 && rect.height > 0, buttonOnTop: target === button || button.contains(target), target: target && (target.id || target.className || target.tagName) };
		});
		assert(hit.buttonVisible && hit.buttonOnTop, `${file}: a portrait or card covers the sticky chooser (${hit.target})`);
		assert(pageErrors.length === 0, `${file}: browser error during sticky chooser check: ${pageErrors.join("; ")}`);
	} finally {
		await context.close();
	}
}

async function checkMay2025Start(browser, baseUrl) {
	const file = "may-2025.html";
	const { context, page, pageErrors } = await preparePage(browser, { width: 390, height: 844 });
	try {
		await page.goto(`${baseUrl}/${file}`, { waitUntil: "domcontentloaded" });
		await page.locator("#selgrid .pick").first().waitFor();
		await page.locator("#btnRules0").click();
		for (const key of ["Tab", "Shift+Tab", "Shift+Tab", "Tab"]) {
			await page.keyboard.press(key);
			assert(await page.evaluate(() => document.querySelector("#modalbox").contains(document.activeElement)), "Rules lost focus");
		}
		await page.keyboard.press("Escape");
		await page.locator("#btnResume0").click();
		assert(await page.locator("#codein:focus").count(), "Resume opened outside its text area");
		await page.locator("#codein").fill("incomplete");
		await page.locator("#codego").click();
		await page.locator("#modalcontent [role=alert]").waitFor();
		assert(await page.locator("#codein:focus").inputValue() === "incomplete", "Invalid code was lost");
		await page.keyboard.press("Escape");
		assert(await page.locator("#selgrid .pick").count() === 133 && await page.locator("#selgrid .selection-portrait img").count() === 133, `${file}: chooser does not render all 133 portraits`);
		await page.locator("#selgrid .selection-portrait img").first().waitFor({ state: "visible" });
		assert(await page.locator("#selgrid .selection-portrait img").first().evaluate((image) => image.complete && image.naturalWidth > 0), `${file}: first chooser portrait failed to load`);
		await page.evaluate(() => { window.scrollTo(0, document.body.scrollHeight); document.querySelector("#selgrid .pick").click(); });
		await page.locator("#app").waitFor();
		await page.waitForTimeout(80);
		const geometry = await pageGeometry(page);
		assert(geometry.scrollY <= 2, `${file}: a new mobile game opens ${geometry.scrollY}px down the page`);
		assert(geometry.scrollWidth <= geometry.innerWidth + 2, `${file}: mobile game overflows horizontally`);
		await page.locator("#tab-college").click();
		assert(await page.locator("#colCards .college-portrait img").count() === 133, `${file}: College roster does not render all portraits`);
		const dossierButton = page.locator("#colCards .cc").first();
		assert(await dossierButton.evaluate((element) => element.tagName === "BUTTON"), `${file}: College dossiers are not native controls`);
		await dossierButton.click();
		await page.locator('#modal[aria-hidden="false"]').waitFor();
		const portraitLink = page.locator("#modalcontent .dossier-portrait a.portrait-link");
		assert(await portraitLink.count() === 1 && /en\.wikipedia\.org/.test(await portraitLink.getAttribute("href")), `${file}: dossier portrait is not linked to Wikipedia`);
		const [portraitBox, closeBox] = await Promise.all([page.locator("#modalcontent .dossier-portrait").boundingBox(), page.locator("#modalclose").boundingBox()]);
		assert(portraitBox && closeBox && portraitBox.x + portraitBox.width <= closeBox.x, `${file}: dossier portrait overlaps the close control`);
		await page.keyboard.press("Escape");
		await page.waitForFunction(() => document.getElementById("modal").getAttribute("aria-hidden") === "true");
		assert(await dossierButton.evaluate((element) => document.activeElement === element), `${file}: dossier focus was not restored`);
		const duplicateIds = await page.evaluate(() => [...document.querySelectorAll("[id]")].map((element) => element.id).filter((id, index, ids) => ids.indexOf(id) !== index));
		assert(duplicateIds.length === 0, `${file}: duplicate DOM IDs: ${[...new Set(duplicateIds)].join(", ")}`);
		await page.locator("#btnCode").click();
		const code = await page.locator("#saveout:focus").inputValue();
		await page.reload({waitUntil:"domcontentloaded"});
		await page.locator("#btnResume0").click();
		await page.locator("#codein").fill(code);
		await page.locator("#codego").click();
		await page.locator("#tab-stage:focus").waitFor();
		await page.locator("#btnCode").click();
		assert(await page.locator("#saveout").inputValue() === code, "Resuming changed the game");
		assert(pageErrors.length === 0, `${file}: browser error after starting: ${pageErrors.join("; ")}`);
	} finally {
		await context.close();
	}
}

async function check1978Appeal(browser, baseUrl) {
	const { context, page, pageErrors } = await preparePage(browser, { width: 390, height: 844 });
	page.setDefaultTimeout(5500);
	try {
		await page.goto(baseUrl + "/october-1978.html", {waitUntil:"domcontentloaded"});
		await page.locator("#selgrid .ccard").filter({hasText:"Jean-Marie Villot"}).click();
		await page.locator("#seedin").fill("study-0");
		await page.locator("#startbtn").click();
		const pick = name => page.getByRole("dialog").getByRole("button", {name});
		await page.locator("#actNetwork").click();
		await pick(/^Benelli /).click();
		await pick(/^Roman Curia /).click();
		await pick(/^The Curia will be governed/).click();
		await page.locator("#actFloat").click();
		await pick(/^Benelli /).click();
		assert(await page.evaluate(() => window.__om.getState().ap === 1), "1978: incorrect cost for a network and public appeal");
		await page.locator("#actFloat").click();
		assert(await pick(/^Benelli /).isDisabled(), "1978: repeated promotion offered");
		await pick(/^Close dialog$/).click();
		await page.locator("#saveBtn").click();
		await page.reload({waitUntil:"domcontentloaded"});
		await page.locator("#resumeBtn").click();
		await page.locator("#actNetwork").click();
		await pick(/^Benelli /).click();
		assert(await pick(/^Roman Curia /).isDisabled(), "1978: lost the earlier hearing on reload");
		assert(!pageErrors.length, "1978: " + pageErrors.join(", "));
	} finally {
		await context.close();
	}
}

async function check1492Bargains(browser, baseUrl) {
	const { context, page, pageErrors } = await preparePage(browser, { width: 390, height: 844 });
	page.setDefaultTimeout(5500);
	try {
		await page.goto(baseUrl + "/1492.html?player=borgia&seed=test&debug=1", {waitUntil:"domcontentloaded"});
		const button = name => page.getByRole("button", {name});
		const dialog = page.getByRole("dialog");
		const firstAnswer = dialog.locator(".choices button").first();
		const inspect = () => page.evaluate(() => [window.S.rng.state, window.S.ap, window.S.scrutinies.length].join("-"));
		await button(/Enter the conclave as Borgia/).click();
		await button(/So it shall be/).click();
		await button(/Sign the limit on new cardinals/).click();
		await button(/Leave it furnished/).click();
		const log = page.locator("#log");
		const openingState = await inspect();
		assert(await log.locator(":scope > .le").count() === 3, "1492: recent entries missing");
		await log.locator("summary").click();
		assert(await log.locator("details .le").first().isVisible(), "1492: earlier entries inaccessible");
		await log.locator("summary").click();
		assert(await inspect() === openingState, "1492: reading earlier entries altered play");
		assert((await pageGeometry(page)).scrollWidth <= 390, "1492: College wider than the phone");
		await page.locator("#daybtn").click();
		await page.locator("#a-coll").click();
		await button(/^Riario /).click();
		await button(/Sound him out/).click();
		const first = await inspect();
		await page.locator("#bookbtn").click();
		await button(/^Reports$/).click();
		await dialog.locator(".folio-row", {hasText:"Riario"}).click();
		await button(/Seek a colloquy with Riario/).click();
		await button(/Make him an offer/).click();
		assert(await inspect() === first, "1492: reading a dossier or opening an offer spent time or randomness");
		await dialog.locator("label", {hasText:"Vice-Chancellorship"}).locator("input").check();
		await dialog.locator("input[value=written]").check();
		await button(/^Make the offer$/).click();
		await page.locator("#bookbtn").click();
		assert(await dialog.getByText(/You offered.*Vice-Chancellorship/).count() === 1, "1492: the ledger lost Riario's offer");
		assert(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth + 1), "1492: ledger overflow");
		await page.keyboard.press("Escape");
		await page.locator("#savebtn").click();
		await page.reload({waitUntil:"domcontentloaded"});
		await page.locator("#resumebtn").click();
		let visited = false, history = false;
		for (let i = 0; i < 145; i++) {
			if (await page.locator("#screen-end").isVisible()) break;
			if (await dialog.isVisible()) {
				const title = await dialog.locator("h3").first().innerText();
				if (title.includes("Two claims")) {
					await button(/Buy back the promise/).click();
					visited = true;
				} else if (title.includes("Your Ballot")) {
					await button(/Cast a blank ballot/).click();
				} else if (title.includes("Will You Accede")) {
					await button(/I keep my seat/).click();
				} else if (await firstAnswer.isVisible()) await firstAnswer.click();
				else await dialog.locator(".tgrid button").first().click();
			} else if (await page.locator("#ceremony").isVisible()) {
				await page.locator("#cer-controls button, .overlay .choices button").first().waitFor();
				if (!await dialog.isVisible()) await page.locator("#cer-controls button").click();
			} else if (visited && !history && await page.evaluate(() => window.S.scrutinies.length >= 2)) {
				await page.locator("#tab-tally").click();
				const before = await inspect();
				await page.locator("#historybtn").click();
				await dialog.locator(".chart-selector").selectOption("riario");
				await dialog.getByRole("button", {name:"Scrutiny 1",exact:true}).click();
				assert(await dialog.locator("svg circle").count() >= 2 && !await dialog.locator(".chart-names").count(), "1492: incomplete curve or unsealed papers");
				assert(await dialog.locator(".chart-notes").count() && !await dialog.getByText(/Simulated papers/).count(), "1492: missing public notes or premature roll disclosure");
				assert(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth + 1), "1492: chart overflow");
				await page.keyboard.press("Escape");
				assert(await inspect() === before, "1492: history changed the game");
				history = true;
			} else await page.locator("#daybtn").click();
		}
		assert(visited && history && await page.locator("#screen-end").isVisible(), "1492: missing settlement, history or ending");
		const score = await page.locator("#endscore").innerText();
		await page.locator("#epilogue button").first().click();
		assert(score === await page.locator("#endscore").innerText(), "1492: epilogue rewrote score");
		await page.locator("#reviewbtn").click();
		assert(await dialog.locator(".chart-names").count() === 1, "1492: could not inspect the final rolls");
		await page.keyboard.press("Escape");
		await page.locator("#replay").click();
		await button(/Enter the conclave as Borgia/).waitFor();
		assert(await page.locator("#seedin").inputValue() === "test", "1492: replay lost seed");
		assert(!pageErrors.length, "1492: " + pageErrors.join(", "));
	} catch (error) {
		throw Error([error.message, ...pageErrors, await page.locator(".overlay h3").allTextContents()].join(" / "));
	} finally {
		await context.close();
	}
}

async function check1378OralScrutiny(browser, baseUrl) {
	const { context, page, pageErrors } = await preparePage(browser, { width: 390, height: 844 });
	try {
		await page.goto(baseUrl + "/april-1378.html", { waitUntil: "domcontentloaded" });
		await page.locator("#seedInput").fill("test");
		await page.locator(".selcard").filter({ hasText: "Pedro Martínez de Luna" }).click();
		await page.locator("#startBtn").click();
		await page.locator("#decOpts button").filter({ hasText: "Admit them" }).click();
		await page.locator("#decOpts button").filter({ hasText: "Temporise" }).click();
		await page.locator("#ballotBtn").click();
		await page.locator("#votePick").waitFor();
		const before = await page.evaluate(() => {
			const state = window.__om.getState();
			return { heard: state.oral.votes.length, history: state.history.length, tally: state.oral.counts.prignano, active: document.activeElement.id };
		});
		assert(before.heard === 15 && before.history === 0 && before.tally === 13 && before.active === "votePick", "1378: De Luna did not take the floor after the first fifteen electors");
		assert(await page.locator("#votePick option[value='deluna']").count() === 0, "1378: a self-vote was offered");
		assert(await page.locator("#modal").evaluate(el => el.scrollWidth <= el.clientWidth + 1), "1378: oral scrutiny overflows the mobile dialog");
		await page.keyboard.press("Escape");
		assert(await page.locator("#voiceChoice").isVisible(), "1378: Escape abandoned a live vote");
		const count = await page.locator("#voiceCount").innerText();
		await page.reload({ waitUntil: "domcontentloaded" });
		await page.locator("#continueBtn").click();
		assert(await page.locator("#voiceCount").innerText() === count, "1378: reload changed the earlier voices");
		await page.locator("#votePick").selectOption("prignano");
		assert((await page.locator("#voicePreview").innerText()).includes("14"), "1378: preview omits the player's voice");
		await page.locator("#speakBtn").click();
		await page.locator("#voiceSkip").click();
		assert(await page.locator("#lastscrut tr.me").innerText().then(text => text.includes("Prignano")), "1378: the spoken name was lost");
		assert(await page.locator("#decision").isVisible(), "1378: no announcement decision after election");
		assert(!pageErrors.length, "1378 browser errors: " + pageErrors.join(", "));
	} finally {
		await context.close();
	}
}

async function checkIndexGeometry(browser, baseUrl, viewport) {
	const { context, page, pageErrors } = await preparePage(browser, viewport);
	try {
		await page.goto(`${baseUrl}/index.html`, { waitUntil: "domcontentloaded" });
		assert(await page.locator("a.card").count() === VARIANTS.length+2, "index.html: catalogue should include both 1503 elections");
		for(const [status,n] of [["complete",9],["beta",4],["",13]]){
			await page.selectOption("#edition",status);
			assert(await page.locator("a.card:visible").count()===n,"index.html: wrong filtered list");
		}
		for (const route of ["borgia","schism","crowns","world","rules"]) {
			await page.locator("#trail").selectOption(route);
			assert(await page.locator("#itineraries ol:visible").count() === 1 && await page.locator("#"+route).isVisible(), "index.html: wrong trail");
			assert((await pageGeometry(page)).scrollWidth <= viewport.width + 2, "index.html: trail overflow");
		}
		if (viewport.width <= 600) await assertMobileSafeArea(page, "index.html");
		const geometry = await pageGeometry(page);
		assert(geometry.scrollWidth <= geometry.innerWidth + 2, `index.html: ${viewport.width}px layout overflows horizontally`);
		if (viewport.width <= 600) {
			await page.locator("#trail").selectOption("borgia");
			await page.locator("#borgia a").first().click();
			await page.locator('.selcard[aria-pressed="true"]', {hasText:"Rodrigo de Borja"}).waitFor({timeout:4500});
		} else {
			await page.locator(".first-game").click();
			await page.getByRole("button", {name:/Enter the conclave as Carafa/}).waitFor({timeout:4500});
		}
		assert(pageErrors.length === 0, `index.html: browser error: ${pageErrors.join("; ")}`);
	} finally {
		await context.close();
	}
}

async function main() {
	const server = await startServer();
	let browser;
	try {
		const launchOptions = { headless: true };
		if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH) launchOptions.executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
		browser = await chromium.launch(launchOptions);
		const baseUrl = addressOf(server);
		const selections = [];
		await checkIndexGeometry(browser, baseUrl, { width: 390, height: 844 });
		await checkIndexGeometry(browser, baseUrl, { width: 1365, height: 768 });
		await check1978Appeal(browser, baseUrl);
		await check1492Bargains(browser, baseUrl);
		for (const file of VARIANTS) selections.push(await smokeSelection(browser, baseUrl, file));
		await checkDialogFocus(browser, baseUrl, "april-1378.html", "#rulesBtn");
		await check1378OralScrutiny(browser, baseUrl);
		await checkDialogFocus(browser, baseUrl, "constance-1417.html", "#helpSelect");
		await check1061FixedRole(browser, baseUrl);
		await checkCarafaStart(browser, baseUrl);
		await checkCarafaDesktopSoundings(browser, baseUrl);
		await checkCarafaMoroneOpening(browser, baseUrl);
		await checkCarafaTournonCompletion(browser, baseUrl);
		await check1458Filters(browser, baseUrl);
		await checkConstanceChooserReturn(browser, baseUrl);
		await checkStickyChooser(browser, baseUrl, "1903.html");
		await checkStickyChooser(browser, baseUrl, "october-1978.html");
		await checkMay2025Start(browser, baseUrl);
		console.log(JSON.stringify({ variants: selections, checks: ["mobile-and-desktop-geometry", "first-choice-and-keyboard-options", "historical-trails", "all-card-selection-ages", "dialog-focus", "1061-fixed-role-start", "1378-oral-turn", "1492-bargains-and-history", "1978-appeal", "chooser-return", "sticky-portrait-stacking", "carafa-start-and-play-loop", "carafa-desktop-persistent-soundings", "carafa-morone-opening", "carafa-tournon-feast-ending", "1458-filter-strip", "2025-mobile-start-and-dossier"] }, null, 2));
	} finally {
		if (browser) await browser.close();
		await new Promise((resolve) => server.close(resolve));
	}
}

module.exports = { startServer, addressOf, preparePage, VARIANTS, chromium };
if (require.main === module) main().catch((error) => {
	console.error(error && error.stack || error);
	process.exitCode = 1;
});
