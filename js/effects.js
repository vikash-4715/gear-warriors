/* Gear Warriors: Pond reflection, bloom, sun rays and the final picture. Loaded in order by boot.js; the files share one scope. */
'use strict';

const fsCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),fsScene=new THREE.Scene(),fsGeo=new THREE.BufferGeometry();fsGeo.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
const fsMesh=new THREE.Mesh(fsGeo);fsMesh.frustumCulled=false;fsScene.add(fsMesh);
const fsMat=(uniforms,f)=>new THREE.ShaderMaterial({uniforms,vertexShader:'varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 vUv;'+f,depthTest:false,depthWrite:false});
function pass(mat,target){fsMesh.material=mat;renderer.setRenderTarget(target);renderer.render(fsScene,fsCam)}
const RT=(w,h,o={})=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,depthBuffer:false,...o});
let W=1,H=1,rtScene,rtMir,bloomD=[],bloomU=[],resScale=1;const NB=4;
/* the board and tray live in their own flat scene, measured in screen pixels, drawn over the valley */
const bscene=new THREE.Scene(),bcam=new THREE.OrthographicCamera(0,1,1,0,-500,500);bcam.layers.enable(1);bscene.environment=scene.environment;bscene.environmentIntensity=.42;
{const l=new THREE.DirectionalLight(0xfff2d8,2.3);l.position.set(-.5,.9,1.2);bscene.add(l,new THREE.HemisphereLight(0xe8f0ff,0x8a6a4a,.55))}

const downM=fsMat({t:{value:null},px:{value:new THREE.Vector2()},first:{value:0}},`uniform sampler2D t;uniform vec2 px;uniform float first;vec3 s(float x,float y){vec3 c=min(texture2D(t,vUv+vec2(x,y)*px).rgb,vec3(12.));if(first>.5){float b=max(c.r,max(c.g,c.b));c*=smoothstep(1.15,2.4,b);}return c;}
  void main(){vec3 c=s(0.,0.)*.25+(s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.))*.125+(s(-2.,0.)+s(2.,0.)+s(0.,2.)+s(0.,-2.))*.0625;gl_FragColor=vec4(c,1.);}`);
const upM=fsMat({t:{value:null},b:{value:null},px:{value:new THREE.Vector2()}},`uniform sampler2D t,b;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){float w=(x==0?2.:1.)*(y==0?2.:1.);c+=w*texture2D(t,vUv+vec2(x,y)*px).rgb;}gl_FragColor=vec4(texture2D(b,vUv).rgb+c/16.*.8,1.);}`);
const finalM=fsMat({tScene:{value:null},tBloom:{value:null},uRays:{value:1},uAsp:{value:1},uTime:G.uTime,uNoise:G.uNoise},`uniform sampler2D tScene,tBloom,uNoise;uniform float uRays,uAsp,uTime;
  vec3 tone(vec3 v){v=max(v,0.);v*=.86;return v*(2.51*v+.03)/(v*(2.43*v+.59)+.14);}
  void main(){vec3 c=texture2D(tScene,vUv).rgb+texture2D(tBloom,vUv).rgb*.35;
    if(uRays>.5){vec2 q=(vUv-vec2(-.06,1.1))*vec2(uAsp,1.);float a=atan(q.y,q.x),l=length(q);float r=texture2D(uNoise,vec2(a*.55,uTime*.006)).r*.6+texture2D(uNoise,vec2(a*1.7+.3,-uTime*.009)).g*.4;c+=vec3(1.,.86,.58)*smoothstep(.46,.72,r)*exp(-l*1.7)*.15;}
    vec2 v=vUv-.5;c*=1.-dot(v,v)*.28;c=tone(c*1.02);c=clamp(mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.22),0.,1.);c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c,1.);}`);
