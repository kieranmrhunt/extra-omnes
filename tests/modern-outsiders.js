#!/usr/bin/env node
"use strict";

const assert=require("node:assert/strict");
const {loadVariant}=require("./harness");

// These are winning deals, deliberately chosen in advance. Neither the
// campaign nor the ballot code sees the list. Only rendering and the name
// picker are stubbed. Each private approach, hearing and public appeal
// spends its usual action, including those that fail.
function venice(){
	render=()=>{};
	return {
		ids:ELECTORS.map(e=>e.id),
		play(id,seed,mode="open"){
			initState(id,seed,{headless:true,mode});
			const nets=playerNetworks(S).sort((a,b)=>networkFit(S,b,id)-networkFit(S,a,id));
			while(!S.over&&S.ballotNo<24){
				if(id==="bellisomi"&&herzanStage(S)==="first")resolveHerzanTreatment(S,"forbearance");
				while(S.ap>0&&hasArrived(id)){
					const sponsors=sponsors1800(id);
					if(sponsors.length===2&&S.ballotNo&&!S.flags.consultations?.includes(id+"-joint")){
						resolveConsalviAdvice("candidate",id);
						continue;
					}
					const next=nets.find(n=>!networkSpent(S,n,id));
					if(next&&(S.ap===3||sponsors.length===2)){
						if(!spendAP())throw Error("Network AP");
						resolveNetworkAction(S,next,id);
						continue;
					}
					const backer=["Bellisomi","Mattei"].filter(tag=>!sponsors.includes(tag))
						.flatMap(tag=>networkMembers(tag)).find(e=>hasArrived(e.id)&&e.id!==id&&!privateCaseHeard(S,e.id,id));
					if(backer){
						if(!spendAP())throw Error("Private AP");
						resolveColloquy(S,backer.id,"promise",id);
					}else if(S.ap===1)actionPrayer();
					else break;
				}
				conductBallot(hasArrived(id)?(id==="gerdil"?"mattei":"gerdil"):null);
			}
			if(!validateVeniceSave({...S,rngState:S.rng.state}))throw Error(id+" invalid save at "+S.ballotNo);
			return {winner:S.electedId,tally:S.history.map(b=>b.counts[id]||0),counts:S.history.map(b=>b.counts),threshold:S.history.at(-1).threshold};
		}
	};
}

function rome(){
	render=()=>{};
	chooseElector=(title,select)=>select(S.playerId);
	return {
		ids:IDS,
		play(id,seed,mode="open"){
			S=initState(id,seed,mode);
			const nets=WORKABLE_NETWORKS.slice().sort((a,b)=>networkAccess(S,b)-networkAccess(S,a)||networkFit(S,b,id)-networkFit(S,a,id));
			while(!S.over&&S.ballotNo<32){
				while(S.ap>1){
					const next=nets.find(n=>!networkSpent1903(S,n,id));
					if(!next)break;
					if(!spendAP(S))throw Error("Network AP");
					resolveNetworkAction(S,next,id);
				}
				if(!S.player.appeals?.[id]||S.player.appeals[id].size<audienceSize1903(S,id))actionFloat();
				if(S.ballotNo===2&&!S.flags.vetoResolved){
					resolveVeto(S,"deliver");
					if(id!=="puzyna")reactToVeto(S,id==="rampolla"?"liberty":"third");
				}
				if(S.flags.sartoCrisis&&!S.flags.sartoConsent)resolveSartoConsent(S,id==="sarto"?"press":"refuse");
				simulateBallot(S,id==="gotti"?"oreglia":"gotti");
			}
			if(!validateSavedState1903(S))throw Error(id+" invalid save at "+S.ballotNo);
			return {winner:S.electedId,tally:S.history.map(b=>b.counts[id]||0),counts:S.history.map(b=>b.counts),threshold:THRESHOLD};
		}
	};
}

