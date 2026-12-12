'use strict';
/* Draw a stable, unrepeated star field. Only luminosity changes between frames. */
(() => {
 const sky=document.querySelector('.sky');
 if(!sky)return;
 const canvas=document.createElement('canvas'), ctx=canvas.getContext('2d',{alpha:true});
 if(!ctx)return;
 canvas.setAttribute('aria-hidden','true'); sky.prepend(canvas);
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const colors=['#b88450','#92683e','#635540','#966c40'];
 let w,h,stars=[],timer=0,resizer=0;
 function generate(width,height){
  let seed=2171613;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const total=Math.max(22,Math.min(190,Math.round(width*height/11800)));
  const out=[];
  for(let i=0;i<total;i++){
   let x,y;
   for(let j=0;j<20;j++){
    x=4+rand()*Math.max(1,width-8);y=4+rand()*Math.max(1,height-8);
    if(out.every(p=>(p.x-x)**2+(p.y-y)**2>11**2))break;
   }
   out.push({x,y,r:rand()<.77?.72:.98,color:colors[i%4],phase:rand(),period:7+rand()*13,twinkle:rand()<.63});
  }
  return out;
 }
 function draw(time){
  ctx.clearRect(0,0,w,h);
  stars.forEach(s=>{
   const t=(time/1000/s.period+s.phase)%1;const dist=Math.abs(t-.45);
   const p=s.twinkle&&!media.matches?Math.exp(-(dist*dist)/.008):0;
   ctx.globalAlpha=media.matches?.78:.40+p*.60;
   ctx.fillStyle=s.color;
   ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill();
  });
  ctx.globalAlpha=1;
 }
 function run(){
  if(timer){clearInterval(timer);timer=0;}
  draw(performance.now());
  if(!media.matches&&!document.hidden)timer=setInterval(()=>draw(performance.now()),50);
 }
 function resize(){
  w=sky.clientWidth;h=sky.clientHeight;
  const scale=Math.min(2,window.devicePixelRatio||1);
  canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
  ctx.setTransform(scale,0,0,scale,0,0);
  stars=generate(w,h);run();
 }
 window.addEventListener('resize',()=>{clearTimeout(resizer);resizer=setTimeout(resize,120)},{passive:true});
 media.addEventListener('change',run);document.addEventListener('visibilitychange',run);
 resize();sky.classList.add('starfield-active');
})();