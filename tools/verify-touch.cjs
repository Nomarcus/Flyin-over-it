const fs=require('fs'),vm=require('vm'),assert=require('assert');const {createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
const kv={},winListeners={};globalThis.madeAudio=[];const root=require('path').resolve(__dirname,'../dist'),nodes={};function element(id){if(nodes[id])return nodes[id];let base={style:{},hidden:false,innerHTML:'',textContent:'',disabled:false,children:[],classes:new Set(),get classList(){const c=this.classes;return{toggle:(k,on)=>{on===undefined?(c.has(k)?c.delete(k):c.add(k)):(on?c.add(k):c.delete(k))},add:k=>c.add(k),remove:k=>c.delete(k),contains:k=>c.has(k)}},listeners:{},addEventListener(type,fn){(this.listeners[type]??=[]).push(fn)},setAttribute(){},setPointerCapture(){},getBoundingClientRect(){return{left:0,top:0,width:135,height:135}},append(b){this.children.push(b)},replaceChildren(){this.children=[]},querySelector(){return this.children[0]},focus(){}};if(id==='game'||id==='map')base=Object.assign(createCanvas(id==='map'?360:1440,id==='map'?100:900),base);return nodes[id]=base;}
const sandbox={console,performance:{now:()=>1000},setTimeout:()=>{},screen:{orientation:{angle:90}},document:{getElementById:element,createElement:tag=>tag==='canvas'?createCanvas(1,1):element('dynamic'+Math.random()),documentElement:{},addEventListener(){},hidden:false},innerWidth:1440,innerHeight:900,devicePixelRatio:1,winListeners,addEventListener:(type,fn)=>{(winListeners[type]??=[]).push(fn)},requestAnimationFrame(){},localStorage:{getItem:k=>kv[k]??null,setItem:(k,v)=>kv[k]=v},Image:function(){},matchMedia:()=>({matches:false}),Math,
 Audio:function(src){this.src=src;this.volume=0;this.paused=true;this.currentTime=0;this.loop=false;this.preload='';
  this.duration=120;this.play=()=>{this.paused=false;return Promise.resolve()};this.pause=()=>{this.paused=true};
  this.addEventListener=(t,fn)=>{if(t==='error')this.fail=fn};globalThis.madeAudio.push(this);},
 testArt:{pine:await loadImage(root+'/assets/nature/pine-mature.webp'),tropical:await loadImage(root+'/assets/backgrounds/tropical-range.webp'),range:await loadImage(root+'/assets/backgrounds/alpine-range.webp'),day:await loadImage(root+'/alpine-expedition.webp'),night:await loadImage(root+'/night-expedition.webp'),jungle:await loadImage(root+'/jungle-expedition.webp')}};sandbox.window=sandbox;
let code=fs.readFileSync(root+'/game.js','utf8').replace(/const art=\{[^\n]+/, 'const art=globalThis.testArt;');
code=code.replace(/\}\)\(\);\s*$/,`globalThis.api={touchAxes,clearInput,requestFacing,startLost,retryLost,updateLost,crashLost,getLost:()=>lost,startDrill,updateDrill,startTraining,updateTraining,updatePrecision,getSchool:()=>school,getPrecision:()=>precision,gearPoint,collideObstacles,blocked,getObstacles:()=>obstacles,getPads:()=>lostPads,lostEpilogue,addDent,repairDents,failMission,getDebris:()=>debris,getWreck:()=>wreck,HULL,getStars:()=>stars,Music,gyro,orientationSample,gyroInput,gearSupport,loadLevel,begin,fixedUpdate,render,heliBody,winchMount,ground,weapon,keys,edges,resize,pause,settings,selectMissions,ready,updateBase,updateWeapons,updateProjectiles,updateWinch,updateHUD,drawWinchGuides,drawFlightInstruments,buildValleyRail,updateValleyRail,getHudCache:()=>hudCache,get:()=>({camera,cameraY,vw,vh,baseVw,baseVh,zoom,scale,oy,mode,heli,L,level,people,enemies,cargo,boss,bullets,rockets,missiles,decoys,score,save,time,wind}),set:(o)=>{if('mode'in o)mode=o.mode;if('camera'in o)camera=o.camera;if('cameraY'in o)cameraY=o.cameraY;if('hoverMode'in o)hoverMode=o.hoverMode;if('time'in o)time=o.time;if('wind'in o)wind=o.wind},resetProjectiles:()=>{bullets=[];rockets=[];missiles=[];gunCd=rocketCd=flareCd=0;},addMissile:(m)=>missiles.push(m)};})();`);vm.createContext(sandbox);vm.runInContext(code,sandbox);const a=sandbox.api,step=(s)=>{for(let i=0;i<Math.round(s*120);i++)a.fixedUpdate(1/120)},start=i=>{a.loadLevel(i);a.begin();};

