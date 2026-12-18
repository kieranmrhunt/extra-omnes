/* Extra Omnes · the papers and the record. No game state or storage access. */
(function () {
    "use strict";

    const colours = ["#f2cd78", "#81cecb", "#ec8c81", "#c0ace6", "#b8cf8b", "#efae6d"];
    const idOf = id => typeof id === "string" || typeof id === "number" ? String(id) : "";
    const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
    const list = value => Array.isArray(value) ? value : [];
    const paper = value => Array.from(new Set((Array.isArray(value) ? value : [value]).map(idOf).filter(Boolean)));
    const entries = object => Object.entries(object || {});
    const votes = n => n + (n === 1 ? " vote" : " votes");

    // An absent key is an unobserved paper. An explicit empty list is a blank one.
    // On a multiple-name paper, a removed name cannot be paired to an added one.
    function compareRolls(before, after, candidate) {
        const old = new Map(entries(before).map(([id, value]) => [id, paper(value)]));
        const now = new Map(entries(after).map(([id, value]) => [id, paper(value)]));
        const result = { stayed: [], left: [], joined: [], missing: [], newlyListed: [], multiple: false };
        for (const voter of new Set([...old.keys(), ...now.keys()])) {
            const from = old.get(voter), to = now.get(voter);
            const held = from?.includes(candidate), has = to?.includes(candidate);
            if (!held && !has) continue;
            const multi = from?.length > 1 || to?.length > 1;
            if (multi) result.multiple = true;
            const row = { voter, from, to, multi };
            if (held && has) result.stayed.push(row);
            else if (!to) result.missing.push(row);
            else if (!from) result.newlyListed.push(row);
            else if (held) result.left.push(row);
            else result.joined.push(row);
        }
        return result;
    }

    function model(data) {
        const names = data.names || {};
        const name = id => own(names, id) && typeof names[id] === "string" ? names[id] : id;
        const rounds = list(data.rounds).map((r, i) => {
            const counts = new Map(entries(r?.counts).filter(([id, n]) => id && Number.isFinite(n) && n >= 0));
            const threshold = Number.isFinite(r?.threshold) && r.threshold > 0 ? r.threshold : null;
            return { counts, threshold, roll: r?.roll || {}, label: String(r?.label || "Round " + (i + 1)) };
        });
        const winner = idOf(data.winner), player = idOf(data.player);
        const ids = new Set(rounds.flatMap(r => Array.from(r.counts.keys())));
        const candidates = Array.from(ids, id => {
            const values = rounds.map(r => r.counts.get(id) || 0);
            return { id, label: name(id), values, peak: Math.max(...values), final: values.at(-1) };
        }).filter(c => c.peak > 0).sort((a, b) => Number(b.id === winner) - Number(a.id === winner) ||
            b.peak - a.peak || b.final - a.final || a.label.localeCompare(b.label));
        candidates.forEach((c, i) => { c.colour = colours[i] || "hsl(" + (i * 137 % 360) + " 56% 71%)"; });
        return { name, rounds, winner, player, candidates };
    }

    function el(tag, cls, text) {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text !== undefined) node.textContent = text;
        return node;
    }
    function add(parent, tag, cls, text) {
        return parent.appendChild(el(tag, cls, text));
    }
    function svg(parent, tag, attrs) {
        const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
        for (const [key, value] of entries(attrs)) node.setAttribute(key, value);
        return parent.appendChild(node);
    }
    function button(parent, text, cls) {
        const node = add(parent, "button", cls, text);
        node.type = "button";
        return node;
    }
    function disclosure(parent, title) {
        const box = add(parent, "details", "eoa-fold");
        add(box, "summary", "", title);
        return box;
    }
    function report(parent, title, lines) {
        const rows = list(lines).filter(line => typeof line === "string" && line.trim());
        if (!rows.length) return;
        const card = add(parent, "section", "eoa-report");
        add(card, "h4", "", title);
        const show = (where, items) => {
            const ul = add(where, "ul", "");
            for (const item of items) add(ul, "li", "", item);
        };
        show(card, rows.slice(0, 5));
        if (rows.length > 5) show(disclosure(card, "Show the remaining " + (rows.length - 5)), rows.slice(5));
    }

    function drawChart(box, book, shown, selected, index) {
        const { rounds } = book;
        const top = Math.max(...book.candidates.map(c => c.peak), ...rounds.map(r => r.threshold || 0), 1);
        box.replaceChildren();
        const area = add(box, "div", "eoa-plot");
        area.setAttribute("role", "img");
        area.setAttribute("aria-label", "Votes by round. " + selected.label + " received " +
            selected.values.join(", ") + ". The full figures follow the chart.");
        const end = rounds.length - 1;
        const x = i => end ? i * 1000 / end : 500;
        const y = value => 200 * (1 - value / top);
        for (const n of new Set([0, Math.round(top / 2), top])) {
            const rule = add(area, "div", "eoa-grid");
            rule.style.top = y(n) / 2 + "%";
            add(rule, "span", "", n);
        }
        const graph = svg(area, "svg", { viewBox: "0 0 1000 200", preserveAspectRatio: "none", "aria-hidden": "true" });
        const stroke = (d, colour, width, dash = "none") => svg(graph, "path", {
            d, fill: "none", stroke: colour, "stroke-width": width, "stroke-linejoin": "round",
            "stroke-dasharray": dash, "vector-effect": "non-scaling-stroke"
        });
        // Each threshold applies only to its round. Leave a gap if there is no numeric rule.
        let path = "";
        rounds.forEach((r, i) => {
            if (!r.threshold) return;
            const start = i ? (x(i - 1) + x(i)) / 2 : 0;
            const finish = i < end ? (x(i + 1) + x(i)) / 2 : 1000;
            path += (i && rounds[i - 1].threshold ? "L" : "M") + start + " " + y(r.threshold) + "H" + finish;
        });
        if (path) stroke(path, "#d2c8b4", 1.4, "5 4");
        const cursor = add(area, "div", "eoa-cursor");
        cursor.style.left = x(index) / 10 + "%";
        for (const c of [...shown.filter(c => c !== selected), selected]) {
            const active = c === selected;
            if (end) {
                const points = c.values.map((n, i) => x(i) + "," + y(n)).join(" L");
                const line = stroke("M" + points, c.colour, active ? 3 : 1.8);
                line.setAttribute("opacity", active ? "1" : shown.length > 6 ? ".48" : ".78");
            } else {
                // Use separate bars when there is only one recorded scrutiny.
                const pos = shown.indexOf(c), step = 1000 / shown.length;
                svg(graph, "rect", { x: (pos + .18) * step, y: y(c.final), width: step * .64,
                    height: 200 - y(c.final), fill: c.colour, opacity: active ? "1" : ".68" });
            }
        }
        if (end) {
            const dot = add(area, "div", "eoa-dot");
            dot.style.left = x(index) / 10 + "%";
            dot.style.top = y(selected.values[index]) / 2 + "%";
            dot.style.background = selected.colour;
        } else cursor.remove();
        const tick = Math.ceil(rounds.length / 6);
        for (let i = 0; i <= end; i++) {
            if (i !== end && (i % tick || end - i < tick / 2)) continue;
            const label = add(area, "span", "eoa-tick", end ? i + 1 : "Single count");
            label.style.left = x(i) / 10 + "%";
        }
    }

    function figures(parent, book) {
        const fold = disclosure(parent, "Full count by round");
        const scroll = add(fold, "div", "eoa-scroll");
        scroll.tabIndex = 0;
        const table = add(scroll, "table", "");
        table.setAttribute("aria-label", "Recorded votes and thresholds");
        const header = add(add(table, "thead", ""), "tr", "");
        for (const label of ["Round", "Needed", ...book.candidates.map(c => c.label)]) {
            add(header, "th", "", label).scope = "col";
        }
        const body = add(table, "tbody", "");
        book.rounds.forEach((round, i) => {
            const row = add(body, "tr", "");
            add(row, "th", "", round.label).scope = "row";
            add(row, "td", "", round.threshold ?? "—");
            for (const c of book.candidates) add(row, "td", "", c.values[i]);
        });
    }

    function destinations(rows, key, name) {
        const groups = new Map();
        for (const row of rows) {
            const value = row[key];
            const label = !value.length ? "No name" : row.multi ? (key === "to" ? "Name removed" : "Name added") : name(value[0]);
            groups.set(label, (groups.get(label) || 0) + 1);
        }
        return [...groups].sort((a, b) => b[1] - a[1]);
    }

    // Fan out a single earlier group. Distinguish people missing from a roll from abstentions.
    function drawFan(parent, count, result, name) {
        const groups = [];
        if (result.stayed.length) groups.push(["Stayed", result.stayed.length, "#91cbaa"]);
        const out = destinations(result.left, "to", name);
        for (const [label, size] of out.slice(0, 4)) groups.push([label, size, "#d69281"]);
        if (out.length > 4) groups.push(["Other destinations", out.slice(4).reduce((n, pair) => n + pair[1], 0), "#d69281"]);
        if (result.missing.length) groups.push(["No later record", result.missing.length, "#aaa598"]);
        if (!groups.length) return;
        const fan = add(parent, "div", "eoa-fan");
        const start = add(fan, "div", "eoa-source");
        add(start, "strong", "", count);
        add(start, "span", "", count === 1 ? "earlier voter" : "earlier voters");
        const ribbons = svg(fan, "svg", { viewBox: "0 0 100 100", preserveAspectRatio: "none", "aria-hidden": "true" });
        const labels = add(fan, "div", "eoa-labels");
        const unit = 100 / groups.length;
        let edge = 20;
        groups.forEach(([label, size, colour], i) => {
            const thickness = 60 * size / count;
            const centre = (i + .5) * unit;
            const half = Math.min(.32 * unit, Math.max(1, thickness / 2));
            const top = centre - half, bottom = centre + half;
            const d = "M0 " + edge + " C42 " + edge + " 58 " + top + " 100 " + top +
                " V" + bottom + " C58 " + bottom + " 42 " + (edge + thickness) + " 0 " + (edge + thickness) + " Z";
            svg(ribbons, "path", { d, fill: colour, opacity: ".72" });
            edge += thickness;
            const row = add(labels, "div", "");
            add(row, "b", "", size).style.color = colour;
            add(row, "span", "", label);
        });
    }

    function voterDetails(parent, title, rows, name) {
        if (!rows.length) return;
        const box = disclosure(parent, title + " · " + rows.length);
        const ul = add(box, "ul", "");
        const ballot = values => !values ? "No record" : values.length ? values.map(name).join(", ") : "Blank";
        for (const { voter, from, to } of rows) {
            const row = add(ul, "li", "");
            add(row, "strong", "", name(voter));
            add(row, "span", "", " · " + ballot(from) + " → " + ballot(to));
        }
    }

    function flow(parent, book, selected, index) {
        parent.replaceChildren();
        if (!index) return;
        const from = book.rounds[index - 1], to = book.rounds[index];
        const name = book.name;
        add(parent, "h4", "", "Where the votes went");
        add(parent, "p", "eoa-muted", from.label + " → " + to.label + " · " + selected.label);
        if (!entries(from.roll).length || !entries(to.roll).length) {
            add(parent, "p", "", "The totals survive, but there are no individual papers to compare here.");
            return;
        }
        const result = compareRolls(from.roll, to.roll, selected.id);
        const previous = result.stayed.length + result.left.length + result.missing.length;
        const current = result.stayed.length + result.joined.length + result.newlyListed.length;
        drawFan(parent, previous, result, name);
        if (!previous) add(parent, "p", "", "No earlier paper on record named " + selected.label + ".");
        if (result.joined.length) {
            const sources = destinations(result.joined.filter(row=>!row.multi), "from", name).map(([label, n]) => label + " (" + n + ")");
            const additions = result.joined.filter(row=>row.multi).length;
            const notes = [sources.length ? "Previously backed " + sources.join(", ") : "",
                additions ? additions + " on multiple-name papers" : ""].filter(Boolean);
            add(parent, "p", "eoa-arrivals", votes(result.joined.length) + " gained · " + notes.join(" · "));
        }
        if (result.multiple) add(parent, "p", "eoa-muted", "Some papers carry several names. Their additions and withdrawals are counted separately.");
        if (result.newlyListed.length || result.missing.length || previous !== selected.values[index - 1] || current !== selected.values[index]) {
            add(parent, "p", "eoa-muted", "These figures follow the named papers only. A missing entry tells us nothing about a change of vote.");
        }
        voterDetails(parent, "No longer named him", result.left, name);
        voterDetails(parent, "Added his name", result.joined, name);
        voterDetails(parent, "Kept his name", result.stayed, name);
        voterDetails(parent, "Only on the earlier roll", result.missing, name);
        voterDetails(parent, "Only on the later roll", result.newlyListed, name);
    }

    function charts(parent, book) {
        const { candidates, rounds, player, winner } = book;
        const leaders = candidates.filter((c, i) => i < 5 || c.id === player);
        let selected = candidates[0], all = false, index = rounds.length - 1;
        const top = add(parent, "div", "eoa-heading");
        add(top, "h3", "", rounds.length > 1 ? "The vote by round" : "The recorded vote");
        const toggle = candidates.length > leaders.length ? button(top, "All candidates", "eoa-switch") : null;
        const chart = add(parent, "div", "eoa-graph");
        const controls = add(parent, "div", "eoa-controls");
        let picker;
        if (rounds.length > 1) {
            const label = add(controls, "label", "", "Round ");
            picker = add(label, "select", "");
            rounds.forEach((r, i) => { add(picker, "option", "", r.label).value = i; });
            picker.value = index;
            picker.onchange = () => { index = Number(picker.value); update(); };
        } else add(controls, "span", "", rounds[0].label);
        const threshold = add(controls, "span", "eoa-rule");
        const current = add(parent, "p", "eoa-current");
        current.setAttribute("aria-live", "polite");
        const playerVote = add(parent, "p", "eoa-copy");
        const legend = add(parent, "div", "eoa-legend");
        const destination = add(parent, "section", "eoa-flow");
        const buttons = new Map();
        function update() {
            const shown = all ? candidates : leaders;
            const ith = selected.values[index];
            const delta = index ? ith - selected.values[index - 1] : 0;
            threshold.textContent = rounds[index].threshold ? rounds[index].threshold + " needed" : "";
            current.textContent = selected.label + " · " + votes(ith) + (index ? " (" + (delta > 0 ? "+" : "") + delta + ")" : "");
            const roll = rounds[index].roll;
            const mine = player && own(roll, player) ? paper(roll[player]) : null;
            playerVote.textContent = (mine ? "You named " + (mine.map(book.name).join(", ") || "no one") + ". " : "") +
                (rounds.length > 1 ? "Choose a name to trace its support." : "");
            if (toggle) {
                toggle.setAttribute("aria-pressed", all);
                toggle.textContent = all ? "Leading names" : "All candidates (" + candidates.length + ")";
            }
            drawChart(chart, book, shown, selected, index);
            for (const [c, pair] of buttons) {
                pair.btn.hidden = !all && !leaders.includes(c);
                pair.btn.setAttribute("aria-pressed", c === selected);
                pair.n.textContent = c.values[index];
            }
            flow(destination, book, selected, index);
        }
        if (toggle) toggle.onclick = () => {
            all = !all;
            if (!all && !leaders.includes(selected)) selected = leaders[0];
            legend.scrollTop = 0;
            update();
        };
        for (const c of candidates) {
            const btn = button(legend, "", "eoa-name");
            add(btn, "i", "").style.background = c.colour;
            const text = add(btn, "span", "", c.label);
            if (c.id === winner || c.id === player) add(text, "small", "", (c.id === player ? " You" : "") + (c.id === winner ? " Elected" : ""));
            const n = add(btn, "b", "");
            buttons.set(c, {btn, n});
            btn.onclick = () => { selected = c; update(); };
        }
        figures(parent, book);
        update();
    }

    function mount(container, data = {}) {
        const book = model(data);
        const root = el("section", "eo-analysis");
        root.setAttribute("aria-label", "Election report");
        if (book.candidates.length) charts(root, book);
        report(root, "Your decisions", data.decisions);
        report(root, "Promises", data.promises);
        if (typeof data.historical === "string" && data.historical.trim()) {
            const history = add(root, "section", "eoa-history");
            add(history, "h4", "", "What happened in " + String(data.year || "the election"));
            add(history, "p", "", data.historical);
        }
        const previous = Array.from(container.children).find(node => node.classList.contains("eo-analysis"));
        if (previous) previous.remove();
        if (root.children.length) container.appendChild(root);
        return root;
    }

    if (typeof window !== "undefined") window.EOAnalysis = { mount };
    if (typeof module !== "undefined" && module.exports) module.exports = { mount, compareRolls, model };
})();
