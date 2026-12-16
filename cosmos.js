(()=>{
'use strict';
const $=q=>document.querySelector(q),motion=matchMedia('(prefers-reduced-motion: reduce)'),menu=$('#menu'),audio=$('#audio'),film=$('#film'),nav=$('#navigation');
function setMenu(active){
 document.body.classList.toggle('locked',active);menu.setAttribute('aria-expanded',active);
 if(active)nav.querySelector('a').focus()
}
menu.onclick=()=>setMenu(menu.getAttribute('aria-expanded')!=='true');
nav.onclick=()=>setMenu(false);
document.addEventListener('keydown',e=>{
 if(!document.body.classList.contains('locked'))return;
 if(e.key==='Escape'){setMenu(false);menu.focus()}
 if(e.key==='Tab'&&!e.shiftKey&&document.activeElement===menu){e.preventDefault();nav.querySelector('a').focus()}
 if(e.key==='Tab'&&e.shiftKey&&document.activeElement===nav.querySelector('a')){e.preventDefault();menu.focus()}
});
matchMedia('(max-width:760px)').addEventListener('change',()=>setMenu(false));
addEventListener('pageshow',()=>setMenu(false));
function mast(){document.body.classList.toggle('scrolled',scrollY>35)}
mast();addEventListener('scroll',mast,{passive:true});
const copy=$('#copy');
if(copy)copy.onclick=async()=>{
 const feedback=$('.feedback');
 try{await navigator.clipboard.writeText('info@accompany10000.com');feedback.textContent='Copied'}
 catch{feedback.textContent='Select the address above to copy it.'}
 setTimeout(()=>feedback.textContent='',3600)
};
let ctx,master,isOn=false;
function refresh(){
 if(!ctx)return;
 const play=isOn&&!document.hidden&&!film?.open;
 if(play)ctx.resume();
 master.gain.setTargetAtTime(play?.27:0,ctx.currentTime,.25);
 if(!play)setTimeout(()=>{if(!isOn||document.hidden||film?.open)ctx.suspend()},1250)
}
audio.onclick=()=>{
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio){audio.hidden=true;return}
 if(!ctx){
  ctx=new Audio();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
  [65.406,98.01,130.81,196.1,246.94,293.66,392,523.4].forEach((freq,i)=>{
   const tone=ctx.createOscillator(),level=ctx.createGain(),mod=ctx.createOscillator(),amp=ctx.createGain();
   tone.frequency.value=freq;level.gain.value=.102/(i*.51+1);amp.gain.value=level.gain.value*.94;mod.frequency.value=.021+i*.011;
   mod.connect(amp).connect(level.gain);tone.connect(level).connect(master);tone.start();mod.start()
  })
 }
 isOn=!isOn;audio.setAttribute('aria-pressed',isOn);audio.querySelector('span').textContent=isOn?'Sound on':'Sound off';refresh()
};
document.addEventListener('visibilitychange',refresh);
if(film){new MutationObserver(refresh).observe(film,{attributes:true,attributeFilter:['open']})}
const sky=$('#cosmos');if(!sky)return;
const g=sky.getContext('2d'),image=$('.opening .backdrop');
if(!g)return;
let w,h,x,y,raf=0,active=true,previous=-90;
const stars=Array.from({length:490},()=>[Math.random(),Math.random(),Math.random(),Math.random()*6.28]);
function size(){
 const d=Math.min(2,devicePixelRatio);w=sky.clientWidth;h=sky.clientHeight;
 sky.width=Math.round(w*d);sky.height=Math.round(h*d);g.setTransform(d,0,0,d,0,0);
 const portrait=matchMedia('(max-aspect-ratio:4/5)').matches;
 const r=(image.naturalWidth||16)/(image.naturalHeight||9);
 x=portrait?.6*w-.202*Math.max(w,h*r):.58*w-.008*Math.max(w,h*r);
 y=portrait?.65*h+.026*Math.max(h,w/r):.5*h-.024*Math.max(h,w/r);
 render(0)
}
function render(t){
 g.clearRect(0,0,w,h);
 if(motion.matches)return;
 g.save();g.globalCompositeOperation='lighter';
 for(const [a,b,z,phase] of stars){
  const u=(a+.00038*t*z)%1*w,v=b*h;
  if(u>x||v>y+h*.32)continue;
  const r=.42+1.12*z;
  g.globalAlpha=(.23+.22*Math.sin(phase+t*(.4+z)))*z;
  g.fillStyle=phase<4?'#bfd6ff':'#ffce87';g.fillRect(u,v,r,r)
 }
 const intensity=.21+.08*Math.sin(t*.8)+.53*Math.exp(-Math.pow((t-1.6)/.72,2));
 g.translate(x,y);
 for(const [radius,height,opacity] of [[.23,.23,.49],[.43,.003,.8],[.04,.04,.65]]){
  g.save();g.scale(radius*w,height*w);g.globalAlpha=intensity*opacity;
  const gradient=g.createRadialGradient(0,0,0,0,0,1);gradient.addColorStop(0,'#ffb553');gradient.addColorStop(.28,'#b85521');gradient.addColorStop(1,'#37100000');
  g.fillStyle=gradient;g.fillRect(-1,-1,2,2);g.restore()
 }
 g.restore()
}
const start=performance.now();
function animate(now){if(now-previous>35){render((now-start)/1000);previous=now}raf=requestAnimationFrame(animate)}
function run(){cancelAnimationFrame(raf);if(active&&!motion.matches&&!document.hidden)raf=requestAnimationFrame(animate);else render(0)}
image.addEventListener('load',size);addEventListener('resize',size);motion.addEventListener('change',run);document.addEventListener('visibilitychange',run);
if(window.IntersectionObserver)new IntersectionObserver(([e])=>{active=e.isIntersecting;run()}).observe(sky);
size();run()
})();
