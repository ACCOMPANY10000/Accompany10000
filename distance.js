(()=>{
'use strict';
const c=document.querySelector('#planet'),img=document.querySelector('#surface'),box=c.parentElement,buttons=[...document.querySelectorAll('[data-world]')],reduce=matchMedia('(prefers-reduced-motion: reduce)');
let draw=null,request=0,visible=false,current='',start=0,previous=-100;
const worlds={
 moon:[384400,'The team on Earth has about 57 seconds to decide and send its answer.',[.8,.85,1],.13],
 mars:[225000000,'The comet will be out of view before a reply arrives. What should the probe be allowed to change?',[1,.4,.15],.4],
 neptune:[4500000000,'A reply would take hours. Which decisions should people make before the probe leaves Earth?',[.13,.53,1],.21]
};
function create(){
 const gl=c.getContext('webgl',{alpha:true,antialias:false});if(!gl)return;
 const program=gl.createProgram();
 function compile(type,src){
  const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(program,sh)
 }
 compile(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 p;void main(){p=a;gl_Position=vec4(a,0.,1.);}');
 compile(gl.FRAGMENT_SHADER,`
 precision highp float;varying vec2 p;
 uniform sampler2D map;uniform float turn,tilt;uniform vec3 tint;
 void main(){
  float r=dot(p,p);if(r>1.)discard;
  vec3 n=vec3(p,sqrt(max(0.,1.-r)));
  vec2 q=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*n.xy;
  vec2 uv=vec2(fract(.54+atan(q.x,n.z)/6.283185+turn),.5-asin(q.y)/3.141593);
  vec3 rock=texture2D(map,uv).rgb;
  float light=dot(n,normalize(vec3(-.84,.59,.22)));
  float rim=pow(1.-n.z,3.);
  vec3 lit=rock*(.048+1.16*pow(max(light,0.),.65))+.026*tint;
  lit+=tint*rim*(.116+.63*max(0.,light));
  gl_FragColor=vec4(lit,1.);
 }`);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Globe rendering unavailable');
 gl.useProgram(program);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const a=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 const uniform=name=>gl.getUniformLocation(program,name),turn=uniform('turn'),tint=uniform('tint'),tilt=uniform('tilt');
 return {
  texture(world){
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);
   gl.uniform3fv(tint,world[2]);gl.uniform1f(tilt,world[3]);
  },
  render(t){gl.viewport(0,0,c.width,c.height);gl.uniform1f(turn,t*.0029);gl.drawArrays(gl.TRIANGLES,0,3)}
 }
}
function tick(t){if(t-previous>42){draw.render((t-start)/1000);previous=t}request=requestAnimationFrame(tick)}
function run(){
 cancelAnimationFrame(request);
 if(!visible||document.hidden||!draw||!current)return;
 draw.render(reduce.matches?0:(performance.now()-start)/1000);if(!reduce.matches)request=requestAnimationFrame(tick)
}
function size(){
 const pixels=Math.min(1280,Math.round(c.clientWidth*Math.min(devicePixelRatio,2)));
 if(pixels!==c.width||pixels!==c.height)c.width=c.height=pixels;
 run()
}
function loaded(){
 if(!img.naturalWidth||!visible)return;
 const selected=buttons.find(b=>b.getAttribute('aria-pressed')==='true').dataset.world;
 if(!img.src.endsWith(selected+'.webp'))return;
 try{
  if(!draw)draw=create();
  if(!draw)return;
  draw.texture(worlds[selected]);start=performance.now();current=selected;box.classList.add('drawn');size()
 }catch(err){box.classList.remove('drawn');c.hidden=true}
}
function select(button){
 const id=button.dataset.world;if(button.getAttribute('aria-pressed')==='true')return;
 buttons.forEach(b=>b.setAttribute('aria-pressed',b===button));
 const [km,text]=worlds[id],secs=2*km/299792;
 const time=secs<60?secs.toFixed(2)+' s':secs<3600?Math.floor(secs/60)+' min '+String(Math.round(secs%60)).padStart(2,'0')+' s':Math.floor(secs/3600)+' h '+Math.floor((secs%3600)/60)+' min';
 document.querySelector('.duration').textContent=time;document.querySelector('#decision').textContent=text;
 document.querySelector('.distance-label').textContent=button.textContent+'  ·  '+km.toLocaleString('en-US')+' km';
 img.loading='eager';img.src='media/'+id+'.webp';box.parentNode.dataset.active=id
}
buttons.forEach(b=>b.onclick=()=>select(b));img.onload=loaded;
c.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(request);draw=null;box.classList.remove('drawn')});
c.addEventListener('webglcontextrestored',loaded);
document.addEventListener('visibilitychange',run);reduce.addEventListener('change',run);if(window.ResizeObserver)new ResizeObserver(()=>{if(visible&&draw)size()}).observe(box);
else addEventListener('resize',size);
new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible&&img.complete&&!img.src.endsWith('/'+current+'.webp'))loaded();else run()},{rootMargin:'180px'}).observe(box)
})();
