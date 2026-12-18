#!/usr/bin/env node
"use strict";

// Each example gets a new game VM and the project's simulated DOM. The
// callback runs inside that VM, so it can use the page's actual UI handlers.
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { VARIANTS, loadVariant } = require("./harness");
let passed = 0;
let failed = 0;
function probe(year, title, run) {
    if (process.argv[2] && process.argv[2] !== year) return;
    const variant = VARIANTS.find(v => v.file.endsWith(year + ".html"));
    if (!variant) throw Error("Unknown scenario " + year);
    try {
        loadVariant(variant.file, run);
        console.log("ok", year, title);
        passed++;
    } catch (error) {
        console.error("FAIL", year, title, error);
        failed++;
    }
}
for (const file of ["early-regression.js", "middle-regression.js", "late-regression.js", "import-regression.js"]) {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, file), "utf8"), {probe}, {filename: file});
}
if (!passed && !failed) throw Error("No regression cases selected");
console.log(passed + " passed, " + failed + " failed");
if (failed) process.exitCode = 1;
