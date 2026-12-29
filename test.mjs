import assert from 'node:assert/strict';
import P from './engine.js';
function fresh(perks=[]){return P.start({...P.base(),perks},123)}
for(let pip=1;pip<=6;pip++){
 for(const direction of ['left','right']){
  const s=fresh();Object.assign(s,{phase:'prize',pip});
  P.act(s,direction);
  const shifted=s.pip;
  assert.equal(shifted,(pip+(direction==='left'?4:6))%6+1);
  P.act(s,direction);assert.equal(s.pip,shifted);
  P.act(s,'keep');assert.equal(s.weapon,Math.floor((shifted-1)/2));
 }
}
for(const perks of [[],P.perks]){
 const rolled=new Set(),stops=new Set();
 for(let i=0;i<100;i++){
  const s=fresh(perks);s.phase='dice';s.seed=i*38277;
  const max=perks.length?120:100;assert.equal(s.hp,max);
  P.act(s,'roll');P.act(s,'double');rolled.add(s.risk);
  const won=s.risk>=(perks.length?3:4);
  assert.equal(s.level,won?2:1);assert.equal(s.hp,won?max:max-24);
  P.act(s,'next');P.act(s,'safe');assert.equal(s.hp,max);
  s.phase='wheel';s.hp=10;
  P.act(s,i%2?'red':'blue');
  assert.equal(P.layout(s).filter(v=>v===3).length,perks.length?0:1);
  P.act(s,'spin');stops.add(s.stop);
  assert.equal(s.bonus,P.layout(s)[s.stop]);
  assert.equal(s.hp,[10,10,50,1][s.bonus]);assert.equal(s.power,[1.5,1,1,1.25][s.bonus]);
  assert.equal(s.haste,s.bonus===1?1.75:1);assert.equal(s.max,max+(s.bonus===2?40:0));
  const copy=JSON.parse(JSON.stringify(s));P.act(copy,'spin');assert.deepEqual(copy,s)
 }
 assert.equal(rolled.size,6);assert.equal(stops.size,8)
}
const broke=fresh();Object.assign(broke,{hp:24,phase:'prize',pip:2});P.act(broke,'double');assert.equal(broke.phase,'prize');
const boss=fresh();boss.phase='spin';P.act(boss,'boss');P.tick(boss,{});
Object.assign(boss.foes[0],{mode:'rush',delay:0,x:91,y:93,a:Math.PI/2});
for(let i=0;i<5;i++)P.tick(boss,{});
assert.equal(boss.foes[0].mode,'stun');
const results=[];
for(const door of ['safe','elite','idle']){
 let wins=0;
 for(let i=1;i<=25;i++){
  const meta=P.base();let s=P.start(meta,i*78191);
  for(let j=0;j<60*160;j++){
   const t=s.t*1.12;
   P.tick(s,door==='idle'?{}:{x:180+115*Math.cos(t)-s.p.x,y:210+134*Math.sin(t)-s.p.y,fan:j%120===40});
   if(s.phase==='fight')continue;
   if(s.phase==='win'||s.phase==='loss')break;
   for(const choice of !s.room?['roll','keep',door==='elite'?'elite':'safe']:['spin','boss'])P.act(s,choice);
   s=JSON.parse(JSON.stringify(s));
  }
  if(s.phase==='win'){wins++;assert.equal(s.earned,door==='elite'?12:9);results.push(s.t)}
  else {assert.equal(s.phase,'loss');assert.ok(s.last)}
  P.finish(meta,s);P.finish(meta,s);
  assert.equal(meta.souls,s.earned);assert.equal(meta.runs,1);assert.equal(meta.history.length,1)
 }
 console.log(door,wins+'/25 won');
 if(door==='idle')assert.equal(wins,0);
 else assert.ok(wins>0)
}
console.log('Winning combat seconds',Math.round(Math.min(...results)),Math.round(Math.max(...results)));

