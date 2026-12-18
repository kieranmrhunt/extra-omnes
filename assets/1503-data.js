/* Rome in 1503. See docs/1503.md for the attendance lists, texts and
 * reconstructions. The five circles and private conversations are game data. */
(function (root) {
"use strict";
const circles = {
    curia: "Old Curia", france: "French court", rome: "Roman houses",
    spain: "Borgia clients", italy: "Italian courts"
};
const rows = [
 ["carafa","Oliviero Carafa","Carafa","curia","Dean of the College. Wants an Italian pope who can keep Naples out of French hands.","giuliano"],
 ["giuliano","Giuliano della Rovere","della Rovere","rome","Back from exile. The French sheltered him, but he has no wish to follow their minister to Avignon.","carafa"],
 ["costa","Jorge da Costa","da Costa","curia","Lisbon. A good man to approach if both sides fear what the other will do in office.","carafa"],
 ["basso","Girolamo Basso della Rovere","Basso","rome","Kin to Giuliano. A family assurance counts for more here than a stranger’s signature.","giuliano"],
 ["cibo2","Lorenzo Cibò","Cibò","curia","From the family of Innocent VIII. Wants to know who will protect the old households.","carafa"],
 ["pallavicini","Antoniotto Pallavicini","Pallavicini","curia","Genoese. Has counted on the Spaniards for his own election. Ask who comes second.","castro"],
 ["sangiorgio","Giovanni Antonio Sangiorgio","Sangiorgio","curia","A Milanese canonist. Insists on a formal scrutiny even if everyone professes to agree.","carafa"],
 ["carvajal","Bernardino López de Carvajal","Carvajal","spain","Santa Croce. Has his own following among the Spaniards and his own ambitions.","castro"],
 ["castro","Juan de Castro","de Castro","spain","Agrigento. Often the second name on the lips of Carvajal’s friends.","carvajal"],
 ["grimani","Domenico Grimani","Grimani","italy","A Venetian. The ambassador would like to know which towns the next pope intends to recover.","giuliano"],
 ["amboise","Georges d’Amboise","d’Amboise","france","Rouen. Louis XII’s chief minister expects a great deal from the men he brought to Rome.","carafa"],
 ["serra","Jaume Serra","Serra","spain","Sardinian connections. He needs an assurance that the next pope will leave his benefices alone.","carvajal"],
 ["isvalies","Pietro Isvalies","Isvalies","curia","Back from a legation in Hungary. He has missed most of the private agreements.","carafa"],
 ["francisco","Francisco de Borja","Francisco de Borja","spain","Cosenza. For him Cesare’s safety is a family matter.","carvajal"],
 ["vera","Juan de Vera","de Vera","spain","Salerno. Has seen armed men disperse a meeting of the College and fears a repetition.","carvajal"],
 ["podocatar","Ludovico Podocatar","Podocatar","curia","Former secretary to Rodrigo Borgia. Knows which clerks the Curia cannot afford to lose.","pallavicini"],
 ["trivulzio","Antonio Trivulzio","Trivulzio","france","Como. His Milanese connections make him a useful intermediary with France.","amboise"],
 ["ferrero","Giovanni Stefano Ferrero","Ferrero","italy","Bishop of Bologna. The balance of power in the Romagna matters to him.","giuliano"],
 ["castellar","Juan Castellar","Castellar","spain","Trani. A kinsman of the late Alexander with a keen interest in household appointments.","carvajal"],
 ["remolins","Francesc de Remolins","Remolins","spain","Sorrento. He has worked for the Chamber and knows what a military command costs.","castro"],
 ["soderini","Francesco Soderini","Soderini","france","Volterra. The Florentine republic would welcome a French ally against its neighbours.","amboise"],
 ["fieschi","Niccolò Fieschi","Fieschi","france","A Genoese bishop with a French see at Fréjus. He can be useful to either party.","amboise"],
 ["desprats","Francesc Desprats","Desprats","spain","León. Knows how far a promise to Spain can be stretched before the ambassador hears.","castro"],
 ["castello","Adriano Castello","Castello","curia","Hereford. An experienced diplomat who would like to keep the English king on side.","pallavicini"],
 ["casanova","Jaume de Casanova","Casanova","spain","An ailing cardinal of Alexander’s last creation. Visitors must deal with his household.","carvajal"],
 ["francesco","Francesco Todeschini Piccolomini","Piccolomini","curia","Siena. Nephew of Pius II. Respected, infirm and unlikely to fill the College with new men.","carafa"],
 ["riario","Raffaele Riario","Riario","rome","The Camerlengo holds the purse. His relatives expect him to make life difficult for Cesare.","giuliano"],
 ["colonna","Giovanni Colonna","Colonna","rome","A Roman baron. His family’s enemies are quite capable of taking the streets by force.","carafa"],
 ["sforza","Ascanio Maria Sforza","Sforza","italy","The Vice-Chancellor. He owes his return to France, which holds his brother’s duchy of Milan.","amboise"],
 ["medici","Giovanni de’ Medici","de’ Medici","italy","Out of Florence since 1494. Would dearly like to see French influence there diminish.","carafa"],
 ["farnese","Alessandro Farnese","Farnese","rome","His family has done well under Alexander. The next pope may take a different view.","pallavicini"],
 ["sanseverino","Federico Sanseverino","Sanseverino","italy","An intermediary between Cesare and the French. Well placed to tell when a bargain is slipping.","amboise"],
 ["este","Ippolito d’Este","d’Este","italy","A broken leg delayed his arrival. His brother Alfonso has married Lucrezia Borgia.","carvajal"],
 ["cesarini","Giuliano Cesarini","Cesarini","rome","A Roman with a taste for compromise. Ask him which elderly candidate could carry both camps.","carafa"],
 ["aragona","Luigi d’Aragona","d’Aragona","france","Travelled to Rome with Rouen and Sforza. His family still has interests in Naples.","amboise"],
 ["albret","Amanieu d’Albret","d’Albret","france","French connections and a sister married to Cesare. He has two households to answer to.","amboise"],
 ["pedro","Pedro Luis de Borja Llançol","Pedro Luis de Borja","spain","Valencia. Another of Cesare’s kinsmen, uneasy at the prospect of a reckoning.","carvajal"],
 ["cornaro","Marco Cornaro","Cornaro","italy","A young Venetian. Asks what assurances the Republic has received over the Adriatic ports.","giuliano"],
 ["lloris","Francesc Lloris","Lloris","spain","The youngest creation here by precedence. He wants the protection of the older Spaniards.","castro"]
];
const cardinals = Object.fromEntries(rows.map(([id,name,short,group,bio,friend])=>
    [id,{id,name,short,group,faction:circles[group],bio,friend}]));
const roles = {
 sforza: {title:"Vice-Chancellor",rival:"amboise",contact:"sanseverino",
    aim:"Give d’Amboise a place on your first paper, as he expects. Keep him out of the papacy and Milan may yet be yours."},
 medici: {title:"Cardinal of Florence",rival:"amboise",contact:"colonna",
    aim:"You need a Roman ally to return to Florence. Name the winner on your last paper, get Colonna to do the same and keep d’Amboise out."},
 grimani: {title:"Patriarch of Aquileia",rival:"carvajal",contact:"cornaro",
    aim:"Carry both Venetian voices. Get Cornaro to back the winner with you and keep Carvajal out."},
 soderini: {title:"Cardinal of Volterra",rival:"medici",contact:"amboise",
    aim:"Give Florence a hearing in France. Secure a French concession and name the winner on your paper."}
};
const absent = ["Luis Juan del Milà","Raymond Pérault","Guillaume Briçonnet","Philippe de Luxembourg","Tamás Bakócz","Melchior von Meckau"];
// Only these IDs represent the same individual in the Borgia campaign.
// Fieschi, Carvajal, d’Albret, d’Aragona and Rouen, in particular, do not.
const shared = "carafa giuliano costa basso cibo2 pallavicini francesco riario colonna sforza medici sanseverino".split(" ");
const issues = {
 curia:"keep the old officers",rome:"defend the barons’ estates",spain:"protect Cesare’s men",
 france:"hear the French envoys first",italy:"consult the Italian courts"
};
const data = {cardinals,roles,circles,absent,shared,issues};
if (typeof module !== "undefined" && module.exports) module.exports=data;
else root.EO1503Data=data;
})(typeof window === "undefined" ? globalThis : window);
