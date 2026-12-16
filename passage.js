(()=>{
'use strict';
const scene=document.querySelector('#voyage'), stage=scene.querySelector('.space-stage'), canvas=stage.querySelector('canvas'), c=canvas.getContext('2d'), title=stage.querySelector('.space-title'), launch=stage.querySelector('.launch'),stop=stage.querySelector('.stop'), image=stage.querySelector('img'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
if(!c)return;
const pi=Math.PI,clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x)),mix=(a,b,t)=>a+(b-a)*t;
let w,h,dpr,unit,tx,ty,time=0,visible=false,started=false,paused=false,frame=0,last=null,ready=false;
const field=Array.from({length:870},()=>[Math.random()-.5,Math.random()-.5,Math.random(),Math.random()*pi*2]);
function resize(){
 w=stage.clientWidth;h=stage.clientHeight;unit=Math.min(w,h);dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(3600000/(w*h)));
 hull.width=Math.round(w*dpr);hull.height=Math.round(h*dpr);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);c.setTransform(dpr,0,0,dpr,0,0);
 const ratio=(image.naturalWidth||16)/(image.naturalHeight||9);
 tx=w*.55-.006*Math.max(w,h*ratio);ty=h*.49-.003*Math.max(h,w/ratio);
 render()
}
const spiral=Array.from({length:1150},()=>[Math.random()**1.5,Math.random()*pi*2,Math.random()]);
function stardust(t){
 const scale=Math.max(w,h*1.78);
 c.save();c.translate(tx,ty);c.rotate(-.322);c.globalCompositeOperation='lighter';
 for(const [a,seed,l] of spiral){
  const angle=seed+t*(.015+.05*(1-a)),r=(.02+a*.42)*scale;
  const x=r*Math.cos(angle),y=r*Math.sin(angle)*.21;
  c.globalAlpha=(.16+.14*Math.sin(seed*39+t*1.4))*(1-a*.45);
  c.fillStyle=l>.47?'#ffc974':'#d7e8ff';c.fillRect(x,y,.5+l*1.6,.5+l*1.6)
 }
 c.restore()
}
function glow(x,y,r,colour,strength){
 if(r<.1||strength<=0)return;
 const gradient=c.createRadialGradient(x,y,0,x,y,r);gradient.addColorStop(0,'rgba('+colour+','+strength+')');gradient.addColorStop(.24,'rgba('+colour+','+strength*.32+')');gradient.addColorStop(1,'rgba('+colour+',0)');c.fillStyle=gradient;c.fillRect(x-r,y-r,2*r,2*r)
}
function starfield(t){
 const kick=ease((t-.3)/.65)*(1-ease((t-1.3)/2.2));
 const travel=t*.009+.22*ease((t-.3)/2.9);
 c.save();c.globalCompositeOperation='lighter';
 for(const [a,b,z0,seed] of field){
  const z=.2+(z0-travel%1+1)%1,x=tx+a*w/z,y=ty+b*h/z;
  if(x<0||x>w||y<0||y>h)continue;
  c.globalAlpha=clamp((1.2-z)*3)*(.32+.15*Math.sin(t*1.3+seed));
  c.fillStyle=seed>4?'#fbd99f':'#e0eaff';
  const size=.68/z;
  if(kick>.05){c.strokeStyle=c.fillStyle;c.lineWidth=size*.7;c.beginPath();c.moveTo(x,y);c.lineTo(x-(x-tx)*kick*.035/z,y-(y-ty)*kick*.035/z);c.stroke()}
  else c.fillRect(x,y,size,size)
 }
 c.restore()
}
// An original orbital explorer. Local Z follows the ship's long axis.
const hull=document.createElement('canvas');
hull.setAttribute('aria-hidden','true');canvas.before(hull);
let attempted=false,gpu=null,vertices=[],coarse=[],engines=[];
const TAU=pi*2, steel=0,carbon=1,platinum=2,obsidian=3,vent=4,gold=5,ice=6,deck=7,flap=8;
const norm=v=>{const d=Math.hypot(...v)||1;return v.map(n=>n/d)};
function polygon(v,material,ns,save=false){
 const u=v[1].map((n,i)=>n-v[0][i]),b=v[2].map((n,i)=>n-v[0][i]);
 const n=norm([u[1]*b[2]-u[2]*b[1],u[2]*b[0]-u[0]*b[2],u[0]*b[1]-u[1]*b[0]]);
 for(let j=1;j<v.length-1;j++){
  for(const k of [0,j,j+1])vertices.push(...v[k],...(ns?ns[k]:n),material)
 }
 if(save)coarse.push({v,material})
}
function lathe(x,y,rings,material,steps=32,save=false){
 for(let k=1;k<rings.length;k++){
  const [z0,r0,t0]=rings[k-1],[z1,r1,t1]=rings[k];
  const slope=Math.atan2(r0-r1,z1-z0);
  for(let i=0;i<steps;i++){
   const a=TAU*i/steps,b=TAU*(i+1)/steps;
   const p=(a,r,z)=>[x+r*Math.cos(a),y+r*Math.sin(a),z],N=(a,t=slope)=>[Math.cos(t)*Math.cos(a),Math.cos(t)*Math.sin(a),Math.sin(t)];
   polygon([p(a,r0,z0),p(b,r0,z0),p(b,r1,z1),p(a,r1,z1)],material,[N(a,t0),N(b,t0),N(b,t1),N(a,t1)],save)
  }
 }
}
function model(){
 const section=[[-5.46,.985,0],[-5.42,1,0],[1.92,1,0]];
 for(let j=1;j<=32;j++){
  const t=j/32;
  section.push([1.92+3.68*t,1-.93*Math.pow(t,2.13),Math.atan(.93*2.13*Math.pow(t,1.13)/3.68)])
 }
 section.push([5.655,.028,1.1],[5.664,.001,pi/2]);
 lathe(0,0,section,steel,88,true);
 lathe(0,0,[[-5.47,.998],[-5.38,1.012],[-5.34,1.001]],platinum,88);
 lathe(0,0,[[-5.457,.985],[-5.33,.945],[-5.31,.001]],deck,72,true);
 // Six recessed engine bells with individual collars and radiating ribs.
 for(let i=0;i<6;i++){
  const outer=i<3,ang=i*TAU/3+(outer?0:pi/3),r=outer?.292:.147;
  const x=Math.cos(ang)*(outer?.626:.202),y=Math.sin(ang)*(outer?.626:.202);
  const z=outer?-5.54:-5.62;
  lathe(x,y,[[z,r],[z+.12,r*.92],[-5.28,r*.55]],vent,32,true);
  lathe(x,y,[[z-.009,r*.95],[z,r*1.02],[z+.025,r*1.02]],platinum);
  lathe(x,y,[[z-.008,r*.95],[z+.09,r*.79],[z+.16,0]],obsidian);
  lathe(x,y,[[z-.009,r*.88],[z-.008,r*.76]],ice);
  for(let j=0;j<4;j++)lathe(x,y,[[z+.034+j*.029,r*(1-j*.04)],[z+.043+j*.029,r*(1-j*.04)]],j===2?gold:platinum,20);
  engines.push([x,y,z-.025,r])
 }
 for(const sign of [-1,1]){
  function blade(profile,front){
   const transform=([x,z],v)=>[sign*x,(front?.15:-.08)+(x-.9)*(front?.17:.125)+v,z];
   const edge=profile.map(p=>transform(p,0));
   const center=profile.reduce((a,p)=>[a[0]+p[0]/profile.length,a[1]+p[1]/profile.length],[0,0]);
   const inset=(p,k)=>p.map((x,i)=>mix(x,center[i],k));
   for(const side of [1,-1]){
    const face=profile.map(p=>transform(inset(p,.089),side*(front?.047:.065)));
    for(let i=0;i<face.length;i++){
     const j=(i+1)%face.length;
     polygon([edge[i],edge[j],face[j],face[i]],obsidian,null,true)
    }
    polygon(side<0?face.slice().reverse():face,side<0?carbon:flap,null,true)
   }
  }
  blade([[.89,-5.34],[2.12,-5.34],[2.24,-5.17],[2.24,-3.3],[2.16,-3.06],[1.04,-1.69],[.89,-1.62]],false);
  blade([[.465,4.65],[.74,4.56],[1.58,3.54],[1.63,3.35],[1.63,2.56],[.92,2.43]],true);
  lathe(.985*sign,-.066,[[-5.36,.063],[-5.23,.134],[-1.85,.115],[-1.41,.006]],carbon);
  lathe(.988*sign,.028,[[-5.21,.055],[-1.78,.035]],platinum,16);
  lathe(.963*sign,.14,[[2.16,.005],[2.47,.087],[3.75,.068],[4.12,.005]],platinum,18);
  for(let j=0;j<9;j++){
   const z=-5.15+j*.38;
   lathe(.995*sign,-.06,[[z,.143],[z+.051,.143]],vent,18)
  }
  // Slim fairings and embedded service lights.
  lathe(.906*sign,.405,[[-4.92,.006],[-4.69,.048],[1.06,.048],[1.6,.001]],platinum,14);
  for(const z of [-4.6,-1.43,.95])lathe(.906*sign,.405,[[z,.052],[z+.025,.052]],gold,12)
 }
}
function buildGPU(){
 const gl=hull.getContext('webgl',{alpha:true,antialias:true,depth:true});
 if(!gl)return null;
 const program=gl.createProgram();
 function compile(type,src){
  const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(program,sh)
 }
 compile(gl.VERTEX_SHADER,`
 attribute vec3 pos,normal;attribute float id;
 uniform mat3 basis;
 uniform vec4 projection;
 uniform float distanceZ;
 varying vec3 local,eye,nrm;
 varying float mat;
 void main(){
  local=pos;mat=id;nrm=basis*normal;eye=basis*pos+vec3(0.,0.,distanceZ);
  gl_Position=vec4(eye.xy*projection.zw+projection.xy*eye.z,eye.z*.999-.7,eye.z);
 }`);
 compile(gl.FRAGMENT_SHADER,`
 precision highp float;
 uniform sampler2D galaxy;
 uniform mat3 basis;
 varying vec3 local,eye,nrm;
 varying float mat;
 float hash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));
  q+=dot(q,q.yzx+19.19);
  return fract((q.x+q.y)*q.z);
 }
 float line(float x,float width){return 1.-smoothstep(width*.25,width,abs(x));}
 float band(float a,float b,float x){return smoothstep(a-.012,a+.012,x)*(1.-smoothstep(b-.012,b+.012,x));}
 vec2 hexagon(vec2 p){
  vec2 stepSize=vec2(1.,1.73205),a=mod(p,stepSize)-stepSize*.5,b=mod(p-stepSize*.5,stepSize)-stepSize*.5;
  return dot(a,a)<dot(b,b)?a:b;
 }
 void main(){
  vec3 P=local,V=normalize(-eye),N=normalize(nrm);
  if(dot(N,V)<0.)N=-N;
  float z=P.z,az=atan(P.y,P.x),detail=1.-smoothstep(12.,37.,eye.z);
  float tile=0.,seam=0.,polish=1.,logo=0.,port=0.;
  float u=az*max(.14,length(P.xy));
  float sheet=(z+5.41)*2.52;
  if(mat<.5){
   float base=az*5.;
   float wave=.007*sin(z*30.+sin(base))+.004*sin(z*79.+base)+.004*sin(z*17.-az*12.);
   float ring=fract(sheet)-.5;
   float join=line(ring,.039);
   float crease=line(ring,.15)*ring;
   float ripple=wave+crease*.26+.002*sin(280.*az+z*2.);
   N=normalize(N+basis[2]*ripple*detail);
   seam=join*.65+line(ring-.05,.011)*.21;
   float weld=fract(az*1.91+floor(sheet)*.5)-.5;
   seam+=line(weld,.009)*.31;
   polish=.93+.07*hash(vec2(floor(sheet),0.))+.024*sin(250.*z);
   tile=1.-smoothstep(.028,.052,P.y-.15*smoothstep(-5.3,-4.7,z)+.072*sin(z*.95));
   vec2 patch=vec2((az-.87)*1.13,z-.77);
   float H=patch.y+.24;
   float glyph=abs(abs(patch.x)-(.52-H)*.53);
   logo=max(line(glyph,.046)*band(0.,.52,H),1.-smoothstep(.082,.092,pow(abs(patch.x),.65)+pow(abs(patch.y+.06),.65)));
   float row=fract(az*9.)-.5;
   port=band(2.84,3.01,z)*band(.12,2.95,az)*line(row,.258);
   port+=band(2.56,2.66,z)*band(.19,2.85,az)*line(fract(az*9.+.5)-.5,.19);
   seam+=.48*line(z-2.25,.019)+.48*line(z+4.4,.022);
  }else if(mat>7.5){
   u=P.x;tile=0.;
   seam=.57*line(fract(z*3.)-.5,.021)+.4*line(fract(P.x*5.)-.5,.023);
   polish=.58+.065*hash(floor(vec2(P.x*5.,z*3.)));
  }else if(mat<1.5){tile=1.;u=P.x;}
  float grain=hash(floor(vec2(u*225.,z*510.)));
  vec3 R=reflect(-V,N);
  vec3 sun=normalize(vec3(.39,.66,.65));
  float rim=pow(1.-clamp(dot(N,V),0.,1.),3.);
  vec3 warm=vec3(1.,.747,.469),cold=vec3(.49,.69,1.);
  vec3 env=texture2D(galaxy,vec2(.5+atan(R.x,R.z)/6.283185,.5-asin(clamp(R.y,-1.,1.))/3.141593)).rgb;
  float L=max(0.,dot(N,sun)),shine=max(0.,dot(R,sun));
  float stripe=dot(R,normalize(vec3(-.27,.91,.19)));
  vec3 shade=vec3(.075,.085,.106)+.39*env+warm*.077*L;
  shade+=cold*(.31*band(-.78,-.31,stripe)+.23*line(stripe+.3,.07)+.6*line(stripe+.78,.04));
  shade+=warm*(.46*band(.35,.68,stripe)+.7*line(stripe-.64,.056)+.34*line(stripe-.31,.14));
  shade+=warm*(pow(shine,6.)*.87+pow(shine,95.)*2.7)+cold*.22*pow(max(0.,R.y),5.);
  shade+=vec3(.16,.18,.21)*max(0.,dot(N,normalize(vec3(-.8,.4,-.23))));
  if(mat>.5&&mat<7.5){
   if(mat>6.5)shade=vec3(.018,.021,.027);
   else if(mat>5.5)shade=vec3(.2,.66,1.);
   else if(mat>4.5)shade*=vec3(1.34,.81,.24);
   else if(mat>3.5)shade*=.3;
   else if(mat>2.5)shade*=.09;
   else if(mat>1.5)shade*=1.24;
  }
  vec2 tileUV=vec2(u,z)*16.;
  vec2 cell=hexagon(tileUV);
  float wall=max(abs(cell.x),dot(abs(cell),vec2(.5,.866025)));
  float tileNoise=hash(floor((tileUV-cell)*4.+.01));
  vec3 dark=vec3(.055,.062,.083)*(.48+L*.84+tileNoise*.27)*(1.-detail*.85*smoothstep(.423,.49,wall))+env*.065;
  shade=mix(shade,dark,tile);
  shade*=polish*(1.-detail*seam)*(.966+.068*grain);
  shade+=rim*(warm*(.09+1.37*L)+cold*.16);
  shade+=cold*max(0.,-N.z)*.58*smoothstep(4.65,5.63,-z);
  shade=mix(shade,vec3(.064,.046,.039),logo);
  shade=mix(shade,vec3(.014,.028,.05)+env*.16,port);
  gl_FragColor=vec4(shade,1.);
 }`);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
 for(const [name,n,k] of [['pos',3,0],['normal',3,3],['id',1,6]]){
  const i=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,28,k*4)
 }
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,image);
 const proj=gl.getUniformLocation(program,'projection'),basis=gl.getUniformLocation(program,'basis'),depth=gl.getUniformLocation(program,'distanceZ');
 return (x,y,f,D,M)=>{
  gl.viewport(0,0,hull.width,hull.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniformMatrix3fv(basis,false,M);gl.uniform1f(depth,D);gl.uniform4f(proj,2*x/w-1,1-2*y/h,2*f/w,2*f/h);
  gl.drawArrays(gl.TRIANGLES,0,vertices.length/7)
 }
}
function initHull(){
 if(!vertices.length)model();
 try{gpu=buildGPU()}catch(e){gpu=null;console.warn('Canvas flight mode',e)}
}
hull.addEventListener('webglcontextlost',event=>{event.preventDefault();gpu=null;hull.hidden=true});
hull.addEventListener('webglcontextrestored',initHull);
function flight(t){
 hull.hidden=!gpu||t<.22||t>10.9;
 if(t<.22||t>10.9)return;
 const s=t-.22,turn=ease((s-1.6)/4.3),depart=ease((s-3.1)/7.4),remain=1-depart;
 const D=10.4+s*1.26+Math.max(s-3.6,0)**3*1.52;
 const unitF=Math.min(w*.81,h);
 const X=tx-unitF*(1.97*Math.exp(-s*1.61)+.157)*remain;
 const Y=ty+unitF*(.8*Math.exp(-s*1.52)+.158)*remain;
 const angle=1.47-.983*turn-.19*ease((s-5.3)/4.9);
 const bearing=.39+.4*ease(s/5),roll=-.29-.91*ease(s/4.5)+.12*Math.sin(s*1.06);
 const A=Math.cos(angle),B=Math.sin(angle),C=Math.cos(bearing),S=Math.sin(bearing),R=Math.cos(roll),Q=Math.sin(roll);
 const M=[A*C*R-S*Q,A*S*R+C*Q,-B*R,-A*C*Q-S*R,-A*S*Q+C*R,B*Q,B*C,B*S,A];
 const f=unitF*1.04*(1-ease((s-8.5)/2));
 function point([x,y,z]){
  const d=D+M[2]*x+M[5]*y+M[8]*z;
  return [X+f*(M[0]*x+M[3]*y+M[6]*z)/d,Y-f*(M[1]*x+M[4]*y+M[7]*z)/d,d]
 }
 c.save();c.globalAlpha=1-ease((s-9.2)/1.4);
 if(gpu){
  hull.style.opacity=c.globalAlpha;gpu(X,Y,f,D,M)
 }else if(f/D>.5){
  const polys=coarse.map(({v,material})=>{const p=v.map(point);return {p,material,d:p.reduce((a,b)=>a+b[2],0)/p.length,y:v[0][1]}});
  polys.sort((a,b)=>b.d-a.d);
  for(const {p,material,y} of polys){
   const value=material===steel&&y>.1?Math.floor(92+128*y):material===flap?136:32;
   c.fillStyle=c.strokeStyle='rgb('+value+','+value+','+(value+9)+')';c.lineWidth=.39;
   c.beginPath();for(const q of p)c.lineTo(q[0],q[1]);c.closePath();c.fill();c.stroke()
  }
 }
 c.globalCompositeOperation='lighter';
 const power=.53+.43*ease((s-2.6)/1.65)+.037*Math.sin(t*35);
 for(const [x,y,z,r] of engines){
  const [u,v,d]=point([x,y,z]),radius=f*r/d;
  if(radius<.09)continue;
  const [a,b]=point([x,y,z-3.1*power]);
  c.save();c.translate(u,v);c.rotate(Math.atan2(b-v,a-u));
  const len=Math.max(radius*2,Math.hypot(a-u,b-v));
  c.scale(len,radius);
  const trail=c.createRadialGradient(0,0,0,0,0,1);
  trail.addColorStop(0,'rgba(200,236,255,.97)');trail.addColorStop(.28,'rgba(66,149,255,.65)');trail.addColorStop(.62,'rgba(82,94,255,.19)');trail.addColorStop(1,'rgba(122,111,255,0)');
  c.fillStyle=trail;c.fillRect(0,-1,1,2);c.scale(1.28,.47);c.fillRect(0,-1,1,2);c.restore();
  glow(u,v,radius*3.1,'75,146,255',power*.78);
  glow(u,v,radius*1.15,'168,225,255',power);
  c.fillStyle='#f4fdff';c.beginPath();c.ellipse(u,v,radius*.68*A,radius*.7,-bearing,0,TAU);c.fill()
 }
 c.restore()
}
function render(){
 c.clearRect(0,0,w,h);
 const t=started?time:0;
 if(t<7.6||title.style.opacity!=='1'){
 title.style.opacity=ease((t-5.6)/1.9);
 title.style.transform='translateY('+(-37-13*ease((t-5.6)/1.9))+'%)';
 }
 if(started){stardust(t);starfield(t);flight(t)}
 const flash=Math.exp(-((t-9.95)**2)/.17);
 c.save();c.globalCompositeOperation='lighter';glow(tx,ty,unit*.31,'255,189,90',.85*flash);
 c.translate(tx,ty);c.scale(1,.018);glow(0,0,unit*.78,'255,234,184',flash);c.restore();
}
function tick(now){
 frame=0;if(!visible||document.hidden||paused)return;
 if(last!==null&&now-last<(time<11.1?15:55)){frame=requestAnimationFrame(tick);return}
 if(last!==null)time+=Math.min(.1,(now-last)/1000);
 last=now;render();
 if(time>=11.2&&launch.lastElementChild.textContent!=='Replay flight'){
  launch.lastElementChild.textContent='Replay flight';
  if(reduced.matches){paused=true;stop.hidden=true;return}
 }
 frame=requestAnimationFrame(tick)
}
function run(){
 cancelAnimationFrame(frame);frame=0;last=null;
 if(!visible||document.hidden||!ready||!started||paused)return;
 frame=requestAnimationFrame(tick)
}
function play(skip){
 if(!skip&&!attempted){attempted=true;initHull()}
 started=true;time=skip?12:0;paused=skip&&reduced.matches;
 stop.hidden=paused;stop.textContent='Pause';launch.lastElementChild.textContent=skip?'Replay flight':'Skip flight';render();run()
}
launch.onclick=()=>play(started&&time<11.2);
stop.onclick=()=>{if(!started){play(false);return}paused=!paused;stop.textContent=paused?'Resume':'Pause';run()};
function warm(){
 if(attempted||reduced.matches)return;
 attempted=true;initHull()
}
function check(){
 const bounds=scene.getBoundingClientRect(),portion=(Math.min(innerHeight,bounds.bottom)-Math.max(0,bounds.top))/Math.min(innerHeight,bounds.height);
 const was=visible;visible=portion>0.001;
 if(visible&&ready)warm();
 if(!started&&ready&&(portion>=.72||visible&&bounds.bottom<=innerHeight+1||reduced.matches&&visible))play(reduced.matches);
 else if(was!==visible)run()
}
function layout(){
 if(w!==stage.clientWidth||h!==stage.clientHeight)resize();
 check()
}
function begin(){if(ready)return;ready=true;layout();run()}
image.addEventListener('load',begin,{once:true});image.addEventListener('error',begin,{once:true});
if(image.complete)begin();
// Build geometry and compile the shader before the flight enters the viewport.
if(window.IntersectionObserver){
 const prep=new IntersectionObserver(([e])=>{
  if(!e.isIntersecting)return;
  prep.disconnect();
  if(window.requestIdleCallback)requestIdleCallback(warm,{timeout:600});
  else setTimeout(warm,30)
 },{rootMargin:'1000px 0px'});
 prep.observe(scene);
 new IntersectionObserver(check,{threshold:[0,.01,.5,.72,.95,1]}).observe(scene)
}else addEventListener('scroll',check,{passive:true});
if(window.ResizeObserver)new ResizeObserver(layout).observe(stage);
else addEventListener('resize',layout);
document.addEventListener('visibilitychange',run);reduced.addEventListener('change',()=>play(true));
layout()
})();