const emit=(id,type,pointerId,x,y=300)=>{for(const f of element(id).listeners[type]||[])f({pointerId,clientX:x,clientY:y,preventDefault(){}})};
a.startLost(true);a.begin();
emit('flightLeft','pointerdown',1,100);assert.equal(a.touchAxes().x,-1);assert.equal(a.touchAxes().y,0);
emit('flightRight','pointerdown',2,1200);assert.equal(a.touchAxes().x,0);assert(a.touchAxes().y>0);
step(1.8);let h=a.get().heli;assert(h.y<a.ground(h.x)-80,'Both hands take off');
emit('flightLeft','pointerup',1,100);assert.equal(a.touchAxes().x,1);step(.35);assert(h.angle>0,'Right hand tilts right');
emit('flightRight','pointercancel',2,1200);assert.equal(a.touchAxes().x,0);assert(a.touchAxes().y<0);step(2.4);assert(h.vy>0||h.landed,'Released hands descend');
a.startLost(true);a.begin();emit('flightRight','pointerdown',3,1100);emit('flightRight','pointermove',3,850);assert.equal(a.get().heli.dir,-1,'Swipe left sets facing left');const yaw=a.get().heli.yawTarget;emit('flightRight','pointermove',3,600);assert.equal(a.get().heli.yawTarget,yaw,'One turn per swipe');emit('flightRight','pointerup',3,600);
step(1.8);emit('flightLeft','pointerdown',4,100);emit('flightLeft','pointermove',4,350);assert.equal(a.get().heli.dir,1,'Swipe right faces right');
a.pause();assert.equal(a.touchAxes().x,0);a.pause();
emit('winchBtn','pointerdown',5,700);assert(a.keys.KeyE);emit('winchBtn','pointerdown',6,700);assert(!a.keys.KeyE);
emit('flightLeft','pointerdown',7,100);emit('flightLeft','pointerdown',8,110);emit('flightLeft','lostpointercapture',7,100);assert.equal(a.touchAxes().x,-1,'Second same-side finger preserved');a.clearInput();assert.equal(a.touchAxes().x,0);
for(let i=0;i<8;i++){a.loadLevel(i);a.begin();const state=a.get();assert.equal(state.enemies.length,0);assert(!state.boss);a.keys.Space=true;a.edges.KeyR=true;a.updateWeapons(.1);assert.equal(state.bullets.length,0);assert.equal(state.rockets.length,0);state.people.forEach(p=>p.status='aboard');state.heli.carrying=state.people.length;if(state.cargo)state.cargo.status='delivered';if(i<7){step(1.8);assert.equal(a.get().mode,'debrief','Peaceful mission '+i+' finishes');}}

a.startLost(true);a.begin();let craft=a.get().heli;craft.x=2200;craft.y=25;craft.landed=false;step(.05);let view=a.get();assert(view.heli.y-view.cameraY>=119,'Rotor has top clearance');assert(view.heli.x-view.camera>=129,'Side clearance');assert(view.oy>=54,'Canvas below status rail');assert(view.oy+view.vh*view.scale<=sandbox.innerHeight-11,'Canvas within the bottom margin');
sandbox.innerWidth=844;sandbox.innerHeight=390;a.resize();view=a.get();
// On a phone both rails float over the picture rather than reserving bands of their own, so
// the flight view claims almost the whole screen. Reserving them cost a third of a landscape
// iPhone between them.
assert(view.oy>=10&&view.oy<=16,'Phone reserves only a thin top margin, got '+Math.round(view.oy));
const drawnLandscape=view.vh*view.scale;
assert(drawnLandscape>=390-26,'Landscape picture fills the screen, drew '+Math.round(drawnLandscape)+' of 390');
assert(view.oy+drawnLandscape<=381,'Picture stays on screen');
a.render();
// Long-valley checkpoints must save and restore beyond the original four pads.
a.startLost(true);a.begin();h=a.get().heli;
assert.equal(a.get().L.length,26000);assert(a.get().people.every(p=>p.x>25000));
for(const x of [1480,3160,4880,6900,9100,11300,13600,15800,18100,20400,22800]){
 h.x=x;h.y=a.gearSupport();h.vx=h.vy=h.angle=h.av=0;h.landed=true;h.fuel=40;
 a.updateLost(1.2);assert.equal(h.fuel,100,'Checkpoint refuels at '+x);
}
assert.equal(a.getLost().cp,11);a.startLost();a.begin();h=a.get().heli;assert.equal(h.x,22800,'Last checkpoint resumes');
for(const person of a.get().people){
 h.x=person.x;h.y=person.y-145;h.vx=h.vy=h.angle=h.av=0;h.collective=315;h.hoverY=h.y;
 a.set({hoverMode:true});a.keys.KeyE=true;step(2.5);assert(h.ropeTarget,'Far beacon capture');
 a.keys.KeyE=false;step(2.8);assert.equal(person.status,'aboard','Far beacon rescue');
}
a.updateLost(.1);assert(a.getLost().returning);h.x=390;h.angle=h.av=h.vx=h.vy=0;h.y=a.gearSupport();h.landed=true;a.set({hoverMode:false});a.updateBase(2);assert.equal(a.get().mode,'lostDone','Full return completes long valley');
assert(/HOME/.test(nodes.modalTag.textContent),'Arriving home opens the debrief, got: '+nodes.modalTag.textContent);
{
 // The ending has a second beat, and a player who never sees it has not finished the game.
 const buttons=nodes.modalActions.children.map(b=>b.textContent);
 assert(buttons.some(t=>/LISTEN/.test(t)),'The debrief offers the epilogue, got '+JSON.stringify(buttons));
 a.lostEpilogue();
 const body=nodes.modalBody.innerHTML;
 assert(/test transmission/.test(body),'The epilogue reveals the beacon was a test');
 assert(/toolbox/.test(body),'The epilogue lands its last line');
 assert(/Zero lives in danger/.test(body),'The epilogue states what the rescue was worth');
 assert(nodes.modalActions.children.some(b=>/ONE MORE TRY/.test(b.textContent)),'And offers another run');
}
console.log('PASS: the long valley ends, and the ending turns');

