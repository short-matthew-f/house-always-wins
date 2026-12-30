'use strict';
const Art=(()=>{
 const {W,H,TAU,pillars}=Pit,ink='#160f1b',white='#fff0c2',red='#fd4146',gold='#ffcc68',mint='#62ffdb';
 const canvas=document.getElementById('arena'),ctx=canvas.getContext('2d'),floor=document.createElement('canvas');
 let c=ctx,scale=1,which=-1,fx=[],flash=0;
 const cache=new Map();
 function path(d,fill,stroke=ink,w=2){
  if(!cache.has(d))cache.set(d,new Path2D(d));const p=cache.get(d);
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
 }
 function rect(x,y,w,h,color,r=0,border,b=1){
  c.beginPath();c.roundRect(x,y,w,h,r);if(color){c.fillStyle=color;c.fill()}
  if(border){c.strokeStyle=border;c.lineWidth=b;c.stroke()}
 }
 function oval(x,y,a,b,col,stroke,w=1){
  c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);
  if(col){c.fillStyle=col;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
 }
 function line(x,y,X,Y,col,w=1){
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 function at(x,y,a=0){c.save();c.translate(x,y);c.rotate(a)}
 function done(){c.restore()}
 function text(x,y,s,sz,col){
  c.font='900 '+sz+'px Body, sans-serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle=ink;c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)
 }
 function glow(x,y,r,tint){
  const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,tint);g.addColorStop(1,'transparent');rect(x-r,y-r,r*2,r*2,g)
 }
 function prepare(k){
  which=k;floor.width=canvas.width;floor.height=canvas.height;c=floor.getContext('2d');
  c.setTransform(scale,0,0,scale,0,0);c.lineJoin='round';
  const tone=['#64253a','#154044','#45203d','#036259','#284278','#4d277b','#284c79','#573354','#422671'][k],dim=['#280f21','#0c202b','#1f1026','#071f28','#131830','#1d0f31','#10162c','#220e26','#12142e'][k];
  const g=c.createRadialGradient(180,196,18,180,206,245);g.addColorStop(0,tone);g.addColorStop(1,dim);
  rect(0,0,W,H,'#120f1c');
  rect(9,9,W-18,H-18,g,20,'#a36339',2);
  c.save();c.clip();
  for(let i=-18;i<30;i++){line(i*31,0,i*31+385,H,'#ffc97e0c');line(i*31,0,i*31-385,H,'#ffc97e0c')}
  for(let i=0;i<12;i++)for(let j=0;j<14;j++){
   at(31*i+13*(j%2),31*j,.78);rect(-1,-1,2,2,'#ffbf7824');done()
  }
  for(let i=0;i<1700;i++)rect(i*91.323%360,i*i*13.178%420,.8,.8,'#08020b30');
  done();
  for(const i of [15,19,26])rect(i,i,W-2*i,H-2*i,null,15,'#c68d514a',i===19?2:.7);
  for(let i=0;i<4;i++){
   at(i%2?W:0,i>1?H:0);c.scale(i%2?-1:1,i>1?-1:1);
   path('M19 83V42L42 19H83L53 25 25 53Z','#d6a45463',null);
   path('M19 67H27L67 27V19M19 58L58 19',null,'#d8a65666',1.3);
   for(let j=0;j<4;j++){at(9,56+j*39,Math.PI/4);rect(-2,-2,4,4,'#eab164');done()}
   for(let j=0;j<3;j++){at(65+j*32,9,Math.PI/4);rect(-2,-2,4,4,'#eab164');done()}
   done()
  }
  at(180,210);
  c.globalAlpha=.24;
  for(const r of [39,44,60,64,69])oval(0,0,r,r,null,'#e9b460',r===64?2:1);
  for(let i=0;i<32;i++){
   at(0,0,i*TAU/32);line(0,45,0,60,'#e9b460',.8);
   if(!(i%4))path('M-4 70L0 86 4 70Z',gold,null);done()
  }
  if(k>=6){
   // Silvered facets and cut-glass inlays along the mirror axis.
   for(let i=0;i<8;i++){
    at(0,0,i*TAU/8);
    path('M0 -54L-14 -31 0 -7 14 -31Z',i%2?'#92e2ff65':'#71c9ff',mint,1.3);
    path('M0 -54L0 -7 14 -31Z','#284269',null);done()
   }
   for(let y=-180;y<=180;y+=30){
    pathAtDiamond(0,y);
    if(k>6&&Math.abs(y)<160)pathAtDiamond(y,0)
   }
  }else if(k>=3){
   c.globalAlpha=.42;
   for(let j=-1;j<=1;j++){
    rect(j*31-14,-22,28,44,'#100d22',5,gold,2);
    text(j*31,12,'7',32,white)
   }
   for(const y of [-39,39])for(let j=-2;j<=2;j++)oval(j*12,y,2.5,2.5,gold)
  }else path('M0 -31C-7 -18 -36 -7 -24 9Q-15 20 -4 9L-10 24H10L4 9Q16 20 24 9C36 -7 7 -18 0 -31Z',gold,null);
  done();
  for(const x of [0,360])for(const y of [110,310]){
   at(x,y);glow(0,0,85,'#ff9c344f');rect(-8,-22,16,44,ink,4,'#d99546',2);
   rect(-5,-14,10,28,'#fc9231',2);rect(-4,-11,8,22,'#ffe598',3);done()
  }
  for(const x of [0,360]){
   at(x,210);rect(-13,-27,26,54,'#291724',3,'#865139',2);
   for(let i=-1;i<=1;i++)oval(0,i*14,4,4,'#fab75f');done()
  }
  for(const y of [0,420]){
   at(180,y,y?Math.PI:0);
   rect(-41,-10,82,21,'#241827',3,'#d08841',2);
   rect(-32,-3,64,15,'#c67942',2,ink,2);
   for(let j=-4;j<=4;j++)line(j*7,0,j*7,11,ink,1.4);
   for(const x of [-36,36]){glow(x,7,32,'#ffc96482');oval(x,7,3,3,'#fff6ad')}
   done()
  }
  if(k>=3){
   for(const x of [13,347])for(let i=0;i<16;i++){
    const y=45+i*22;
    if(Math.abs(y-210)<24||Math.abs(y-110)<22||Math.abs(y-310)<22)continue;
    oval(x,y,2.6,2.6,i%2?mint:gold,ink)
   }
  }
  for(const {x,y} of pillars){
   at(x,y);oval(3,6,23,19,'#0d0b1777');
   for(const [j,r,h,col] of [[2,19,14,ink],[0,19,14,'#bb7847'],[-3,17,13,'#382437']])oval(0,j,r,h,col,ink,1.5);
   rect(-14,-17,28,16,'#422637',2,ink,2);
   for(const xx of [-11,-5,1,7])rect(xx,-16,3,15,'#96604a');
   oval(0,-14,17,13,'#bd7046',ink,2);oval(0,-17,17,12,'#f0b258',ink,1.5);oval(0,-17,13,9,'#44273e');
   path('M-6 -17L0 -23 6 -17 0 -11Z',k>=2?mint:gold,null);done()
  }
  c=ctx
 }
 function pathAtDiamond(x,y){
  at(x,y);path('M0 -15L5 0 0 15 -5 0Z','#80d9fe','#d4ffff',1);done()
 }
 function hero(p,t,moving,kind=''){
  const ghost=kind==='glass',fake=kind==='fake',trim=ghost?mint:fake?'#ff535f':null;
  const face=Math.cos(p.a)<0?-1:1;
  at(p.x,p.y);oval(0,7,15,6,'#1309188a');
  if(p.inv>0)oval(0,0,16,16,'#fdf2ab20',mint,1.7);
  if(p.dash)c.rotate(p.dash*39);
  c.scale(face,1);const b=moving?Math.sin(t*20)*2:Math.sin(t*5)*.6;
  for(let i of [-1,1])rect(i*5-4,2+b*i,9,7,'#76332a',3,ink,2);
  at(0,b*.6);
  path('M-6 -8L-12 3L-3 1L0 5L9 0L6 -9Z','#285259');
  path('M-5 -7L-19 -14L-15 -8L-22 -5L-6 -3L7 -4L8 -10Z',trim||'#ff4e38',ink,1.7);
  path('M-9 -18Q-12 -5 0 -6L7 -6Q12 -9 10 -18Z',trim||white);
  oval(0,-12,3,3.6,ink);oval(8,-12,2,3.2,ink);
  path('M-17 -24Q-13 -19 -9 -21L-8 -29Q-8 -35 0 -31Q8 -35 10 -28L11 -21Q17 -20 18 -24Q20 -13 1 -14Q-19 -14 -17 -24Z',ghost?'#1c7b92':fake?'#981331':'#b96430',trim||ink,2.2);
  path('M-8 -23Q1 -21 10 -23L10 -20Q3 -18 -9 -20Z',trim||'#ffcf63',null);
  path('M-14 -19Q0 -14 15 -19',null,trim||'#ffce76',2);
  if(fake)path('M-8 -26L-15 -35 -12 -23ZM8 -26L15 -35 12 -23Z',red,'#ffad8e',1);
  done();done();
  at(p.x,p.y-4,p.a);if(face===-1)c.scale(1,-1);
  rect(6,-4,15,7,'#d3b488',2,ink,2);
  rect(9,-5,7,9,gold,2,ink,1.6);oval(7,2,4,4,white,ink,1.6);
  if(p.shot>.14||p.burst)path('M21 -2L26 -5 25 -2 34 0 25 2 26 5 21 2Z','#fff5a6','#ff982c',1);
  done()
 }
 function lady(f){
  // The croupier's tail, velvet cloak and crown are drawn in separate layers.
  const wave=Math.sin(f.age*4);
  at(0,0,wave*.05);
  path('M16 17Q43 21 35 -6Q30 -19 25 -7Q23 -3 29 1Q30 10 17 8Z','#412452',gold,2);
  path('M-9 -6Q-15 9 -28 22L-16 19 -7 24 2 19 14 24 25 19Q12 6 10 -6Z','#b31d55',gold,2);
  path('M-12 0L-9 19Q0 24 10 19L13 0Z','#1b1233');
  path('M-10 0L0 13 10 0M0 10V21',null,gold,2);
  for(const j of [-1,1]){
   at(18*j,6+wave*2*j,j*.4);
   oval(0,0,7,6,'#362042',gold,2);
   if(j<0){rect(-6,-15,12,16,white,2,ink,1.3);path('M0 -13L4 -7 0 -2 -4 -7Z',red,null)}
   done()
  }
  path('M-19 -12L-22 -31 -8 -23Q0 -27 8 -23L21 -31 19 -12Q25 4 0 6Q-23 4 -19 -12Z','#211731',gold,2);
  for(const j of [-1,1]){
   at(0,0);c.scale(j,1);
   path('M12 -21L18 -25 17 -17Z','#ed5276',null);
   path('M3 -10L16 -15Q13 -1 4 -5Z',f.mode==='stun'?white:mint,null);
   oval(9,-9,1.2,4,ink);
   path('M13 -3L24 -5M14 -1L23 1',null,white,1.2);done()
  }
  path('M-4 -4L0 0 4 -4Z','#ff7d87',null);
  path('M-10 -22L-14 -34 -5 -30 0 -41 6 -30 14 -34 10 -22Z',gold);
  path('M0 -34L4 -28 0 -24 -4 -28Z','#e22e61',null);
  done()
 }
 function lanes(l){
  const h=l.horizontal,w=h?140:120,length=h?360:420;
  const progress=1-Math.max(0,l.ttl)/l.duration;
  for(let i=0;i<3;i++){
   const safe=l.safe===i,col=safe?gold:'#ff4558';
   at(0,0);if(h)c.transform(0,1,1,0,0,0);
   c.translate(i*w,0);
   c.globalAlpha=l.ttl<=0?Math.max(0,1+l.ttl/.24)*.58:(safe?.13:.08)+progress*.13;
   rect(0,10,w,length-20,col);
   c.globalAlpha=.43;
   if(!safe){
    c.save();c.clip();
    for(let y=-w;y<length;y+=32)line(0,y,w,y+w,'#ff34484a',5);
    done()
   }
   c.globalAlpha=.94;
   for(let j=0;j<2;j++){
    const x=j?w-3:3;
    line(x,10,x,length-10,col,safe?3:1);
    at(w/2,j?length-26:26);
    rect(-w*.34,-3,w*.68,6,ink,2);
    rect(-w*.34,-2,w*.68*progress,4,col,2);done()
   }
   done();
   const x=h?180:(i+.5)*120,y=h?(i+.5)*140:210;
   if(safe){
    at(x,y);c.rotate(Math.PI*.25);rect(-21,-21,42,42,'#371d18aa',6,gold,2);done();
    text(x,y+10,'★',29,gold)
   }else{
    for(let j of [-1,1]){
     const dx=h?j*96:0,dy=h?0:j*106;
     text(x+dx,y+dy+7,'×',23,'#ff706a')
    }
   }
  }
 }
 function king(f){
  const cast=f.mode==='cast',ice='#acf2ff',rim=cast?'#ff495e':ice;
  glow(0,0,46,cast?'#fd3545ac':'#954ef9a0');
  for(let i=0;i<8;i++){
   at(0,0,i*TAU/8+f.age*(cast?1.4:.45));c.translate(0,cast?-37:-30);
   path('M0 -10L5 0 0 9 -5 0Z',cast?'#a82040':'#254587',rim,1.5);
   path('M0 -9V9L4 0Z',rim,null);done()
  }
  path('M-21 -17L-23 1 -12 17 0 27 12 17 23 1 21 -17Z','#393260',rim,2);
  path('M0 -14L-17 -7 -11 11 0 24 9 8Z','#90d9ff',null);
  path('M0 -14L18 -7 13 12 0 24Z','#4a92dc',null);
  for(const j of [-1,1]){
   at(0,0);c.scale(j,1);
   path('M2 0L17 -7 13 5 5 6Z',ink);
   path('M5 1L14 -3 11 2 6 3Z',cast?red:white,null);
   path('M0 -14L9 -30 13 -19 25 -27 20 -9 0 -5Z',gold,ink,1.5);done()
  }
  path('M0 -33L8 -15 0 -7 -8 -15Z','#bf205a',gold,2);
  path('M-6 12L0 9 6 12 0 17Z',ink,null);
  if(cast){
   c.beginPath();c.arc(0,0,44,-Math.PI/2,TAU*(1-f.cd/(f.castTime||1.72))-Math.PI/2);
   c.lineWidth=4;c.strokeStyle=red;c.stroke();text(0,57,'BREAK!',11,white)
  }
 }
 function reflections(s,moving){
  const p=s.p;
  for(const q of Pit.images(s)){
   const live=s.foes.some(f=>f.delay<=0&&Pit.linked(p,q,f));
   line(q.x,q.y,p.x,p.y,live?'#83fff375':'#49dbff40',live?14:7);
   line(q.x,q.y,p.x,p.y,live?'#e1ffff':'#74f7efaa',live?3:1.7);
   if(Math.hypot(q.x-p.x,q.y-p.y)<15)continue;
   oval(q.x,q.y+3,15,7,'#294768',mint,1.5);
   at(0,0);c.globalAlpha=.85;
   const focus=s.focus||p;
   hero({...q,a:Math.atan2(focus.y-q.y,focus.x-q.x),shot:p.shot},s.t,moving,'glass');done()
  }
 }
 function enemy(f){
  const t=f.age,m=f.type,boss=m==='D'||m==='L'||m==='K';
  at(f.x,f.y);
  if(f.delay>0){
   oval(0,0,f.r+7,f.r+7,'#ff414437',red,1.5);
   text(0,6,'!',17,white);done();return
  }
  oval(0,f.r*.6,f.r*1.25,f.r*.56,'#0b071686');
  at(0,Math.sin(t*8+f.id)*1.6);
  if(m==='K')king(f);
  else if(m==='m'){
   oval(0,3,15,7,'#87173d',red,2);
   hero({x:0,y:0,a:f.a},f.age,f.mode==='walk','fake')
  }else if(m==='L')lady(f);
  else if(m==='g'){
   oval(0,-4,12,14,'#08223a',gold,2);
   for(const j of [-1,1]){
    at(0,-3,.26*j*Math.sin(t*19));c.scale(j,1);
    path('M3 -7Q20 -17 19 -6L12 5 4 9Z','#079995',gold,1.6);
    path('M7 -1L15 -6M5 5L11 0',null,mint,1.4);
    done()
   }
   oval(0,-8,7,7,ink,gold);oval(0,-8,4,4,f.mode==='aim'?red:mint);
   path('M-5 1L0 -1 5 1 0 10Z',gold,null)
  }else if(m==='c'){
   c.rotate(.2*Math.sin(t*7));rect(-10,-14,20,27,'#ffe2aa',3,ink,2);
   rect(-8,-11,16,21,null,2,'#9c4738');
   path('M0 -8L7 0 0 9 -7 0Z','#ed2d40',null);
   path('M-7 -5L-1 -2V1L-6 -1ZM7 -5L1 -2V1L6 -1Z',ink,null);
   for(const i of [-1,1]){oval(i*10,5,3.2,3.2,white,ink,1.6);rect(i*5-3,11,6,4,ink,2)}
  }else if(m==='b'){
   for(const i of [-1,1]){
    at(i*4,0,i*Math.sin(t*20)*.5);c.scale(i,1);path('M0 0Q9 -13 19 -10L15 3Q9 -1 6 7Z','#ba63cb');done()
   }
   oval(0,-1,10,10,'#542651',ink,2);oval(0,-1,7,7,ink,'#f585c7',1.5);
   for(const i of [-1,1])oval(i*3,-2,1.7,2.7,'#ffe398')
  }else{
   if(boss)c.scale(1.75,1.75);
   for(const i of [-1,1]){
    rect(i*6-4,6,9,8,'#28182b',3,ink,2);
    at(i*11,2);oval(0,0,6,7,'#ab2836',ink,2);oval(i*2,2,5,5,'#ffdfab',ink,2);done()
   }
   rect(-11,-12,22,22,'#a52235',4,ink,2);
   rect(-6,-6,12,12,'#de3e34',1,gold,1);
   oval(0,-2,1.5,1.5,white);oval(0,3,1.5,1.5,white);
   if(boss)path('M-9 -12Q-19 -14 -18 -26L-7 -19ZM9 -12Q19 -14 18 -26L7 -19Z',gold);
   rect(-12,-20,24,15,'#431728',7,ink,2);
   path('M-9 -16L-2 -13 -3 -9 -8 -10ZM9 -16L2 -13 3 -9 8 -10Z','#fff398',null);
   rect(-10,-27,20,10,'#df3b35',3,ink,2);
   rect(-12,-21,24,4,gold,2,ink,1.2);oval(0,-24,2.2,2,gold)
  }
  done();
  if(f.blink>0)oval(0,-4,f.r,f.r,'#fffadb88');
  if(f.hp<f.max&&!boss){rect(-11,16,22,3,ink);rect(-10,16,20*f.hp/f.max,2,'#ff6c57')}
  if(boss&&f.mode==='stun')text(0,33,'STUNNED',11,mint);
  done()
 }
 function effect(type,a,b){
  if(type==='shatter'){
   fx.push({x:a.x,y:a.y-35,label:'SHATTER!',dx:0,dy:-28,t:.72,col:mint});type='stun'
  }
  if(type==='hurt')flash=.24;
  if(type==='cash'||type==='block')fx.push({x:a.x,y:Math.max(50,a.y-36),dx:0,dy:-32,t:.66,col:type==='cash'?gold:mint,label:type==='cash'?'PAYLINE!':'BLOCK'});
  const spark=['cash','block','kill','dash','stun','crit','hurt','cut','slam'].includes(type);
  if(!spark&&type!=='arc'&&type!=='hit')return;
  const col=type==='hurt'?red:type==='dash'||type==='cut'?mint:gold;
  if(spark)for(let i=0;i<7;i++){
   const dir=i*TAU/7;
   fx.push({x:a.x,y:a.y,dx:Math.cos(dir)*72,dy:Math.sin(dir)*72,t:.24,col})
  }
  if(type==='hit'||type==='hurt'){
   const recent=type==='hit'&&fx.find(o=>o.id===a.id&&o.t>.20);
   if(recent)recent.label+=b;
   else fx.push({id:type==='hit'?a.id:null,x:a.x,y:a.y-(a.type==='K'?42:16),dx:0,dy:-39,t:.37,col:type==='hurt'?'#ff9090':white,label:type==='hurt'?'−'+b:b})
  }
  if(type==='arc')fx.push({x:a.x,y:a.y,X:b.x,Y:b.y,t:.145,dx:0,dy:0});
 }
 function draw(s,moving,dt){
  const dpr=Math.min(window.devicePixelRatio||1,2);
  const width=Math.max(360,Math.round(canvas.clientWidth*dpr));
  if(canvas.width!==width){canvas.width=width;scale=width/W;canvas.height=Math.round(H*scale);which=-1}
  if(which!==s.room)prepare(s.room);
  c=ctx;c.setTransform(1,0,0,1,0,0);c.drawImage(floor,0,0);
  c.setTransform(scale,0,0,scale,0,0);c.lineJoin=c.lineCap='round';
  if(s.lane)lanes(s.lane);
  if(s.copies)reflections(s,moving);
  for(const f of s.foes)if(f.mode==='aim'){
   at(f.x,f.y,f.a);
   if(f.type==='D'){
    rect(0,-24,475,48,'#ff30383b');line(0,-24,475,-24,red,1.5);line(0,24,475,24,red,1.5);
    for(let i=30;i<440;i+=30){at(i,0);path('M-6 -8L3 0 -6 8',null,'#ff9679',3);done()}
   }else if(f.type==='m'){
    for(const i of [-1,0,1])line(0,0,360*Math.cos(i*.17),360*Math.sin(i*.17),'#ff637caa',1.5)
   }else if(f.type==='g'){line(0,0,500,0,'#ff637c9e',3);line(0,0,500,0,'#ffd8ae',1)}
   else line(0,0,220,0,'#ff6a68a8',1);
   done()
  }
  for(const f of s.foes)enemy(f);
  const p=s.p;
  if(s.weapon===0){
   oval(p.x,p.y,51,51,'#54ffcd0b','#89ffe362',1);
   for(let j=0;j<s.level*3;j++){
    at(p.x,p.y,s.t*4+j*TAU/(s.level*3));path('M-8 46Q7 44 17 55L-6 51Z',mint,ink,1.8);done()
   }
  }
  if(s.shields){
   oval(p.x,p.y-9,21,24,'#00e7fa12',mint,1.5);
   for(let i=0;i<s.shields;i++){
    at(p.x,p.y-9,s.t*2+Math.PI*i);path('M-7 18Q0 23 7 18L6 24 0 27 -6 24Z',mint,ink,1);done()
   }
  }
  hero(p,s.t,moving);
  for(const q of s.shots){
   if(q.hostile){oval(q.x,q.y,6,6,'#ff2548',ink,1.8);oval(q.x,q.y,3.5,3.5,'#ff304e','#fff0b1',1.8)}
   else if(q.glass){line(q.x,q.y,q.x-q.dx*.03,q.y-q.dy*.03,'#75e8ffae',2);oval(q.x,q.y,2.8,2.8,mint)}
   else{line(q.x,q.y,q.x-q.dx*.032,q.y-q.dy*.032,'#ffc0479e',3);oval(q.x,q.y,2.8,2.8,'#fff8b0')}
  }
  for(const o of fx){
   c.globalAlpha=Math.min(1,o.t*7);o.x+=dt*o.dx;o.y+=dt*o.dy;
   if(o.label)text(o.x,o.y,o.label,12,o.col);
   else if(o.X!=null){
    for(const w of [6,2]){let x=o.x,y=o.y;for(let j=1;j<=6;j++){
     let X=o.x+(o.X-o.x)*j/6+(j<6?Math.sin(5*j)*6:0),Y=o.y+(o.Y-o.y)*j/6;
     line(x,y,X,Y,w===6?'#2abfff78':'#bffafc',w);x=X;y=Y
    }}
   }else rect(o.x-1.5,o.y-1.5,3,3,o.col);
   o.t-=dt
  }
  c.globalAlpha=1;fx=fx.filter(o=>o.t>0);
  if(flash>0){c.globalAlpha=flash*3;rect(4,4,W-8,H-8,null,14,red,8);c.globalAlpha=1;flash-=dt}
 }
 return {draw,effect,reset(){fx=[];flash=0}}
})();
