'use strict';
/* Orbiting stars briefly trace a flared cross around the fixed central star. */
(() => {
 const svg=document.querySelector('.hero .orbit'), prior=svg?.querySelector('.orbits');
 if(!svg||!prior)return;
 const ns='http://www.w3.org/2000/svg', cx=281, cy=219;
 function el(tag, attrs, parent){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(parent)parent.append(e);return e;}
 const live=el('g',{'aria-hidden':'true','class':'signal-motion'});
 svg.insertBefore(live,prior);prior.style.display='none';
 const rings=el('g',{'class':'signal-rings','fill':'none','stroke':'#bf9559','stroke-width':'.78'},live);
 const links=el('g',{'class':'signal-links','stroke':'#e5b676','stroke-width':'1.1','stroke-linecap':'round'},live);
 const dots=el('g',{'class':'signal-stars'},live);
 // Rx, Ry, inclination, starting phase, orbit rate, independent slow precession.
 const model=[[69,38,-27,.33,.79,.13],[89,51,31,2.15,-.67,.11],[108,47,83,3.8,.58,.12],[122,65,-60,5.2,-.54,.085],[140,67,13,1.3,.49,.11],[153,72,65,4.35,-.43,.08],[171,79,-34,3.35,.38,.085],[188,87,46,5.95,-.32,.075]];
 const stars=model.map(([rx,ry,angle,phase,rate,precess],i)=>{
  const ring=el('ellipse',{cx,cy,rx,ry,opacity:i%2?.54:.64},rings);
  const star=el('g',{},dots);
  const r=i%3===0?6.4:5.0, s=r*.18;
  el('path',{d:`M0 ${-r} L${s} ${-s} L${r} 0 L${s} ${s} L0 ${r} L${-s} ${s} L${-r} 0 L${-s} ${-s}Z`,fill:'#e5bc7b'},star);
  el('rect',{x:-.75,y:-.75,width:1.5,height:1.5,fill:'#fff1d2'},star);
  return {rx,ry,angle,phase,rate,precess,ring,star};
 });
 const edges=[];
 for(let i=0;i<stars.length;i++)for(let j=i+1;j<stars.length;j++){edges.push({a:stars[i],b:stars[j],line:el('line',{opacity:0},links)});}
 const clamp=x=>Math.max(0,Math.min(1,x));
 const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
 // Clockwise pairs of tips. Each inward curve joins adjacent arms.
 const tips=[[-49,-126],[49,-126],[126,-49],[126,49],[49,126],[-49,126],[-126,49],[-126,-49]];
 const outline=el('path',{d:'M-49 -126 H49 Q-14 14 126 -49 V49 Q-14 -14 49 126 H-49 Q14 -14 -126 49 V-49 Q14 14 -49 -126 Z',
  transform:`translate(${cx} ${cy})`,fill:'#e5b676','fill-opacity':.06,stroke:'#f1ca89','stroke-width':1.45,'stroke-linejoin':'round',opacity:0},links);
 const interval=()=>8+4*Math.random();
 const approach=1.35,hold=1.1,release=1.45;
 let next=interval(),assigned=false;
 function draw(t){
  while(t>next+hold+release){next+=interval();assigned=false;}
  const dt=t-next;
  const blend=ease(1+dt/approach)*ease(1+(hold-dt)/release);
  // Match angular order once per approach so paths rarely cross.
  if(blend>0&&!assigned){
   const ordered=stars.slice().sort((a,b)=>Math.atan2(a.y-cy,a.x-cx)-Math.atan2(b.y-cy,b.x-cx));
   let best=Infinity,offset=0;
   for(let k=0;k<8;k++){
    const cost=ordered.reduce((sum,s,i)=>{
     const [x,y]=tips[(i+k)%8];
     return sum+(s.x-cx-x)**2+(s.y-cy-y)**2;
    },0);
    if(cost<best){best=cost;offset=k;}
   }
   ordered.forEach((s,i)=>s.tip=tips[(i+offset)%8]);
   assigned=true;
  }
  rings.setAttribute('opacity',1-.65*blend);
  outline.setAttribute('opacity',ease((blend-.82)/.18));
  for(const s of stars){
   const tilt=s.angle+14*Math.sin(t*s.precess+s.phase);
   const phi=tilt*Math.PI/180, q=s.phase+t*s.rate;
   const ex=s.rx*Math.cos(q),ey=s.ry*Math.sin(q);
   s.x=cx+ex*Math.cos(phi)-ey*Math.sin(phi);
   s.y=cy+ex*Math.sin(phi)+ey*Math.cos(phi);
   if(blend>0){
    s.x+=(cx+s.tip[0]-s.x)*blend;
    s.y+=(cy+s.tip[1]-s.y)*blend;
   }
   s.ring.setAttribute('transform',`rotate(${tilt.toFixed(2)} ${cx} ${cy})`);
   s.star.setAttribute('transform',`translate(${s.x.toFixed(2)} ${s.y.toFixed(2)})`);
  }
  for(const {a,b,line} of edges){
   const dist=Math.hypot(a.x-b.x,a.y-b.y);
   const opacity=.93*(1-blend)*ease((117-dist)/73);
   line.setAttribute('opacity',opacity.toFixed(3));
   if(opacity<.004)continue;
   line.setAttribute('x1',a.x.toFixed(2));line.setAttribute('y1',a.y.toFixed(2));
   line.setAttribute('x2',b.x.toFixed(2));line.setAttribute('y2',b.y.toFixed(2));
  }
 }
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let shown=true,h=0,last=null,elapsed=0,painted=-100;
 function frame(now){
  if(last!==null)elapsed+=(now-last)/1000;
  last=now;
  if(now-painted>=30){draw(elapsed);painted=now;}
  h=requestAnimationFrame(frame);
 }
 const activity=()=>{if(h)cancelAnimationFrame(h);h=0;last=null;if(reduce.matches){elapsed=0;assigned=false;next=interval();draw(0);}if(shown&&!reduce.matches&&!document.hidden)h=requestAnimationFrame(frame);};
 draw(0);activity();
 if(window.IntersectionObserver)new IntersectionObserver(([e])=>{shown=e.isIntersecting;activity()}).observe(svg);
 reduce.addEventListener('change',activity);document.addEventListener('visibilitychange',activity);
})();