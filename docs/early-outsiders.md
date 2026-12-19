# Four difficult elections in Open mode

These are counterfactual routes. The promises and the bishops’ objections are part of the game. The historical notes in each election give the evidence for what took place.

## Rome, 1061

Try having Hildebrand conduct his own election. At Mantua, who can vouch for the man who arranged the proceedings? Gather two sets of countersignatures and ask Peter Damian to write to the German bishops. The same preparation will help a different claimant, but Desiderius also needs someone outside the Norman camp who can speak for him. Write to Duke Godfrey.

## Viterbo, 1268

As Cocconato, open **Offer terms for your election**. Approach the friends of Charles and his opponents, then the Orsini. You have used your three actions. After the scrutiny, sleep. Approach the Annibaldi at the next opportunity.

Even an unsuccessful offer costs integrity and attracts blame. An agreement gives you a sponsor, and his fellow electors can still refuse you. On the right day you can scrape through with thirteen votes on the second count. If one party refuses, the ordinary business of the election continues.

## Rome, 1378

A French candidate has two problems. The crowd wants a Roman or an Italian, and the two French parties distrust one another. As Bertrand Lagier, admit the officials and temporise. Parley with the Banderesi and swear to keep the Curia in Rome. After the first scrutiny, ask the Limousins and Gallicans to witness that pledge.

Watch the first voices on the next scrutiny. If you lose ground, the danger in the square may make the archbishop of Bari look a safer choice. Both witnesses can agree and leave you a vote short.

## Constance, 1417

As Jean des Bertrands, say nothing about Beaufort and publish **Peace among the kings**. Seek an English seconder first, followed by a cardinal. Then try the German, Italian, French and Spanish benches as actions permit. The English can break ranks over the peace talks. A majority elsewhere cannot compensate for missing their threshold.

## Replaying the examples

Run `node tests/early-outsiders.js` for selected wins and near misses. Add `--all` to cover the 21 Viterbo roles, 16 Roman electors and 53 Constance electors. The 1061 campaign checks all four nominees with the same organiser. The tests use the shared political rules, empty papers and the game’s default responses to events unless a choice is specified.

| Election | Seed | What to watch |
| --- | --- | --- |
| 1061 | `mitre-0` | Hildebrand can win full recognition. Leaving the correspondence and signatures to others splits the obediences. |
| 1268 | `peace-119` | Cocconato goes from four votes to thirteen. |
| 1378 | `bell-21` and `bell-75` | Lagier wins on the fourth scrutiny in the first game. In the second he reaches ten before his support falls away. |
| 1417 | `guest-3` | Bertrands can win with 48 votes. Skip the English visit and he can reach 48 and still lose. |

These seeds were chosen to show what can happen. Estimating a role’s chances calls for a fresh set of seeds and a stated strategy.
