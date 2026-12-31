/* Gear Warriors: The sunny valley: sky, clouds, mountains, cliffs, pines, grass, pond and path. Loaded in order by boot.js; the files share one scope. */
'use strict';

/* ───────────────────────── day sky and sunlight ───────────────────────── */
const SUN=V3(-.55,.62,.56).normalize(),SKYSUN=V3(-.46,.52,-.72).normalize(); // light falls from the front left; the visible glow sits in the sky behind
const SKY=/*glsl*/`uniform vec3 uSun;vec3 daySky(vec3 d){float y=max(d.y,0.),m=max(dot(d,uSun),0.);vec3 c=mix(vec3(.50,.80,1.),vec3(.045,.27,.86),pow(clamp(y*1.7,0.,1.),.62));
  c=mix(c,vec3(.80,.93,1.),exp(-y*9.)*.8);c+=vec3(1.,.86,.6)*(pow(m,6.)*.16+pow(m,60.)*.6);if(d.y<0.)c=mix(c,vec3(.25,.42,.12),smoothstep(0.,-.12,d.y));return c;}`;
const skyU={uSun:{value:SKYSUN}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(300,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:skyU,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 vD;'+SKY+'void main(){gl_FragColor=vec4(daySky(normalize(vD)),1.);}'}));
sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);
{const s=new THREE.Scene();s.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:skyU,vertexShader:sky.material.vertexShader,fragmentShader:'varying vec3 vD;'+SKY+'void main(){vec3 d=normalize(vD);gl_FragColor=vec4(daySky(d)*.9+vec3(5.,4.4,3.4)*pow(max(dot(d,vec3(-.45,.7,.55)),0.),160.),1.);}'})));
  const pm=new THREE.PMREMGenerator(renderer);renderer.autoClear=true;scene.environment=pm.fromScene(s,0,.1,100).texture;renderer.autoClear=false;scene.environmentIntensity=.55;pm.dispose()}
const sun=new THREE.DirectionalLight(0xffedc8,3.3);sun.castShadow=true;sun.shadow.mapSize.set(PHONE?1024:2048,PHONE?1024:2048);Object.assign(sun.shadow.camera,{left:-15,right:15,top:14,bottom:-12,near:5,far:90});sun.shadow.bias=-.0004;sun.shadow.normalBias=.04;sun.shadow.radius=4;
sun.position.copy(SUN).multiplyScalar(45);scene.add(sun,sun.target,new THREE.HemisphereLight(0xbfe0ff,0x7c9a3a,.75));

/* ───────────────────────── ground, path and pond ───────────────────────── */
const POND={x:-5.6,z:-7.2,rx:3.6,rz:1.9,y:-.2};
const pondD=(x,z)=>hypot((x-POND.x)/POND.rx,(z-POND.z)/POND.rz);
const pathEdge=x=>2.1+.25*sin(x*.7)+.16*sin(x*1.9+1);
function gh(x,z){const off=smooth(2.0,4.5,abs(z+.1)),far=smooth(-11,-40,z);return (noise(x*2.2+40,z*2.2)-.45)*1.0*off+far*(noise(x*.6,z*.6)*9-1.5)-.85*smooth(1.35,.55,pondD(x,z))+smooth(4,9,z)*-.5}
{const g=new THREE.PlaneGeometry(150,110,PHONE?150:220,PHONE?110:160);g.rotateX(-PI/2);g.translate(0,0,-40);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,gh(p.getX(i),p.getZ(i)));g.computeVertexNormals();
  const m=new THREE.Mesh(g,std('ground',{roughness:.95},{map:`{vec2 P=vW.xz;float n=texture2D(uNoise,P*.05).r,k=texture2D(uNoise,P*.21).g,f=texture2D(uNoise,P*.9).g;
    float e=2.1+.25*sin(P.x*.7)+.16*sin(P.x*1.9+1.)+(k-.5)*1.1,d=smoothstep(e+.12,e-.22,abs(P.y+.1));
    vec3 gr=mix(vec3(.13,.36,.035),vec3(.38,.62,.07),smoothstep(.3,.7,n*.6+k*.4));gr*=.85+.35*f;
    vec3 di=mix(vec3(.62,.36,.14),vec3(.86,.60,.28),smoothstep(.3,.7,texture2D(uNoise,P*vec2(.07,.22)).r));di*=.80+.4*f;di*=1.-.25*smoothstep(.62,.68,texture2D(uNoise,P*vec2(.12,.6)+.3).g);
    diffuseColor.rgb=mix(gr,di,d);diffuseColor.rgb*=1.-.35*smoothstep(.35,.0,abs(abs(P.y+.1)-e))*(1.-d);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.34,.18),smoothstep(-.02,-.3,vW.y)*step(P.y,-4.));}`}));m.receiveShadow=true;scene.add(m)}
