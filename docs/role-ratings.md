# How hard is this role?

In [October 1978](../october-1978.html), Ratzinger and Hume both have a long way to go if they want to be pope. Ratzinger can achieve his aim by seeing a doctrinal ally elected. Hume has to win or withdraw in favour of the eventual winner. If he backs the wrong man, he cannot transfer his support a second time.

**Role** estimates how much work it takes to meet the aim on the ordinary Cardinal setting. Select a name to read the aim. In May 2025 everyone works towards the same grade, shown above the list. Hildebrand in 1061 and Rodrigo in the career game are fixed roles, so there is no list to rank.

| Stars | Guide | What to expect |
| --- | --- | --- |
| ★☆☆☆☆ | Forgiving | A likely result can satisfy the aim without much intervention. |
| ★★☆☆☆ | Manageable | You have several plausible routes or influential allies. |
| ★★★☆☆ | Moderate | You need to judge when to intervene or make a deal. |
| ★★★★☆ | Demanding | The timing is tight, the coalition awkward or a commitment hard to undo. |
| ★★★★★ | Very hard | You need several things to go your way or have to defeat a strong historical pressure. |

**Papacy** describes your opening prospects as a favourite, contender, outside chance or long shot. It draws on each game's assessment of candidates, historical pressures and likely compromise choices. A favourite can have a demanding aim. Borgia, for example, has a deadline in 1492.

**Game options** lets you change how receptive people are to your approaches. The stars keep Cardinal as their reference. Where Historical and Open change the task, the guide changes with them. Try Gotti in [1903](../1903.html). If he fails to win, he needs Rampolla defeated and either a religious elected or the College’s freedom at 60 or above. In Open it is easier to keep that freedom.

## How we checked

These are editorial estimates informed by scripted games. We have no first-time player success rates. There is no common pass mark for the thirteen elections. Some score a private objective directly, some give it partial credit within a wider score, and May 2025 awards points for affinity, influence and unity. Its ratings use the distance from likely compromise candidates, standing and sociability. They are particularly tentative for the shorter start.

Run `node tests/role-study.js 1458 5` to compare every regular seat in that election on seeds `ratings-0` to `ratings-4`. Replace 1458 with another roster year. The CSV reports elections, private aims met where the game has a yes or no test, mean series points where available, and the two guides. A blank is an unavailable measure. The built-in player follows each edition’s own script. Repeating a fixed historical ballot checks consistency but supplies no new evidence about voter behaviour.

* In Open play in 1458 both Piccolomini and d’Estouteville won all five of their runs. Their mean scores were 81 and 68. The latter needs more than the tiara to get a strong result.
* On the same five openings in 1492, Zeno met his aim five times and was elected once. Carafa failed to meet his aim in all five. It can be worth seeking allies even when the bankers like you.
* In 1378, an election under pressure and a split at the end can outweigh individual ambitions. Historical scores clustered closely in this test. The stars here depend more heavily on the choices available during the crisis.
* In 1978, the tighter test is to hold the vote constant and vary the canvassing. See [the matched runs for Venice, October 1978 and May 2025](modern-elections.md). For [the two 1503 elections](1503.md), run `node tests/1503.js` to check the four households and the effect of keeping or breaking promises.

The shared guide is in [roles.js](../assets/roles.js). The two 1503 games [rate the household](../assets/1503-game.js) using the month, attendance, ballot rules and election mode. Neither guide enters the calculation of a vote.