// The second stage is replayable with the latest winning loadout, including old saves.
assert.equal(P.upstairs(P.base(),0),null);
const profile={...P.base(),wins:1,runs:1,perks:['coat','kit'],history:[{room:2,weapon:1,level:2,bonus:2,win:true}]};
const carry=P.upstairs(profile,9);
assert.deepEqual([carry.room,carry.weapon,carry.level,carry.hp,carry.max,carry.respins],[3,1,2,160,160,2]);
assert.equal(P.upstairs({...profile,history:[]},5).weapon,0);
carry.phase='slots';P.act(carry,'pull');
for(const c of ['hold0','hold1','hold2','respin'])P.act(carry,c);
assert.equal(carry.respins,2);
const first=carry.reels[0];
for(const c of ['hold1','respin','respin','respin'])P.act(carry,c);
assert.equal(carry.reels[0],first);assert.equal(carry.respins,0);
for(const [i,power,quick,hp] of [[0,80,0,0],[1,0,4,0],[2,0,0,72]]){
 const r={...carry,reels:[i,i,i]};
 assert.deepEqual(P.payout(r),{jackpot:true,power,quick,hp});
 P.act(r,'take');P.act(r,'take');assert.equal(r.earned,3);
 assert.equal(r.max,160+hp);assert.equal(r.power,1+power/100);assert.equal(r.quick,quick)
}
for(let face=2;face<=8;face++){
 const draws=new Set();
 for(let i=0;i<100;i++){
  for(const cmd of ['higher','lower','hold']){
   const hand={phase:'cards',perks:[],face,seed:38277*i};
   P.act(hand,cmd);assert.equal(hand.phase,'reveal');
   if(cmd==='hold'){assert.equal(hand.shields,1);continue}
   assert.notEqual(hand.draw,face);draws.add(hand.draw);
   assert.equal(hand.shields,2*Number((hand.draw>face)===(cmd==='higher')))
  }
 }
 assert.equal(draws.size,8)
}
const testLane=(safe,shields)=>{
 const r=P.upstairs(profile,41);r.shields=shields;
 r.lane={horizontal:false,safe,ttl:P.step,duration:1};P.tick(r,{});
 return [r.hp,r.gold,r.shields]
};
assert.deepEqual(testLane(1,1),[160,1,1]);
assert.deepEqual(testLane(0,1),[160,0,0]);
assert.deepEqual(testLane(2,0),[146,0,0]);
for(const door of ['cash','high']){
 let won=0;
 for(let i=0;i<12;i++){
  const m={...P.base(),wins:1,ticket:{weapon:i%3,level:1,bonus:Math.floor(i/3)}};
  let s=P.upstairs(m,(i+1)*171101);
  for(let j=0;j<9000;j++){
   const {p,lane:l}=s,angle=1.1*s.t;
   let x=180+120*Math.cos(angle)-p.x,y=210+136*Math.sin(angle)-p.y;
   if(l&&l.ttl>0){
    if(l.horizontal)y=(l.safe+.5)*140-p.y;
    else x=(l.safe+.5)*120-p.x
   }
   P.tick(s,{x,y,fan:true});
   if(s.phase==='fight')continue;
   if(['win','loss'].includes(s.phase))break;
   const cmds=s.phase==='slots'?['pull','take',door]:['hold','lady'];
   for(const cmd of cmds)P.act(s,cmd);
   s=JSON.parse(JSON.stringify(s))
  }
  assert.ok(['win','loss'].includes(s.phase));
  if(s.phase==='win'){
   won++;assert.ok(s.gold>0);
   assert.equal(s.earned,(door==='cash'?16:20)+(P.payout(s).jackpot?3:0))
  }
  P.finish(m,s);P.finish(m,s);assert.equal(m.souls,s.earned);
  const retry=P.upstairs(m,55);
  assert.equal(retry.room,3);assert.equal(retry.weapon,i%3);assert.equal(retry.hp,retry.max);
  assert.equal(retry.earned,0);assert.equal(retry.quick,undefined)
 }
 assert.ok(won>0);console.log('Lucky Seven',door,won+'/12 won')
}