const reflU={tRefl:{value:null},uRM:{value:new THREE.Matrix4()},uReflOn:{value:1}};
const pond=new THREE.Mesh(new THREE.PlaneGeometry(9,5.2).rotateX(-PI/2),new THREE.ShaderMaterial({uniforms:{...G,...reflU,...skyU},transparent:true,vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
  fragmentShader:`varying vec3 w;uniform sampler2D tRefl,uNoise;uniform mat4 uRM;uniform float uReflOn,uTime;${SKY}void main(){vec2 n=vec2(texture2D(uNoise,w.xz*.16+uTime*.012).g-.5,texture2D(uNoise,w.xz*.13-uTime*.015+.4).g-.5);vec3 v=normalize(cameraPosition-w);float f=.22+.7*pow(1.-abs(v.y),3.);
    vec4 q=uRM*vec4(w,1.);vec3 r=uReflOn>.5?texture2D(tRefl,q.xy/q.w+n*vec2(.05,.09)).rgb:daySky(normalize(vec3(-v.x+n.x,.35,-v.z)));vec3 c=mix(vec3(.03,.30,.38),r,f);c+=smoothstep(.70,.76,texture2D(uNoise,w.xz*vec2(.12,.5)+uTime*.02).g)*.35;gl_FragColor=vec4(c,.93);}`}));
pond.position.set(POND.x,POND.y,POND.z);pond.layers.set(1);scene.add(pond);

