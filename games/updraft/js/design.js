/* What the match is about: captains with something to say, three challenges, a coach, a ladder you can see and courts you can preview. Produced by Jack Orville Rose Jr */
import {CREWS} from './roster.js';
/* before the tip, after they beat you, after you beat them */
export const TALK={
  kites:['Juno Vale','We fly kites off this roof. Mind the string.','Told you. The wind likes us.','Fine. You closed out. Nobody ever closes out.'],
  tide:['Marisol Quay','Tide comes in from the sideline. Keep your feet dry.','Trapped and washed out. Come back at low water.','You passed out of it. Harbor rules say that earns respect.'],
  foxes:['Ines Calder','Hold that ball tight. Tighter.','We will be keeping the ball. And your laces.','All right, pockets full of nothing. Well played.'],
  lanterns:['Hana Brightwell','Night market is open. Look up.','Did you see how high we were? You did. You watched.','You owned the vents. Noodles are on us.'],
  boiler:['Greta Holm','Shift starts now. No complaints about elbows.','Clocked you out early.','Spun right past us. Rufus is still looking for you.'],
  glass:['Linnea Moss','We will wait for the open one. We can wait all night.','Patience. It grows on rooftops.','You did not let us wait. Clever.'],
  ferry:['Zadie Croft','Last boat leaves in ninety seconds. Keep up.','Missed the ferry.','Nobody gets back that fast. Except you, apparently.'],
  storm:['Imogen Vey','Show me something once. It will only work once.','I have seen all of it now.','That was new. I have not had a new one in years.']};
const sum=(p,k)=>p.reduce((n,x)=>n+x.box[k],0),mine=s=>s.p.filter(p=>p.team===0);
const POOL=[
  ['Throw down 3 dunks',s=>sum(mine(s),'dunk')>=3],
  ['Set up 2 baskets with a pass',s=>sum(mine(s),'ast')>=2],
  ['Get 3 steals or blocks',s=>sum(mine(s),'stl')+sum(mine(s),'blk')>=3],
  ['Both players score 6 or more',s=>mine(s).every(p=>p.box.pts>=6)],
  ['Sink half your shots',s=>sum(mine(s),'fga')>=6&&sum(mine(s),'fgm')*2>=sum(mine(s),'fga')]];
export const challenges=(sim,foe)=>[['Win by 6 or more',s=>s.score[0]-s.score[1]>=6],POOL[foe%POOL.length],POOL[(foe+2)%POOL.length]].map(([t,f])=>[t,!!f(sim)]);
export const list=c=>c.map(([t,ok])=>`<li class="${ok?'ok':''}">${ok?'\u2605':'\u2606'} ${t}</li>`).join('');
/* one thing to try next time, read from the box score */
export function coach(sim){
  const m=mine(sim),them=sim.p.filter(p=>p.team===1),fga=sum(m,'fga'),pct=fga?sum(m,'fgm')/fga:0;
  if(fga<6)return'Coach: you barely got a shot up. Take the first open look.';
  if(pct<.4)return'Coach: too many misses. Let go at the top of the jump, or take it in and dunk.';
  if(!sum(m,'dunk'))return'Coach: no dunks. Stand on a vent as it blows, then turbo and shoot.';
  if(sum(m,'ast')<1)return'Coach: your partner is open. Pass before you shoot.';
  if(sum(m,'stl')+sum(m,'blk')<2)return'Coach: defend. Jump as they rise, or reach in while they dribble.';
  if(sum(them,'dunk')>2)return'Coach: they are living at the rim. Get to the vents first.';
  return'Coach: that is how it is played. Try a harder difficulty.';
}
/* a picture of each court, drawn from the same colours the court is built with */
export function courtArt(T){
  const bld=[0,1,2,3,4,5,6].map(i=>`<rect x="${i*17}" y="${22-(i*7%13)}" width="15" height="${18+(i*7%13)}" fill="${T.bld[i%T.bld.length]}"/>`).join('');
  return`<svg viewBox="0 0 119 60" aria-hidden="true"><rect width="119" height="40" fill="${T.hor}"/><rect width="119" height="16" fill="${T.top}"/>${bld}<rect y="40" width="119" height="20" fill="${T.court[0]}"/><rect y="40" width="30" height="20" fill="${T.court[1]}"/><rect x="89" y="40" width="30" height="20" fill="${T.court[1]}"/><path d="M59 40V60M30 40V60M89 40V60" stroke="${T.line}" fill="none"/></svg>`;
}
export const ladderStrip=(order,rung)=>order.map((c,i)=>{const t=CREWS[c];return`<li class="${i<rung?'done':i===rung?'here':''}" style="--a:${t.a};--c:${t.c}"><b>${i<rung?'\u2713':i+1}</b><span>${t.short}</span></li>`}).join('');
