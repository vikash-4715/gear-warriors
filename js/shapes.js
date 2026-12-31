/* Gear Warriors: Shape helpers. Loaded in order by boot.js; the files share one scope. */
'use strict';

/* ───────────────────────── geometry helpers ───────────────────────── */
const T=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1)=>{g.applyMatrix4(new THREE.Matrix4().compose(V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),Array.isArray(s)?V3(...s):V3(s,s,s)));return g};
const strip=g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);g.morphAttributes={};return g};
const join=a=>mergeGeometries(a.map(strip));
const Box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),RBox=(w,h,d,r,s=4)=>new RoundedBoxGeometry(w,h,d,s,r),Cyl=(a,b,h,s=16)=>new THREE.CylinderGeometry(a,b,h,s),Ball=(r,a=16,b=12)=>new THREE.SphereGeometry(r,a,b);
const Tube=(pts,r,n=32,s=10,closed=false)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V3(...p)),closed),n,r,s,closed);
const Lathe=(pts,s=48)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),s);
function loft(rows,seg=18,sub=3,fold=0){ // skin over rings [y, radius x, radius z, centre x, centre z], lowest first
  const n=(rows.length-1)*sub+1,pos=[],uv=[],ix=[],cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t),at=(i,k)=>rows[clamp(i,0,rows.length-1)][k]||0;
  for(let i=0;i<n;i++){const q=i/sub,j=min(floor(q),rows.length-2),t=q-j,v=[0,1,2,3,4].map(k=>cr(at(j-1,k),at(j,k),at(j+1,k),at(j+2,k),t));
    for(let s=0;s<seg;s++){const a=s/seg*2*PI,f=1+fold*sin(a*7+v[0]*9);pos.push(v[3]+max(.002,v[1])*cos(a)*f,v[0],v[4]+max(.002,v[2])*sin(a)*f);uv.push(s/seg,i/n);
      if(i<n-1){const p=i*seg+s,o=i*seg+(s+1)%seg;ix.push(p,p+seg,o,o,p+seg,o+seg)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g}
function toned(parts){ // merge [geometry, colour, metal 0..1, glow 0..1]
  return mergeGeometries(parts.map(([g,col,me=0,gl=0])=>{g=strip(g);const n=g.attributes.position.count,c=C(col),a=new Float32Array(n*3),m=new Float32Array(n*2);for(let i=0;i<n;i++){a.set([c.r,c.g,c.b],i*3);m[i*2]=me;m[i*2+1]=gl}
    g.setAttribute('color',new THREE.BufferAttribute(a,3));g.setAttribute('aMR',new THREE.BufferAttribute(m,2));return g}))}
const blade=(len,w,curve,thick=.014)=>{const s=new THREE.Shape(),n=14;for(let i=0;i<=n;i++){const t=i/n;i?s.lineTo(t*len,curve*t*t-w*.5):s.moveTo(0,-w*.5)}for(let i=n;i>=0;i--){const t=i/n;s.lineTo(t*len*.985,curve*t*t+w*.5*(1+.35*sin(t*PI))*(1-pow(t,7)))}
  const g=new THREE.ExtrudeGeometry(s,{depth:thick,bevelEnabled:true,bevelSize:.008,bevelThickness:.007,bevelSegments:1});T(g,0,0,-thick/2);return T(g,0,0,0,0,-PI/2)}; // points along +z
