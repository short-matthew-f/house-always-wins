'use strict';
// The simulation owns combat, odds and payouts. Art and input never consume its rolls.
const Pit=(()=>{
 const TAU=Math.PI*2,W=360,H=420,step=1/60;
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
 const pillars=[{x:91,y:152,r:18},{x:269,y:268,r:18}];
 const gates=[[60,27],[180,27],[300,27],[334,116],[334,210],[334,335],[295,393],[180,393],[55,393],[26,335],[26,210],[26,108]];
 const guns=['Halo','Live wire','Buckshot'];
 const wheelNames=['Power','Haste','Heart','Debt'];
 const wheel=[0,3,1,0,2,3,1,0];
 const perks=['widow','loaded','coat','kit','iris'];
 const base=()=>({souls:0,wins:0,runs:0,perks:[],history:[],sound:true});
 function rng(s){
  s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296
 }
 function start(meta,seed){
  let hp=meta.perks.includes('coat')?120:100;
  const s={seed,perks:[...meta.perks],max:hp,hp,weapon:-1,level:1,power:1,haste:1,bonus:-1,
    earned:0,t:0,kills:0,elite:false,phase:'fight',down:false,nudged:false,uid:0};
  room(s,0);return s
 }
 // Each floor is banked independently. Old saves keep their most recent winning kit.
 function ticket(meta){
  if(!meta.wins)return null;
  return meta.ticket||meta.history.find(h=>h.win&&h.room===2)||{weapon:0,level:1,bonus:0}
 }
 function prize(s,bonus){
  s.bonus=bonus;
  if(bonus===0)s.power=1.5;
  if(bonus===1)s.haste=1.75;
  if(bonus===2){s.max+=40;s.hp+=40}
  if(bonus===3)s.power=1.25
 }
 function upstairs(meta,seed){
  const gear=ticket(meta);
  if(!gear)return null;
  const s=start(meta,seed);
  s.weapon=gear.weapon;s.level=gear.level;prize(s,gear.bonus);
  s.respins=1+Number(s.perks.includes('kit'));s.shields=0;s.gold=0;
  room(s,3);return s
 }
 function mirrorTicket(meta){
  return meta.glass||meta.history.find(h=>h.win&&h.room===5)
 }
 function mirrors(meta,seed){
  const gear=mirrorTicket(meta);
  if(!gear)return null;
  const s=start(meta,seed);
  s.weapon=gear.weapon;s.level=gear.level;prize(s,gear.bonus);
  s.copies=1;s.crosses=0;s.shields=0;
  room(s,6);return s
 }
 const maps=[
  [[0,'cc'],[2.8,'ccc'],[5.8,'ctcb'],[9,'ccbc'],[13,'tccbc'],[17,'btcbcc']],
  [[0,'ctcc'],[2.6,'ccbbc'],[6,'tctccb'],[9,'cbcbc'],[13,'ccctcc'],[17,'bctcbt'],[21,'bcbtccb']],
  [[0,'D']],
  [[0,'ccg'],[3,'bccb'],[6,'gcct'],[9,'bbcgcc'],[12,'ggbcc'],[15,'tcgccb'],[18,'cbgtgbc']],
  [[0,'btgc'],[3,'cgcgb'],[6,'tcbgcb'],[9,'bbctgc'],[12,'gtcgbc'],[15,'tccgcgg'],[18,'bbcggtc'],[21,'ctggtbcb']],
  [[0,'L']],
  [[0,'m'],[2.5,'ccbc'],[5,'mtcc'],[8,'bcmbc'],[11,'gcmcc'],[14,'tmbccg'],[17,'mbgtcmb']],
  [[0,'cmmb'],[3,'tgcmb'],[6,'ctgbmc'],[9,'bmcmtgc'],[12,'bggmcmt'],[15,'ccmmtgc'],[18,'bggmbcmc'],[21,'bcmtgmbc']],
  [[0,'K']]
 ];
 function room(s,k){
  s.phase='fight';s.room=k;s.clock=0;s.spawn=0;s.foes=[];s.shots=[];s.rings=[];s.serial=0;
  if(k>=3&&k<6){s.lane=null;s.strikes=0;s.nextStrike=k===5?1.1:2.5}
  s.p={x:k>=6?62:180,y:k===2||k===5?310:k>=6?210:215,r:10,a:-Math.PI/2,dir:-Math.PI/2,dash:0,inv:0,cool:0,fan:0,burst:0,shot:0,ammo:6,reload:0};
 }
 function spawn(s,type,index){
  const [x,y]=gates[index%12],def={c:[29,11,44],b:[22,10,66],t:[52,13,16],D:[1700,25,44],g:[62,13,34],L:[3900,25,0],m:[100,12,44],K:[4650,24,0]}[type];
  const hp=Math.round(def[0]*(s.room===1?(s.elite?1.48:1.14):s.room===3?1.18:s.room===4?(s.elite?1.62:1.32):s.room===6?1.45:s.room===7?(s.elite?2.2:1.72):1));
  const boss=type==='D'||type==='L'||type==='K';
  s.foes.push({id:++s.uid,type,x:boss?180:x,y:type==='K'?210:boss?83:y,r:def[1],hp,max:hp,speed:def[2]*(s.elite&&s.room===1?1.2:1),delay:boss?.45:.56,cd:boss?1.65:1.3+rng(s)*1.5,mode:'walk',age:0,blink:0,blade:0,turn:0,a:0})
 }
 function enter(s,types){
  const n=Math.floor(rng(s)*12);
  for(const [i,type] of [...types].entries()){
   let gate=(n+[0,5,8,3,10,6,1,9,4,11,7,2][i])%12;
   for(let j=0;j<12;j++){
    const [x,y]=gates[gate];
    if(Math.hypot(x-s.p.x,y-s.p.y)>94&&!s.foes.some(f=>f.delay>0&&Math.hypot(x-f.x,y-f.y)<25))break;
    gate=(gate+1)%12
   }
   spawn(s,type,gate)
  }
 }
 function repel(a,b,r){
  const d=dist(a,b);
  if(d<r){const t=angle(b,a);a.x+=Math.cos(t)*(r-d);a.y+=Math.sin(t)*(r-d);return true}
  return false
 }
 function walk(a,dir,v){
  a.x+=Math.cos(dir)*v;a.y+=Math.sin(dir)*v;
  let crash=false;
  for(const b of pillars)if(repel(a,b,b.r+a.r))crash=true;
  const x=clamp(a.x,13+a.r,W-13-a.r),y=clamp(a.y,13+a.r,H-13-a.r);
  crash=crash||a.x!==x||a.y!==y;a.x=x;a.y=y;
  return crash
 }
 function chase(f,p,v){
  let dir=angle(f,p);
  for(const b of pillars){
   const a=angle(f,b)-dir,d=dist(f,b),side=Math.sin(a)*d;
   if(Math.cos(a)>0&&d<b.r+f.r+12&&Math.abs(side)<b.r+f.r+1&&d<dist(f,p))
    dir=angle(f,b)+(side>=0?-1:1)*1.42
  }
  walk(f,dir,v)
 }
 function bullet(s,o,a,speed,hit,hostile=false){
  s.shots.push({x:o.x,y:o.y,dx:speed*Math.cos(a),dy:speed*Math.sin(a),hit,hostile,r:hostile?5:3,ttl:4})
 }
 const nearest=(o,arr,except)=>arr.reduce((best,f)=>f.hp>0&&f.delay<=0&&f!==except&&(!best||dist(o,f)<dist(o,best))?f:best,null);
 function hurt(s,amt,emit,source){
  if(s.p.inv>0||s.hp<=0)return;
  if(s.shields){s.shields--;s.p.inv=.86;emit('block',s.p);return}
  s.last=source+" (−"+amt+" HP)";s.hp=Math.max(0,s.hp-amt);s.p.inv=.79;emit('hurt',s.p,amt)
 }
 function hit(s,f,n,emit){
  if(f.hp<=0)return;
  n=Math.round(n*s.power*(f.mode==='stun'?1.75:1));
  f.hp-=n;f.blink=.075;emit('hit',f,n);
  if(f.hp<=0){s.kills++;emit('kill',f)}
 }
 function barrage(s,f,count,emit){
  for(let i=0;i<count;i++)bullet(s,f,i*TAU/count+f.turn*.4,95,13,true);
  emit('fire',f)
 }
 function updateBoss(s,f,emit){
  const p=s.p;
  if(f.mode==='aim'){
   if(f.cd<=0){f.mode='rush';f.cd=.86;emit('charge',f)}
  }else if(f.mode==='rush'){
   const crash=walk(f,f.a,468*step);
   if(dist(f,p)<f.r+p.r+1)hurt(s,26,emit,'Charge');
   if(crash||f.cd<=0){
    const column=pillars.some(b=>dist(f,b)<b.r+f.r+.2);
    f.mode=column?'stun':'rest';f.cd=column?2.15:.62;
    emit(column?'stun':'slam',f);
    if(!column)barrage(s,f,10,emit)
   }
  }else if(f.mode==='rest'||f.mode==='stun'){
   if(f.cd<=0){f.mode='walk';f.cd=1.9;f.turn++;
    barrage(s,f,f.hp<f.max/2?20:14,emit);if(f.turn%2)enter(s,f.hp<f.max/2?'bcct':'cc')}
  }else{
   chase(f,p,f.speed*step);f.a=angle(f,p);
   if(f.cd<=0){if(f.turn)barrage(s,f,10,emit);f.mode='aim';f.cd=.92;emit('tell',f)}
  }
 }
 // The same normalized rectangles drive the warning, the flash and the hit check.
 function laneAt(p,horizontal){
  return clamp(Math.floor(horizontal?p.y/140:p.x/120),0,2)
 }
 function payline(s,emit){
  const lady=s.foes.find(f=>f.type==='L'),furious=lady&&lady.hp<lady.max/2;
  if(!s.lane&&s.clock>=s.nextStrike){
   const horizontal=s.room!==3&&s.strikes%2===1;
   const here=laneAt(s.p,horizontal);
   const safe=here===1?(rng(s)<.5?0:2):1;
   const duration=s.room===3?1.85:furious?1.22:1.56;
   s.lane={horizontal,safe,duration,ttl:duration};
   s.strikes++;emit('tell',s.p)
  }
  const lane=s.lane;
  if(!lane)return;
  const prev=lane.ttl;lane.ttl-=step;
  if(prev>0&&lane.ttl<=0){
   lane.paid=laneAt(s.p,lane.horizontal)===lane.safe;
   if(lane.paid){
    s.gold++;s.shots=s.shots.filter(q=>!q.hostile);
    s.p.inv=Math.max(.42,s.p.inv);emit('cash',s.p);
    for(const f of s.foes)if(f.delay<=0&&f.hp>0){
     hit(s,f,f.type==='L'?320:50,emit);
     if(f.type==='L'){f.mode='stun';f.cd=1.35;emit('stun',f)}
    }
   }else hurt(s,s.room===3?14:20,emit,'Red lane');
   s.nextStrike=s.clock+(s.room===3?2.65:s.room===4?2.1:furious?1.4:1.85)
  }
  if(lane.ttl<-.24)s.lane=null
 }
 function ladyLuck(s,f,emit){
  if(f.mode==='stun'){
   if(f.cd<=0){f.mode='walk';f.cd=.7}
   return
  }
  const mad=f.hp<f.max/2;
  f.x+=clamp(180+114*Math.sin(f.age*1.24)-f.x,-2.4,2.4);
  f.y+=clamp(105+43*Math.sin(f.age*1.75)-f.y,-1.5,1.5);
  if(f.cd<=0){
   f.turn++;f.cd=mad?1.1:1.45;
   if(f.turn%2){
    const a=angle(f,s.p);
    for(let i=-3;i<=3;i++)bullet(s,f,a+i*.29,151,15,true)
   }else{
    barrage(s,f,mad?19:14,emit);
    if(f.turn%4===2)enter(s,mad?'bg':'bb')
   }
   emit('fire',f)
  }
 }
 function scarab(s,f,emit){
  if(f.mode==='walk'){
   chase(f,s.p,f.speed*step);
   if(f.cd<.76){f.mode='aim';f.a=angle(f,s.p)}
  }else if(f.cd<=0){
   for(const speed of [104,160,224])bullet(s,f,f.a,speed,14,true);
   f.cd=2.25;f.mode='walk';emit('fire',f)
  }
 }
 // A reflected position ignores pillars. Use the same endpoints for art and damage.
 function images(s){
  if(!s.copies)return [];
  const {x,y}=s.p;
  return [{x:W-x,y},{x,y:H-y},{x:W-x,y:H-y}].slice(0,s.copies)
 }
 function linked(p,q,f){
  const dx=q.x-p.x,dy=q.y-p.y;
  const t=clamp(((f.x-p.x)*dx+(f.y-p.y)*dy)/(dx*dx+dy*dy||1),0,1);
  return Math.hypot(f.x-p.x-dx*t,f.y-p.y-dy*t)<f.r+9
 }
 function echo(s,heavy,emit){
  const copies=images(s),target=nearest(s.p,s.foes);
  for(const q of copies){
   if(target){bullet(s,q,angle(q,target),510,heavy?13:7);s.shots.at(-1).glass=true}
  }
  for(const f of s.foes){
   if(f.delay>0||f.hp<=0||!copies.some(q=>linked(s.p,q,f)))continue;
   s.crosses++;hit(s,f,heavy?65:35,emit);
   if(f.type==='K'&&f.mode==='cast'){
    f.mode='stun';f.cd=1.32;s.shots=s.shots.filter(q=>!q.hostile);emit('shatter',f)
   }
  }
 }
 function mimic(s,f,emit){
  if(f.imitate&&f.age<1.7)return;
  if(f.mode==='walk'){
   chase(f,s.p,f.speed*step);
   if(f.cd<=.86){f.a=angle(f,s.p);f.mode='aim';emit('cock',f)}
  }else if(f.cd<=0){
   for(const i of [-1,0,1])bullet(s,f,f.a+.17*i,180,16,true);
   f.mode='walk';f.cd=2.2
  }
 }
 function lookingGlass(s,f,emit){
  if(f.mode==='walk'){
   const a=f.age*1.36;
   f.x+=clamp(180+85*Math.sin(a)-f.x,-2,2);
   f.y+=clamp(210+119*Math.sin(a*.8)-f.y,-2,2);
   if(f.cd<=0){
    f.mode='cast';f.cd=f.castTime=f.hp<f.max/2?1.32:1.72;emit('tell',f)
   }
  }else if(f.mode==='cast'){
   if(f.cd<=0){
    barrage(s,f,20,emit);
    for(let i=-2;i<=2;i++)bullet(s,f,angle(f,s.p)+i*.26,178,17,true);
    f.mode='rest';f.cd=.75
   }
  }else if(f.cd<=0){
   f.mode='walk';f.cd=2;f.turn++;
   enter(s,f.turn%2?'m':'bb');barrage(s,f,10,emit)
  }
 }
 function tick(s,input,emit=()=>{}){
  if(s.phase!=='fight')return;
  const dt=step,p=s.p,foes=s.foes;
  s.t+=dt;s.clock+=dt;
  const wave=maps[s.room][s.spawn];
  if(wave&&s.clock>=wave[0]){
   const extra=[1,4,7].includes(s.room)&&s.elite?(s.spawn%2?'b':'c'):'';
   enter(s,wave[1]+extra);
   if(s.room===6&&!s.spawn)Object.assign(s.foes[0],{x:180,y:210,cd:2.4,imitate:true,hp:250,max:250});
   s.spawn++
  }
  for(const k of ['inv','cool','fan','dash','shot','reload'])p[k]=Math.max(0,p[k]-dt);
  if(input.x||input.y)p.dir=Math.atan2(input.y,input.x);
  if(input.dash&&!p.cool){
   p.cool=2.35;p.dash=.155;p.roll=p.dir;p.inv=Math.max(p.inv,.35);emit('dash',p)
  }
  if(input.fan&&!p.fan){p.burst=10;p.fan=6-(s.quick||0);p.shot=0;p.reload=0;p.ammo=6;emit('fan',p)}
  if(p.dash)walk(p,p.roll,505*dt);
  else if(input.x||input.y)walk(p,p.dir,127*Math.min(1,Math.hypot(input.x,input.y))*dt);
  // The opening impostor shadows the player long enough to demonstrate the beam.
  const demo=foes[0];
  if(demo?.imitate&&demo.age<1.7)demo.y=p.y;
  if(s.room>=3&&s.room<6)payline(s,emit);
  const target=nearest(p,foes);
  if(target){p.a=angle(p,target);if(s.copies)s.focus={x:target.x,y:target.y}}
  if(target&&!p.shot&&!p.reload){
   p.shot=p.burst?.065:(.196/s.haste);s.serial++;
   const heavy=!p.burst&&p.ammo===1;
   bullet(s,p,p.a,470,heavy?27:14);
   if(s.weapon===2)for(let i=1;i<=s.level;i++)for(const sign of [-1,1])bullet(s,p,p.a+sign*.165*i,450,10);
   if(s.copies)echo(s,heavy,emit);
   if(s.weapon===1&&s.serial%3===0){
    let prev=p;const pool=foes.slice();
    for(let i=0;i<1+2*s.level;i++){
     const next=nearest(prev,pool);if(!next)break;
     emit('arc',prev,next);hit(s,next,17*s.level,emit);
     pool.splice(pool.indexOf(next),1);prev=next
    }
   }
   emit(heavy?'crit':'shot',p);
   if(p.burst)p.burst--;
   else if(!--p.ammo){p.reload=.56/s.haste;p.ammo=6}
  }
  for(const f of foes){
   if(f.hp<=0)continue;
   f.age+=dt;f.delay-=dt;f.blink-=dt;f.blade-=dt;
   if(f.delay>0)continue;
   if(s.weapon===0&&f.blade<=0&&dist(p,f)<f.r+52){
    f.blade=.28;hit(s,f,23*s.level,emit);emit('cut',f);
    if(f.hp<=0)continue
   }
   f.cd-=dt;
   if(f.type==='D')updateBoss(s,f,emit);
   else if(f.type==='K')lookingGlass(s,f,emit);
   else if(f.type==='L')ladyLuck(s,f,emit);
   else{
    if(f.type==='m')mimic(s,f,emit);
    else if(f.type==='g')scarab(s,f,emit);
    else if(f.type==='t'){
     if(dist(f,p)>155)chase(f,p,f.speed*dt);
     if(f.cd<.65&&f.mode==='walk'){f.a=angle(f,{x:p.x+Math.cos(p.dir)*42,y:p.y+Math.sin(p.dir)*42});f.mode='aim'}
     if(f.cd<=0){
      for(const i of [-2,-1,0,1,2])bullet(s,f,f.a+i*.31,128,12,true);
      emit('fire',f);f.cd=2.6;f.mode='walk'
     }
    }else{
     const speed=f.type==='b'&&f.cd<.5?f.speed*2:f.speed;
     if(f.cd<0)f.cd=2.1;
     chase(f,p,speed*dt)
    }
    for(const other of foes)if(other!==f&&other.delay<=0)repel(f,other,f.r+other.r-2);
    walk(f,0,0)
   }
   if(f.mode!=='stun'&&!(f.imitate&&f.age<1.7)&&dist(f,p)<f.r+p.r)hurt(s,f.type==='D'?18:12,emit,{c:'Card',b:'Bat',t:'Bellhop',D:'Doorman',g:'Scarab',L:'Lady Luck',m:'Impostor',K:'Glass King'}[f.type])
  }
  for(const q of s.shots){
   q.ttl-=dt;q.x+=q.dx*dt;q.y+=q.dy*dt;
   if(q.x<0||q.y<0||q.x>W||q.y>H||q.hostile&&pillars.some(b=>dist(q,b)<b.r+3))q.ttl=0;
   if(q.ttl<=0)continue;
   if(q.hostile){
    if(dist(p,q)<p.r+q.r){q.ttl=0;hurt(s,q.hit,emit,({12:'Bellhop shot',13:'Chip volley',14:'Scarab shot',15:'Lady Luck',16:'Impostor',17:'Glass King'})[q.hit])}
   }else{
    const f=foes.find(f=>f.hp>0&&f.delay<=0&&dist(q,f)<f.r+4);
    if(f){q.ttl=0;hit(s,f,q.hit,emit)}
   }
  }
  s.shots=s.shots.filter(q=>q.ttl>0);s.foes=foes.filter(f=>f.hp>0);
  if(s.hp<=0){s.phase='loss';s.earned+=1}
  else if(s.room===2&&!s.foes.some(f=>f.type==='D')){s.phase='win';s.earned+=5}
  else if(s.room===5&&!s.foes.some(f=>f.type==='L')){s.phase='win';s.earned+=10}
  else if(s.room===8&&!s.foes.some(f=>f.type==='K')){s.phase='win';s.earned+=14}
  else if(!s.foes.length&&s.spawn===maps[s.room].length){
   if(s.room===6){s.earned+=4;deal(s);return}
   if(s.room===7){
    s.earned+=s.elite?9:4;s.phase='monte';
    s.swaps=Array.from({length:5},()=>Math.floor(rng(s)*3));return
   }
   if(s.room===3){s.earned+=3;s.phase='slots';return}
   if(s.room===4){
    s.earned+=s.elite?7:3;
    s.face=2+Math.floor(rng(s)*7);s.phase='cards';return
   }
   s.earned+=s.room===0?2:s.elite?5:2;
   s.phase=s.room===0?'dice':'wheel'
  }
 }
 const symbols=['7','ϟ','♥'];
 function payout(s){
  const count=symbols.map((_,i)=>s.reels.filter(r=>r===i).length);
  const jackpot=count.includes(3);
  if(jackpot)count[count.indexOf(3)]++;
  return {power:count[0]*20,quick:count[1],hp:count[2]*18,jackpot}
 }
 // Single deck. The dealer draws on 16 and stands on soft 17.
 function total(cards){
  const low=cards.reduce((v,n)=>v+Math.min(10,n),0);
  return low<=11&&cards.includes(1)?low+10:low
 }
 function deal(s){
  s.deck=Array.from({length:52},(_,i)=>1+i%13);
  for(let i=51;i>0;i--){
   const j=Math.floor(rng(s)*(i+1));
   [s.deck[i],s.deck[j]]=[s.deck[j],s.deck[i]]
  }
  s.hand=[s.deck.pop(),s.deck.pop()];s.dealer=[s.deck.pop(),s.deck.pop()];
  s.phase='blackjack';
  if(total(s.hand)===21||total(s.dealer)===21)settle(s)
 }
 function settle(s){
  const player=total(s.hand);
  if(player<=21&&!(player===21&&s.hand.length===2)){
   while(total(s.dealer)<17)s.dealer.push(s.deck.pop())
  }
  const house=total(s.dealer);
  s.copies=player>21?1:house>21||player>house?3:player===house?2:1;
  s.phase='showdown'
 }
 function queen(swaps){
  let pos=1;
  for(const skip of swaps)if(pos!==skip)pos=3-skip-pos;
  return pos
 }
 function act(s,cmd){
  const has=k=>s.perks.includes(k);
  if(s.phase==='dice'&&cmd==='roll'){
   s.pip=1+Math.floor(rng(s)*6);s.phase='prize'
  }else if(s.phase==='prize'){
   if((cmd==='left'||cmd==='right')&&!s.nudged){
    s.pip=1+(s.pip+(cmd==='left'?4:6))%6;s.nudged=true
   }else if(cmd==='keep'||cmd==='double'&&s.hp>24){
    s.weapon=Math.floor((s.pip-1)/2);s.down=cmd==='double';
    if(s.down){
     s.risk=1+Math.floor(rng(s)*6);
     if(s.risk>=(has('loaded')?3:4))s.level=2;
     else s.hp-=24;
     s.phase='risk'
    }else s.phase='route'
   }
  }else if(s.phase==='risk'&&cmd==='next')s.phase='route';
  else if(s.phase==='route'&&['safe','elite'].includes(cmd)){
   s.elite=cmd==='elite';
   if(!s.elite)s.hp=Math.min(s.max,s.hp+30);
   room(s,1)
  }else if(s.phase==='wheel'){
   if(cmd==='red'||cmd==='blue')s.pick=cmd==='red'?0:1;
   if(cmd==='spin'){
    s.slots=layout(s);s.stop=Math.floor(rng(s)*8);prize(s,s.slots[s.stop]);
    if(s.bonus===3)s.hp=Math.max(1,s.hp-18);
    s.phase='spin'
   }
  }else if(s.phase==='spin'&&cmd==='boss')room(s,2);
  else if(s.phase==='slots'&&cmd==='pull'){
   s.reels=symbols.map(()=>Math.floor(rng(s)*3));
   s.holds=[false,false,false];s.phase='reels'
  }else if(s.phase==='reels'){
   if(/^hold[012]$/.test(cmd)&&s.respins){
    const i=Number(cmd[4]);s.holds[i]=!s.holds[i]
   }else if(cmd==='respin'&&s.respins&&!s.holds.every(Boolean)){
    s.reels=s.reels.map((r,i)=>s.holds[i]?r:Math.floor(rng(s)*3));s.respins--
   }else if(cmd==='take'){
    const pay=payout(s);
    s.max+=pay.hp;s.hp+=pay.hp;s.quick=pay.quick;s.power*=1+pay.power/100;
    if(pay.jackpot)s.earned+=3;
    s.phase='vault'
   }
  }else if(s.phase==='vault'&&['cash','high'].includes(cmd)){
   s.elite=cmd==='high';
   if(!s.elite)s.hp=Math.min(s.max,s.hp+30);
   room(s,4)
  }else if(s.phase==='cards'&&['hold','higher','lower'].includes(cmd)){
   if(cmd==='hold')s.shields=1;
   else{
    const r=1+Math.floor(rng(s)*8);
    s.draw=r>=s.face?r+1:r;
    s.shields=(cmd==='higher')===(s.draw>s.face)?2:0
   }
   s.phase='reveal'
  }else if(s.phase==='reveal'&&cmd==='lady')room(s,5);
  else if(s.phase==='blackjack'){
   if(cmd==='hit'){
    s.hand.push(s.deck.pop());
    if(total(s.hand)>=21)settle(s)
   }else if(cmd==='stand')settle(s)
  }else if(s.phase==='showdown'&&cmd==='doors')s.phase='gallery';
  else if(s.phase==='gallery'&&['silver','ruby'].includes(cmd)){
   s.elite=cmd==='ruby';
   if(!s.elite)s.hp=Math.min(s.max,s.hp+30);
   room(s,7)
  }else if(s.phase==='monte'&&cmd==='shuffle')s.phase='find';
  else if(s.phase==='find'&&/^guess[012]$/.test(cmd)){
   s.guess=Number(cmd[5]);s.shields=s.guess===queen(s.swaps)?2:0;
   s.phase='queen'
  }else if(s.phase==='queen'&&cmd==='king')room(s,8)
 }
 function layout(s){
  const a=wheel.slice();
  a[1]=s.pick??0;if(s.perks.includes('widow'))a[5]=s.pick??0;
  return a
 }
 function finish(meta,s){
  if(s.banked||!['win','loss'].includes(s.phase))return;
  s.banked=true;meta.souls+=s.earned;meta.runs++;if(s.phase==='win')meta.wins++;
  if(s.phase==='win'&&s.room===2)meta.ticket={weapon:s.weapon,level:s.level,bonus:s.bonus};
  if(s.phase==='win'&&s.room===5)meta.glass={weapon:s.weapon,level:s.level,bonus:s.bonus};
  meta.history.unshift({time:Math.round(s.t),weapon:s.weapon,level:s.level,room:s.room,elite:s.elite,bonus:s.bonus,win:s.phase==='win',kills:s.kills});
  meta.history.length=Math.min(8,meta.history.length)
 }
 return {mirrorTicket,mirrors,total,queen,images,linked,ticket,upstairs,payout,symbols,W,H,step,clamp,TAU,pillars,maps,base,start,tick,act,layout,finish,guns,wheelNames,perks}
})();
if(typeof module!=='undefined')module.exports=Pit;
