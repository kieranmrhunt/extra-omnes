# Eight turning points

[Choose a position](https://kieranmrhunt.github.io/extra-omnes/#moments) or open **Game options** in the relevant election. You can read the situation before you commit. Starting replaces the current game for that election. The game plays the earlier decisions for you, keeping the papers, debts and conversations in the record. You can see the aim again in the save and replay menu.

| Where you come in | Your problem |
| --- | --- |
| [Viterbo, March 1271](https://kieranmrhunt.github.io/extra-omnes/viterbo-1268.html?moment=1) | Orsini has sat through sixteen fruitless scrutinies. How do you elect a man who is in Acre? |
| [Rome, April 1378](https://kieranmrhunt.github.io/extra-omnes/april-1378.html?moment=1) | Robert of Geneva has protested. Can he explain his conduct in the chapel to the men who might make him pope at Fondi? |
| [Rome, August 1458](https://kieranmrhunt.github.io/extra-omnes/accession-1458.html?moment=1) | You are the youngest man in the room. Stop the election of Piccolomini before three men stand up for him. |
| [Rome, Christmas 1559](https://kieranmrhunt.github.io/extra-omnes/carafa-winter-1559.html?moment=1) | Medici has given Carlo Carafa an assurance for his family. Get him to pardon the Romans too, then get him elected. |
| [Venice, December 1799](https://kieranmrhunt.github.io/extra-omnes/venice-1800.html?moment=1) | Six of Bellisomi’s sixteen supporters have deserted him. Can you win while the College waits for news from Vienna? |
| [Rome, August 1903](https://kieranmrhunt.github.io/extra-omnes/1903.html?moment=1) | As Puzyna, get Sarto twelve votes or more on the fourth scrutiny and see him elected. Do you read the Emperor’s instruction aloud? |
| [Rome, October 1978](https://kieranmrhunt.github.io/extra-omnes/october-1978.html?moment=1) | Hume has nine votes. He needs 75. Choose a supper table and decide what you would say if asked to serve. |
| [Rome, May 2025](https://kieranmrhunt.github.io/extra-omnes/may-2025.html?moment=1) | Get the favourite to agree to put Radcliffe’s question about safeguarding to his first consistory. Make sure he wins. |

These are playable reconstructions. The challenges set targets, including Sarto’s twelve, to give you a reason to intervene. There is a link to the evidence at the end of each. See the notes on [Mantua, Viterbo, Anagni and Constance](early-drama.md), [the Borgia and Carafa households](courts-drama.md) and [Venice, 1903 and October 1978](modern-drama.md) for the chronology, sources and invented choices.

## Who rose first in 1458?

On 19 August the written papers gave Piccolomini nine votes and d’Estouteville six. Twelve would elect. Waiting for the senior cardinals to speak would have seemed natural. In Piccolomini’s telling it was Rodrigo de Borja, the junior cardinal, who broke the silence. Tebaldi followed. Colonna supplied the decisive voice. The longer manuscript account even describes an attempt to restrain him.

[Adams sets out the count and compares the manuscripts](https://www.csun.edu/~hcfll004/SV1458.html). His identification of Rouen as the recipient of Borja’s written vote is tentative. The game takes it as the starting position. [The Oxford study of Borja’s vice-chancellorship](https://ora.ox.ac.uk/objects/uuid%3A5c8b67df-2fea-4104-baae-c3fbf5adb096) places these accounts alongside the bargaining for office. Piccolomini had his own reasons to describe his triumph as he did.

Try waiting, then replay and get up to leave. The possibility of breaking off the proceedings comes from the behaviour described on the previous day and the two men who rose after Borja spoke. Giving Borja that choice is an invention. If the accessions fail you may find yourself writing another paper.

## Who might have met before May 2025?

**Before Rome** in each elector’s dossier gives the date of his consistory and names fellow electors from the same occasion. The [Holy See’s register](https://press.vatican.va/content/salastampa/en/documentation/cardinali---statistiche/distribuzione-per-papa.html) changes as cardinals turn eighty or die. The game uses the College that entered on 7 May. For José Advincula we followed [his biography](https://press.vatican.va/content/salastampa/en/documentation/cardinali_biografie/cardinali_bio_advincula_jf.html), which gives 28 November 2020. For Robert Prevost see [the consistory of 30 September 2023](https://press.vatican.va/content/salastampa/en/bollettino/pubblico/2023/09/30/230930a.html).

Three lists supply more specific reasons to talk. They cover [appointments to the Dicastery for Bishops in July 2022](https://press.vatican.va/content/salastampa/en/bollettino/pubblico/2022/07/13/220713b.html), [the Council of Cardinals in March 2023](https://press.vatican.va/content/salastampa/en/bollettino/pubblico/2023/03/07/230307c.html) and [officers of the Synod in September 2024](https://press.vatican.va/content/salastampa/en/bollettino/pubblico/2024/09/16/240916g.html). They are snapshots. Common service gives two men a plausible opening for a conversation. It tells us little about how well they got on.

The first visitor in the full game is often someone you have a connection with. Later invitations bring you into contact with other regions and other priorities. There is a real choice between answering a visitor’s question and using the time to introduce him to someone. The public subjects draw on the Vatican briefings of [2 May](https://press.vatican.va/content/salastampa/en/comunicazioni/2025/05/02/250502a.html) and [6 May](https://press.vatican.va/content/salastampa/en/comunicazioni/2025/05/06/250506a.html). The four calls, views attributed to individuals, lunch at Santa Marta and effects on the secret ballot are all imagined.

## What happened in play

Run `npm run test:drama` from the repository root. The first study uses the same sixty consecutive seeds, `crossing-0` through `crossing-59`, for each role. Each script campaigns for the player in Open. In the table, a change counts only when a **sole** leader on the first count loses. The fourth column counts players who led alone before the last count and went on to lose. The last column counts winners who finished exactly on the quota.

| Campaign | Games | First leader lost | Player led, then lost | Elected on the quota |
| --- | ---: | ---: | ---: | ---: |
| September 1503 | 240 | 80 | 0 | 22 |
| October 1503, ordinary campaign | 240 | 0 | 0 | 25 |
| October 1503, seek a second name when possible | 240 | 31 | 0 | 19 |
| Venice | 180 | 170 | 33 | 8 |
| 1903 | 180 | 180 | 2 | 11 |
| October 1978 | 180 | 165 | 74 | 0 |

All 1,260 games ended in an election. The four 1503 households were Medici, Soderini, Sforza and Grimani. The other seats were Stuart, Bussi and Herzan in Venice, Gibbons, Puzyna and Mocenni in 1903, and Hume, Taofinu‘u and Ratzinger in 1978. The results are sensitive to the roles and strategies. In particular the 1903 script delivers the veto and presses the player’s case. The opening favourite lost every time in that sample.

* **October 1503.** The second list was available 67 times. It brought 35 wins from behind, four of them against joint leaders. On `crossing-4` Medici trails 10 to 11, asks Grimani and Carafa to put his case, honours the agreement and rises to 21, then 35. The historical election was over on 1 November. This extra contest is conjectural.
* **Venice.** On `crossing-24` Stuart’s votes went 0, 2, 23, 22, 22, 6. He had been one short. Chiaramonti won.
* **October 1978.** In a separate Historical test, [changing Hume’s table or his reply](modern-drama.md#rome-october-1978) produced 75, 73 or 81 votes on the sixth scrutiny. He needed 75.

The second study gives Radcliffe, Dolan, David, Puljić, Ambongo and Arborelius twenty consecutive starts each, `rest-0` through `rest-19`. Make introductions on the first and third calls, choose the frontier parish on the second and the audit on the fourth. Follow the diary when possible. Leave the remaining business alone. Urge an evening vote, write Radcliffe’s name (Tagle if playing Radcliffe) and let your friend speak if asked. In 120 games someone offered to speak 96 times. Seven ended with the player elected. On `rest-9` Radcliffe went from 11 to 59 to 107. Decline the offer and he loses.

[The Open tests for all 531 seats](open-elections.md) ask a different question. They search for a route to victory on a favourable draw. Neither sample tells us a human player’s chances or how a historical elector voted.
