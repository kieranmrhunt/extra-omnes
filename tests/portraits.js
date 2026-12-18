#!/usr/bin/env node
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..", "assets", "portraits");
const { portraits } = require(path.join(root, "attribution.json"));
const files = fs.readdirSync(root, {recursive:true})
    .filter(file => file.endsWith(".webp")).map(file => file.split(path.sep).join("/"));
assert.deepEqual(files.sort(), Object.keys(portraits).sort(), "Portrait files and ledger must match");
for (const file of files) {
    const row = portraits[file];
    for (const key of ["creator", "source", "license", "modification", "commons_file"]) {
        assert.ok(typeof row[key] === "string" && row[key].trim(), file + " lacks " + key);
    }
    assert.equal(new URL(row.source).hostname, "commons.wikimedia.org", file);
    const data = fs.readFileSync(path.join(root, file));
    assert.equal(data.toString("ascii", 0, 4), "RIFF", file);
    assert.equal(data.toString("ascii", 8, 12), "WEBP", file);
    assert.equal(data.readUInt32LE(4) + 8, data.length, file);
}
console.log(files.length + " portrait credits and WebP files checked");