// Music. A record player: the title theme first, then every track that exists in turn, and
// nothing the player does changes what is playing. The files may not all exist yet, so the
// point is that the rotation survives their absence and obeys mute and the volume slider.
{
 const M=a.Music;
 M.tracks={};M.failed={};M.cur=null;M.prev=null;M.at=0;M.unlocked=false;M.gain=0;
 globalThis.madeAudio.length=0;
 a.loadLevel(7);a.set({mode:'menu'});

 // The needle always drops on the same track.
 M.unlock();
 assert.equal(M.cur,'title','The game always opens on the title theme');
 const first=globalThis.madeAudio[0];
 assert(/music\/title\.mp3$/.test(first.src),'from the music folder, got '+first.src);
 assert.equal(first.loop,false,'A track does not loop; the next one follows it');

 // Nothing the player does may change the record. This is the whole point of the rewrite:
 // the old version restarted the music on every one of these transitions.
 a.begin();
 h=a.get().heli;h.x=3000;h.y=a.ground(3000)-200;
 for(let i=0;i<40;i++)M.update(1/60);
 assert.equal(M.cur,'title','Starting a mission does not change the track');
 h.x=22000;a.set({mode:'lostDone'});M.update(1/60);
 assert.equal(M.cur,'title','Nor does reaching the beacon or coming home');
 a.set({mode:'menu'});M.update(1/60);
 assert.equal(M.cur,'title','Nor does walking back into a menu');
 a.set({mode:'playing'});

 // Only a track finishing moves the record on, and it wraps at the end.
 const order=M.live();
 assert.equal(order[0],'title','and the rotation starts from the title theme');
 M.next();
 assert.equal(M.cur,order[1],'A finished track hands over to the next one');
 M.play(order[order.length-1]);M.next();
 assert.equal(M.cur,order[0],'and the last track comes back round to the first');
 // A folder with nothing in it must not spin looking for a track to play.
 const wasFailed=M.failed;M.failed={};for(const n of order)M.failed[n]=true;
 M.next();assert.equal(M.cur,null,'An empty music folder stops rather than looping forever');
 M.failed=wasFailed;M.play(order[0]);

 // A file that is not there leaves the rotation instead of stalling it.
 M.play('title');
 const el=M.tracks.title;
 el.fail();
 assert(!M.live().includes('title'),'A missing track drops out of the rotation');
 M.update(1/60);                       // the advance is taken a step per frame, not recursively
 assert(M.cur&&M.cur!=='title','and the record moves on rather than stopping');
 // The cascade that used to happen here: a 404 arrived after play() had returned and advanced
 // straight from the error handler, so a run of missing files started several streams at once
 // and left the previous track running underneath them. Fail every file the way a browser
 // does — one error event per element as it starts — and nothing may be left playing.
 for(let i=0;i<60&&M.cur;i++){
  const el=M.tracks[M.cur];
  assert(Object.values(M.tracks).filter(t=>!t.paused).length<=1,
   'more than one stream is running at once while files are failing');
  if(el)el.fail();
  M.update(1/60);
 }
 assert.equal(M.cur,null,'A folder of missing files ends up playing nothing');
 assert.equal(Object.values(M.tracks).filter(t=>!t.paused).length,0,'and leaves no stream running');
 M.failed={};M.tracks={};M.play('title');

 // Mute silences it and releases the stream; the slider is obeyed, not just on or off.
 const playing=M.tracks[M.cur];
 playing.currentTime=30;
 for(let i=0;i<90;i++)M.update(1/60);
 assert(playing.volume>0,'Music plays when it is not muted');
 a.get().save.muted=true;M.update(1/60);
 assert.equal(playing.volume,0,'Mute silences the music');
 assert(playing.paused,'and stops the stream rather than playing silence');
 a.get().save.muted=false;
 a.get().save.musicVolume=.5;
 playing.currentTime=30;
 for(let i=0;i<90;i++)M.update(1/60);
 // It sits under the game rather than on top of it, so the slider maps to a lower ceiling.
 assert(playing.volume>.2&&playing.volume<.5,'The slider is obeyed and stays in the background, got '+playing.volume.toFixed(2));
 assert(Math.abs(playing.volume-.5*.62)<.06,'and maps to the background ceiling, got '+playing.volume.toFixed(2));
 playing.currentTime=playing.duration-.2;M.update(1/60);
 assert(playing.volume<.14,'and fades out into the change of track, got '+playing.volume.toFixed(2));
 a.get().save.musicVolume=.3;
}
console.log('PASS: the music is one rotation that state changes never interrupt, survives missing files, and sits in the background');
console.log('PASS: all 11 checkpoints, late checkpoint reload, both far beacon rescues and return completion');