function october(){
	renderAll=()=>{};
	return {
		ids:ELECTORS.map(e=>e.id),
		play(id,seed,mode="open",seat="Curia"){
			initState(id,seed,{headless:true,mode});
			const size=n=>ELECTORS.filter(e=>e.tags.includes(n)).length;
			const nets=UTILITY_NETWORKS_1978.filter(n=>ELECTORS.some(e=>e.id!==id&&e.tags.includes(n)))
				.sort((a,b)=>networkAccess(b)-networkAccess(a)||size(b)-size(a));
			while(!S.over&&S.ballotNo<32){
				const b=S.ballotNo;
				if(!["siri","benelli"].includes(id)){
					if(b===4&&!inviteAtSupper(id,seat))throw Error("Sunday supper");
					if(b===5&&!followSupper("press"))throw Error("Monday appeal");
				}
				while(S.ap>0){
					const next=nets.find(n=>!S.player.assurances?.[id]?.[n]);
					if(!next)break;
					if(b<4&&S.ap===1){doRest();continue}
					if(S.ap===1&&b>=4&&promoteName1978(id))continue;
					const key=Object.keys(ASSURANCES).sort((x,y)=>networkAccess(next,y)-networkAccess(next,x))[0];
					if(!workNetwork(next,key,id))throw Error("Rejected hearing");
				}
				runBallot(id==="benelli"?"siri":"benelli");
			}
			if(!validateSavedState({...S,rngState:S.rng.state}))throw Error(id+" invalid save at "+S.ballotNo);
			return {winner:S.electedId,tally:S.history.map(b=>b.counts[id]||0),counts:S.history.map(b=>b.counts),threshold:THRESHOLD};
		}
	};
}

const cases=[
	{file:"venice-1800.html",probe:venice,sample:["stuart","bussi","herzan"],seeds:{
		albani:1, stuart:22, antonelli:8, valenti:6, carafa:31, zelada:15,
		calcagnini:18, honorati:13, gioannetti:6, gerdil:6, martiniana:7, herzan:0,
		mattei:5, archetti:12, gdoria:7, chiaramonti:3, bellisomi:15, lorenzana:16,
		busca:16, borgia:7, caprara:12, dugnani:6, vincenti:0, maury:4,
		bussi:34, pignatelli:5, roverella:0, somaglia:3, adoria:1, braschi:44,
		carandini:5, flangini:0, ruffo:25, rinuccini:22, livizzani:10
	}},
	{file:"1903.html",probe:rome,sample:["gibbons","puzyna","mocenni"],seeds:{
		oreglia:17, serafino:0, mocenni:24, agliardi:28, vincenzo:35, satolli:49,
		neto:13, capecelatro:29, langenieux:25, gibbons:33, rampolla:0, richard:50,
		goossens:53, gruscha:100, dipietro:8, logue:28, vaszary:2, kopp:2,
		perraud:36, lecot:32, sarto:16, sancha:17, svampa:36, ferrari:41,
		gotti:10, casanas:27, manara:16, ferrata:18, cretoni:20, prisco:14,
		herrera:3, coullie:7, laboure:78, casali:87, cassetta:13, sanminiatelli:3,
		portanova:2, francicanava:3, mathieu:33, respighi:49, richelmy:30, martinelli:0,
		gennari:6, skrbensky:8, boschi:3, puzyna:27, bacilieri:12, nocella:22,
		cavicchioni:18, aiuti:2, taliani:5, herrero:8, katschthaler:46, fischer:3,
		macchi:10, steinhuber:1, segna:13, pierotti:28, dellavolpe:16, vives:14,
		tripepi:16, cavagnis:19
	}},
	{file:"october-1978.html",probe:october,sample:["hume","taofinuu","ratzinger"],seeds:{
		villot:22, samore:3, carpino:38, baggio:64, sidarouss:27, siri:9,
		wyszynski:0, leger:1, bueno:11, konig:7, alfrink:63, rugambwa:25,
		quintero:70, landazuri:60, silva:12, suenens:0, cooray:15, roy:35,
		mccann:32, duval:20, florit:11, seper:24, zoungrana:57, agnelo_rossi:8,
		colombo:23, garrone:65, vagnozzi:8, furstenberg:19, maurer:110, krol:24,
		cody:4, ursi:1, bengsch:15, darmojuwono:28, wojtyla:124, pellegrino:29,
		renard:5, scherer:12, rosales:27, gray:75, bertoli:20, parecattil:5,
		dearden:16, marty:115, flahiff:237, gouyon:7, casariego:2, tarancon:54,
		malula:19, munoz_vega:1, poma:3, carberry:15, cooke:1, kim:13,
		sales:60, hoffner:2, wright:4, willebrands:45, ribeiro:15, knox:7,
		vilela:71, cordeiro:9, munoz_duque:30, aponte:6, primatesta:37, pappalardo:25,
		gonzalez:42, guyot:40, poletti:1, manning:86, otunga:168, salazar:10,
		medeiros:1, arns:6, freeman:22, jubany:46, volk:26, taofinuu:29,
		beras:20, aramburu:5, trinh:11, thiandoum:5, nsubuga:25, picachy:8,
		sin:26, baum:2, lorscheider:16, delargey:7, lekai:35, hume:44,
		razafimahatratra:24, tomasek:23, ekandem:105, benelli:17, ratzinger:43, felici:18,
		oddi:1, paupini:13, nasalli:77, guerri:115, pignedoli:1, mozzoni:26,
		philippe:8, palazzini:16, opilio_rossi:121, sensi:5, bafile:77, schroffer:45,
		pironio:9, gantin:6, ciappi:62
	}}
];