/* ───────────────────────── rocks, cliffs and the leafy ledge ───────────────────────── */
const rockMat=std('rock',{color:0xffffff,vertexColors:true,roughness:.85},{map:`{vec3 q=vW*.22;float a=texture2D(uNoise,q.xy).r*.5+texture2D(uNoise,q.zy+.3).r*.5,b=texture2D(uNoise,vW.xy*vec2(.5,.09)).g;diffuseColor.rgb*=.72+.5*a;diffuseColor.rgb*=1.-.28*smoothstep(.60,.66,b);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.12,1.04,.9),smoothstep(.4,.6,a));}`});
const leafMat=std('leaf',{vertexColors:true,roughness:.8,side:THREE.DoubleSide},{vp:'',v:'#ifdef USE_INSTANCING\nfloat lp=dot(instanceMatrix[3].xyz,vec3(1.7,2.3,.9));transformed.x+=sin(uTime*1.7+lp)*.03*(.3+position.y*position.y);\n#endif'});
const tint=(g,c,v=.0)=>{g=strip(g);const n=g.attributes.position.count,a=new Float32Array(n*3),k=C(c).multiplyScalar(1+rnd(-v,v));for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
function stone(w,h,d,r=.22){const g=new RoundedBoxGeometry(w,h,d,PHONE?3:5,min(w,h,d)*r),p=g.attributes.position,o=rnd(200);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+(noise(x*9/w+o,(y*9/h+z*7/d)+o)-.5)*.42;p.setXYZ(i,x*k,y*(1+(k-1)*.35),z*k)}g.computeVertexNormals();return g}
const cap=(x,y,z,w,d,h=.8)=>{const g=stone(w,h,d,.45);return tint(T(g,x,y,z),pick(['#6fae1e','#7fbb26','#64a31c']))};
const leaves=[],rocks=[],caps=[];const mtx=(x,y,z,ry=0,sx=1,sy=sx,sz=sx,rx=0,rz=0)=>new THREE.Matrix4().compose(V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),V3(sx,sy,sz));
const hang=(x,y,z,n,len,s)=>{for(let i=0;i<n;i++)leaves.push({m:mtx(x+rnd(-.12,.12)*s,y-i*len,z+rnd(.05,.16)*s,rnd(-.5,.5),s*rnd(.8,1.15),s*rnd(.9,1.2),s,.25,PI+rnd(-.4,.4)),c:C(pick(['#78c01e','#8fd02c','#5ea616','#6db51c']))})};
const cliffTops=[]; // trees grow here later
function cliff(x,z,w,h,d,n,col='#a4917f'){const base=gh(x,z)-1;for(let i=0;i<n;i++){const t=(i+.5)/n-.5,hh=h*rnd(.80,1.04),ww=w/n*1.22;rocks.push(tint(T(stone(ww,hh,d*rnd(.85,1.1)),x+t*w,base+hh/2,z+rnd(-.15,.15)*d,0,rnd(-.16,.16)),col,.09));caps.push(cap(x+t*w,base+hh+.12,z,ww*1.12,d*1.12,max(.7,h*.08)));cliffTops.push([x+t*w,base+hh+.35,z+d*.2])}}
cliff(-19,-27,11,10,7,4);cliff(-31,-36,14,17,8,4,'#9a8d88');cliff(20,-31,14,10.5,8,5);cliff(33,-40,14,18,9,4,'#9a8d88');cliff(-6,-46,10,8,6,3,'#a09488');cliff(-46,-34,14,13,9,4);cliff(50,-36,14,13,9,4);
{ // the ledge on the right: heavy slabs under a thick carpet of leaves
  const X=5.4,Z=-6.2;for(const[x,y,w,h,d]of[[-1.6,3.1,2.8,1.9,3.4],[1.1,3.25,3.2,2.3,3.6],[4.1,3.5,3.4,2.6,3.8],[7.2,3.9,3.4,3,4],[-.4,1.5,2.5,1.9,2.8],[2.2,1.4,2.8,2.1,3],[5.2,1.4,3.2,2.6,3.2],[8.4,1.6,3.2,3,3.4],[-1.5,.45,1.7,1.2,1.8],[.6,.35,1.9,1.1,2.1],[2.9,.4,2,1.3,2.2]])rocks.push(tint(T(stone(w,h,d,.13),X+x,y,Z+rnd(-.2,.2),0,rnd(-.12,.12),rnd(-.05,.05)),pick(['#b98f62','#a98158','#c49a6c']),.05));
  for(let i=0;i<13;i++){const t=i/12;caps.push(cap(X-3.1+t*12,4.25+t*t*1.5,Z+.05,1.9,4.3,.75))}
  for(let i=0;i<(PHONE?46:80);i++){const t=i/(PHONE?46:80),x=X-3.7+t*12,y=4.28+t*t*1.5;hang(x,y,Z+2.05+rnd(.14),2+floor(rnd(3)*(rnd()<.35?1.7:1)),.24,.42)}
  for(let i=0;i<12;i++)hang(X-3.95+rnd(.2),4.4-rnd(.2),Z-1.6+i*.3,2,.24,.42)}
