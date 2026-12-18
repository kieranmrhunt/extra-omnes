/* Shared rules for the last four elections. The adapters at the foot of
   each HTML file own the electorate, thresholds, all ballot law and RNG.
   See docs/modern-elections.md for the evidence and modelling choices. */
(function (root) {
"use strict";
const clip = (x, lo=0, hi=100) => Math.max(lo, Math.min(hi, x));
const bounded = (x, lo, hi, fallback) => Number.isFinite(x) ? clip(x,lo,hi) : fallback;
const object = x => !!x && typeof x==="object" && !Array.isArray(x);
const esc = s => String(s).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const levels = ["historian","cardinal","machiavellian"];
const axes = [
    ["regard","Regard","Does he respect your judgement?"],
    ["trust","Trust","Will you keep his confidence?"],
    ["debt","Debt","Above zero he owes you a courtesy. Below zero you owe him."],
    ["fear","Fear","Could taking your side cost him friends?"],
    ["viability","Viability","His own prospects, judged from the public counts."]
];
// Separate from every election's random stream. Looking at an estimate
// cannot change a paper, and reopening a save cannot reroll an approach.
function unit(...parts) {
    let x=2166136261;
    for (const ch of parts.join("|")) x=Math.imul(x^ch.charCodeAt(0),16777619);
    x=Math.imul(x^(x>>>16),0x7feb352d);
    x=Math.imul(x^(x>>>15),0x846ca68b);
    return ((x^(x>>>16))>>>0)/4294967296;
}
function register(config) {
    const {year,people,powers,threshold} = config;
    const table = new Map(people.map(p=>[p.id,p]));
    const factions = new Set(people.map(p=>p.faction));
    const weights = new WeakMap();
    const player = s=>year===2025?s.electors[s.player].key:s.playerId;
    const number = s=>year===2025?s.ballots.filter(b=>!b.void).length:s.ballotNo;
    const stamp = s=>year===2025&&s.phase==="act1"?-s.day:number(s);
    const previous = s=>year===2025?s.ballots.findLast(b=>!b.void):s.history.at(-1);
    const votes = (s,id)=>previous(s)?.counts[year===2025?table.get(id).ix:id]||0;
    const present = (s,id)=>table.has(id)&&(!config.present||config.present(s,id));
    const actor = (s,id)=>present(s,id)&&id!==player(s);
    const eligible = (s,id)=>present(s,id)&&(!config.eligible||config.eligible(s,id));
    const close = (a,b)=>table.get(a).faction===table.get(b).faction;
    const name = id=>table.get(id)?.short||table.get(id)?.name||"a colleague";
    let observing=null;

    function normalise(raw) {
        const o=object(raw)?raw:{};
        const ill=config.delays&&Array.isArray(o.ill)?[...new Set(o.ill.filter(id=>table.has(id)&&id!==config.alreadyLate))].slice(0,2):[];
        return {
            ...(ill.length?{ill}:{}),
            history:bounded(o.history,0,2,1),
            faction:factions.has(o.faction)?o.faction:"",
            factionWeight:bounded(o.factionWeight,-2,2,0),
            power:powers.includes(o.power)?o.power:"",
            pressure:bounded(o.pressure,0,2,1),
            difficulty:levels.includes(o.difficulty)?o.difficulty:"cardinal"
        };
    }
    const defaults=normalise();
    const rules = s=>s.politics?.rules||defaults;
    function begin(s) {
        // Only the initial deal reads the outer controls. Saved games
        // carry their own rules and never consult the new page's controls.
        const o=normalise(observing||root.EOOptions);
        if(o.ill&&!observing){
            o.ill=o.ill.filter(id=>id!==player(s));
            if(!o.ill.length)delete o.ill;
        }
        if(observing||Object.keys(o).some(k=>o[k]!==defaults[k]))
            s.politics={rules:o,contacts:{},appeals:[]};
        if(config.prepare)config.prepare(s,o);
        return o;
    }
    function valid(book) {
        if(book===undefined||book===null)return true;
        if(!object(book)||!object(book.rules)||!object(book.contacts)||!Array.isArray(book.appeals))return false;
        const clean=normalise(book.rules);
        if(Object.keys(clean).some(k=>k!=="ill"&&book.rules[k]!==clean[k]))return false;
        if(JSON.stringify(book.rules.ill)!==JSON.stringify(clean.ill))return false;
        const int=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi;
        for(const [id,m] of Object.entries(book.contacts)){
            if(!table.has(id)||!object(m)||!axes.every(([key])=>int(m[key],key==="debt"?-100:0,100)))return false;
            if(!int(m.last,-100,600)||!int(m.calls,0,4096)||!Object.hasOwn(events,m.event))return false;
            if(m.result!==undefined){
                const r=m.result;
                if(!object(r)||!table.has(r.target)||!int(r.before,0,people.length)||!int(r.after,0,people.length)||!int(r.ballot,1,600))return false;
            }
        }
        if(book.appeals.length>people.length||new Set(book.appeals.map(a=>a?.id)).size!==book.appeals.length)return false;
        return book.appeals.every(a=>object(a)&&table.has(a.id)&&table.has(a.target)&&a.id!==a.target&&
            Object.hasOwn(book.contacts,a.id)&&int(a.before,0,people.length)&&typeof a.favour==="boolean");
    }
    const events={
        met:[5,8,0,-5,"You listened to him in private."],
        discreet:[7,12,0,-10,"You kept the conversation to yourselves."],
        helped:[6,6,17,-2,"You gave his suggestion a hearing."],
        promise:[4,1,-18,8,"You promised him a voice in the settlement."],
        honoured:[8,13,18,-12,"You honoured your undertaking."],
        refused:[-7,-6,0,9,"He turned down your approach."],
        pressed:[2,-4,-12,7,"He agreed to put in a word for your candidate."],
        signed:[3,-2,-8,5,"He put his name to your declaration."],
        exposed:[-5,-11,0,16,"Your public appeal put him in a difficult position."],
        gain:[7,5,0,-6,"The name you discussed gained ground."],
        loss:[-5,-4,0,8,"The name you discussed lost ground."],
        fresh:[0,0,0,0,"You have yet to speak in private."]
    };
    const skill = s=>1-levels.indexOf(rules(s).difficulty);
    const difficulty = s=>skill(s)*.09;
    function estimate(s,id) {
        const standing=table.get(id).standing;
        if(!previous(s))return clip(Math.round(standing*.72));
        return clip(Math.round(standing*.20+votes(s,id)*90/threshold));
    }
    function note(s,id) {
        const recorded=s.politics?.contacts?.[id];
        if(recorded)return recorded;
        const affinity=close(player(s),id)?12:0;
        const role=config.affinity(s,id);
        return {
            regard:clip(Math.round(38+affinity+role)),
            trust:clip(Math.round(36+affinity+role*.8+skill(s)*6)),
            debt:0,fear:clip(Math.round(31-affinity*.5-role*.4-skill(s)*4)),
            viability:estimate(s,id),last:-100,calls:0,event:"fresh"
        };
    }
    function remember(s,id,event) {
        if(observing||!actor(s,id)||!Object.hasOwn(events,event))return;
        const m=note(s,id),d=events[event];
        s.politics??={rules:normalise(),contacts:{},appeals:[]};
        m.regard=clip(m.regard+d[0]);
        m.trust=clip(m.trust+d[1]);
        m.debt=clip(m.debt+d[2],-100,100);
        m.fear=clip(m.fear+d[3]-(d[3]>0?2*skill(s):0));
        m.event=event;
        if(!["gain","loss"].includes(event))m.calls++;
        s.politics.contacts[id]=m;
        return m;
    }
    // The offer's recipient, not the player, sets a price. A cardinal who
    // has a chance himself is less ready to introduce a rival.
    const alreadyHeard=(s,target)=>s.politics?.appeals.filter(a=>a.target===target).length||0;
    function chance(s,id,target) {
        const m=note(s,id), v=note(s,target).viability;
        const fit=(close(id,target)?11:0)+(close(player(s),id)?5:0);
        const raw=17 + m.regard*.31 + m.trust*.38 + m.debt*.42 - m.fear*.4 - m.viability*.18 + v*.21 +
            fit + 10*skill(s) - (target===player(s)?13:0) - Math.min(24,alreadyHeard(s,target)*6);
        return clip(Math.round(raw),5,95);
    }
    function suggestion(s,id) {
        const score=p=>p.standing*.30 + votes(s,p.id)*.95 + (close(id,p.id)?16:0) +
            unit(s.seed,"request",id,p.id,stamp(s))*35;
        let best=null, high=-1;
        for(const p of people){
            if(p.id===id||p.id===player(s)||!eligible(s,p.id))continue;
            const x=score(p);
            if(x>high){high=x;best=p.id}
        }
        return best;
    }
    function available(s,id) {
        return s&&!s.over&&actor(s,id)&&config.can(s)&&note(s,id).last!==stamp(s)&&
            !s.politics?.appeals.some(a=>a.id===id);
    }
    function approach(s,id,mode,target) {
        if(!available(s,id)||!["listen","ask","favour"].includes(mode))return false;
        if(mode==="favour")target=suggestion(s,id);
        if(mode!=="listen"&&(!eligible(s,target)||target===id))return false;
        const pc=mode==="ask"?chance(s,id,target):100;
        if(!config.spend(s))return false;
        const success=mode!=="ask"||unit(s.seed,"errand",id,stamp(s))*100<pc;
        const event=mode==="listen"?"discreet":mode==="favour"?"helped":success?"pressed":"refused";
        const m=remember(s,id,event);
        m.last=stamp(s);
        const supported=mode!=="listen"&&success;
        if(supported){
            s.politics.appeals.push({id,target,before:votes(s,target),favour:mode==="favour"});
            weights.delete(s);
        }
        config.contact?.(s,id,event);
        const message=mode==="listen"?"You let "+name(id)+" talk without interruption. He will speak more freely next time.":
            mode==="favour"?"At "+name(id)+"’s request you introduce "+name(target)+" to a few neighbours. He owes you a hearing.":
            success?name(id)+" will put in a word for "+name(target)+". He makes no promise about his own paper.":
            name(id)+" declines to speak for "+name(target)+". Give him a little time.";
        config.log(s,message);
        return {success,pc,message,event};
    }
    function after(s) {
        if(!s.politics||observing)return;
        const b=s.politics;
        for(const [id,m] of Object.entries(b.contacts))m.viability=estimate(s,id);
        for(const a of b.appeals){
            const now=votes(s,a.target);
            if(now!==a.before)remember(s,a.id,now>a.before?"gain":"loss");
            b.contacts[a.id].result={target:a.target,before:a.before,after:now,ballot:number(s)};
            const result=now===a.before?"stayed on "+now:"went from "+a.before+" to "+now;
            config.log(s,name(a.target)+" "+result+". "+name(a.id)+
                (now>a.before?" credits your judgement.":now<a.before?" regrets being drawn in.":" reserves judgement."));
        }
        b.appeals=[];
        weights.delete(s);
    }
    // Cache only derived preferences. A saved record contains no cache,
    // and the next calculation reconstructs it from the same open requests.
    function bias(s,id,voter) {
        if(!s.politics)return 0;
        let cache=weights.get(s);
        if(!cache){
            const o=rules(s),values=Object.create(null);
            for(const p of people){
                const faction=p.faction===o.faction?o.factionWeight:0;
                const power=o.power?config.pressure(p,o.power)*(o.pressure-1):0;
                values[p.id]=config.scale*(faction*.63+power);
            }
            cache={values,direct:Object.create(null)};
            // One introduction gets a name talked about. Further advocates
            // reach many of the same people, especially during the long
            // preparations in May. Each can still be persuaded personally.
            const reach=Object.create(null);
            for(const a of s.politics.appeals){
                const scale=config.scale*(a.favour ? .65 : 1);
                const previous=reach[a.target]||0;
                cache.values[a.target]+=scale*.45/(1+previous)**2;
                reach[a.target]=previous+1;
                if(!a.favour)cache.direct[a.id]={target:a.target,bonus:scale*2.7};
            }
            weights.set(s,cache);
        }
        const direct=cache.direct[voter];
        return cache.values[id]+(direct?.target===id?direct.bonus:0);
    }
    const influence = (s,id)=>{
        const m=s.politics?.contacts[id];
        return difficulty(s)+(m?clip((m.regard+m.trust+m.debt-m.fear-55)/460,-.2,.2):0);
    };

    const ordered=(s,rows)=>rows.slice().sort((a,b)=>
        (note(s,b.id).calls>0)-(note(s,a.id).calls>0)||note(s,b.id).trust-note(s,a.id).trust||a.name.localeCompare(b.name,"en"));
    const options=(list,pick)=>list.map(p=>'<option value="'+esc(p.id)+'" '+(pick===p.id?"selected":"")+'>'+esc(p.name)+'</option>').join("");
    function open(s) {
        if(s.over||observing)return;
        const list=ordered(s,people.filter(p=>actor(s,p.id)));
        if(!list.length)return;
        const dialog=document.createElement("dialog");
        dialog.className="eo-contacts";
        dialog.setAttribute("aria-labelledby","eo-contacts-title");
        dialog.innerHTML=`<form method="dialog"><button aria-label="Close private notes" class="eo-contacts-close">×</button></form>
            <div class="eo-contacts-meta">Private notes · ${esc(rules(s).difficulty)}</div>
            <h2 id="eo-contacts-title">${esc(config.title)}</h2>
            <label>Speak to<select name="man">${options(list)}</select></label>
            <div class="eo-contacts-entry"></div>
            <p role="status"></p>
            <details><summary>What can you tell from a conversation?</summary>
            <p>These are estimates. Asking for help uses up goodwill. Discretion builds trust. A name that stalls may embarrass the man who spoke for it. Each introduction lasts until the next valid count. Nobody owes you a vote.</p>
            <p>${esc(config.history)} <a href="${esc(config.source)}" rel="noopener" target="_blank">${esc(config.sourceName)} ↗</a></p>
            <p>The encounters and figures are invented for this game. The same seed preserves a man’s hesitation if you try the conversation again.</p></details>`;
        const man=dialog.querySelector('[name="man"]'),entry=dialog.querySelector(".eo-contacts-entry");
        const status=dialog.querySelector('[role="status"]');
        const targetOptions=id=>people.filter(p=>p.id!==id&&eligible(s,p.id))
            .sort((a,b)=>votes(s,b.id)-votes(s,a.id)||b.standing-a.standing||a.name.localeCompare(b.name,"en"));
        function draw(targetId) {
            const id=man.value,m=note(s,id),other=suggestion(s,id);
            const harder=rules(s).difficulty==="machiavellian";
            const allowed=available(s,id);
            const pending=s.politics?.appeals.find(a=>a.id===id);
            const result=m.result;
            const recall=pending?"Waiting for the count · "+name(pending.target)+(number(s)?" had "+pending.before+" last time.":" has been mentioned for the first scrutiny."):
                result?"Scrutiny "+result.ballot+" · You discussed "+name(result.target)+". His vote "+
                    (result.before===result.after?"stayed at "+result.after:"went from "+result.before+" to "+result.after)+".":"";
            const opinion=target=>{
                if(alreadyHeard(s,target))return "The name is already going round. Another request may look like a campaign.";
                if(m.fear>55)return "He worries that word will get out.";
                if(m.debt>=10)return "He owes you a hearing and knows it.";
                if(m.debt<0)return "He has already done you a good turn.";
                if(target===player(s))return "He would rather hear your name from somebody else.";
                if(m.viability>65)return "His friends would prefer him to keep his own chances alive.";
                if(close(id,target))return "He and "+name(target)+" have friends in common.";
                if(m.trust<35)return "He scarcely knows you. It might pay to listen first.";
                return config.note;
            };
            const value=(key,v)=>harder?(key==="debt"?(v>0?"Owed":v<0?"Due":"Even"):v>67?"High":v<33?"Low":"Fair"):(key==="debt"&&v>0?"+":"")+v;
            const pct=(key,v)=>key==="debt"?50+v/2:v;
            const axesHTML=axes.map(([key,label,hint])=>{
                const v=m[key],w=pct(key,v);
                return `<div><b>${label} <span>${value(key,v)}</span></b>
                  <i><i style="width:${harder?Math.round(w/25)*25:w}%"></i></i><small>${hint}</small></div>`;
            }).join("");
            const cost=year===2025?"one action":"one conversation";
            const next=year===2025&&s.phase==="act1"?"A visit each day. Introductions last until the count.":"One visit per man before the next count.";
            entry.innerHTML=`
                <p>${esc(table.get(id).faction)} · ${esc(events[m.event][4])}</p>
                ${recall?`<p class="eo-contacts-recall">${esc(recall)}</p>`:""}
                <div class="eo-contacts-grid">${axesHTML}</div>
                <div class="eo-contacts-wish"><strong>${esc(name(id))} would like a hearing for ${esc(name(other))}.</strong>
                <p>${close(player(s),id)?"You have friends in common.":"You come from different circles."}</p></div>
                <div class="eo-contacts-actions">
                  <button data-call="listen">Hear him out<small>Build trust and allay his fears.</small></button>
                  <button data-call="favour">Introduce ${esc(name(other))}<small>Give his candidate a hearing. He owes you a favour.</small></button>
                </div>
                <label>Or ask him to speak for<select name="cause">${options(targetOptions(id),targetId)}</select></label>
                <p class="eo-contacts-opinion"></p>
                <button class="eo-contacts-bid" data-call="ask"></button>
                <small>${allowed?"Each choice costs "+cost+". "+next:!config.can(s)?"You have no time for a call just now.":"You have already spoken. Give him time to think."}</small>`;
            const cause=entry.querySelector('[name="cause"]');
            const displayOdds=()=>{
                const pc=chance(s,id,cause.value);
                entry.querySelector(".eo-contacts-opinion").textContent=allowed?opinion(cause.value):"";
                const text=harder?(pc>=66?"He seems receptive":pc<35?"He seems reluctant":"He gives little away"):pc+"% chance of a hearing";
                entry.querySelector('[data-call="ask"]').textContent="Make the request · "+text;
            };
            displayOdds();
            cause.onchange=displayOdds;
            for(const btn of entry.querySelectorAll("button[data-call]")){
                btn.disabled=!allowed||(!other&&btn.dataset.call==="favour");
                btn.onclick=()=>{
                    if(s!==config.read())return;
                    const result=approach(s,id,btn.dataset.call,cause.value);
                    if(!result)return;
                    config.render();
                    draw(cause.value);
                    status.textContent=result.message;
                    status.tabIndex=-1;
                    status.focus();
                };
            }
        }
        man.onchange=()=>{status.textContent="";draw()};
        dialog.onclose=()=>dialog.remove();
        document.body.appendChild(dialog);
        draw();
        dialog.showModal();
        man.focus();
    }
    function render(s) {
        if(observing||!s||s.headless||typeof document==="undefined")return;
        const anchor=document.querySelector(config.anchor);
        if(!anchor)return;
        let control=document.getElementById("eo-private-notes");
        if(!control){
            control=document.createElement("button");
            control.id="eo-private-notes";
            control.type="button";
            control.setAttribute("aria-haspopup","dialog");
            anchor.after(control);
        }
        control.hidden=!!s.over||!!s.awaitAccept||!present(s,player(s));
        const n=Object.keys(s.politics?.contacts||{}).length;
        control.innerHTML="<b>Private notes"+(n?" · "+n:"")+"</b><span>"+(config.can(s)?"Make a call":"Review your contacts")+" →</span>";
        control.onclick=()=>open(s);
    }
    function run(seed,opts) {
        const prior=observing;
        observing=normalise(opts);
        try{
            const state=config.simulate(String(seed||"conclave"),observing);
            const winner=year===2025?state.electors[state.pope]?.key:state.electedId;
            const history=year===2025?state.ballots:state.history;
            const rounds=history.filter(h=>!h.void).map((h,i)=>{
                const papers=h.roll||h.votes;
                const roll=Array.isArray(papers)?Object.fromEntries(papers.map(v=>[v.voter,v.candidate])):{...papers};
                const counts=year===2025?Object.fromEntries(h.top.map(row=>[state.electors[row.ix].key,row.v])):
                    Object.fromEntries(Object.entries(h.counts).filter(([,n])=>n>0));
                return {counts,roll,threshold:h.threshold||threshold,label:"Ballot "+(i+1)};
            });
            return {winner:winner||null,rounds};
        }finally{observing=prior}
    }
    root.EOSandbox={
        roster:people.map(({id,name,faction})=>({id,name,faction})),
        historicalWinner:config.winner,powers:[...powers],supports:["history","faction","power",...(config.delays?["ill"]:[])],run
    };
    return {begin,valid,after,bias,rules,influence,difficulty,remember,approach,render,note,
        get observing(){return !!observing}};
}
root.EOModern={register};
})(window);