function checkRepeats(){
	loadVariant("venice-1800.html",function(){
		render=toast=()=>{};
		initState("stuart","outsider-22",{headless:true,mode:"open"});
		const network=playerNetworks(S)[0];
		if(!spendAP())throw Error("Missing AP");
		resolveNetworkAction(S,network,"stuart");
		const before=JSON.stringify(S);
		if(!resolveNetworkAction(S,network,"stuart").repeat||JSON.stringify(S)!==before)throw Error("Repeated hearing");
		resolveConsalviAdvice("candidate","stuart");
		const after=JSON.stringify(S);
		if(resolveConsalviAdvice("candidate","stuart")!==false||JSON.stringify(S)!==after)throw Error("Repeated memorandum");
	});
	loadVariant("1903.html",function(){
		render=toast=()=>{};
		chooseElector=(_,pick)=>pick("gibbons");
		S=initState("gibbons","outsider-33","open");
		if(ID.gibbons.age!==69||ID.kopp.age!==66||ID.perraud.age!==75||ID.steinhuber.age!==78||ID.pierotti.age!==67)throw Error("July 1903 ages");
		actionFloat();
		if(S.ap!==2)throw Error("First appeal");
		const before=JSON.stringify(S);
		actionFloat();
		actionBridge();
		if(JSON.stringify(S)!==before)throw Error("Repeated appeal or compromise");
		simulateBallot(S,"gotti");
		actionFloat();
		if(S.ap!==3)throw Error("No fresh audience");
		if(!spendAP(S))throw Error("Missing AP");
		resolveNetworkAction(S,"Diocesan","gibbons");
		const after=JSON.stringify(S);
		if(!resolveNetworkAction(S,"Diocesan","gibbons").repeat||JSON.stringify(S)!==after)throw Error("Repeated hearing");
	});
}

if(require.main===module){
	checkRepeats();
	for(const {file,probe,seeds,sample} of cases){
		const api=loadVariant(file,probe);
		assert.deepEqual(Object.keys(seeds).sort(),Array.from(api.ids).sort(),file+" roster changed");
		const ids=process.argv.includes("--all")?api.ids:sample;
		for(const id of ids){
			const run=api.play(id,"outsider-"+seeds[id]);
			assert.equal(run.winner,id,id+" "+run.tally.join("/"));
			assert.ok(run.tally.at(-1)>=run.threshold);
		}
		console.log(file,"Open elections won",ids.length+"/"+ids.length);
		if(probe===venice){
			const loss=api.play("stuart","outsider-0");
			assert.equal(loss.winner,"chiaramonti");
			assert.equal(Math.max(...loss.tally),loss.threshold-2);
		}
		if(probe===rome){
			const loss=api.play("puzyna","outsider-0");
			assert.equal(loss.winner,"sarto");
			assert.ok(Math.max(...loss.tally)<loss.threshold);
		}
		if(probe===october){
			// Same cardinal, same deal and actions. Only the supper table changes.
			const win=api.play("hume","outsider-127","historical","Curia");
			const loss=api.play("hume","outsider-127","historical","America");
			assert.equal(win.winner,"hume");
			assert.equal(win.tally.at(-1),76);
			assert.equal(loss.winner,"wojtyla");
			assert.equal(Math.max(...loss.tally),72);
			console.log("Sunday supper · Hume",win.tally.join("/"),"or",loss.tally.join("/"));
		}
	}
}

module.exports=cases;
