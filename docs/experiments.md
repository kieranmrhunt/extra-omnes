# What if… · A guide to the experiments

[Open the observer](https://kieranmrhunt.github.io/extra-omnes/sandbox.html). Each entry runs the corresponding election engine in a separate page. The observer cannot spend your campaign money, add a result to your record or replace a checkpoint.

## Try it with Milan

1. Select 1492, seed `vespers`, and run 100 elections. Leave the College as it stands.
2. Set Milan’s pressure to **None**. Run another hundred without changing the seed.
3. Inspect a changed result. Read each count in turn, or go straight to the end and choose a name on the chart.
4. Restore the usual conditions. Now invite Mendoza. Notice the size of the electorate on the first count. Try again with two men too ill to vote.

Batch positions use the seed itself, then that seed followed by `-2`, `-3`, and so on. The comparison uses the last complete batch of equal size and starting seed for that election. A new decision can change how many random numbers the engine draws. Two runs that start together can diverge completely by the second paper. A percentage here describes this particular model, set of choices and sample of seeds.

To try the last draw yourself, select run 100, choose **Inspect**, then **Play this draw**. With the seed above the election opens on `vespers-100`. The observer reserves room for the number, even with an 80-character seed. The link carries the conditions of that draw. Your own choices can change the result.

**Watch one** uses the first draw. **Play** takes you to the same opening conditions. Your seat and difficulty apply when you play. Computer observers use the ordinary difficulty. In 1378, 1417, 1458 and 1559 the computer also makes the decisions reserved for de Luna, Colonna, Mella and Medici respectively. In 1061 it pursues Anselm’s claim. The late medieval games that can run without a player leave every seat to its normal elector.

## What the controls change

* **Standing** gives candidates of the chosen group an advantage or disadvantage in the preferences of undecided voters. It does not let them vote for themselves or lower the majority.
* **Pressure** changes the pull of an outside interest over its clients. In Rome in 1378 it changes the opening anger of the crowd and the fear inside. Turning down Milan in 1492 leaves Sforza free to bargain for himself.
* **Historical** and **Open** follow the individual edition’s rules. A reconstructed early division, a scheduled intervention or the terms of a committee can constrain play. In the later games the historical pull can also be weakened or strengthened. [The modern notes](modern-elections.md) describe each model.
* **Attendance** appears where the engine can change a roll and recalculate the threshold. A disputed right to vote in 1268 differs from a known absentee arriving in 1492. A missed first count is an invented interruption. Existing rules for illness, later arrivals and deaths continue to apply.
* **Difficulty** changes the reception you get. Historian gives more information. Machiavellian leaves you to judge some of the risks. The stars on a seat estimate the effort of its personal aim. The [1503 elections](1503.md#choosing-a-household) let you change that aim by keeping the papers secret.

From 1268 to 1559 the shared **Favours** book appears in the six original games. Give a man your word at the cost of a place on your next vote. He will judge you on the first division. A public accession cannot rescue an earlier omission. Each kept undertaking earns a favour, which can improve a candidate’s chances with that voter. You may make one new undertaking or request per scrutiny. If the game ends first, the promise lapses.

The figures for regard, trust, debt, fear and prospects are game estimates. They combine the edition’s relationships, public counts and your record of keeping or breaking promises. They are deliberately distinct. A man who likes you may dread your election. Credentials, signatures, prices, illness and the ability to collect a debt in a particular round are devices for play. A [Borgia career](borgia.md) carries more of this history from one election to another.

## Reading the evidence

| Election | Evidence and judgement |
| --- | --- |
| 1061 | The [two versions of Nicholas II’s decree](https://avalon.law.yale.edu/medieval/papalel.asp) differ over who should act first and the part of the imperial court. The observer reports whether the claim survived. There is no invented series of two-thirds ballots. |
| 1268–71 | The [Viterbo documents and chronicles](https://www.csun.edu/~hcfll004/SV1268.html) give the six-man compromise a firmer basis than any long series of intermediate counts. Even the lists of the six differ. The game compresses the vacancy. |
| April 1378 | [Testimony collected after the election](https://www.csun.edu/~hcfll004/SV1378.html) allows different readings of the threat outside. Compare the [cardinals’ own declaration](https://sourcebooks.fordham.edu/source/grtschism1.asp). Their later case depended on showing that they had lacked freedom in April. |
| 1417 | In the [settlement at Constance](https://www.csun.edu/~hcfll004/SV1417.html) the five national deputations and the cardinals each had to consent. Open a candidate’s breakdown to see where a large total still fell short. |
| 1458 | Piccolomini tells the story of the decisive accession in [his account of the election](https://www.csun.edu/~hcfll004/SV1458.html). He had good reason to give it a dramatic ending. The [electoral capitulation](https://www.csun.edu/~hcfll004/1458_Electoral_Capitulations.html) gives the bargaining a more formal setting. |
| 1492 | [Adams’s tables](https://www.csun.edu/~hcfll004/SV1492.html) reproduce three surviving sets of names. Individual papers could contain more than the game’s three. Sforza supported both Carafa and Borgia. [Treccani](https://www.treccani.it/enciclopedia/ascanio-maria-sforza/) confirms the appointment that followed. [Katharine Fellows](https://ora.ox.ac.uk/objects/uuid:5c8b67df-2fea-4104-baae-c3fbf5adb096) examines the politics behind the stories of bribery. A later grant cannot by itself establish what the recipient had promised. |
| Both elections of 1503 | [The two rosters, papers and diplomatic reports](1503.md) underpin September and October. The observer starts October after the death of Pius III. To carry a different result, your friends and your debts into October, play September yourself and continue. |
| 1559 | The [dispatches and instructions](https://www.csun.edu/~hcfll004/SV1559.html) explain why Philip II cared about the next pope’s attitude to Naples. Influence on individual electors is estimated. If the final attempt fails, the observer records a vacancy. |
| 1800–2025 | [Sources for the last four games](modern-elections.md) include biographies, memoirs, church legislation and contemporary reporting. The observer can show its own simulated papers. The private votes of living electors remain unknown. |

The observer groups the papers by the game’s affiliations. The six bodies in 1417 had legal standing. A nationality, patron or circle of acquaintance in the other elections is a much looser association. A multiple-name paper contributes to each of its candidates. A later public accession adds a name where the edition allows it.

## Checking a batch

`node tests/sandbox-browser.js` opens all thirteen entries. It repeats 100 draws in each 1503 election, using 64 characters for September and 80 for October, and opens the first and last play links. `node tests/1503.js` also compares the actual papers. With 80 copies of `x` as the starting seed in Open mode, each month produced 100 distinct sequences of papers. The same candidate can win many of those elections.