for(const[x,z,s]of[[-9.4,-4.4,1.5],[-8.2,-4,1],[-1.9,-4.8,.7],[.6,-3.2,.55],[-2.9,3.9,.5],[2.3,4.6,.55],[3.3,4.9,.4],[9.5,3.2,.9],[-10,3.4,.8],[3.3,-3.5,.6],[-1.3,-9.6,1],[1.6,-8.5,.8],[-9.6,-7.4,.7],[-2.2,-6.4,.5]])rocks.push(tint(T(stone(1.3*s,.8*s,1*s,.3),x,gh(x,z)+.2*s,z,0,rnd(3),rnd(-.1,.1)),pick(['#a9a19a','#b5aba0','#9b9590']),.05));
{const r=new THREE.Mesh(mergeGeometries(rocks),rockMat),c=new THREE.Mesh(mergeGeometries(caps),std('cap',{vertexColors:true,roughness:.9},{map:'diffuseColor.rgb*=.72+.6*texture2D(uNoise,vW.xz*.35+vW.y*.2).g;'}));r.castShadow=r.receiveShadow=c.castShadow=c.receiveShadow=true;scene.add(r,c)}
{ // far blue mountains
  const a=[];for(const[x,z,w,h]of[[-60,-110,46,40],[-28,-125,50,33],[2,-120,40,38],[28,-130,52,44],[62,-115,50,37],[-90,-120,50,45],[95,-120,50,46]]){const g=new THREE.ConeGeometry(w,h,48,14,true),p=g.attributes.position,o=rnd(200);for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),k=.62+noise(atan2(X,Z)*22+o,Y*.7+o)*.85,q=(Y/h+.5);p.setXYZ(i,X*k,Y+(noise(X*1.3+o,Z*1.3)-.5)*9*(1-abs(q-.5)),Z*k)}g.computeVertexNormals();a.push(tint(T(g,x,h/2-3,z),'#3f6fa8',.06))}
  scene.add(new THREE.Mesh(mergeGeometries(a),std('mount',{vertexColors:true,roughness:1},{map:'diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.55,.95,.75),diffuseColor.rgb*1.35,smoothstep(3.,26.,vW.y));{float s=texture2D(uNoise,vW.xz*.03).r*9.+texture2D(uNoise,vW.xz*.12).g*5.;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.92,.96,1.),smoothstep(23.,25.5,vW.y+s-7.));}'})))}

/* ───────────────────────── GPU instancing: pines, bushes, grass, flowers, clouds ───────────────────────── */
function instanced(geo,mat,list,layer=0,shadow=false){const m=new THREE.InstancedMesh(geo,mat,list.length);list.forEach((o,i)=>{m.setMatrixAt(i,o.m);m.setColorAt(i,o.c)});m.frustumCulled=false;m.layers.set(layer);m.castShadow=shadow;m.receiveShadow=true;scene.add(m);return m}
const leafG=(()=>{const s=new THREE.Shape();s.moveTo(0,0);s.quadraticCurveTo(.42,.35,0,1.05);s.quadraticCurveTo(-.42,.35,0,0);const g=new THREE.ShapeGeometry(s,8),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.22*p.getY(i)*p.getY(i)-abs(p.getX(i))*.5);g.computeVertexNormals();return tint(g,'#ffffff')})();
const bush=(x,z,s,y=gh(x,z))=>{for(let i=0;i<9;i++){const a=i/9*6.28+rnd(.4);leaves.push({m:mtx(x+sin(a)*.05,y-.03,z+cos(a)*.05,a,s*rnd(.8,1.1),s*rnd(.8,1.25),s,i%3?.75:.3),c:C(pick(['#4f9a1e','#5fae24','#74bf2c']))})}};
for(const[x,z,s]of[[-3.3,-2.9,.8],[-6.6,-3,.95],[2.1,-3,.7],[4.9,-3.4,1.1],[6,-3.1,1.25],[8.2,-3,1],[-8.4,2.9,1],[5.2,4,.7],[-4.6,3.4,.8],[1,3.2,.6],[8,4.2,.8],[3.4,6.8,.8],[4.7,7.6,1],[1.2,7.6,.75],[-1.2,7.1,.7],[6.5,7.2,.95],[-3.4,8,.9],[9,7.4,1],[-10.6,-3,1.2],[10.5,-2.9,1.2],[-1.9,-8.9,.9],[-9,-9.3,1.1]])bush(x,z,s);
for(const[x,z,s,y]of[[2.7,-5.6,1,4.5],[6.6,-5.4,.8,5.1],[9.2,-5,1,5.9]])bush(x,z,s,y);
instanced(leafG,leafMat,leaves,0,!PHONE);
{const b=new THREE.BufferGeometry(),pos=[],col=[];for(let k=0;k<4;k++){const a=k*1.7,x=cos(a)*.07,z=sin(a)*.07,c=cos(a)*.035,s=sin(a)*.035,l=.20+.08*(k%3),bx=cos(a+1)*.08,bz=sin(a+1)*.08;pos.push(x-c,0,z-s,x+c,0,z+s,x+bx,l,z+bz);col.push(.5,.5,.5,.5,.5,.5,1.35,1.35,1.1)}
  b.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));b.setAttribute('color',new THREE.Float32BufferAttribute(col,3));b.setAttribute('normal',new THREE.Float32BufferAttribute(pos.map((_,i)=>i%3===1?1:0),3));
  const list=[],N=PHONE?3600:9500;for(let i=0;list.length<N&&i<N*6;i++){const x=rnd(-17,17),z=rnd(-13,9.5);if(abs(z+.1)<pathEdge(x)-.1+rnd(-.25,.3)||pondD(x,z)<1.03||noise(x*7,z*7)<.40)continue;const s=rnd(.8,1.8)*(z>2.5?.85:1);list.push({m:mtx(x,gh(x,z)-.02,z,rnd(6),s),c:C(pick(['#5a9a17','#72b41f','#8cc92c','#4d8b14']))})}
  instanced(b,std('grass',{vertexColors:true,roughness:.9,side:THREE.DoubleSide},{v:'float gp=dot(instanceMatrix[3].xz,vec2(.7,.9));transformed.xz+=position.y*position.y*vec2(1.1,.5)*(sin(uTime*2.1+gp)+.5*sin(uTime*3.7+gp*2.));'}),list,1);
  const fl=[],petal=mergeGeometries([...[0,1,2,3,4].map(i=>tint(T(Ball(.05,7,5),sin(i*1.257)*.06,.3,cos(i*1.257)*.06,0,0,0,[1,.4,1]),'#ffffff')),tint(T(Ball(.035,7,5),0,.32,0),'#ffd21c'),tint(T(Cyl(.008,.01,.3,4),0,.15,0),'#5c9a2a')]);
  for(let i=0;i<(PHONE?80:140);i++){const x=rnd(-13,13),z=rnd()<.7?rnd(2.9,8.5):rnd(-9,-2.9);if(pondD(x,z)>1.1)fl.push({m:mtx(x,gh(x,z)-.03,z,rnd(6),rnd(.8,1.4)),c:C(pick(['#ffffff','#ffffff','#fff3b0','#ffb0d0']))})}instanced(petal,leafMat,fl,1)}
