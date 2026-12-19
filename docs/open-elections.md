# Can an outsider win?

At Constance, Jean des Bertrands can finish with 48 votes and lose. He can also win with 48. On `guest-3`, try asking for an English seconder before approaching the cardinals. Then try leaving England out. The election requires six separate majorities.

At the other end of the series, try spending two weeks in Rome getting people to listen to Timothy Dolan. On `aula-267`, his name goes from no votes to 85, four short of election. The fifth count gives him 111. In twenty other games the same decisions never got him past five.

## What the tests cover

Choose **Open** in the election settings, usually under **Game options**. In 1492 the election is always open. Historical pressure remains available in the other standalone elections. A vote in the game is a reconstruction. The quotations, documents and accounts cited in each election are the evidence for the historical circumstances.

The full regression run recorded a win for every one of **531 selectable seats**. A seat is one role in one election. The count includes six optional electors, the national delegates at Constance and the four households in each of the two vacancies of 1503. The same man can appear in more than one election. The fixed roles of Hildebrand and Borgia are checked separately.

| Election | Seats with a win | A decision to try |
| --- | ---: | --- |
| [Viterbo](early-outsiders.md) | 21 | Take the same terms to four rival parties. |
| [April 1378](early-outsiders.md) | 16 | Find two French witnesses to a Roman undertaking. |
| [Constance](early-outsiders.md) | 53 | Watch which bench still lacks a majority. |
| [1458](renaissance-outsiders.md) | 18 | Let an Italian and a foreign cardinal put your name forward. |
| [1492](renaissance-outsiders.md) | 27 | Publish a witnessed undertaking before the first scrutiny. |
| [September and October 1503](1503.md) | 8 | Bring different households into an agreement and decide what to do with their petition in office. |
| [1559](renaissance-outsiders.md) | 47 | Win three signatures, then spend the remaining time on the benches still in doubt. |
| [Venice](modern-elections.md) | 35 | Consider who can bring a second party with him. |
| [1903](modern-elections.md) | 62 | Find a fresh audience after a public appeal. |
| [October 1978](modern-elections.md) | 111 | Change Hume’s supper table on `outsider-127` under Historical pressure. He can win with 76 or peak at 72. |
| [May 2025](modern-elections.md) | 133 | Get three people who disagree with each other to speak for you. |

Run `npm run test:outsiders` for the full list. The tests use game actions, the normal costs and the ordinary election procedures. They choose favourable seeds and sometimes use information a first-time player would have to discover. Some replace drawing the screen and choosing a name with direct calls to the same actions. They show what the engine permits. Browser tests separately check the controls, saves and replay. Changing the difficulty, attendance, event replies or even the order of visits can change an outcome.

## How much does luck matter?

These runs kept the plan fixed and changed the opening. They measure the success of one plan over a small sample. Other strategies may do better.

| Self-campaign in Open | Sforza | Grimani | Soderini | De’ Medici |
| --- | ---: | ---: | ---: | ---: |
| September 1503 | 13/30 | 8/30 | 4/30 | 3/30 |
| October 1503 | 20/30 | 11/30 | 11/30 | 7/30 |

The plan uses undertakings to the Curia, Spain and the Italian courts. It then asks other men for support. On the same 120 openings per month, the earlier version produced 110 wins in September and 120 in October. The revised version gave 28 and 49. Declining callers and skipping all private visits left every one of these bids short in both months. Run `node tests/autumn-outsiders.js --all` for the active plan on `choir-0` through `choir-29`.

In May 2025 the first twenty `choir` seeds gave Tagle nine wins, Radcliffe five, Brenes four, Sarah and Bychok two each, and Dolan none. Run `node tests/may-outsiders.js --study` to repeat those 120 elections. A [second test](turning-points.md#what-happened-in-play) uses private introductions instead.

### Replaying Dolan’s election

1. Choose **22 April**, **Open** and seed `aula-267`. Play Dolan.
2. Speak on peace and diplomacy. Seek out Parolin until he knows you well, then ask him to speak on that subject. Do the same with Eijk on liturgy and tradition and Tagle on social justice. Eijk and Dolan received their red hats on the same day. Fill gaps outside the hall at the coffee bar.
3. Use the remaining meetings to speak on your own topics while the chair still allows it. Give an interview when offered. Otherwise keep silence if ambition reaches two and work the coffee bar when it is lower. Leave optional questions alone.
4. Urge a vote on the first evening and write Radcliffe’s name on each paper. At the first dinner let Parolin speak. Leave the other meal actions unused. Accept if elected.
5. Play the same opening without asking Parolin to speak at dinner. Parolin wins instead. Dolan receives no votes on any of the four counts.

The [rules on canvassing](modern-elections.md#a-word-at-supper) matter here. You may discuss a colleague’s work. Nobody has promised to vote for you.