// Valley geometry. The flight tests reach checkpoints by teleporting, so nothing else here
// would notice a passage walled off or an obstacle parked on a landing pad. Measured against
// the game's own ground() rather than the numbers the level was authored with.
a.startLost(true);a.begin();
{
 const obs=a.getObstacles(),pads=a.getPads(),beacon=a.get().L.beacon;
 const CRAFT=80;                      // the craft's collision points span about 77 units tall
 assert(obs.length>30,'The valley is built out end to end, got '+obs.length+' obstacles');

 // Every stretch between checkpoints has something in it: no dead kilometres. The opening
 // run to Old Ranger Platform is exempt on purpose — the design plan wants the first area to
 // feel easy, with the landing itself as the challenge.
 for(let i=1;i<pads.length-1;i++){
  const from=pads[i].x,to=pads[i+1].x;
  if(to-from<900)continue;
  const inSection=obs.filter(o=>o.x>from&&o.x<to).length;
  assert(inSection>0,'Nothing to fly between '+pads[i].name+' and '+pads[i+1].name);
 }

 // Hanging obstacles must leave their stated clearance against the highest ground they cross.
 for(const o of obs.filter(o=>o.gap!==undefined)){
  let min=Infinity;
  for(let x=o.x;x<=o.x+o.w;x+=10)min=Math.min(min,a.ground(x)-(o.y+o.h+(o.drip||0)));
  assert(min>=CRAFT+40,'Under-passage at x='+o.x+' leaves only '+min.toFixed(0));
  assert(min<=o.gap+2,'Under-passage at x='+o.x+' is looser than authored: '+min.toFixed(0)+' vs '+o.gap);
 }

 // A pillar standing inside a roof would wall the low route off completely.
 for(const r of obs.filter(o=>o.type==='roof'))
  for(const p of obs.filter(o=>o.type==='pillar'&&o.x+o.w>r.x&&o.x<r.x+r.w)){
   const slot=p.y-(r.y+r.h+(r.drip||0));
   assert(slot>=CRAFT+40,'Roof at '+r.x+' and pillar at '+p.x+' leave a '+slot.toFixed(0)+' slot');
  }

 // Fairness: a deeply tilted craft is taller than a level one, because the rotor disc swings
 // into the vertical. Every gate has to admit the craft at the full nose-down attitude, or the
 // level is asking for something it does not allow.
 {
  const pts=a.HULL;
  const extent=ang=>{let lo=Infinity,hi=-Infinity;
   for(const [px,py,r] of pts){const ry=px*Math.sin(ang)+py*Math.cos(ang);lo=Math.min(lo,ry-r);hi=Math.max(hi,ry+r)}
   return hi-lo};
  const level=extent(0),tilted=extent(.96);
  assert(tilted>level,'A tilted craft is taller than a level one');
  let tightest=Infinity,where=null;
  for(const o of obs.filter(o=>o.gap!==undefined)){
   let min=Infinity;
   for(let x=o.x;x<=o.x+o.w;x+=10)min=Math.min(min,a.ground(x)-(o.y+o.h+(o.drip||0)));
   if(min<tightest){tightest=min;where=o.x}
  }
  assert(tightest>tilted,'Gate at x='+where+' is '+tightest.toFixed(0)+' but a fully tilted craft needs '+tilted.toFixed(0));
 }

 // Landing has to be possible: keep the approach to every pad clear.
 for(const p of pads){
  const half=p.w/2;
  for(const o of obs){
   const d=Math.max(0,Math.max(p.x-half-(o.x+o.w),o.x-(p.x+half)));
   assert(d>=120,'Obstacle at x='+o.x+' crowds '+p.name+', only '+d.toFixed(0)+' away');
  }
  assert(p.x<beacon,'Pad '+p.name+' sits beyond the beacon');
 }
}
{
 // Nothing may stand where the beacon rescue is flown. The tail boom reaches 112 units behind
 // the craft, and that only went unnoticed while the boom had no collision behind it.
 const obs=a.getObstacles(),people=a.get().people;
 const back=Math.min(...a.HULL.map(p=>p[0]-p[2])),front=Math.max(...a.HULL.map(p=>p[0]+p[2]));
 for(const person of people)for(const o of obs){
  const from=person.x+back-30,to=person.x+front+30;
  assert(o.x+o.w<from||o.x>to,'Obstacle at x='+o.x+' stands in the rescue hover at '+Math.round(person.x));
 }
}
console.log('PASS: valley geometry is flyable, pads are approachable, no dead stretches');

// The shafts are the reason to leave the route, so they have to be worth entering and possible
// to leave. Width is measured against the real hull, not against a guess at it.
a.startLost(true);a.begin();
{
 const shafts=a.getStars(),obs=a.getObstacles(),pads=a.getPads();
 const width=Math.max(...a.HULL.map(p=>p[0]+p[2]))-Math.min(...a.HULL.map(p=>p[0]-p[2]));
 assert(shafts.length>=3,'The valley has shafts to dive into, got '+shafts.length);
 for(const st of shafts){
  const rim=a.ground(st.x-360),floor=a.ground(st.x);
  assert(floor-rim>180,'Shaft at '+st.x+' is only '+Math.round(floor-rim)+' deep');
  // At the crate, how much room is there between the walls?
  let left=st.x,right=st.x;
  while(a.ground(left)>st.y+20&&st.x-left<400)left-=5;
  while(a.ground(right)>st.y+20&&right-st.x<400)right+=5;
  const room=right-left;
  assert(room>width+80,'Shaft at '+st.x+' is '+Math.round(room)+' wide at the crate, hull is '+Math.round(width));
  // Nothing may be built across the mouth. The rim is 300 either side; 20 more is margin.
  for(const o of obs)assert(o.x+o.w<st.x-320||o.x>st.x+320,'Obstacle at '+o.x+' blocks the shaft at '+st.x);
  for(const p of pads)assert(Math.abs(p.x-st.x)>410,'Pad '+p.name+' sits in the shaft at '+st.x);
 }
 // Flying one: ease down, take the crate, climb back out, without touching the walls.
 const st=shafts[0],c=a.get().heli;
 c.x=st.x;c.y=a.ground(st.x-400)-120;c.vx=c.vy=c.angle=c.av=0;c.landed=false;c.airborne=true;c.collective=315;c.hp=100;
 let t=0;
 while(t<9&&!st.taken){a.keys.KeyS=c.vy<70;a.keys.KeyW=c.vy>95;a.fixedUpdate(1/120);t+=1/120}
 a.keys.KeyS=false;a.keys.KeyW=false;
 assert(st.taken,'A controlled descent reaches the crate');
 assert(c.hp>90,'and costs nothing in hull, got '+Math.round(c.hp));
 a.keys.KeyW=true;let t2=0;
 while(t2<9&&c.y>a.ground(st.x-400)-60){a.fixedUpdate(1/120);t2+=1/120}
 a.keys.KeyW=false;
 assert(c.y<=a.ground(st.x-400)-60,'and the craft can climb back out');
 assert(c.hp>90,'without scraping on the way, got '+Math.round(c.hp));
}
console.log('PASS: the shafts are divable and you can get back out of them');

