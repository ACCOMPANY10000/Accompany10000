'use strict';
/* Homepage signal: independent nodes, with soft links derived from proximity. */
(() => {
 const svg=document.querySelector('.hero .orbit'), prior=svg?.querySelector('.orbits');
 if(!svg||!prior)return;
 const root=document;
 const ns='http://www.w3.org/2000/svg';
 function el(tag,attrs={},parent){const e=root.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(parent)parent.append(e);return e;}
 const live=el('g',{'aria-hidden':'true','class':'signal-motion'});
 svg.insertBefore(live,prior); prior.style.display='none';
 const links=el('g',{'stroke':'#d6a86a','stroke-width':'.85','fill':'none'},live);
 const dots=el('g',{},live);
 let seed=2528719;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const pts=Array.from({length:18},(_,i)=>{
  const dot=el('g',{},dots);
  if(i%4===0){
   el('path',{d:'M-1 -5H1V-1H5V1H1V5H-1V1H-5V-1H-1Z',fill:'#e5bf84'},dot);
   el('rect',{x:-1,y:-1,width:2,height:2,fill:'#fff1d2'},dot);
  } else {
   const r=i%3===0?2.45:1.75;
   el('rect',{x:-r,y:-r,width:2*r,height:2*r,fill:i%3===0?'#dca66a':'#a97b4b'},dot);
  }
  return {dot,phase:(i*2.399963+rand()*.82),spin:(i%4===0?-1:1)*(.17+rand()*.29),rx:84+rand()*117,ry:58+rand()*90,tilt:rand()*Math.PI,drift:rand()*6.28,tw:rand()*6.28};
 });
 // Allocate pairwise lines once; distance and brightness change, not the DOM.
 const edges=[];
 for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++)edges.push({i,j,line:el('line',{opacity:0},links)});
 const spokes=pts.filter((_,i)=>i%3===0).map(p=>({p,line:el('line',{x1:281,y1:219,opacity:0,'stroke-dasharray':'2.2 4.5'},links)}));
 const clamp=x=>Math.max(0,Math.min(1,x));
 const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
 function draw(t){
  for(const s of pts){
   const q=s.phase+t*s.spin;const a=s.tilt+.13*Math.sin(t*.16+s.drift);
   const p=s.rx*Math.cos(q)+15*Math.sin(t*.38+s.drift),r=s.ry*Math.sin(q)+14*Math.cos(t*.32+s.tw);
   s.x=281+p*Math.cos(a)-r*Math.sin(a);
   s.y=219+p*Math.sin(a)+r*Math.cos(a);
   s.dot.setAttribute('transform','translate('+s.x.toFixed(2)+' '+s.y.toFixed(2)+')');
   s.dot.setAttribute('opacity',(.61+.28*(.5+.5*Math.sin(t*.7+s.tw))).toFixed(2));
  }
  for(const e of edges){
   const a=pts[e.i],b=pts[e.j];const dist=Math.hypot(a.x-b.x,a.y-b.y);
   const opacity=.49*ease((112-dist)/76);
   e.line.setAttribute('opacity',opacity.toFixed(2));
   if(opacity<.012)continue;
   e.line.setAttribute('x1',a.x.toFixed(2)); e.line.setAttribute('y1',a.y.toFixed(2));
   e.line.setAttribute('x2',b.x.toFixed(2)); e.line.setAttribute('y2',b.y.toFixed(2));
  }
  for(const {p,line} of spokes){
   const dist=Math.hypot(p.x-281,p.y-219);
   line.setAttribute('opacity',(.32*ease((148-dist)/100)).toFixed(2));line.setAttribute('x2',p.x.toFixed(2));line.setAttribute('y2',p.y.toFixed(2));
  }
 }
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let h=0,last=null,elapsed=0,painted=-100;
 function frame(now){
  if(last!==null)elapsed+=Math.min(.075,(now-last)/1000);
  last=now;
  if(now-painted>=33){draw(elapsed);painted=now;}
  h=requestAnimationFrame(frame);
 }
 const activity=()=>{if(h)cancelAnimationFrame(h);h=0;last=null;if(!reduce.matches&&!document.hidden)h=requestAnimationFrame(frame);};
 draw(0);activity();
 reduce.addEventListener('change',activity);document.addEventListener('visibilitychange',activity);
})();