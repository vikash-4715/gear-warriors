/* Gear Warriors: Maths helpers and renderer. Loaded in order by boot.js; the files share one scope. */
'use strict';

const {mergeGeometries,RoundedBoxGeometry}=THREE;
const $=id=>document.getElementById(id);
const PHONE=matchMedia('(pointer:coarse)').matches;
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const {sin,cos,abs,min,max,PI,sqrt,exp,floor,hypot,atan2,sign,pow,round}=Math;
const clamp=(x,a=0,b=1)=>min(b,max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
let seed=11;const rnd=(a=1,b)=>{seed=(seed*16807)%2147483647;const r=(seed-1)/2147483646;return b===undefined?r*a:a+r*(b-a)}; // the valley is the same every time
const pick=a=>a[floor(rnd(a.length))];
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),C=h=>new THREE.Color(h);

const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
renderer.domElement.id='view';document.body.prepend(renderer.domElement);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
renderer.toneMapping=THREE.NoToneMapping;renderer.autoClear=false;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(48,1,1,320);
camera.layers.enable(1); // layer 1 = things the pond does not need to reflect
scene.fog=new THREE.FogExp2(0x8cc4f2,.0055);
const G={uTime:{value:0},uNoise:{value:null}};

/* tileable noise, used by the ground, rocks and clouds */
function canvas(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c}
function tex(c,srgb=true,rep=true){const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=min(PHONE?4:8,renderer.capabilities.getMaxAnisotropy());return t}
function fbm(N,cells,oct){const out=new Float32Array(N*N);let amp=.5,sum=0;
  for(let o=0;o<oct;o++,cells*=2,amp*=.5){sum+=amp;const g=new Float32Array(cells*cells).map(()=>rnd());
    for(let y=0;y<N;y++){const fy=y/N*cells,y0=floor(fy),ty=fy-y0,sy=ty*ty*(3-2*ty),a=y0*cells,b=((y0+1)%cells)*cells;
      for(let x=0;x<N;x++){const fx=x/N*cells,x0=floor(fx),tx=fx-x0,sx=tx*tx*(3-2*tx),x1=(x0+1)%cells,p=g[a+x0]+(g[a+x1]-g[a+x0])*sx,q=g[b+x0]+(g[b+x1]-g[b+x0])*sx;out[y*N+x]+=amp*(p+(q-p)*sy)}}}
  for(let i=0;i<out.length;i++)out[i]/=sum;return out}
const NF=fbm(256,6,6),NF2=fbm(256,20,4);
G.uNoise.value=tex(canvas(256,256,g=>{const im=g.createImageData(256,256);for(let i=0;i<65536;i++)im.data.set([NF[i]*255,NF2[i]*255,NF[(i+9000)&65535]*255,255],i*4);g.putImageData(im,0,0)}),false);
const noise=(x,z)=>{const s=256,u=((x%s)+s)%s,v=((z%s)+s)%s,i=floor(u),j=floor(v),a=u-i,b=v-j,f=(p,q)=>NF[(q&255)*256+(p&255)];return lerp(lerp(f(i,j),f(i+1,j),a),lerp(f(i,j+1),f(i+1,j+1),a),b)};

/* standard material with hooks for small shader edits */
function patch(mat,key,m={}){mat.customProgramCacheKey=()=>'gw'+key;mat.onBeforeCompile=s=>{Object.assign(s.uniforms,G,m.uniforms);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vO;uniform float uTime;'+(m.vp||'')).replace('#include <begin_vertex>','#include <begin_vertex>\n'+(m.v||''))
    .replace('#include <project_vertex>',`vO=position;vec4 gwW=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      gwW=instanceMatrix*gwW;
      #endif
      vW=(modelMatrix*gwW).xyz;
      #include <project_vertex>`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vO;uniform float uTime;uniform sampler2D uNoise;'+(m.fp||'')).replace('#include <color_fragment>','#include <color_fragment>\n'+(m.map||''))
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+(m.rough||'')).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(m.norm||'')).replace('#include <opaque_fragment>',(m.out||'')+'\n#include <opaque_fragment>')};return mat}
const std=(key,o,m)=>patch(new THREE.MeshStandardMaterial(o),key,m);