// You must always be able to take off again from anywhere you can land. Grounded contact used
// to zero the vertical velocity every tick, which threw away the climb the rotor had just
// built: the craft could only rise one tick's acceleration at a time, and on a slope it slid
// downhill faster than that, so the ground never let go and full power went nowhere. That left
// 151 of 498 resting places in the valley impossible to leave.
{
 const slopeAt=x=>Math.atan2(a.ground(x+38)-a.ground(x-37),75);
 const obs=a.getObstacles();
 const insideObstacle=x=>obs.some(o=>x+85>o.x&&x-85<o.x+o.w);
 // Sample slopes of every character, plus the steepest ground the valley has.
 let steepest=700;
 for(let x=700;x<a.get().L.beacon;x+=25)
  if(!insideObstacle(x)&&Math.abs(slopeAt(x))>Math.abs(slopeAt(steepest)))steepest=x;
 const spots=[390,1000,1350,1725,2875,4880,6900,9100,11300,13600,15800,18100,20400,22800,steepest]
  .filter(x=>!insideObstacle(x));
 let worstTime=0,worstAt=null;
 for(const x of spots){
  a.startLost(true);a.begin();a.clearInput();      // a crash would freeze every later spot
  const c=a.get().heli;
  c.x=x;c.vx=c.vy=c.av=c.cyclic=c.compression=0;c.angle=slopeAt(x);
  c.collective=0;c.fuel=100;c.y=a.gearSupport();c.landed=true;c.airborne=false;
  for(let i=0;i<120;i++)a.fixedUpdate(1/120);   // settle
  a.keys.KeyW=true;
  let t=0,left=null;
  while(t<3){a.fixedUpdate(1/120);t+=1/120;if(a.gearSupport()-c.y>12){left=t;break}}
  a.keys.KeyW=false;
  assert(left!==null,'Cannot take off at x='+x+', slope '+(slopeAt(x)*57.3).toFixed(1)+' degrees');
  if(left>worstTime){worstTime=left;worstAt=x}
 }
 assert(worstTime<1.6,'Slowest lift-off was '+worstTime.toFixed(2)+'s at x='+worstAt);
 // Beyond what the gear can take up, lift is cos(angle) of thrust and full collective cannot
 // beat gravity, so the resting attitude has to stay inside what can be powered out of.
 assert(Math.cos(.42)*530>315,'The gear slope limit must leave enough thrust pointing up');
}
console.log('PASS: the craft can take off again from anywhere it can land');
// Open sky: continuous climb passes the old ceiling and camera follows at altitude.
a.loadLevel(0);a.begin();a.clearInput();h=a.get().heli;a.keys.KeyW=true;step(14);a.keys.KeyW=false;
assert(h.y < -1500,'Can climb far above the old ceiling');assert(h.vy < -100,'No invisible ceiling stops ascent');
let highView=a.get();assert(h.y-highView.cameraY>=119&&h.y-highView.cameraY<=highView.vh-99,'High-altitude camera keeps craft clear of HUD');
a.render();a.keys.KeyS=true;step(3);a.keys.KeyS=false;assert(h.vy>0,'Controlled descent from high altitude');
console.log('PASS: unrestricted ascent, high-altitude rendering, camera clearance and descent');
// Controlled flight: momentum persists, opposing input brakes, tilt stays bounded.
a.loadLevel(0);a.begin();a.clearInput();h=a.get().heli;h.x=1800;h.y=180;h.landed=false;h.collective=315;h.vx=100;
step(.25);assert(h.vx>85,'Momentum persists without auto braking');
a.keys.KeyA=true;step(.85);a.keys.KeyA=false;assert(h.vx<70,'Countersteering reduces speed');assert(Math.abs(h.angle)<=1.24,'Tilt bounded');assert(Number.isFinite(h.vy),'Lift remains finite');
assert.equal(a.get().baseVh,400,'Landscape keeps the close 400-unit world height');
console.log('PASS: retained momentum, controlled countersteering, bounded attitude and closer camera');

// Handling budget. Speed is a commitment: hands off, the craft carries a long way, so a fast
// run has to be planned out of. What it must NOT become is twitchy or unstoppable, so braking
// authority and attitude response are held to the same figures as before the drag was cut.
a.loadLevel(0);a.begin();a.clearInput();
const fly=(vx)=>{const c=a.get().heli;c.x=1800;c.y=180;c.landed=false;c.airborne=true;
 c.collective=315;c.vx=vx;c.vy=0;c.angle=0;c.av=0;c.cyclic=0;return c};
const tick=1/120;
// Pin the altitude each tick so this measures the horizontal law alone. Without it a leftover
// touch session reads "no fingers" as descend, and the craft lands mid-measurement.
const level=(c)=>{c.y=180;c.vy=0;c.landed=false;c.airborne=true};
h=fly(160);let x0=h.x,t=0;
while(Math.abs(h.vx)>40&&t<12){a.fixedUpdate(tick);level(h);t+=tick}
const coast=h.x-x0;
assert(coast>480&&coast<580,'Hands-off coast stays in the planned band, got '+Math.round(coast));
h=fly(160);x0=h.x;t=0;a.keys.KeyA=true;
while(h.vx>5&&t<12){a.fixedUpdate(tick);level(h);t+=tick}
a.keys.KeyA=false;
const brake=h.x-x0;
assert(brake<160,'Committed braking still stops it quickly, got '+Math.round(brake));
assert(coast/brake>3,'Coasting must cost far more ground than braking, ratio '+(coast/brake).toFixed(1));
h=fly(0);let peak=0;a.keys.KeyD=true;
for(let i=0;i<220;i++){a.fixedUpdate(tick);level(h);peak=Math.max(peak,Math.abs(h.angle))}
a.keys.KeyD=false;
assert(peak>.78&&peak<=.90,'The nose reaches deep but does not tip over, peak '+peak.toFixed(3));

// The point of a deep nose: lift is cos(angle) of rotor thrust, so speed is bought with
// height. Held at hover power the floor must come up, and it must buy real speed for it.
h=fly(0);a.keys.KeyD=true;
// Pin the collective at hover power: the claim is about what tilt alone does to lift, not
// about whatever a leftover touch session is asking the engine for.
for(let i=0;i<240;i++){h.collective=315;a.fixedUpdate(tick)}
a.keys.KeyD=false;
assert(h.vy>70,'A deep nose sinks at hover power, got '+Math.round(h.vy));
assert(h.vx>230,'A deep nose buys real speed for that height, got '+Math.round(h.vx));
console.log('PASS: handling asks for planning without becoming twitchy');

