#!/usr/bin/env node
"use strict";
const assert = require("node:assert/strict");
const { compareRolls, model, mount } = require("../assets/analysis");

// A list ballot can retain, add and withdraw several names at once.
// A missing voter is different from someone explicitly submitting a blank.
const before = { a: ["x", "y"], b: ["x", "x"], c: "z", d: "x", e: "x", f: [] };
const after = { a: ["y", "z"], b: "x", c: ["x", "z"], e: [], f: "x", g: "x" };
const change = compareRolls(before, after, "x");
const ids = rows => rows.map(row => row.voter);
assert.deepEqual(ids(change.stayed), ["b"]);
assert.deepEqual(ids(change.left), ["a", "e"]);
assert.deepEqual(ids(change.joined), ["c", "f"]);
assert.deepEqual(ids(change.missing), ["d"]);
assert.deepEqual(ids(change.newlyListed), ["g"]);
assert.deepEqual(ids(compareRolls(before, after, "y").stayed), ["a"]);
assert.deepEqual(ids(compareRolls(before, after, "z").joined), ["a"]);
assert.equal(change.left[0].multi, true);
assert.equal(change.joined[0].multi, true);
assert.equal(change.left[1].multi, false);

// Keep these checks dependency-free. Reject any attempt to interpolate markup.
class Node {
    constructor(tag) {
        this.tag = tag;
        this.className = "";
        this.classList = { contains: cls => this.className.split(" ").includes(cls) };
        this.children = [];
        this.style = {};
        this.attributes = {};
        this.text = "";
    }
    set innerHTML(_) { throw Error("Report interpolated HTML"); }
    set textContent(s) { this.text = String(s); this.children = []; }
    get textContent() { return this.text + this.children.map(c => c.textContent).join(" "); }
    setAttribute(k, v) { this.attributes[k] = String(v); }
    appendChild(c) { this.children.push(c); c.parent = this; return c; }
    replaceChildren() { this.children = []; }
    remove() { this.parent.children = this.parent.children.filter(c => c !== this); }
    nodes() { return [this, ...this.children.flatMap(node => node.nodes())]; }
    find(cls) { return this.nodes().find(node => node.classList.contains(cls)); }
}
global.document = { createElement: tag => new Node(tag), createElementNS: (_, tag) => new Node(tag) };
const box = new Node("div");
box.appendChild(new Node("aside"));
const source = {
    year: 1492, winner: "x", player: "c", names: {x: "Chosen", y: "Friend", z: "Rival", a: "<img src=x>"},
    rounds: [
        { label: "First", counts: {x:4, y:1, z:1, q:2, w:1, t:2, u:1}, roll: before, threshold: 12 },
        { label: "Later", counts: {x:4, y:1, z:2}, roll: after, threshold: 11 }
    ],
    promises: ["<script>unsafe</script>"], decisions: ["Your choice"], historical: "A historical comparison."
};
const snapshot = JSON.stringify(source);
const report = mount(box, source);
assert.equal(report.find("eoa-rule").textContent, "11 needed");
assert.match(report.textContent, /multiple-name papers/);
assert.match(report.textContent, /A historical comparison/);
assert.match(report.textContent, /<img src=x>/);
assert.match(report.textContent, /<script>unsafe/);
const buttons = report.find("eoa-legend").children;
assert.equal(buttons.filter(btn => !btn.hidden).length, 5);
report.find("eoa-switch").onclick();
assert.equal(buttons.filter(btn => !btn.hidden).length, 7);
buttons[6].onclick();
assert.equal(buttons[6].attributes["aria-pressed"], "true");
report.find("eoa-switch").onclick();
assert.equal(buttons[0].attributes["aria-pressed"], "true");
const select = report.nodes().find(node => node.tag === "select");
select.value = "0";
select.onchange();
assert.equal(report.find("eoa-rule").textContent, "12 needed");
assert.equal(report.find("eoa-flow").children.length, 0);
assert.equal(JSON.stringify(source), snapshot);
const one = mount(box, { rounds: [{ counts: { a: 1 }, threshold: null }] });
assert.equal(box.children.length, 2);
assert.equal(one.nodes().filter(n => n.tag === "rect").length, 1);
assert.equal(one.find("eoa-rule").textContent, "");
const noRoll = mount(box, { rounds: [{counts:{a:1}}, {counts:{a:2}}] });
assert.match(noRoll.textContent, /no individual papers/);
const letter = mount(box, { decisions: ["Call the bishops"], year: 1061 });
assert.equal(letter.find("eoa-legend"), undefined);
assert.match(letter.textContent, /Call the bishops/);
mount(box, {});
assert.equal(box.children.length, 1);
assert.deepEqual(model({ rounds: [{ counts: { a: -1, b: NaN, c: 0 } }] }).candidates, []);
console.log("ok postgame chart, paper movements, multiple-name ballots, changing thresholds and safe report text");
