'use strict';
const $=id=>document.getElementById(id);
const ctx=document.querySelector('canvas').getContext('2d');
// Each hazard has a left edge, width, and optional activation point.
const rooms=[
 ['Trust fall',[[142,45,127]],[[280,29]]],
 ['Late notice',[[212,53]],[[109,28,83],[350,30,322]]],
 ['Rush hour',[[160,40],[309,44,290]],[[239,21]]],
 ['Wrong address',[[107,39],[303,39]],[[214,24,190]],'return'],
 ['Express delivery',[[206,44]],[[327,34]],'sweep'],
 ['Low clearance',[[120,47],[318,52]],[[229,23,206]],'roof'],
 ['Déjà vu',[[196,50,176]],[[99,27],[320,32,298]],'return'],
 ['Last train',[[137,43,125],[335,48]],[[239,30,214]],'sweep']
];
let level=0,deaths=0,won=false,dead=0,tick=0,x,y,vy,grace,buffer,back,blade,furthest;
const keys=new Set();
let sound=true,audio;
function beep(f,end){
 if(!sound||!window.AudioContext)return;
 audio??=new AudioContext();
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
 o.type='square';o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,t+.12);
 g.gain.value=.032;g.gain.exponentialRampToValueAtTime(.001,t+.15);
 o.connect(g).connect(audio.destination);o.start();o.stop(t+.16);
}
function reset(){
 x=32;y=181;vy=0;grace=5;buffer=dead=0;back=false;blade=500;furthest=x;
 $('num').textContent='ROOF 0'+(level+1)+' / 08';
 $('nameTag').textContent=rooms[level][0];
 $('count').textContent='Falls '+deaths;
 $('tip').textContent='Reach the mint gate →';
}
function retry(){
 if(won){level=deaths=0;won=false;$('retry').textContent='↻ Retry'}
 reset();
}
$('retry').onclick=retry;
$('sound').onclick=()=>{$('sound').textContent=(sound=!sound)?'Sound on':'Sound off';beep(330,660)};
function press(k){
 if(k==='KeyR'||won)return retry();
 keys.add(k);
 if(['Space','ArrowUp','KeyW'].includes(k))buffer=7;
}
onkeydown=e=>{
 if(!['KeyR','Space','ArrowUp','KeyW','KeyA','KeyD','ArrowLeft','ArrowRight'].includes(e.code))return;
 e.preventDefault();if(!e.repeat)press(e.code);
};
onkeyup=e=>keys.delete(e.code);
onblur=()=>keys.clear();
for(const b of document.querySelectorAll('aside button')){
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(b.dataset.key)};
 b.onlostpointercapture=()=>keys.delete(b.dataset.key);
}
const active=([a,w,trigger=0])=>furthest>=trigger;
const overlap=([a,w])=>x+4>a&&x-4<a+w;
function step(){
 tick++;
 if(won)return;
 if(dead){if(!--dead)reset();return}
 const [,holes,spikes,mode]=rooms[level];
 if(buffer>0&&grace>0){vy=-5.7;grace=buffer=0;beep(260,670)}
 buffer--;grace--;
 const dir=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'));
 x=Math.max(6,Math.min(474,x+dir*2.4));furthest=Math.max(x,furthest);
 if(mode==='return'&&!back&&x>=392){back=true;$('tip').textContent='← It moved. Of course.';beep(800,200)}
 if(mode==='sweep'&&furthest>=67)blade-=1.65;
 const old=y;
 y+=vy+=.32;
 if(mode==='roof'&&x>183&&x<296&&y<151){y=151;vy=Math.max(0,vy)}
 if(old<=181&&y>=181&&!holes.some(h=>active(h)&&x>h[0]&&x<h[0]+h[1])){
 y=181;vy=0;grace=5;
 }
 if(y>221||(y>170&&spikes.some(h=>active(h)&&overlap(h)))||(y>168&&Math.abs(x-blade)<11)){
 dead=23;deaths++;$('count').textContent='Falls '+deaths;beep(230,44);
 $('tip').textContent=['Totally fair.','The floor sends its regards.','One more try?'][deaths%3];return;
 }
 if(Math.abs(x-(back?32:447))<10&&y>155&&y<=181){
 beep(440,1320);
 if(level===rooms.length-1){won=true;$('retry').textContent='Play again';$('tip').textContent='Eight roofs cleared!'}
 else{level++;reset()}
 }
}
const ink='#191329',mint='#69ffda';
function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
// Cache the skyline. Seeded windows stay still across frames.
const sky=document.createElement('canvas');sky.width=480;sky.height=240;
const grad=ctx.createLinearGradient(0,0,0,180);
['#624ba7','#d66799','#ff916e','#ffcf87'].forEach((c,i)=>grad.addColorStop(i/3,c));
box(0,0,480,240,grad);
let seed=85;
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
for(let i=0;i<85;i++)box(rand()*480,rand()*94,1,1,'#ffe2cf');
for(let i=-42;i<=42;i++){
 let r=Math.round(Math.sqrt(1764-i*i));
 if(i<7||i%7>1)box(325-r,87+i,r*2,1,'#fff2ae');
}
for(let i=0;i<23;i++){
 let a=rand()*480,b=32+rand()*78;
 box(a,b,rand()*76,2,'#ffc5ad88');box(a+10,b-3,rand()*29,3,'#ffc5ad88')
}
for(let layer=0;layer<3;layer++){
 for(let a=-5;a<480;){
 let w=12+Math.floor(rand()*28),b=150+layer*24-Math.floor(rand()*55);
 let c=['#aa5689','#69447c','#392c58'][layer];
 box(a,b,w,150,c);box(a+4,b-6,8,6,c);
 if(rand()<.35){box(a+6,b-23,1,19,c);box(a+6,b-24,1,2,'#ffcb88')}
 for(let u=a+3;u<a+w-3;u+=5)for(let v=b+5;v<210;v+=7)
 if(rand()<.35)box(u,v,2,3,rand()<.45?'#ffb48199':'#eba0cf55');
 a+=w+1;
 }}
