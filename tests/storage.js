#!/usr/bin/env node
"use strict";

// Each probe runs in the real page script, with the harness's in-memory DOM.
const { loadVariant } = require("./harness");

loadVariant("may-2025.html", function () {
    newGame("prevost", "test");
    startDay();
    while (G.day < 15) endDay();
    startConclave();
    renderAll = () => {};
    doAction("votenow");
    const parolin = G.byKey.parolin.ix, tagle = G.byKey.tagle.ix;
    const canSeeRelease = () => {
        renderConclaveStage();
        return $("#actionsBox").innerHTML.includes('data-a="release"');
    };
    const asOlderCode = () => {
        const record = serializeGame();
        delete record.marks.released;
        return btoa(unescape(encodeURIComponent(JSON.stringify(record))));
    };
    const first = runScrutiny(parolin);
    if (actRelease(parolin)) throw Error("Released outside of a meal");
    endSession();
    if (!canSeeRelease() || first.counts[G.player] < 3) throw Error("Missing dinner release");
    if (actRelease(G.player) || actRelease(-1) || G.slot) throw Error("Invalid direction spent an action");
    const before = saveCode();
    if (!actRelease(parolin) || G.slot !== 1 || G.advocacy.parolin !== first.counts[G.player] * 0.4)
        throw Error("Release did not credit the signed roll exactly once");
    const after = saveCode(), older = asOlderCode();
    for (const code of [null, after, older]) {
        if (code) loadCode(code);
        if (canSeeRelease() || actRelease(parolin) || actRelease(tagle) || saveCode() !== after)
            throw Error("Reused or redirected the same supporters");
    }
    advanceConclaveDay();
    runScrutiny(parolin);
    runScrutiny(parolin);
    endSession();
    loadCode(asOlderCode());
    if (!canSeeRelease() || !actRelease(tagle)) throw Error("A new roll did not renew the choice");
    loadCode(before);
    if (!actRelease(parolin) || saveCode() !== after) throw Error("Replaying the release changed state");
});
console.log("ok 2025 · one release per roll across meals, replays and older saves");

loadVariant("constance-1417.html", function () {
    let seal, record = null, blocked = false;
    $("saveBtn").addEventListener = (event, handler) => { if (event === "click") seal = handler; };
    localStorage.getItem = () => record;
    localStorage.setItem = (key, value) => {
        if (blocked) throw Error("Storage full");
        record = value;
    };
    wire();
    S = initState("dailly", "before", "open");
    seal();
    if (!/^Sealed/.test($("toast").textContent) || loadSaved().seed !== "before") throw Error("Seal failed");
    blocked = true;
    S = initState("colonna", "after", "open");
    if (saveState() || !/Could not save/.test($("toast").textContent)) throw Error("Autosave failed silently");
    $("toast").textContent = "";
    seal();
    if (!/Could not save/.test($("toast").textContent) || loadSaved().seed !== "before" || S.seed !== "after")
        throw Error("A failed write was confirmed or lost a game");
    UI.selPlayer = "colonna";
    $("seedin").value = "after";
    startGame();
    localStorage.removeItem = () => { record = null; };
    clearSave();
    if (loadSaved().seed !== "before") throw Error("Ending an unsaved game deleted the previous save");
    blocked = false;
    seal();
    if (!/^Sealed/.test($("toast").textContent) || loadSaved().seed !== "after") throw Error("Retry failed");
    clearTimeout(UI.toastTimer);
});
console.log("ok 1417 · failed autosave and manual seal preserve both the previous save and live game");

loadVariant("accession-1458.html", function () {
    window.scrollTo = () => {};
    globalThis.confirm = () => true;
    let slot = JSON.stringify(initState("mella", "old", "historical"));
    localStorage.getItem = () => slot;
    localStorage.setItem = (key, value) => { slot = value; };
    localStorage.removeItem = () => { slot = null; };
    boot();
    if ($("continuebar").hidden) throw Error("Saved game hidden");
    slot = JSON.stringify(initState("borgia", "newer", "open"));
    $("continuebtn").onclick();
    if (UI.state.seed !== "newer") throw Error("Continued an outdated snapshot");
    $("abandonbtn").onclick();
    if (slot || !$("continuebar").hidden || UI.state) throw Error("Burned chronicle still offered");
    $("continuebtn").onclick();
    if (slot || UI.state) throw Error("Stale callback resurrected the chronicle");

    slot = JSON.stringify(initState("mella", "original", "historical"));
    showSelect();
    localStorage.removeItem = () => { throw Error("Blocked"); };
    $("discardbtn").onclick();
    if ($("continuebar").hidden || !slot || !/Could not remove/.test($("toast").textContent))
        throw Error("Deletion incorrectly confirmed");
    localStorage.setItem = () => { throw Error("Storage full"); };
    $("seedinput").value = "new";
    $("startbtn").onclick();
    if (!/Could not save/.test($("toast").textContent) || UI.state.seed !== "new" || loadGame().seed !== "original")
        throw Error("A failed autosave lost a game");
    localStorage.removeItem = () => { slot = null; };
    $("abandonbtn").onclick();
    if ($("continuebar").hidden || loadGame().seed !== "original")
        throw Error("Abandoning an unsaved game deleted the previous save");
    clearTimeout(UI._tt);
});
console.log("ok 1458 · continuing reads fresh storage and abandoning cannot restore a burned game");
