/* Season design layer: match stakes, scouting report, momentum from a win streak,
   the story log, and season goals with a report card and career bests. Produced by Jack Orville Rose Jr */
'use strict';
(function(){
const STATS=[['pow','Power'],['spd','Speed'],['tgh','Toughness'],['tec','Technique'],['cha','Charisma']];
const TIPS={pow:'Hits hardest of all. Do not trade blows: make them miss, then grab.',
 spd:'Quick on their feet. Guard first and answer when they overreach.',
 tgh:'Takes a long beating. Pick one body part and keep working it.',
 tec:'Sharp with counters. Mix strikes and grabs so they cannot read you.',
 cha:'Works the crowd and builds momentum fast. Keep them down before it swells.'};
const streak=s=>{let n=0;for(let i=s.rec.length-1;i>=0&&s.rec[i];i--)n++;return n};
const boost=s=>streak(s)>=2?Math.min(45,(streak(s)-1)*15):0;
const key=s=>(s.part===2?2:1)+':'+s.me+':'+s.n;
const face=i=>{const p=POR.get(pkey(UI.find(i)));return p?`<img alt="" src="${p}">`:'<u></u>'};

function stakes(s,m){const k=m.prize,out=[];
 if(k){const had=Season.has(k),n=BELTS[k].n;out.push(had?`Win and you keep the ${n}. Lose and it is gone.`:`Win and the ${n} is yours.`)}
 if(m.type==='royal')out.push('Outlast everyone and you carry a title shot forward.');
 if(s.wk===10)out.push('The winner sets the terms for the final night.');
 if(s.wk===12)out.push('This match decides how your season is remembered.');
 out.push('A win lifts your standing with the crowd by 6; a loss costs 3.');
 return out.join(' ')}

function scout(s,m){const bl=[...new Set(m.picks)],mine=m.teams?m.teams[m.picks.indexOf(s.me)]:0;
 const foes=bl.filter(i=>i!==s.me&&!(m.teams&&m.teams[m.picks.indexOf(i)]===mine)).slice(0,3),me=UI.find(s.me);
 return foes.map(i=>{const l=UI.find(i);let best=STATS[0][0];for(const[k]of STATS)if(l[k]-me[k]*.35>l[best]-me[best]*.35)best=k;
  return `<div class="sc">${face(i)}<div><b>${esc(l.name)}</b>`+STATS.map(([k,n])=>`<span>${n}<i><u style="width:${l[k]*10}%"></u><em style="left:${me[k]*10}%"></em></i></span>`).join('')+`<p>${TIPS[best]}</p></div></div>`}).join('')}

function goals(s){const w=s.rec.filter(x=>x).length,gold=s.log&&s.log.some(e=>e.gold)||Season.mine().length>0;
 return [['Hold a championship',gold,gold?'Done':'Not yet'],['Win 8 of 12 matches',w>=8,`${Math.min(w,8)} of 8`],['Make the crowd care: love or hate, 40 either way',Math.abs(s.pop)>=40,`${Math.round(Math.abs(s.pop))} of 40`]]}

function grade(s){const w=s.rec.filter(x=>x).length,pts=w+Season.mine().length*3+goals(s).filter(g=>g[1]).length*2+(s.f.champ?3:0);
 return pts>=20?['S','The building will be telling this one for years.']:pts>=14?['A','A season worth a highlight tape.']:pts>=9?['B','Solid work. The office will call again.']:['C','Rough year. Every legend has one of these.']}

function career(s){const c=Save.get('career',{done:[],best:0,titles:0,seasons:0});
 if(s.st==='end'&&!c.done.includes(key(s))){const w=s.rec.filter(x=>x).length;c.done=[...c.done,key(s)].slice(-40);c.seasons++;c.best=Math.max(c.best,w);if(s.f.champ)c.titles++;Save.set('career',c)}
 return c}

const after0=Season.after;
Season.after=function(won,o){const s=this.s,live=s&&s.st==='match',m=live?(this.m||this.book()):null,wk=live?s.wk:0;
 const r=after0.call(this,won,o);
 if(live){(s.log||=[]).push({wk,won:!!won,vs:[...new Set(m.picks)].filter(i=>i!==s.me).map(i=>UI.find(i).name).join(', '),why:m.why,news:s.news.slice(0,2).join(' '),gold:this.mine().length>0});this.save()}
 return r};

const start0=Season.start;
Season.start=function(){const r=start0.apply(this,arguments);if(this.s){this.s.log=[];this.save()}return r};

const draw0=Season.draw;
Season.draw=function(){draw0.apply(this,arguments);const s=this.s;if(!s)return;const B=$('#sbody'),end=s.st==='end';
 const add=(html,where)=>{const d=document.createElement('div');d.className='ds';d.innerHTML=html;if(where)where.before(d);else B.append(d);return d};
 if(!end){const m=this.book(),champs=B.querySelector('.champs'),n=streak(s),b=boost(s);
  add(`<p class="stk"><b>At stake:</b> ${esc(stakes(s,m))}</p>`+(n>=2?`<p class="stk hot"><b>${n} wins in a row.</b> You start this match with ${b}% momentum already built.</p>`:s.rec.length&&!s.rec[s.rec.length-1]?'<p class="stk"><b>Coming off a loss.</b> Two wins in a row starts you with momentum.</p>':''),champs);
  add(`<details class="scout"><summary>Scouting report</summary><p class="key">The bar is their rating. The white mark is yours.</p>${scout(s,m)}</details>`,champs)}
 else{const g=grade(s),c=career(s);add(`<div class="grade"><b>${g[0]}</b><div><strong>Season report card</strong><p>${g[1]}</p><p>Career: ${c.seasons} season${c.seasons===1?'':'s'} finished, best record ${c.best} wins, ${c.titles} ended as champion.</p></div></div>`,B.querySelector('.champs'))}
 add('<strong>Season goals</strong>'+goals(s).map(g=>`<p class="goal ${g[1]?'ok':''}">${g[1]?'&#10003;':'&#9633;'} ${g[0]} <span>${g[2]}</span></p>`).join(''));
 if(s.log&&s.log.length)add(`<details class="log"${end?' open':''}><summary>The story so far (${s.log.length} week${s.log.length===1?'':'s'})</summary>${s.log.slice().reverse().map(e=>`<div class="e ${e.won?'w':'l'}"><b>Week ${e.wk}: ${e.won?'Win':'Loss'} vs ${esc(e.vs)}</b><p>${esc(e.why)}</p><p>${esc(e.news)}</p></div>`).join('')}</details>`)};

/* a win streak carries into the ring: momentum is added at the opening bell */
const setup0=Game.setup;
Game.setup=async function(o){this.bonusHeat=0;const r=await setup0.apply(this,arguments);if(o&&o.season&&Season.s)this.bonusHeat=boost(Season.s);return r};
const step0=Game.step;
Game.step=function(){const r=step0.apply(this,arguments);if(this.bonusHeat&&this.fight){const p=this.ws.find(w=>w.ctl==='p1');if(p)this.gain(p,this.bonusHeat);this.bonusHeat=0}return r};

const css=document.createElement('style');css.textContent=`
.ds strong{display:block;color:var(--brass);font-size:20px;margin:0 0 4px}
.ds .stk{background:rgba(42,33,29,.9);border-left:6px solid var(--brass);padding:8px 14px;margin:0 0 6px}
.ds .stk.hot{border-left-color:#d8432b}
.ds details{background:rgba(42,33,29,.9);padding:8px 14px;border-radius:0}
.ds summary{cursor:pointer;color:var(--brass);font-size:20px;font-weight:700}
.ds .key{font-size:15px;opacity:.8}
.ds .sc{display:grid;grid-template-columns:72px 1fr;gap:12px;margin:10px 0}
.ds .sc img,.ds .sc>u{width:72px;height:72px;object-fit:cover;background:var(--iron);border-radius:0}
.ds .sc span{display:grid;grid-template-columns:100px 1fr;align-items:center;gap:8px;font-size:15px}
.ds .sc i{position:relative;height:8px;background:#15100e}
.ds .sc i u{position:absolute;left:0;top:0;bottom:0;background:var(--brass)}
.ds .sc i em{position:absolute;top:-3px;bottom:-3px;width:3px;margin-left:-3px;background:#fff}
.ds .goal{font-size:17px;margin:2px 0}.ds .goal span{opacity:.7}.ds .goal.ok{color:#9ed36a}
.ds .grade{display:flex;gap:16px;align-items:center;background:rgba(42,33,29,.9);padding:10px 14px}
.ds .grade>b{font-size:74px;line-height:1;color:var(--brass)}
.ds .e{border-left:4px solid #9ed36a;padding:2px 10px;margin:8px 0}.ds .e.l{border-left-color:#d8432b}
.ds .e p{font-size:15px}`;
document.head.append(css)})();