// Portrait fills the screen: the world box grows instead of the picture shrinking into bars.
sandbox.innerWidth=390;sandbox.innerHeight=844;a.resize();let portrait=a.get();
const availableH=844-12-12,drawn=portrait.baseVh*(portrait.scale*portrait.zoom);
assert(portrait.baseVh>600,'Portrait grows the world box, got '+portrait.baseVh);
assert(drawn>=availableH*.95,'Portrait fills the flight area, drew '+Math.round(drawn)+' of '+availableH);
assert(portrait.oy>=10&&portrait.oy+drawn<=844-11,'Portrait canvas stays inside the margins');
sandbox.innerWidth=1440;sandbox.innerHeight=900;a.resize();
console.log('PASS: portrait fills the flight area without letterboxing');

// Climbing pulls the camera back so the valley floor stays visible instead of sliding away.
a.loadLevel(0);a.begin();a.clearInput();h=a.get().heli;
let low=a.get();assert(Math.abs(low.zoom-1)<.02,'Ground level keeps the close camera');
a.keys.KeyW=true;step(2.2);a.keys.KeyW=false;step(1.4);
let up=a.get();const agl=a.ground(h.x)-h.y-30.8;
assert(agl>260&&agl<560,'Test climb lands in the framed band, got '+Math.round(agl));
assert(up.zoom>1.15,'Camera pulls back with altitude, zoom '+up.zoom.toFixed(2));
assert(up.vh>up.baseVh,'Zoom widens the world box');
assert(a.ground(h.x)-up.cameraY<=up.vh,'Valley floor stays inside the frame at working altitude');
assert(h.y-up.cameraY>=119,'Rotor keeps clearance while zoomed out');
// Past the design limit the pull-back saturates rather than shrinking the craft to nothing;
// the floor is allowed to leave, but the craft must stay clear of the instrument rail.
a.keys.KeyW=true;step(6);a.keys.KeyW=false;step(1);let far=a.get();
assert(far.zoom<=2.0001,'Zoom saturates at the design limit, got '+far.zoom.toFixed(2));
assert(h.y-far.cameraY>=119,'Rotor clearance holds above the framed band');
// The on-screen rectangle must not move when the camera zooms.
assert(Math.abs(up.vh*up.scale-up.baseVh*(up.scale*up.zoom))<.001,'Zoom leaves the drawn rect fixed');
a.render();
console.log('PASS: altitude zoom-out keeps the valley floor framed');
// The instrument rail must carry height above ground and range to the objective.
a.startLost(true);a.begin();a.updateHUD();
const rail=id=>nodes[id]?.innerHTML||nodes[id]?.textContent||'';
assert(/ALTITUDE/.test(rail('compactAlt')),'Rail shows height above ground');
// Low hull, low fuel and a low pass each have to raise their own alert.
h=a.get().heli;h.hp=20;h.fuel=12;h.landed=false;h.y=a.ground(h.x)-40;a.updateHUD();
assert(nodes.compactHealth.classes.has('alert'),'Critical hull flags the gauge');
assert(nodes.compactFuel.classes.has('alert'),'Low fuel flags the gauge');
assert(nodes.compactAlt.classes.has('alert'),'A low pass flags the height');
assert(/CRITICAL HULL/.test(nodes.warning.textContent),'Critical hull warns');
assert(nodes.tip.classes.has('hushed'),'A warning hushes the coaching tip');
h.hp=100;h.fuel=100;h.y=a.ground(h.x)-400;a.updateHUD();
assert(!nodes.compactHealth.classes.has('alert')&&!nodes.compactAlt.classes.has('alert'),'Alerts clear again');
assert(!nodes.tip.classes.has('hushed'),'The tip returns once the warning clears');
assert(/HULL/.test(rail('compactHealth'))&&/FUEL/.test(rail('compactFuel')),'Rail keeps hull and fuel');
assert(/\d+\s*m/.test(nodes.compactGoal.textContent),'Rail shows range to the objective');
const readAlt=()=>Number(nodes.compactAlt.innerHTML.match(/<b>(\d+)/)[1]);
h=a.get().heli;const before=readAlt();h.y-=400;a.updateHUD();const after=readAlt();
assert(after>before,'Height reading tracks the climb: '+before+' -> '+after);
assert(Math.abs((after-before)-180)<3,'Height reads 0.45 m per world unit, got '+(after-before)+' for 400 units');
console.log('PASS: instrument rail reports hull, fuel, height and range');

// The valley rail is a one-line map of the route: a tick per relay pad plus the beacon and
// the craft's own marker, and pads light up as checkpoints are banked.
a.startLost(true);a.begin();const railEl=nodes.valleyRail;
assert.equal(railEl.hidden,false,'Valley rail shows in the long valley');
assert.equal(railEl.children.length,14,'Twelve pads, the beacon and the marker, got '+railEl.children.length);
const marker=railEl.children[13],firstPad=railEl.children[0];
h=a.get().heli;h.x=0;a.updateHUD();const atStart=marker.style.left;
h.x=a.get().L.beacon;a.updateHUD();const atBeacon=marker.style.left;
assert.equal(atStart,'0%','Marker starts at the mouth of the valley');
assert.equal(atBeacon,'100%','Marker reaches the beacon');
assert(parseFloat(firstPad.style.left)>=0&&parseFloat(firstPad.style.left)<=100,'Pads sit on the rail');
// Pads light up only once their checkpoint is banked.
const pads=railEl.children.slice(0,12);
assert(pads[0].classes.has('reached'),'Base counts as banked from the start');
assert(!pads[5].classes.has('reached'),'A pad ahead of the craft stays dark');
h=a.get().heli;
for(const x of [1480,3160,4880,6900,9100,11300]){h.x=x;h.y=a.gearSupport();h.vx=h.vy=h.angle=h.av=0;h.landed=true;a.updateLost(1.2);}
a.updateHUD();
assert(pads[5].classes.has('reached'),'Landing on a pad lights it up');
assert(!pads[7].classes.has('reached'),'Pads beyond the last checkpoint stay dark');
a.loadLevel(0);a.begin();assert.equal(nodes.valleyRail.hidden,true,'Valley rail hides outside the long valley');
console.log('PASS: valley rail maps pads, beacon and craft position');

