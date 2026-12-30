'use strict';
const $=id=>document.getElementById(id);
const menu=$('menu'), play=$('play'), key='house-always-wins.lobby.v1';
let meta=Pit.base(),s=null,overlay='',pending=false,storageOK=true;
try{
 const save=JSON.parse(localStorage.getItem(key));
 if(save){meta=save.meta;s=save.s;if(meta.wins&&!meta.ticket){const {weapon,level,bonus}=Pit.ticket(meta);meta.ticket={weapon,level,bonus}}if(s?.phase==='fight')overlay='pause';
  // Earlier versions only recorded the last eight results. Persist qualifying wins.
  const won=Pit.mirrorTicket(meta);
  if(!meta.glass&&won){const {weapon,level,bonus}=won;meta.glass={weapon,level,bonus};saveGame()}
 }
}catch{storageOK=false}
function saveGame(){
 try{localStorage.setItem(key,JSON.stringify({meta,s}));return storageOK=true}catch{return storageOK=false}
}
window.canReload=()=>!overlay&&!pending&&(!s||s.banked);
const rooms=['Velvet Lobby','Card Room','The Doorman','Coin Row','The Vault','Lady Luck','Mirror Hall','The Gallery','Glass King'];
const upstairs=()=>s?.room>=3&&s.room<6;
const glass=()=>s?.room>=6;
const mirrorTip='Move to catch enemies on the blue line. Each shot burns everything it crosses.';
const glassButton=()=>meta.glass?btn('third','Stage III · House of Mirrors','glass-btn'):'';
const laneTip='Stand anywhere in the gold lane when the bars fill. It wipes enemy shots and blasts every enemy.';
const stageButton=()=>btn('second','Stage II · The Lucky Seven','shift');
const descriptions=['Blades cut everything close to you.','Every third shot shocks up to 3 foes.','Each shot fires 2 extra pellets.'];
const upgrades=['Double blade damage','Shock 5 foes for double damage','Fire 4 extra pellets per shot'];
const payouts=['+50% damage','Shoot and reload 75% faster','+40 health and max health','+25% damage, lose 18 HP (min 1)'];
const hires=[
 ['widow',4,'The Widow','Turn the last Debt pocket into your prize.'],
 ['loaded',6,'Lucky Lou','Double down wins on a roll of 3 or higher.'],
 ['coat',5,'The Tailor','Start each run with 120 HP.'],
 ['kit',12,'Kit the Mechanic','Get a second respin at the slots.'],
 ['iris',14,'Iris the Dealer','Peek at your next blackjack card.']
];
const icons=['✦','ϟ','♥','–'];
const btn=(cmd,label,cls='',disabled=false)=>'<button data-action="'+cmd+'" class="'+cls+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
const gold=(cmd,label)=>btn(cmd,label,'gold');
const souls=n=>'<b class="mint">♦ '+n+'</b>';
const time=t=>Math.floor(Math.round(t)/60)+':'+String(Math.round(t)%60).padStart(2,'0');
const weapon=o=>o.weapon<0?'Six-shooter':Pit.guns[o.weapon]+(o.level===2?' II':'');
const title=(sub,h)=>'<div class="cap">'+sub+'</div><h2>'+h+'</h2>';
const soundBtn=()=>btn('sound', 'Sound '+(meta.sound?'on':'off'),'quiet');
const badge=()=>'<div class="cap"><b>♥ '+s.hp+' HP</b> &nbsp; '+souls(s.earned)+' THIS RUN</div>';
const dice=n=>'<div class="die" aria-label="Rolled '+n+'">'+[...['','5','19','159','1379','13579','134679'][n]].map(i=>'<i style="grid-area:'+Math.ceil(i/3)+'/'+((i-1)%3+1)+'"></i>').join('')+'</div>';
const suit='<div class="sigil">♠</div>';
function front(){
 return '<div class="poster"><div class="cap trim">The Velvet Lobby</div><div class="portrait"><div class="halo"></div><i class="ace">A<b>♦</b></i><i class="ace black">A<b>♠</b></i><img src="assets/host.svg" alt=""><div class="shine">✦</div></div><h1>House<span>Always Wins</span></h1></div>'+
 '<div class="stack intro"><div class="trim">♦ &nbsp; ♣ &nbsp; ♥ &nbsp; ♠</div>'+(meta.wins?'':'<p>Beat the Doorman to unlock<br>Stage II · The Lucky Seven.</p>')+
 gold('start',meta.wins?'Stage I · Velvet Lobby':'Deal me in')+(meta.wins?stageButton():'')+glassButton()+btn('saloon','Last Call &nbsp; '+souls(meta.souls))+
 '<div class="row">'+btn('help','How to play','quiet')+soundBtn()+'</div></div>'
}
function wheel(slots,stop){
 const colors=['#b62439','#125e68','#784580','#241423'];
 return '<div class="wheel"><div class="disc" style="transform:rotate('+(stop===undefined?0:1440-45*(stop+.5))+'deg);background:conic-gradient('+slots.map((v,i)=>colors[v]+' '+45*i+'deg '+(45*i+44)+'deg,#efc582 '+(45*i+44)+'deg '+45*(i+1)+'deg').join(',')+')">'+slots.map((v,i)=>'<b style="transform:rotate('+(45*i+22.5)+'deg)">'+icons[v]+'</b>').join('')+'</div></div>'
}
function machine(){
 return '<div class="machine">'+[0,1,2].map(i=>{
  const v=s.reels?.[i]??i,held=s.holds?.[i],label=s.reels?(s.respins?(held?'Held':'Hold'):'Final'):'';
  return btn('hold'+i,'<b class="symbol sym'+v+'">'+Pit.symbols[v]+'</b>'+(label?'<small>'+label+'</small>':''),'reel'+(held?' locked':''),!s.reels||!s.respins)
 }).join('')+'</div>'
}
function card(n){
 return '<div class="playing '+(n?'':'concealed')+'">'+(n?n+'<b>♦</b>':'♠')+'</div>'
}
function rewards(){
 const pay=Pit.payout(s);
 return [pay.power?'+'+pay.power+'% damage':'',pay.quick?'Fan cooldown −'+pay.quick+'s':'',pay.hp?'+'+pay.hp+' HP & max HP':''].filter(Boolean).join(' · ')+(pay.jackpot?' · +3 souls':'')
}
function shop(){
 const history=meta.history.map(h=>'<li><b>'+((h.room>=6?'III':h.room>=3?'II':'I')+(h.win?' ✓':' · '+(h.room%3+1)))+'</b><span>'+weapon(h)+' · '+(h.room>=6?(h.room===6?'Hall':h.elite?'Ruby':'Silver'):h.room>=3?(h.room===3?'Row':h.elite?'High':'Mint'):h.elite?'VIP':h.room?'Bar':'Lobby')+(h.bonus>=0?' · '+Pit.wheelNames[h.bonus]:'')+'</span>'+time(h.time)+'</li>').join('');
 return title(meta.wins+(meta.wins===1?' win / ':' wins / ')+meta.runs+(meta.runs===1?' run':' runs'),'Last Call')+'<p>'+souls(meta.souls)+' souls · Hires last forever.</p>'+
 hires.filter(([id])=>(id!=='kit'||meta.wins)&&(id!=='iris'||meta.glass)).map(([id,cost,name,desc])=>{
  const owned=meta.perks.includes(id);
  return btn(id,'<span>'+name+'<small>'+desc+'</small></span>'+(owned?'<b>Hired</b>':souls(cost)),'hire',owned||meta.souls<cost)
 }).join('')+gold('back','Back')+(history?'<details><summary>Recent runs</summary><ol>'+history+'</ol></details>':'<p>Earn souls for clearing rooms and even for going down.</p>')
}
const rank=n=>({1:'A',11:'J',12:'Q',13:'K'})[n]||n;
function blackjack(){
 const settled=s.phase==='showdown',peek=s.perks.includes('iris');
 const row=(label,cards,hide)=>'<div class="bj-row"><span>'+label+' · '+(hide?'?':Pit.total(cards))+'</span><div class="bj-cards">'+cards.map((n,i)=>card(hide&&i?null:rank(n))).join('')+'</div></div>';
 const hands='<div class="table">'+row('House',s.dealer,!settled)+row('You',s.hand,false)+'</div>';
 const score=Pit.total(s.hand),dealer=Pit.total(s.dealer);
 if(settled){
  const verdict=score>21?'You bust':dealer>21?'House busts':s.copies===1?'House wins':s.copies===2?'Push':'You win';
  return title('Mirror blackjack',verdict)+hands+'<h3>'+s.copies+(s.copies===1?' reflection':' reflections')+'</h3><p>'+
   ['','Your first mirror stays with you.','Your second mirror follows above or below you.','Three mirrors fire with you. Each line can catch enemies.'][s.copies]+'</p>'+gold('doors','Pick a door')
 }
 return title('Mirror Hall · +4 souls','Blackjack')+hands+
  '<p>'+(peek?'<b class="mint">Iris sees a '+rank(s.deck.at(-1))+' next.</b>':'Get closer to 21 than the house.')+'</p>'+
  '<div class="terms"><b>Mirrors · Win 3 · Tie 2 · Loss 1</b><p>Go over 21 and you bust. Aces count as 1 or 11. House stands on 17.</p></div>'+
  '<div class="row">'+gold('hit','Hit')+btn('stand','Stand')+'</div>'
}
function monte(){
 const ready=s.phase==='monte',done=s.phase==='queen',queen=Pit.queen(s.swaps);
 const sub=ready?'Gallery cleared · +'+(s.elite?9:4)+' souls':'Three-card monte';
 const faces=[0,1,2].map(i=>btn('guess'+i,card(ready?(i===1?'Q':'7'):done?(i===queen?'Q':'7'):null),
   'pick-card'+(done&&s.guess===i?' chosen':''),ready||done)).join('');
 const prompt=done?'Catch the Glass King on a blue line while he charges red. Break his cast to stun him.':
  ready?'Keep your eye on the queen. Follow five swaps and find her for two shields.':'Tap the card hiding the queen.';
 return title(sub,done?(s.shields?'Two shields':'No shields'):'Find the queen')+'<div class="monte-cards">'+faces+'</div>'+badge()+
  '<p id="swapHint">'+prompt+'</p>'+(done?gold('king','Face the King'):ready?gold('shuffle','Shuffle'):btn('shuffle','Watch again'))
}
function content(){
 if(overlay==='third'){
  const kit=meta.glass;
  return title('Stage III','House of Mirrors')+'<div class="mirrormark"><b>♠</b><span>✦</span><b>♠</b></div>'+
   '<p>Full health · '+weapon(kit)+' · '+Pit.wheelNames[kit.bonus]+'</p><div class="terms"><b>Your reflection fires with you.</b><p>'+mirrorTip+'</p></div><p>Blue doubles help you. Red impostors shoot back.</p>'+gold('mirrors','Enter Mirror Hall')+btn('back','Back','quiet')
 }
 if(overlay==='second'){
  const kit=Pit.ticket(meta);
  return title('Stage II','The Lucky Seven')+'<div class="neon">7 7 7</div><p>Full health · '+weapon(kit)+' · '+Pit.wheelNames[kit.bonus]+'</p><div class="terms"><b>★ &nbsp; Hit the payline</b><p>'+laneTip+' Red lanes hurt.</p></div><p>Beat Lady Luck to unlock Stage III.</p>'+gold('upstairs','Enter Coin Row')+btn('back','Back','quiet')
 }
 if(overlay==='saloon')return shop();
 if(overlay==='help'||overlay==='pause'){
  const paused=overlay==='pause';
  return title(paused?rooms[s.room]:'The Velvet Lobby',paused?'Paused':'How to play')+
   '<p>'+(paused&&glass()?mirrorTip:paused&&upstairs()?laneTip+(s.reels?'<br>'+rewards():''):'Rig your upgrades and beat the Doorman to unlock The Lucky Seven.')+'</p><div class="rules"><p><strong>Move</strong> Drag anywhere or use WASD. You shoot the closest enemy automatically.</p><p><strong>Dodge</strong> Roll through danger in your last direction. Press Space on a keyboard.</p><p><strong>Fan</strong> Fire ten quick shots. Press F on a keyboard.</p></div>'+
   (paused?gold('back','Resume')+'<div class="row">'+soundBtn()+btn('quit','Abandon run','quiet')+'</div>':gold('start','Deal me in')+btn('back','Back','quiet'))
 }
 if(overlay==='quit')return title('Leave the table','Abandon run?')+'<p>You’ll lose the '+s.earned+' souls from this run.</p>'+gold('back','Keep playing')+btn('home','Abandon and leave');
 if(!s)return front();
 const threshold=s.perks.includes('loaded')?3:4;
 switch(s.phase){
 case 'blackjack':case 'showdown':return blackjack();
 case 'gallery':
  return title('House of Mirrors','The Gallery')+badge()+'<p>Red impostors fire three shots. Dodge across their aim.</p>'+
   btn('silver','<em>♣</em><span>Silver Hall<small>Heal up to 30 HP. Clear for 4 souls.</small></span>','door')+
   btn('ruby','<em>♦</em><span>Ruby Hall<small>More enemies with more health. No heal. Clear for 9 souls.</small></span>','door vip');
 case 'monte':case 'find':case 'queen':return monte();
 case 'slots':
  return title('Coin Row cleared · +3 souls','Kit’s Slots')+machine()+'<p>Every symbol pays. Spin, hold the reels you like, then try again.</p>'+
   '<div class="rules"><p><strong>7</strong> &nbsp; +20% damage</p><p><strong>ϟ</strong> &nbsp; Fan recharges 1 second faster</p><p><strong>♥</strong> &nbsp; +18 health and max health</p></div><p>Three of a kind pays four symbols and 3 extra souls.</p>'+gold('pull','Pull the lever');
 case 'reels':
  return title('Kit’s Slots',Pit.payout(s).jackpot?'Jackpot!':'Hold or spin')+machine()+
   '<p>'+(s.respins?'Tap a reel to hold or release it.':'All reels have stopped.')+'</p><div class="terms"><b>Current payout</b><p>'+rewards()+'</p></div>'+
   (s.respins?btn('respin','Respin unheld · '+s.respins+' left','shift',s.holds.every(Boolean)):'')+gold('take','Take payout');
 case 'vault':
  return title('The Lucky Seven','The Vault')+badge()+'<p>'+rewards()+'<br>Watch for horizontal lanes, too.</p>'+
   btn('cash','<em>♣</em><span>The Mint<small>Heal up to 30 HP. Clear for 3 souls.</small></span>','door')+
   btn('high','<em>♦</em><span>High Stakes<small>More and tougher enemies. No heal. Clear for 7 souls.</small></span>','door vip');
 case 'cards':
  return title('Vault cleared · +'+(s.elite?7:3)+' souls','Higher or lower?')+'<div class="hand">'+card(s.face)+card()+'</div>'+badge()+
   '<p>One card each, numbered 1 to 9. Predict the next card to win two shields. Miss and get none.</p><div class="row">'+btn('higher','Higher · '+(9-s.face)+'/8')+btn('lower','Lower · '+(s.face-1)+'/8')+'</div>'+gold('hold','Keep one shield')+'<small>Each shield blocks one hit.</small>';
 case 'reveal':
  return title('The Lucky Seven',s.shields===2?'Two shields':s.shields?'One shield':'No shields')+'<div class="hand">'+card(s.face)+(s.draw?card(s.draw):'')+'</div>'+badge()+
   '<p>Catch the gold lane to stun Lady Luck. Follow up with Fan.</p>'+gold('lady','Face Lady Luck');

 case 'dice':
  return title('Room I cleared · +2 souls','Lucky Lou')+dice(6)+'<p>Roll for a weapon. Lou can shift the result one pip either way.</p>'+
  '<div class="rules">'+Pit.guns.map((g,i)=>'<p><strong>'+[1,3,5][i]+'–'+[2,4,6][i]+' &nbsp; '+g+'</strong><br>'+descriptions[i]+'</p>').join('')+'</div>'+gold('roll','Roll the die');
 case 'prize':{
  const i=Math.floor((s.pip-1)/2),other=s.pip%2?(i+2)%3:(i+1)%3;
  return title('Lucky Lou · '+s.hp+' HP',Pit.guns[i])+dice(s.pip)+'<p>'+descriptions[i]+'</p>'+
   (s.nudged?'<p class="mint">Lou shifted the die.</p>':btn(s.pip%2?'left':'right','Shift to '+Pit.guns[other]+' &nbsp; '+(s.pip%2?'−1':'+1'),'shift'))+
   '<div class="terms"><b>Double down</b><p>Roll '+threshold+'–6 &nbsp;·&nbsp; '+upgrades[i]+'.<br>Miss &nbsp;·&nbsp; Lose 24 HP and keep '+Pit.guns[i]+'.</p></div>'+
   gold('keep','Keep '+Pit.guns[i])+btn('double',s.hp<=24?'Need 25 HP to bet':'Double down · '+(threshold===4?'50%':'67%')+' chance','risk',s.hp<=24)
 }
 case 'risk':return title('Double down',s.level===2?'Paid in full':'House wins')+dice(s.risk)+'<h3>'+weapon(s)+'</h3><p>'+(s.level===2?upgrades[s.weapon]+'.':'You lost 24 HP. Your weapon is safe.')+'</p>'+badge()+gold('next','Choose a door');
 case 'route':return title('Room II','Pick a door')+badge()+'<p><strong>'+weapon(s)+'</strong><br>'+(s.level===2?upgrades[s.weapon]:descriptions[s.weapon])+'</p>'+
  btn('safe','<em>♣</em><span>Back Bar<small>Heal up to 30 HP on entry.<br>Clear for 2 souls.</small></span>','door')+
  btn('elite','<em>♦</em><span>VIP Room<small>More enemies, faster and tougher. No heal. Clear for 5 souls.</small></span>','door vip');
 case 'wheel':{
  const slots=Pit.layout(s),count=v=>slots.filter(k=>k===v).length;
  return '<div class="half">'+title('Room II cleared · +'+(s.elite?5:2)+' souls','The Widow')+wheel(slots)+'</div><div class="half"><p>Pick a prize to widen its pockets.</p><div class="row">'+
  [0,1].map(i=>btn(i?'blue':'red',icons[i]+' '+Pit.wheelNames[i]+' '+count(i)+'/8',slots[1]===i?'picked':'')).join('')+'</div>'+
  '<div class="odds">'+payouts.map((v,i)=>count(i)?'<p><b>'+icons[i]+' '+count(i)+'/8</b> '+v+'</p>':'').join('')+'</div>'+gold('spin','Spin the wheel')+'</div>'
 }
 case 'spin':return title('Roulette',Pit.wheelNames[s.bonus])+wheel(s.slots,s.stop)+'<h3>'+payouts[s.bonus]+'</h3>'+badge()+'<p>Bait the Doorman into a pillar to stun him. Fan while he’s down.</p>'+gold('boss','Face the Doorman');
 default:{
  const win=s.phase==='win',boss=s.foes.find(f=>f.type==='D'||f.type==='L'||f.type==='K');
  return title('Run '+meta.runs+' · '+rooms[s.room],win?(glass()?'King shattered':upstairs()?'Vault cracked':'You’re in'):'Busted')+suit+
   '<h3>'+souls(s.earned)+' souls banked</h3><p>'+time(s.t)+' combat · '+s.kills+' kills<br>'+weapon(s)+(s.bonus>=0?' · '+Pit.wheelNames[s.bonus]:'')+(glass()?'<br>Mirror hits · '+s.crosses:upstairs()?'<br>Gold lanes hit · '+s.gold:'')+'</p><div class="terms">'+
   (win?(glass()?'The mirrors are yours. You have '+s.hp+' HP left.':upstairs()?'Stage III unlocked. Take your weapon and roulette prize into the mirrors.':'Stage II unlocked. Take this build upstairs at full health.'):(boss?rooms[s.room]+' had '+boss.hp+' HP left.<br>':'')+(s.last?'Last hit · '+s.last+'<br>':'')+(glass()?(s.room===8?'Cut his red charge with a blue line, then use Fan.':'Step toward the edge to stretch your blue line.'):upstairs()?'Reach gold before the bars fill. Dodge through red if you’re late.':s.room===2?'Roll across the red lane. Aim his rush at a pillar.':'Use Fan early. Dodge through enemies to escape.'))+'</div>'+
   (glass()?gold('mirrors',win?'Replay Stage III':'Retry Stage III'):upstairs()?(win?gold('third','Go to Stage III'):gold('upstairs','Retry Stage II')):win?gold('second','Go to Stage II'):gold('start','Play again'))+
   '<div class="row">'+(glass()||upstairs()&&win?btn('upstairs','Replay Stage II'):upstairs()||win?btn('start','Replay Stage I'):'')+btn('saloon','Last Call &nbsp; '+souls(meta.souls))+'</div>'+btn('home','Title screen','quiet')
 }
 }
}
function render(){
 clearInput();
 const fight=s?.phase==='fight'&&!overlay;
 play.hidden=!fight;menu.hidden=fight;
 if(fight){Art.reset();hud();Art.draw(s,false,0);return}
 const kind=overlay||s?.phase||'home';
 menu.innerHTML='<div class="panel '+kind+'">'+content()+(!storageOK?'<small>Local save unavailable</small>':'')+'</div>';
 const split={third:4,blackjack:4,showdown:3,gallery:4,monte:4,find:4,queen:4,second:4,slots:4,reels:4,vault:4,cards:4,reveal:4,dice:4,prize:5,risk:3,spin:3,win:5,loss:5,route:4,pause:3,help:3,saloon:3}[kind];
 if(split){
  const panel=menu.firstElementChild,items=Array.from(panel.children);
  panel.classList.add('split');
  if(kind==='saloon'){
   const [back,history]=items.splice(items.findIndex(el=>el.dataset.action==='back'),2);
   items.splice(3,0,back,...(history?[history]:[]))
  }
  const index=kind==='saloon'?5:split;
  for(const group of [items.slice(0,index),items.slice(index)]){
   const side=document.createElement('div');side.className='half';side.append(...group);panel.append(side)
  }
 }
 menu.scrollTop=0;
}
let audioCtx;
function audioOn(){
 if(!meta.sound||!window.AudioContext)return;
 audioCtx??=new AudioContext();
 if(audioCtx.state!=='running')audioCtx.resume().catch(()=>{})
}
const sounds={
 shatter:[1110,140,.34,.09],cock:[420,560,.13,.04],cash:[380,1260,.26,.075],block:[920,330,.2,.08],click:[600,220,.055,.04],shot:[175,38,.08,.06],crit:[135,30,.18,.085],kill:[620,110,.1,.035],
 dash:[120,420,.1,.05],fan:[1170,290,.14,.055],hurt:[145,40,.21,.1],tell:[120,390,.6,.05],
 slam:[104,27,.18,.13],stun:[760,78,.25,.09],tick:[1300,460,.04,.045],loss:[250,40,.55,.09],win:[240,950,.42,.07]
};
function sound(k){
 if(!meta.sound||!audioCtx||!sounds[k])return;
 const [a,b,t,v]=sounds[k],ctx=audioCtx,now=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();
 o.type=['hurt','shot','crit','slam'].includes(k)?'sawtooth':'triangle';
 o.frequency.setValueAtTime(a,now);o.frequency.exponentialRampToValueAtTime(b,now+t);
 g.gain.setValueAtTime(v,now);g.gain.exponentialRampToValueAtTime(.0001,now+t);
 o.connect(g).connect(ctx.destination);o.start(now);o.stop(now+t)
}
function feedback(k,a,b){
 Art.effect(k,a,b);sound(k);

}
function reveal(cmd){
 pending=true;
 const spin=cmd==='spin',slots=cmd==='pull'||cmd==='respin',cards=cmd==='higher'||cmd==='lower',ms=matchMedia('(prefers-reduced-motion: reduce)').matches?50:spin?1620:slots?880:510;
 menu.querySelectorAll('button').forEach(b=>b.disabled=true);
 const target=menu.querySelector(spin?'.disc':'.die');
 if(spin){
  target.style.transition='transform '+ms+'ms cubic-bezier(.12,.48,.13,1)';
  target.style.transform='rotate('+(1440-45*(s.stop+.5))+'deg)'
 }else if(slots){
  menu.querySelectorAll('.reel:not(.locked) b').forEach(b=>b.classList.add('rolling'))
 }else if(cards)menu.querySelector('.concealed').classList.add('turn');
 else target.classList.add('roll');
 for(let k=0;k<ms-50;k+=spin?60+k*.22:80)setTimeout(()=>sound('tick'),k);
 setTimeout(()=>{pending=false;sound('click');render()},ms)
}
async function shuffle(){
 pending=true;
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 const cards=[...menu.querySelectorAll('.pick-card')],hint=$('swapHint');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 menu.querySelectorAll('button').forEach(b=>b.disabled=true);
 const positions=[0,1,2];
 cards.forEach((b,i)=>b.innerHTML=card(i===1?'Q':'7'));
 hint.textContent='The queen starts in the middle.';
 await wait(780);
 cards.forEach(b=>b.innerHTML=card());
 await wait(220);
 for(const [i,skip] of s.swaps.entries()){
  const [a,b]=[0,1,2].filter(n=>n!==skip);
  const pair=positions.map((n,j)=>n===a||n===b?j:-1).filter(j=>j>=0);
  hint.textContent='Swap '+(i+1)+' / 5 · '+['Left','Middle','Right'][a]+' ↔ '+['Left','Middle','Right'][b];
  for(const j of pair){
   const face=cards[j].firstElementChild;
   positions[j]=3-skip-positions[j];
   face.style.transition=reduced?'none':'transform .48s ease-in-out';
   face.style.transform='translateX('+((positions[j]-j)*100)+'%)';
   face.style.zIndex=positions[j]===b?'3':'2';
   if(!reduced)face.animate([{top:'0px'},{top:positions[j]===b?'-22px':'22px'},{top:'0px'}],480)
  }
  sound('tick');await wait(reduced?1100:680)
 }
 Pit.act(s,'shuffle');pending=false;saveGame();render()
}
function handle(cmd){
 if(pending)return;
 if(cmd==='shuffle'){shuffle();return}
 if(cmd==='sound'){meta.sound=!meta.sound;audioOn()}
 else if(cmd==='start'){s=Pit.start(meta,crypto.getRandomValues(new Uint32Array(1))[0]);overlay=''}
 else if(cmd==='upstairs'&&meta.wins){s=Pit.upstairs(meta,crypto.getRandomValues(new Uint32Array(1))[0]);overlay=''}
 else if(cmd==='mirrors'&&meta.glass){s=Pit.mirrors(meta,crypto.getRandomValues(new Uint32Array(1))[0]);overlay=''}
 else if(cmd==='home'){s=null;overlay=''}
 else if(cmd==='back'){overlay=''}
 else if(['third','second','saloon','help','pause','quit'].includes(cmd))overlay=cmd;
 else if(overlay==='saloon'){
  const hire=hires.find(h=>h[0]===cmd);
  if(hire&&meta.souls>=hire[1]&&!meta.perks.includes(cmd)){
   meta.souls-=hire[1];meta.perks.push(cmd)
  }
 }else if(s)Pit.act(s,cmd);
 saveGame();sound('click');
 if(['roll','double','spin','pull','respin','higher','lower'].includes(cmd))reveal(cmd);else render()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]');
 if(!b||b.disabled)return;
 audioOn();handle(b.dataset.action)
});
const keys=new Set(),input={x:0,y:0,dash:false,fan:false};
let drag=null;
function clearInput(){
 input.x=input.y=0;input.fan=input.dash=false;keys.clear();endDrag()
}
function endDrag(){
 drag=null;input.x=input.y=0;$('knob').style.transform=''
}
play.addEventListener('pointerdown',e=>{
 if(play.hidden||e.button!==0)return;
 const b=e.target.closest('button');
 if(b){
  if(b.id==='fan'||b.id==='dash'){input[b.id]=true;e.preventDefault()}
  return
 }
 if(drag)return;
 e.preventDefault();play.setPointerCapture(e.pointerId);
 const r=$('stick').getBoundingClientRect(),onStick=e.target.closest('#stick');
 drag={id:e.pointerId,x:onStick?r.left+r.width/2:e.clientX,y:onStick?r.top+r.height/2:e.clientY,r:r.width*.29};move(e)
});
function move(e){
 if(e.pointerId!==drag?.id)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y,d=Math.hypot(dx,dy);
 const mag=d<3?0:1/Math.max(d,drag.r);
 input.x=dx*mag;input.y=dy*mag;
 $('knob').style.transform='translate('+input.x*drag.r+'px,'+input.y*drag.r+'px)'
}
play.addEventListener('pointermove',move);
for(const k of ['pointercancel','pointerup','lostpointercapture'])play.addEventListener(k,e=>{if(e.pointerId===drag?.id)endDrag()});
window.addEventListener('keydown',e=>{
 if(e.code==='Escape'&&!e.repeat){
  if(!play.hidden)handle('pause');else if(overlay)handle('back');return
 }
 if(play.hidden)return;
 if(['Space','ArrowUp','ArrowRight','ArrowLeft','ArrowDown','KeyF'].includes(e.code))e.preventDefault();
 if(e.repeat)return;
 keys.add(e.code);if(e.code==='Space')input.dash=true;if(e.code==='KeyF')input.fan=true
});
window.addEventListener('keyup',e=>keys.delete(e.code));
function pause(){if(!play.hidden)handle('pause')}
window.addEventListener('blur',pause);
window.addEventListener('pagehide',()=>{pause();saveGame()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
matchMedia('(orientation: landscape)').addEventListener('change',pause);
function setText(id,str){if($(id).textContent!==str)$(id).textContent=str}
function hud(){
 const boss=s.foes.find(f=>f.type==='D'||f.type==='L'||f.type==='K');
 setText('room',s.room===1?(s.elite?'VIP Room':'Back Bar'):s.room===7?(s.elite?'Ruby Hall':'Silver Hall'):s.room===4?(s.elite?'High Stakes':'The Mint'):rooms[s.room]);
 $('hp').style.transform='scaleX('+s.hp/s.max+')';setText('life',s.hp+' / '+s.max);
 setText('score',s.room%3===2?'Boss '+Math.ceil((boss?boss.hp/boss.max:1)*100)+'%':'Wave '+Math.max(1,s.spawn)+' / '+Pit.maps[s.room].length);
 setText('gear',s.room===5||s.room===8?weapon(s)+' · '+s.shields+' shield'+(s.shields===1?'':'s'):weapon(s)+(s.bonus>=0?' · '+Pit.wheelNames[s.bonus]:''));
 const tip=['Drag to move · Auto-fire','Fan fires ten rapid shots','Lure his charge into a pillar','Get inside the gold lane','Watch for horizontal lanes','Gold stuns Lady Luck','Catch enemies on the blue line','Dodge the red impostors','Break his red charge with blue'][s.room];
 setText('banner',s.clock<2.4?tip:'');
 for(const k of ['fan','dash']){
  const cd=s.p[k==='dash'?'cool':'fan'];
  $(k).classList.toggle('waiting',cd>0);
  setText(k+'ico',cd>0?(Math.ceil(cd*10)/10).toFixed(1):k==='dash'?'➤':'✷')
 }
}
let last=0,acc=0,savedAt=0;
function frame(t){
 const dt=Math.min((t-last)/1000,.1);last=t;
 if(!play.hidden){
  let {x,y}=input;
  if(!drag){
   const held=(a,b)=>+(keys.has(a)||keys.has(b));
   x=held('ArrowRight','KeyD')-held('ArrowLeft','KeyA');y=held('ArrowDown','KeyS')-held('ArrowUp','KeyW')
  }
  acc+=dt;
  while(acc>=Pit.step&&s.phase==='fight'){
   Pit.tick(s,{...input,x,y},feedback);acc-=Pit.step;input.dash=input.fan=false
  }
  if(s.phase!=='fight'){
   Pit.finish(meta,s);sound(s.phase==='loss'?'loss':'win');saveGame();render()
  }else{
   hud();Art.draw(s,!!(x||y),dt);
   if(t>savedAt+1500){saveGame();savedAt=t}
  }
 }else acc=0;
 requestAnimationFrame(frame)
}
render();requestAnimationFrame(frame);