const fx={on:true,mode:'auto',dropped:false};
function resize(){const w=innerWidth||1,h=innerHeight||1,d=min(devicePixelRatio||1,PHONE?1.75:1.4)*resScale;renderer.setPixelRatio(1);W=max(2,round(w*d));H=max(2,round(h*d));renderer.setSize(W,H,false);
  [rtScene,rtMir,...bloomD,...bloomU].forEach(r=>r?.dispose());rtScene=RT(W,H,{depthBuffer:true,samples:4});rtMir=RT(PHONE?384:640,PHONE?384:640,{depthBuffer:true});
  bloomD=[];bloomU=[];for(let i=0,x=W>>2,y=H>>2;i<NB;i++,x>>=1,y>>=1){bloomD.push(RT(max(x,2),max(y,2)));if(i<NB-1)bloomU.push(RT(max(x,2),max(y,2)))}
  reflU.tRefl.value=rtMir.texture;finalM.uniforms.tScene.value=rtScene.texture;finalM.uniforms.tBloom.value=bloomU[0].texture;finalM.uniforms.uAsp.value=w/h;camera.aspect=w/h;bcam.right=w;bcam.top=h;bcam.updateProjectionMatrix();layout()}
addEventListener('resize',()=>resize());

const mirCam=new THREE.PerspectiveCamera(),mPlane=new THREE.Plane(),upV=V3(0,1,0),mV=V3(0,0,0),clip4=new THREE.Vector4(),mq4=new THREE.Vector4(),flipM=new THREE.Matrix4();
function renderMirror(){ // the camera never turns, so its reflection is the same camera under the water with the picture upside down
  const p=camera.position,wy=POND.y;flipM.makeScale(1,-1,1);flipM.elements[13]=2*wy;mirCam.matrixAutoUpdate=false;mirCam.position.set(p.x,2*wy-p.y,p.z);mirCam.up.set(0,-1,0);mirCam.rotation.set(0,0,PI);mirCam.updateMatrix();mirCam.updateMatrixWorld(true);
  mirCam.projectionMatrix.copy(camera.projectionMatrix);mirCam.projectionMatrix.elements[8]*=-1;
  reflU.uRM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(mirCam.projectionMatrix).multiply(mirCam.matrixWorldInverse);
  mPlane.setFromNormalAndCoplanarPoint(upV,mV.set(0,wy,0)).applyMatrix4(mirCam.matrixWorldInverse);clip4.set(mPlane.normal.x,mPlane.normal.y,mPlane.normal.z,mPlane.constant);
  const e=mirCam.projectionMatrix.elements;mq4.set((sign(clip4.x)+e[8])/e[0],(sign(clip4.y)+e[9])/e[5],-1,(1+e[10])/e[14]);clip4.multiplyScalar(2/clip4.dot(mq4));e[2]=clip4.x;e[6]=clip4.y;e[10]=clip4.z+1;e[14]=clip4.w;mirCam.projectionMatrixInverse.copy(mirCam.projectionMatrix).invert();
  renderer.setRenderTarget(rtMir);renderer.clear();renderer.render(scene,mirCam)}
function render(){renderer.shadowMap.needsUpdate=true;reflU.uReflOn.value=fx.on?1:0;finalM.uniforms.uRays.value=fx.on?1:0;if(fx.on)renderMirror();
  renderer.setRenderTarget(rtScene);renderer.clear();renderer.render(scene,camera);renderer.clearDepth();renderer.render(bscene,bcam);
  let src=rtScene;downM.uniforms.first.value=1;for(const d of bloomD){downM.uniforms.t.value=src.texture;downM.uniforms.px.value.set(1/src.width,1/src.height);pass(downM,d);src=d;downM.uniforms.first.value=0}
  for(let i=NB-2;i>=0;i--){upM.uniforms.t.value=src.texture;upM.uniforms.px.value.set(1/src.width,1/src.height);upM.uniforms.b.value=bloomD[i].texture;pass(upM,bloomU[i]);src=bloomU[i]}
  pass(finalM,null)}

/* Quality guard: if the frame rate stays low, reflections and sun rays go off together, then resolution steps down. */
let fSum=0,fN=0,fBad=0,warm0=0;
function guard(raw){if(fx.mode!=='auto'||raw>.3)return;warm0+=raw;if(warm0<5)return;fSum+=raw;fN++;if(fSum<1)return;const fps=fN/fSum;fSum=fN=0;fBad=fps<46?fBad+1:0;if(fBad<3)return;fBad=0;
  if(fx.on){fx.on=false;fx.dropped=true}else if(resScale>.6){resScale*=.82;resize()}}
function setFx(mode){fx.mode=mode;fx.dropped=false;fx.on=mode!=='low';fBad=fSum=fN=0;warm0=1;if(resScale!==1){resScale=1;resize()}$('fx').textContent='Effects: '+mode}