// The rail only writes to the DOM when a reading actually changes.
a.startLost(true);a.begin();a.updateHUD();
let writes=0;const cache=nodes.compactAlt;let stored=cache.innerHTML;
Object.defineProperty(cache,'innerHTML',{get:()=>stored,set:v=>{writes++;stored=v},configurable:true});
h=a.get().heli;h.landed=false;
for(let i=0;i<25;i++)a.updateHUD();
assert.equal(writes,0,'Unchanged height is not rewritten, got '+writes+' writes');
h.y-=300;a.updateHUD();
assert.equal(writes,1,'A changed height writes exactly once, got '+writes);
delete cache.innerHTML;cache.innerHTML=stored;
console.log('PASS: the instrument rail only writes on change');

// Winch guides and the altitude ladder must survive every state they can be drawn in.
a.startLost(true);a.begin();h=a.get().heli;const survivor=a.get().people[0];
for(const [x,y,rope,label] of [[survivor.x,survivor.y-150,120,'over a survivor'],
  [survivor.x-300,survivor.y-90,60,'off to one side'],[390,a.ground(390)-31,0,'parked at base'],
  [survivor.x,-2000,185,'far above the valley']]){
 h.x=x;h.y=y;h.rope=rope;h.hookX=x;h.hookY=y+rope;h.landed=rope===0;
 a.drawWinchGuides();a.drawFlightInstruments();a.render();
}
console.log('PASS: winch guides and altitude ladder render in every state');

// Damage has to be visible where it happened and has to go away when the craft is repaired.
a.startLost(true);a.begin();h=a.get().heli;
assert.equal(h.dents.length,0,'A fresh craft is undamaged');
a.addDent(-60,-10,.5);
assert.equal(h.dents.length,1,'A strike leaves a mark');
const firstDepth=h.dents[0].s;
a.addDent(-56,-8,.5);
assert.equal(h.dents.length,1,'A second hit on the same panel deepens it rather than stacking');
assert(h.dents[0].s>firstDepth,'and the panel is worse for it');
a.addDent(20,10,.4);
assert.equal(h.dents.length,2,'A hit elsewhere is its own mark');
// Blade strikes bend the disc; they must not paint a dent out in the air where the tip was.
a.addDent(75,-47,.9);
assert(h.rotorHurt>0,'A blade strike bends the rotor');
assert(h.dents.every(k=>Math.abs(k.x)<=62&&k.y>=-33&&k.y<=24),'Every mark sits on the hull');
// Damage must not grow without bound over a long run.
for(let i=0;i<80;i++)a.addDent(-60+Math.random()*110,-30+Math.random()*50,.5);
assert(h.dents.length<=14,'Marks are capped, got '+h.dents.length);
a.repairDents(1);
assert.equal(h.dents.length,0,'A full repair clears the hull');
assert.equal(h.rotorHurt,0,'and trues the rotor');
a.render();
{
 // The hull model is what the player sees hit things, so it has to match the drawn craft.
 const span=(i)=>[Math.min(...a.HULL.map(p=>p[i]-p[2])),Math.max(...a.HULL.map(p=>p[i]+p[2]))];
 const [x0,x1]=span(0),[y0,y1]=span(1);
 // Measured off the rendered sprite: x -111..92, y -78..30.
 assert(x0<=-105&&x0>=-118,'The tail boom is covered, model reaches '+x0);
 assert(x1>=88&&x1<=100,'The rotor tip is covered, model reaches '+x1);
 assert(y0<=-66&&y0>=-84,'The mast and fin are covered, model reaches '+y0);
 assert(y1>=28&&y1<=38,'The skids are covered, model reaches '+y1);
 assert(a.HULL.filter(p=>p[1]===-47).length>=6,'The rotor is a line of points, not two tips');
}
console.log('PASS: the hull model matches the craft that is drawn');
console.log('PASS: impacts mark the hull where they land, and repairs clear them');

// You should watch the crash before the game tells you about it. The old code cut straight to
// the modal; now the hull tumbles, sheds its rotor and settles first.
a.startLost(true);a.begin();h=a.get().heli;
h.x=9500;h.y=a.ground(9500)-260;h.vx=220;h.vy=40;h.angle=.3;h.landed=false;h.airborne=true;
const debrisBefore=a.getDebris().length;
a.failMission('test');
assert.equal(a.get().mode,'wreck','A crash starts the wreck rather than the modal');
assert(nodes.modal.hidden!==false||!/CRASH/.test(nodes.modalTag.textContent),'The modal waits');
const parts=a.getDebris().slice(debrisBefore);
assert(parts.some(d=>d.type==='rotor'),'The rotor comes off');
assert(parts.filter(d=>d.type==='panel').length>=4,'Panels shed, got '+parts.filter(d=>d.type==='panel').length);
assert(h.dents.length>0,'The impact marks the hull');
assert(Math.abs(h.av)>1,'The hull is spinning, av='+h.av.toFixed(2));
// It has to tumble for a beat, and it has to end. A wreck you cannot leave is a soft lock.
let ticks=0,sawSpin=false;
while(a.get().mode==='wreck'&&ticks<120*8){a.fixedUpdate(1/120);ticks++;if(Math.abs(h.av)>.5)sawSpin=true;}
const seconds=ticks/120;
assert(sawSpin,'The wreck actually tumbles');
assert(seconds>.6,'The wreck is long enough to watch, was '+seconds.toFixed(2)+'s');
assert(seconds<3.2,'The wreck is short enough to want another go, was '+seconds.toFixed(2)+'s');
assert.equal(a.get().mode,'failed','The wreck always ends');
assert(/CRASH/.test(nodes.modalTag.textContent),'and then it tells you, got '+nodes.modalTag.textContent);
assert.equal(a.getWreck(),null,'and clears its state');
console.log('PASS: a crash is something you watch, and it always ends ('+seconds.toFixed(1)+'s)');
console.log('PASS: reserved flight viewport, camera clearance and landscape resize');
console.log('PASS: two-hand lift, one-hand tilt, released descent, directional swipe, pointer cancellation, pause cleanup, winch toggle, no combat and seven rescue mission gates.');