sky.getContext('2d').drawImage(ctx.canvas,0,0);
function draw(){
 ctx.drawImage(sky,0,0);
 for(let i=0;i<4;i++){
 let a=480-(tick*.22+i*13+285)%490,b=54+Math.sin(i*4)*6;
 box(a,b,2,1,ink);box(a+2,b+1,2,1,ink);box(a+4,b,2,1,ink)
 }
 const [,holes,spikes,mode]=rooms[level];
 function roof(a,w){
 box(a,181,w,59,ink);box(a,181,w,3,'#ffc18b');box(a,184,w,5,'#974265');
 for(let j=a+4;j<a+w-9;j+=14){box(j,186,9,2,'#532b50');box(j,194,6,2,'#33203d')}
 }
 let edge=0;
 for(const h of holes){
 if(active(h)){roof(edge,h[0]-edge);edge=h[0]+h[1]}
 }
 roof(edge,480-edge);
 for(const [a,w] of holes)if(a>furthest)box(a,181,w,1,'#d37d76');
 if(mode==='roof'){box(179,0,121,137,ink);box(179,134,121,3,'#ff8164')}
 function teeth(a,w){
 for(let i=0;i<12;i++)for(let j=0;j<w;j+=10)
 box(a+j+5-Math.floor(i*.42),169+i,1+2*Math.floor(i*.42),1,i<4?'#fff1ca':'#ff385b');
 }
 for(const h of spikes)if(active(h))teeth(...h);
 if(mode==='sweep'){teeth(blade-9,20);box(blade-8,173,16,7,'#ff365a')}
 const gate=back?32:447;
 box(gate-14,144,28,37,'#75fff633');box(gate-11,147,22,34,mint);box(gate-8,150,16,31,'#163544');
 box(gate-3,163,7,2,mint);for(let i=0;i<4;i++)box(gate+(back?-1:1)*(4-i),160+i,1,7-2*i,mint);
 for(let i=0;i<8;i++)box(gate-14+(i*17)%29,179-(tick/3+i*9)%46,1,2,mint);
 ctx.save();ctx.translate(Math.round(x),Math.round(y));
 if(dead){
 for(let i=0;i<12;i++)box(Math.cos(i*3)*(24-dead),Math.sin(i*3)*(24-dead)-8,3,3,i%2?ink:'#ffbc63')
 }else{
 if(keys.has('ArrowLeft')||keys.has('KeyA'))ctx.scale(-1,1);
 box(-6,-14,13,12,ink);box(-6,-17,3,4,ink);box(4,-17,3,4,ink);
 box(-2,-11,2,3,'#ffed9b');box(4,-11,2,3,'#ffed9b');
 box(-5,-3,3,3,ink);box(3,-3,3,3,ink);box(-10,-5,5,2,ink);box(-11,-8,2,5,ink);
 box(-7,-7,14,2,'#ff493d');box(-15,-8+Math.sin(tick/6),9,2,'#ff493d')
 }
 ctx.restore();
 if(won){
 box(0,0,480,240,'#161026dd');ctx.textAlign='center';ctx.fillStyle=mint;ctx.font='bold 26px monospace';ctx.fillText('Nine lives? Easy.',240,111);
 ctx.font='bold 12px monospace';ctx.fillStyle='#fff1ca';ctx.fillText('8 roofs • '+deaths+' falls • Jump to replay',240,138);
 }
}
let last=performance.now(),lag=0;
function frame(now){
 lag+=Math.min(100,now-last);last=now;
 while(lag>=1000/60){step();lag-=1000/60}
 draw();requestAnimationFrame(frame);
}
reset();requestAnimationFrame(frame);
