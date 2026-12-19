# Extra Omnes

Play thirteen historical papal elections in your browser. Start with [1492 as Oliviero Carafa](https://kieranmrhunt.github.io/extra-omnes/1492.html?player=carafa) and see if you can beat Borgia without buying a vote. Or [take Borgia’s side](https://kieranmrhunt.github.io/extra-omnes/borgia.html) and follow his career from 1458 to 1492. Then pick up the pieces in [the two conclaves of 1503](https://kieranmrhunt.github.io/extra-omnes/1503.html).

[Play the series](https://kieranmrhunt.github.io/extra-omnes/) · [Replay guide, historical sources and save notes](UPDATES.md)

Have ten minutes? [Take Borgia’s seat](https://kieranmrhunt.github.io/extra-omnes/accession-1458.html?moment=1) just as the written vote is announced. Or [join Basil Hume at Sunday supper](https://kieranmrhunt.github.io/extra-omnes/october-1978.html?moment=1) with nine votes and a day to change the College’s mind. There are [eight short challenges](docs/turning-points.md), each with its own aim and a chance to replay the decision.

[What if…](https://kieranmrhunt.github.io/extra-omnes/sandbox.html) lets you watch individual elections or repeat a batch with one change. Try sending Mendoza to Rome in 1492. He was archbishop of Toledo and [one of the absentees](https://www.csun.edu/~hcfll004/SV1492.html).

[Can an outsider win?](docs/open-elections.md) · [Sources and experiments](docs/experiments.md) · [The Borgia household](docs/borgia.md) · [Role ratings](docs/role-ratings.md) · [Rome in 1503](docs/1503.md) · [The modern elections](docs/modern-elections.md)

## Variant Status

The [Borgia campaign](borgia.html) is complete. Its five short chapters include three elections unique to the campaign, in 1464, 1471 and 1484. The thirteen elections below can be played separately. September and October 1503 share a page.

- `1492.html` — complete.
- `in-nomine-domini-1061.html` — beta.
- `viterbo-1268.html` — beta.
- `april-1378.html` — complete.
- `constance-1417.html` — complete.
- `accession-1458.html` — complete.
- `1503.html` — September and October complete.
- `carafa-winter-1559.html` — complete.
- `venice-1800.html` — beta.
- `1903.html` — complete.
- `october-1978.html` — complete.
- `may-2025.html` — beta.

## Local Use

Open `index.html` in a browser, or serve this directory with any static file server.

The five trails under **Through history** link related standalone elections. Each has its own save. For a continuous career, choose **Rodrigo Borgia**. You can play the short or full 1492 finale. Losing the chancery changes what you can offer Milan. Men elected pope in earlier chapters leave the College. Both endings let you take the household’s history into 1503.

**Set a challenge** fixes a role, a seed and an objective. Its link carries the starting conditions only. **Save & replay** keeps earlier positions in this browser. Replaying replaces the rest of the run, so you can try another approach without duplicating your result. The directory keeps the latest 300 results in **My elections**.

In 1492, **Replay this seed** brings you back to the selection screen with the same seed, cardinal and optional electors. A link such as `1492.html?player=borgia&seed=test&extra=mila` preselects that setup. Repeat `extra` to invite more than one absentee.

The original eleven editions retain their embedded engines. Keep `assets` alongside the pages for political memory, the campaign, 1503, the observer, charts, common controls and illustrations. The observer loads the selected election in a frame, so use the hosted game or a local static server for experiments. For a shared record between pages, serve the directory on a single origin. Browser storage for local files varies. There’s no account or server-side save. The directory uses local storage for results and the campaign, IndexedDB for the larger checkpoints and session storage to revisit a decision. The games retain their original save controls.

## Regression Harness

The project-level harness is in `tests/harness.js`. It loads the same embedded engines used by the browser, exercises each page's UI bootstrap against a minimal DOM, and runs every variant in an isolated, time-limited worker. Use Node 22 to match CI.

Run the quick checks with Node 22. These include the two-seed engine pass, the separate 1458 suite, saved-game and decision tests, and a two-way check of the portrait ledger.

```bash
npm test
```

Run `npm run test:outsiders` to replay an Open win for every selectable seat, plus the two fixed campaigns. The [playtest notes](docs/open-elections.md) include near misses and samples on consecutive seeds. Weekly and manual runs include the full set. A shorter selection runs on every push.

Run `npm run test:drama` to follow leads, reversals and close finishes in 1,260 Open campaigns and a further 120 games in May 2025. The [test notes](docs/turning-points.md#what-happened-in-play) explain the choices in each sample.

Run `npm run test:balance` to compare three approaches to October 1978 over the same 20 seeds. Villot always votes for Benelli. He either passes, tries to promote Benelli three times or canvasses different groups across the first two scrutinies. `npm test` includes a shorter version.

Run representative-player soak tests before publishing engine or balance changes:

```bash
node tests/harness.js --seeds=20
```

Use every playable cardinal for a much slower one-seed compatibility pass:

```bash
node tests/harness.js --seeds=1 --full --timeout-ms=1800000
```

`--seeds=N` uses the three representative players for each game unless combined with `--quick` or `--full`. `--timeout-ms=N` is a per-variant worker timeout. Unknown, contradictory, missing-value, and malformed options are rejected rather than silently ignored.

The harness fails on:

- missing or duplicate cardinal IDs;
- missing configured players or engine exports;
- runtime errors, timeouts, deadlocks, or non-deterministic runs;
- self-votes, unknown names, duplicate approvals, excess names, duplicate voters, illegal or repeated accessions, or tally/roll disagreement;
- thresholds that do not match the variant's historical rule;
- a correction pass changing the player's submitted ballot;
- Viterbo blank-ballot or accessus validation regressions;
- Herzan voting before arrival;
- missing navigation, reduced-motion, live-status, or key historical anchors.

The report also prints winner distributions and ballot-count summaries. Threshold policy is variant-specific: October 1978 uses the two-thirds-plus-one rule in Paul VI's *Romano Pontifici Eligendo*. The minimal-DOM bootstrap and presentation-RNG probes catch common integration errors, but they do not replace a final play-through in a current browser.

The Chromium suite checks the eleven original selection screens, challenge links and saved positions. It plays both campaign endings and the two 1503 elections, checks all thirteen observer entries, compares earlier papers after a replay in 1417, 1903 and 2025, and checks keyboard focus, the historical trails and several desktop and mobile layouts.

```bash
npm ci
npx playwright install chromium
npm run test:browser
```

The regression workflow defines quick and Chromium checks for pushes and pull requests. Weekly and manual runs also exercise every playable character and run the twenty-seed sample. Check [GitHub Actions](https://github.com/kieranmrhunt/extra-omnes/actions) for the status of a particular revision.

Carafa Winter can end without a pope. The harness reports those seeds separately. It requires all twelve valid rolls and a recorded final acclamation below the majority. An early stop still fails.

For targeted tests of one edition, run a command such as `node tests/regressions.js 1417`. The test callbacks use the real game scripts and a simulated DOM. Run the Chromium suite separately to check layout and keyboard behaviour.

## Replaying a game

The seed controls the starting conditions and the random draws during play. Opening a dossier, filtering the list of electors or resizing the window must leave the next vote unchanged.

For any variant with a headless API, repeated calls with the same seed and action path should produce byte-identical ballot histories.

## Choosing a role

The stars estimate the work involved in achieving your personal aim on **Cardinal**. One star is forgiving, five very hard. Your prospects of election appear separately. Try Gibbons and Rampolla in 1903, then switch to Open and see how the task changes for Gotti. The [guide to the ratings](docs/role-ratings.md) explains which outcomes the tests count and how to rerun them.

## Cross-Variant Scoring

Use the **Series score** out of 100 to compare elections. Some games already award points out of 100. Others convert your result according to the role you played. You can score highly as a kingmaker even if you never come close to being elected.

The **role points** underneath explain how you did in this particular election. A promise carries different weight in 1268 and 1492, so those figures don’t compare directly. The conversion has no effect on the votes.

## Historical sources

The notes in each game distinguish the surviving records from our estimates of alliances and private votes. They also explain which events follow the historical timetable and where you can change the outcome.

### Sources by election

- **Directory artwork:** Semeghini Defendi, *Il Conclave del 1878: La sala dello scrutinio nella Cappella Sistina*, first published in *L'Illustrazione Italiana* in March 1878; public domain via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Il_Conclave_del_1878._La_sala_dello_scrutinio_nella_Cappella_Sistina_(xilografia).jpg). The deployed WebP is resized and compressed from the archival scan.
- **1061–64:** Nicholas II's *In nomine Domini*; Peter Damian's letters and *Disceptatio synodalis*; Benzo of Alba, Bonizo of Sutri, Berthold of Reichenau and the Roman annals, read as partisan accounts; Hans-Walter Klewitz and Rudolf Hüls for the reconstructed cardinal-bishop roster; modern studies by Tilmann Schmidt and later scholarship on the Roman reform group. The decree gives the cardinal-bishops the initiative, then calls in the cardinal clerics and retains the assent of the remaining clergy and Roman people. No individual attendance or voting roll survives. The game therefore labels the six names, all private positions, the four-person readiness rule and each support estimate as reconstruction or model, while fixing the securely dated historical course in its historical mode.
- **1492**. Compare the [surviving counts and the Florentine reports](https://www.csun.edu/~hcfll004/SV1492.html) with [Katharine Fellows on Borgia’s career](https://ora.ox.ac.uk/objects/uuid:5c8b67df-2fea-4104-baae-c3fbf5adb096). The game draws on Pastor and the cardinal biographies for stories of bargains. Prices and private conversations are speculative.
- **1503**. [The two chapters](docs/1503.md) follow Burchard’s lists, surviving accounts of the scrutinies and contemporary diplomatic correspondence.
- **1268–71:** J. P. Adams, *Sede Vacante 1268–1271*; Richard Sternfeld; Cristofori; Burkle-Young. The page itself labels documented events, modelled tallies and later legends separately.
- **1559:** Salvador Miranda's conclave roster; Ludwig von Pastor; Kenneth Setton, *The Papacy and the Levant*; surviving diplomatic and conclave narratives. The exact ordinary ballot rolls are modelled, while the documented acclamation and confirmatory scrutiny anchor the ending.
- **1799–1800:** J. P. Adams, *Sede Vacante 1799–1800*; Ercole Consalvi's *Mémoires*; R. Obechea on Lorenzana and the Venice conclave. Game rounds represent documented shifts rather than claiming to reproduce every lost ballot.
- **1903:** J. P. Adams, *Sede Vacante 1903*; François-Désiré Mathieu's contemporary account; detailed 1903 conclave rosters and scholarship on the Austro-Hungarian veto. Historical aggregate tallies anchor the pressure model while individual rolls remain simulated.
- **October 1978:** Paul VI's *Romano Pontifici Eligendo*; official Vatican biographies; contemporary and retrospective conclave accounts. Historical ballot papers remain secret: every displayed vote is exact model output, not a claimed reconstruction.
- **May 2025:** John Paul II's *Universi Dominici gregis* as subsequently amended; Holy See Press Office bulletins for the twelve general congregations; Vatican News chronology; Gerard O'Connell and Elisabetta Piqué, *The Election of Pope Leo XIV* (2026); contemporary reporting. The roster and public chronology are documented, candidate leanings are inferred, and every tally and voter-by-voter roll is deterministic model output. The reported 134-paper mishap is represented as void and unread rather than assigned an invented count.
- **1417:** J. P. Adams, *Sede Vacante 1417*, built on Cardinal Fillastre's conclave daybook (ap. Heinrich Finke, *Acta Concilii Constanciensis* ii); Ulrich Richental's chronicle for the city; Walsingham (used with caution) for the English deputation; Zurita for Aragon and Peñíscola; Eubel, *Hierarchia Catholica* i, and catholic-hierarchy.org for the College. The six-college rule, the roster of fifty-three, the second scrutiny's per-college counts and the "accedimus nos duo" accession are documented; the first scrutiny's exact distribution is modelled within Fillastre's stated constraints, and Beaufort of Winchester appears only as the rumour he historically was. The variant's election test is composite — two-thirds of the cardinals *and* of each of the five nations in the same scrutiny — so its ballot records carry per-college tallies rather than a single integer threshold, and the harness checks the six locks directly.
- **1458:** Pius II's *Commentarii rerum memorabilium*, Book I, read as a vivid but interested account by the eventual winner; J. P. Adams' [*Sede Vacante 1458*](https://www.csun.edu/~hcfll004/SV1458.html) and [electoral-capitulations dossier](https://www.csun.edu/~hcfll004/1458_Electoral_Capitulations.html). Documented anchors include the eighteen electors and twelve-vote threshold, the 9–6 second scrutiny, and the public accessions of Borgia, Tebaldi and Colonna that elected Piccolomini. Per-voter papers where the sources preserve only totals, private conversations, counterfactual ballots and most promises are explicitly modelled.
- **April 1378:** J. P. Adams' [*Sede Vacante 1378*](https://www.csun.edu/~hcfll004/SV1378.html), which assembles the sworn depositions and instruments later gathered for the Castilian and Aragonese inquests; Baluzius, *Vitae paparum Avenionensium*; Louis Gayet, *Le grand schisme d'Occident*; the scrutiny figures as reported by Thomas of Acerno; Daniel Williman's [modern study of the twin elections](https://www.cambridge.org/core/journals/journal-of-ecclesiastical-history/article/abs/schism-within-the-curia-the-twin-papal-elections-of-1378/2C24B6A444EFDFFFEFC3B4A0692BB772); and the cardinals' August declaration in the [Fordham Medieval Sourcebook](https://sourcebooks.web.fordham.edu/source/grtschism1.asp). Documented and scripted: the roster of sixteen (eleven French, including five Limousins; four Italians; and Pedro de Luna of Aragon), the crowd's chant and the bells rung *ad martellum*, the intrusion of the city officials on the first night, the dawn ultimatum, the single recorded scrutiny of 8 April (fourteen voices for Prignano, Corsini's for Tebaldeschi, Orsini's withheld "until he should be at liberty"), the concealment behind a summons of six prelates, the break-in, Tebaldeschi's false enthronement under protest, the dispersal, the Anagni Declaratio, and Fondi. Only that first scrutiny's figures survive; all later ballots are model output, and Noellet's remark that only "three or four" voices were freely given is carried through the election-integrity mechanic rather than by rewriting the tally. Urbanist and Clementine witnesses differ sharply on the degree of coercion, while later scholarship disputes how their retrospective claims should be weighed; the game turns that unresolved argument into a system rather than presenting a verdict. Because the 1378 winner was not a cardinal, this variant is also why the harness's ballot-integrity check distinguishes voters (the elector roster) from eligible candidates (electors plus each variant's declared `OUTSIDERS`).

Each game should continue to distinguish roster facts, documented chronology, inferred relationships, procedural rules, gameplay abstractions and deliberately scripted historical pressure in its rules/source note.

## Adding or Refactoring a Variant

Keep the deployable HTML single-file if useful, but preserve these internal sections:

- cardinal data;
- historical state and scripted events;
- pure engine functions;
- AI/utility functions;
- UI/rendering;
- persistence;
- test exports.

Rendering code must read state only. It must not mutate the engine or consume random numbers.