// Continue remembers the selected operation without exposing archived campaign modes.
a.loadLevel(10);a.loadLevel(8,false);nodes.lostBtn.onclick();assert.equal(a.get().level,10,'Continue returns to the selected operation');
assert.equal(a.get().save.lastOperation,10,'Operation selection persists');
console.log('PASS: Continue restores the selected operation');

a.loadLevel(8,false);a.fixedUpdate(1/120);const titleScene=a.get();
assert(titleScene.heli.y-titleScene.cameraY>60&&titleScene.heli.y-titleScene.cameraY<titleScene.vh-70,'Title helicopter stays within the zoomed view');
assert(titleScene.heli.x-titleScene.camera>titleScene.vw*.6,'Title helicopter clears the menu');
// Pinch and double-tap zoom. The game went to TestFlight still zooming in whenever a player
// tapped quickly: touch-action is not an inherited property, so setting it on body left the
// canvas, the menus and the dialogs on the default `auto`, and the viewport allowed scaling.
{
 const html=fs.readFileSync(root+'/index.html','utf8'),css=fs.readFileSync(root+'/styles.css','utf8');
 const meta=(html.match(/<meta name="viewport" content="([^"]*)"/)||[])[1]||'';
 assert(/user-scalable=no/.test(meta),'the viewport forbids scaling, got: '+meta);
 assert(/maximum-scale=1\b/.test(meta),'and pins the scale, got: '+meta);
 // The universal rule is the one that matters: a per-element list always misses something.
 assert(/\*\{[^}]*touch-action:none/.test(css),'every element declares a touch-action');
 assert(/\.dialog[^{]*\{touch-action:pan-y/.test(css),'and the dialogs keep vertical scrolling');

 // The guard itself, run for real: the window listener the game installed.
 const ends=winListeners.touchend||[];
 assert.equal(ends.length,1,'one touchend guard is installed, found '+ends.length);
 const tap=(x,y)=>{let stopped=false;
  ends[0]({changedTouches:[{clientX:x,clientY:y}],preventDefault(){stopped=true}});
  return stopped;};
 let now=0;sandbox.performance.now=()=>now;
 now=1000;assert.equal(tap(100,200),false,'the first tap goes through');
 now=1150;assert.equal(tap(104,203),true,'a second tap in the same place is not allowed to zoom');
 now=1200;assert.equal(tap(100,200),false,'and the count resets, so a third tap is a first tap again');
 // Tapping one control and then a different one quickly is ordinary play, not a zoom.
 now=1300;assert.equal(tap(300,500),false,'a quick tap somewhere else still works');
 // So is coming back to the same place after a pause.
 now=3000;assert.equal(tap(300,500),false,'and so does tapping the same control again later');
 sandbox.performance.now=()=>1000;
 // Pinch, and the two-finger smart zoom with it.
 for(const type of ['gesturestart','gesturechange','gestureend']){
  const fns=winListeners[type]||[];
  assert.equal(fns.length,1,'a '+type+' guard is installed');
  let stopped=false;fns[0]({preventDefault(){stopped=true}});
  assert(stopped,type+' is cancelled');
 }
 // The overlays on a phone held upright. These are checked as rules rather than as geometry,
 // because the suite has no layout engine; the geometry itself was measured in a mobile browser
 // at 375, 390 and 430 wide, on a rescue, a firefighting, a combat and the finale.
 {
  // The rail had been restyled five times in layers that undid each other, which is how labels
  // ended up outside their boxes on a small landscape screen. It is laid out in one place now.
  const rail=css.indexOf('/* ---- Instrument rail');
  assert(rail>0&&!/#compactHud( small| b|>span)?\{/.test(css.slice(0,rail)),'the rail is laid out in one place');
  const own=css.slice(rail,css.indexOf('/* ---- Dialogs'));
  assert(/#compactHud>span\{[^}]*flex:1 1 0[^}]*align-items:center[^}]*text-align:center/.test(own),'instruments are equal boxes with centred text');
  assert(/max-width:620px[^]*#compactGoal\{[^}]*width:calc\(100vw[^}]*white-space:nowrap/.test(own),'held upright, the goal is one line of its own');
  // Buttons sit outside the part of a dialog that scrolls, so the next step is always visible.
  assert(/#modal \.dialog\{[^}]*flex-direction:column[^}]*overflow:hidden/.test(css)&&/#modalBody\{[^}]*min-height:0;overflow-y:auto/.test(css),'dialog buttons never scroll away');
  // The weapon row and the action row shared the bottom line: FLARES sat under WINCH on every
  // portrait size, in every level that carries weapons.
  assert(/body:has\(#combatBar:not\(\[hidden\]\)\)[^{]*\.actions\{[^}]*right:/.test(css.replace(/\s+/g,'')),
   'the action row moves aside when there are weapons on screen');
 }
 console.log('PASS: no pinch or double-tap zoom — the viewport is pinned, every element declares a touch-action, and a second tap in the same place is cancelled');
}
console.log('PASS: title helicopter remains visible at the existing zoom');
})().catch(e=>{console.error(e);process.exit(1)});