const clouds=[];
{const list=[],mat=patch(new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,emissive:0x9fc4ea,emissiveIntensity:.55,fog:false}),'cloud');for(const[x,y,z,s]of[[-30,31,-95,6.5],[27,24,-100,6],[44,42,-105,7],[-8,17,-110,5],[-52,47,-110,7],[8,54,-115,5.5],[-70,24,-105,8],[78,30,-105,8]]){const puffs=[];for(let i=0;i<15;i++){const t=i/14*2-1,r=(1-t*t*.75)*rnd(.55,1.1);puffs.push(T(new THREE.IcosahedronGeometry(1,PHONE?2:3),t*2.5+rnd(-.2,.2),r*.42+rnd(-.1,.22),rnd(-.5,.5),0,0,0,r*.95))}
    const m=new THREE.Mesh(join(puffs),mat);m.position.set(x,y,z);m.scale.set(s,s*.78,s);scene.add(m);clouds.push(m)}}

/* ───────────────────────── fence in front ───────────────────────── */
{const w=[];for(let i=0;i<7;i++){const x=-8.3+i*.98;w.push(tint(T(stone(.52,1.5+rnd(.35),.4,.3),x,.05,5.6+rnd(.1),0,rnd(-.1,.1),rnd(-.05,.05)),pick(['#8a5a32','#7a4c2a','#96663a'])))}for(const y of[.15,.6])w.push(tint(T(stone(7,.26,.2,.3),-5.3,y,5.85,0,0,rnd(-.02,.02)),'#a06c3e'));const m=new THREE.Mesh(mergeGeometries(w),rockMat);m.castShadow=true;scene.add(m)}
