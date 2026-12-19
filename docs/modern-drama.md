# Venice, 1903 and October 1978

The private visits, replies and their electoral effects are inventions. Each game links to evidence at the point where it asks you to choose. The three starting positions replay ordinary actions from the opening ballot. The numbers below are game results.

## Venice, 1799–1800

On 18 December Lorenzana privately sounded out Herzan about Valenti, Spain’s first choice and Vienna’s second. Herzan still hoped for Mattei. Madrid had yet to give its representatives authority to exclude him in January. The authority eventually came, but Lorenzana never had to use it. See the entries for 18 December, 15 January and the closing days in [J. P. Adams’s chronology and diplomatic sources](https://www.csun.edu/~hcfll004/SV1800.html).

The French objection concerned the legitimacy of **any** election under Austrian protection. [Talleyrand’s communication to the Spanish ambassador, 18 February 1800](https://www.csun.edu/~hcfll004/1800_Talleyrand_Muzquiz.html), helps explain why Madrid could oppose Mattei while declining to discredit the conclave.

The game brings a problem of May into the winter negotiations. How would a pope actually get back to Rome? Pius VII sent Albani, Roverella and della Somaglia ahead. Austria barred the way through the Legations. See [Treccani on Pius VII’s return](https://www.treccani.it/enciclopedia/papa-pio-vii_%28Dizionario-Biografico%29/).

* **Bellisomi, Historical, `lagoon-2`**. Vote for Valenti twice and wait for the courier after the first scrutiny. Bellisomi has fallen from 16 to 10 votes. Toledo wants an answer before the next scrutiny.
* If you pay a shipowner out of the winter reserve, that instalment cannot also heat the monastery. An Austrian escort leaves more money for fuel and strengthens Mattei’s friends.
* If the College is still divided in March, help given to Lorenzana can delay the Spanish warning by one scrutiny. The risk from Paris remains. Try `trial-4` as Bellisomi, support Valenti, wait for the courier, arrange the meeting, buy the reserve and request the escort. Keep voting for Valenti.

<details>
<summary>Can Bellisomi recover?</summary>

Arrange a private meeting for Valenti when Lorenzana asks. Open **No reply from Vienna** and choose **Let Bellisomi stand**. Keep voting for Valenti without canvassing further. Bellisomi rises to 22 on the third scrutiny, then wins with 26 on the fourth. Choose **Speak to the neutrals** instead and the College settles on Chiaramonti on the fifth scrutiny.

</details>

## Rome, 1903

The French cardinals could protest the Emperor’s intervention and disagree over who should be pope. Mathieu favoured Sarto. The Austrian camp had considered both Gotti and Serafino Vannutelli. [Andrea Tornielli compares the diaries](https://www.vaticannews.va/it/vaticano/news/2023-08/pio-x-agosto-centoventi-anni-elezione-papa-editoriale-tornielli.html). The [1904 account attributed to Mathieu](https://fr.wikisource.org/wiki/Les_Derniers_jours_de_L%C3%A9on_XIII_et_le_Conclave_de_1903) gives Rampolla 29 votes on Sunday morning and 30 that evening. The size and direction of the veto’s effect remain uncertain.

* **Puzyna, Open, `secretum`**. Two votes for Gotti have left Rampolla on 23. The folded instruction is still in your hands.
* After a public exclusion, one of three visitors can have your afternoon. A private warning or a refusal produces no public protest. What you say to the caller also affects the credibility of your declaration on Sunday evening.
* With the instruction read out and another two votes for Gotti, Rampolla, Sarto and Serafino receive 23, 8 and 4 on the fourth scrutiny if you receive nobody. In separate runs, giving each man’s advocate the afternoon raises his total to 28, 14 or 8 respectively. The meetings change preferences before voting. Nobody promises you his paper.

<details>
<summary>How to bring Sarto into contention before Sunday evening</summary>

Read the exclusion and vote for Sarto. Give Mathieu the afternoon by choosing **Try the Patriarch of Venice**. Keep writing Sarto without further intervention. On this seed he goes from 7 to 14 in the fourth scrutiny, takes the lead on the sixth and wins with exactly 42 on the ninth. Without Mathieu’s visit he has only 8 on the fourth ballot.

</details>

## Rome, October 1978

[John Paul II recalled in 1998](https://www.vatican.va/content/john-paul-ii/en/speeches/1998/october/documents/hf_jp-ii_spe_19981016_xx-pontificate.html) that Wyszyński urged him to accept if elected on the feast of St Hedwig, 16 October. The game lets the question surface as early as Sunday supper, whoever was named. A candidate who asks to be spared can still be elected.

There was a real disagreement about who should negotiate with Communist governments. See [the study of Wyszyński and Vatican diplomacy in Church History](https://www.cambridge.org/core/journals/church-history/article/diplomatic-relations-between-poland-and-the-holy-see-and-the-vaticans-ostpolitik-from-the-perspective-of-cardinal-stefan-wyszynski-primate-of-poland-19481981/FFE51F5CC9F89D956808883C94F59F37). For the question of bishops’ influence see [Christus Dominus, §5](https://www.vatican.va/archive/hist_councils/ii_vatican_council/documents/vat-ii_decree_19651028_christus-dominus_en.html) and [the new pope’s first message on 17 October](https://www.vatican.va/content/john-paul-ii/en/speeches/1978/documents/hf_jp-ii_spe_19781017_primo-radiomessaggio.html).

* **Hume, Historical, `outsider-127`**. Hume has voted for Benelli on four papers while making a case for himself among pastors, bridge builders, English speakers, younger and older men, and the Curia. His own totals were 7, 7, 15 and 9. He had only moved from Ampleforth to Westminster in 1976. See the [notice of appointment](https://www.vatican.va/archive/aas/documents/AAS-68-1976-ocr.pdf#page=227).
* Discuss yourself or another candidate at supper. If you skip supper, a colleague will ask about the best placed alternative to Siri and Benelli after the fifth scrutiny. You can ask about willingness or argue a point of policy. Pastors, diplomats and bishops living under Communist governments have different reasons to listen.

<details>
<summary>One way to play Hume’s Sunday evening</summary>

Mention yourself to the Roman Curia, say you would accept, then speak to the Global South about the worldwide Church. Keep voting for Benelli. Press the case on Monday, use the same argument with the Doctrinal clarity group and promote your own name. Hume reaches exactly 75 on the sixth scrutiny.

Take the same approach at the North American table and he stops at 73 on that ballot. Talk about diocesan life there instead of offering to serve, and the sixth ballot gives him 81.

</details>

## Replaying the checks

Run `node tests/modern-drama.js` for the decisions, saved positions and next ballots. Add `--study` to compare the 1903 and 1978 policies over the same twenty seeds each. The studies follow fixed voting instructions throughout and do not estimate a human player’s odds. Run `node tests/modern-outsiders.js --all` to replay a winning Open route for each of the 208 electors across these games.
