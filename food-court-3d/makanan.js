/* Makanan detail tinggi. Bentuk dibuat dari geometri rapat yang ditonjolkan, kerak dan warna matang dihitung di shader. */
const MK=(()=>{
/* ---------- derau 3D di sisi JS ---------- */
const hs=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
function der(x,y,z){const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),h=t=>t*t*(3-2*t),u=h(x-i),v=h(y-j),w=h(z-k),l=campur;
  return l(l(l(hs(i,j,k),hs(i+1,j,k),u),l(hs(i,j+1,k),hs(i+1,j+1,k),u),v),l(l(hs(i,j,k+1),hs(i+1,j,k+1),u),l(hs(i,j+1,k+1),hs(i+1,j+1,k+1),u),v),w)}
const fb=(x,y,z)=>der(x,y,z)*.55+der(x*2.1,y*2.1,z*2.1)*.28+der(x*4.3,y*4.3,z*4.3)*.17;
function sel(x,z){let a=9,b=9,c=0;const i=Math.floor(x),j=Math.floor(z);for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){const q=hs(i+u,j+v,3),r=hs(i+u,j+v,9),d=Math.hypot(i+u+.15+q*.7-x,j+v+.15+r*.7-z);if(d<a){b=a;a=d;c=q}else if(d<b)b=d}return[a,b,c]}
// satukan titik kembar, geser dengan f(p,n) -> [p baru, warna], lalu hitung normal halus
function tonjol(geo,f){
  const p=geo.attributes.position,n=geo.attributes.normal,id=new Map(),V=[],Nn=[],peta=[];
  for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*1e5)).join();let q=id.get(k);if(q===undefined){q=V.length;id.set(k,q);V.push([p.getX(i),p.getY(i),p.getZ(i)]);Nn.push([0,0,0])}Nn[q][0]+=n.getX(i);Nn[q][1]+=n.getY(i);Nn[q][2]+=n.getZ(i);peta.push(q)}
  const ix=[],G=geo.index?geo.index.array:peta.map((_,i)=>i);for(let i=0;i<G.length;i+=3){const a=peta[G[i]],b=peta[G[i+1]],c=peta[G[i+2]];if(a!==b&&b!==c&&a!==c)ix.push(a,b,c)}
  const P2=new Float32Array(V.length*3),C=new Float32Array(V.length*3),col=new THREE.Color();
  V.forEach((v,i)=>{const m=Nn[i],l=Math.hypot(...m)||1,[q,w]=f(v,[m[0]/l,m[1]/l,m[2]/l]);P2.set(q,i*3);col.set(w);C.set([col.r,col.g,col.b],i*3)});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P2,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setIndex(ix);g.computeVertexNormals();return g}
const geser=(v,n,d)=>[v[0]+n[0]*d,v[1]+n[1]*d,v[2]+n[2]*d];
// gabung geometri berwarna per titik (atau P() berwarna tunggal)
function satu(L){let n=0,m=0;L=L.map(g=>{if(!g.attributes.color){const c=new THREE.Color(g.userData.w||'#fff'),k=g.attributes.position.count,a=new Float32Array(k*3);for(let i=0;i<k;i++)a.set([c.r,c.g,c.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3))}n+=g.attributes.position.count;m+=g.index?g.index.count:g.attributes.position.count;return g});
  const A={position:new Float32Array(n*3),normal:new Float32Array(n*3),color:new Float32Array(n*3)},I=new Uint32Array(m);let o=0,q=0;for(const g of L){for(const k in A)A[k].set(g.attributes[k].array,o*3);const c=g.attributes.position.count;if(g.index)for(let i=0;i<g.index.count;i++)I[q++]=g.index.array[i]+o;else for(let i=0;i<c;i++)I[q++]=i+o;o+=c}
  const g=new THREE.BufferGeometry();for(const k in A)g.setAttribute(k,new THREE.BufferAttribute(A[k],3));g.setIndex(new THREE.BufferAttribute(I,1));return g}
const pindah=(g,x,y,z,rx=0,ry=0,rz=0,s=1)=>{const c=g.clone();c.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(s,s,s)));return c};
// helai lengkung (wortel, tauge, ayam suwir)
function helai(p,r,w,seg=7,sisi=5,r2=r){const k=new THREE.CatmullRomCurve3(p.map(a=>new THREE.Vector3(...a))),g=new THREE.TubeGeometry(k,seg,r,sisi,false),q=g.attributes.position,c=new THREE.Vector3();
  for(let i=0;i<=seg;i++){k.getPointAt(i/seg,c);const s=campur(1,r2/r,i/seg)*(i===0||i===seg?.35:1);for(let j=0;j<=sisi;j++){const t=i*(sisi+1)+j;q.setXYZ(t,c.x+(q.getX(t)-c.x)*s,c.y+(q.getY(t)-c.y)*s,c.z+(q.getZ(t)-c.z)*s)}}g.computeVertexNormals();g.userData.w=w;return g}
function kotakBulat(w,h,d,a,b,c,r){const g=new THREE.BoxGeometry(w,h,d,a,b,c),p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const v=[p.getX(i),p.getY(i),p.getZ(i)],q=[jepit(v[0],-w/2+r,w/2-r),jepit(v[1],-h/2+r,h/2-r),jepit(v[2],-d/2+r,d/2-r)],e=[v[0]-q[0],v[1]-q[1],v[2]-q[2]],l=Math.hypot(...e);if(l>1e-6){p.setXYZ(i,q[0]+e[0]/l*r,q[1]+e[1]/l*r,q[2]+e[2]/l*r);n.setXYZ(i,e[0]/l,e[1]/l,e[2]/l)}}return g}

/* ---------- bahan ---------- */
// uM: 0 mentah, 1 keemasan, 2 gosong. Warna titik putih berarti adonan, selain itu memakai warnanya sendiri.
// derau 3D dari satu tekstur kecil: jauh lebih cepat dikompilasi dan digambar daripada hitungan hash
const tDerau=(()=>{const n=256,v=new Float32Array(n*n).map((_,i)=>hs(i%n,i/n|0,5)),d=new Uint16Array(n*n*4),f=THREE.DataUtils.toHalfFloat;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4;d[i]=f(v[y*n+x]);d[i+1]=f(v[((y+17)%n)*n+(x+37)%n]);d[i+3]=f(1)}
  const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat,THREE.HalfFloatType);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t})();
const DERAU=`uniform sampler2D tDerau;
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 g=textureLod(tDerau,(i.xy+vec2(37.,17.)*i.z+f.xy+.5)/256.,0.).rg;return mix(g.x,g.y,f.z);}
float f3(vec3 p){return n3(p)*.52+n3(p*2.03+7.)*.27+n3(p*4.1+3.)*.14+n3(p*8.3)*.07;}
vec3 tonjolN(vec3 n,float h){vec3 q=-vViewPosition,sx=dFdx(q),sy=dFdy(q),r1=cross(sy,n),r2=cross(n,sx);float d=dot(sx,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*n-g);}\n`;
function sisip(m,kunci,warna,tonjolan,kasar,u={}){m.onBeforeCompile=s=>{Object.assign(s.uniforms,u,{tDerau:{value:tDerau}});s.vertexShader='varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');
  s.fragmentShader='varying vec3 vO;\n'+Object.keys(u).map(k=>`uniform float ${k};\n`).join('')+s.fragmentShader.replace('void main() {',DERAU+'void main() {').replace('#include <color_fragment>','#include <color_fragment>\n'+warna).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+kasar).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{float tj=0.;'+tonjolan+'normal=tonjolN(normal,tj);}')};m.customProgramCacheKey=()=>kunci;bahan.push(m);return m}
function bahanGoreng(){const uM={value:1},m=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.5,clearcoat:.55,clearcoatRoughness:.28,sheen:0});m.userData.uM=uM;
  return sisip(m,'goreng',`float a1=f3(vO*70.),a2=n3(vO*420.),a3=n3(vO*160.+4.);float ad=step(.985,min(vColor.r,min(vColor.g,vColor.b)));
  float mt=clamp(uM+(a1-.5)*.75*smoothstep(.15,1.,uM)+(a2-.5)*.18,0.,2.2);
  vec3 wd=mix(vec3(.74,.62,.38),vec3(.56,.235,.036),smoothstep(.1,.95,mt));wd=mix(wd,vec3(.24,.072,.014),smoothstep(.95,1.4,mt));wd=mix(wd,vec3(.022,.014,.010),smoothstep(1.35,1.95,mt));
  vec3 sd=vColor.rgb*mix(vec3(1.),vec3(.70,.46,.24),smoothstep(.2,1.,mt));sd=mix(sd,sd*vec3(.5,.3,.18),smoothstep(1.05,1.45,mt)*.8);sd=mix(sd,vec3(.02,.014,.011),smoothstep(1.4,1.95,mt));
  diffuseColor.rgb=mix(sd,wd,ad)*(.80+.34*a3)*mix(1.,.82+.36*a2,ad);`,'tj=(f3(vO*95.)*.0042+n3(vO*380.)*.0012+n3(vO*900.)*.00035)*(.35+.65*min(uM,1.));',
  'roughnessFactor=mix(.42,.72,n3(vO*140.))+max(0.,uM-1.)*.25;',{uM})}
function bahanSaji(kunci,o={},wr='',tj='tj=f3(vO*160.)*.0016;',ks=''){return sisip(new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.5,clearcoat:.35,clearcoatRoughness:.3,...o}),kunci,wr||'diffuseColor.rgb*=.55+.4*f3(vO*130.);',tj,ks)}

/* ---------- gorengan ---------- */
const S_=(r)=>benih=r;
function tempe(q){S_(11);const g=kotakBulat(.112,.024,.078,q?44:18,q?8:4,q?30:12,.009);
  const b=tonjol(g,(v,n)=>{const [a,c,w]=sel(v[0]*92+5,v[2]*92+2),bj=Math.max(0,1-a*1.75),tepi=c-a,ks=fb(v[0]*60,v[1]*60,v[2]*60),atas=Math.abs(n[1])>.5?1:.55,ad=ks>.6;let d=(bj*bj*.0042-(tepi<.12?.0012:0))*atas+(ks-.5)*.004+(ad?.0015:0);const p=geser(v,n,d);p[0]*=1+(der(v[2]*40,1,2)-.5)*.07;p[2]*=1+(der(v[0]*40,4,2)-.5)*.09;return[p,ad?'#fff':bj>.32?(w>.5?'#ecc88f':'#dfb273'):tepi<.14?'#8d5a2b':'#c08a4c']});
  const L=[b];if(q)for(let i=0;i<16;i++){const a=ac(0,6.3),x=Math.cos(a)*.057,z=Math.sin(a)*.04;L.push(tonjol(new THREE.IcosahedronGeometry(ac(.003,.0065),1),(v,n)=>[[x+v[0]*1.5+(hs(i,v[1]*900,1)-.5)*.002,v[1]*.6+ac(-.002,.002),z+v[2]*1.5],'#fff']))}return satu(L)}
function bakwan(q){S_(23);const b=tonjol(new THREE.IcosahedronGeometry(.047,q?20:8),(v,n)=>{const r=fb(v[0]*48+3,v[1]*48,v[2]*48),k=Math.abs(der(v[0]*85,v[1]*85,v[2]*85)-.5)*2,a=Math.atan2(v[2],v[0]),t=1+.13*Math.sin(a*3+1)+.09*Math.sin(a*5+2)+.05*Math.sin(a*11);const p=geser(v,n,(r-.45)*.026+(1-k)*.0045);return[[p[0]*t,p[1]*.46,p[2]*t],r>.63&&n[1]>.1?'#e9efc2':'#fff']}),L=[b];
  for(let i=0;i<(q?60:18);i++){const a=ac(0,6.3),r=ac(.008,.05),x=Math.cos(a)*r,z=Math.sin(a)*r,y=.0205*Math.sqrt(Math.max(.05,1-(r/.056)**2))+.001,b2=a+ac(-1.2,1.2),l=ac(.012,.024),h=()=>ac(-.004,.004),w=pl(['#ff8a26','#ff7a18','#f4efcf','#eee9c0','#7fae45','#a9c86a']);
    L.push(helai([[x,y+h()*.6,z],[x+Math.cos(b2)*l*.5+h(),y+ac(.001,.006)-r*.05,z+Math.sin(b2)*l*.5+h()],[x+Math.cos(b2)*l,y-.003-r*.12+h(),z+Math.sin(b2)*l]],ac(.0009,.0017),w,q?6:3,q?5:3,.0007))}
  // serabut adonan renyah di tepi
  for(let i=0;i<(q?46:14);i++){const a=i*2.4,r=.047+ac(0,.008);L.push(helai([[Math.cos(a)*(r-.012),ac(-.006,.006),Math.sin(a)*(r-.012)],[Math.cos(a+.12)*(r+.004),ac(-.007,.008),Math.sin(a+.12)*(r+.004)],[Math.cos(a+ac(-.3,.3))*(r+ac(.006,.014)),ac(-.009,.009),Math.sin(a)*(r+ac(.006,.014))]],ac(.0014,.0028),'#fff',q?5:3,q?5:3,.0006))}return satu(L)}
function tahu(q){S_(31);const b=tonjol(kotakBulat(.07,.052,.07,q?26:11,q?20:9,q?26:11,.011),(v,n)=>{const r=fb(v[0]*42,v[1]*42+4,v[2]*42),k=1-Math.abs(der(v[0]*70+9,v[1]*70,v[2]*70)-.5)*2;let p=geser(v,n,(r-.45)*.011+k*k*.0028);const c=Math.hypot(v[0]*1.05,v[2]*2.4);if(n[1]>.4&&c<.031)p[1]-=(1-c/.031)*.019;return[p,'#fff']}),L=[b];
  for(let i=0;i<(q?44:14);i++){const x=ac(-.023,.023),z=ac(-.009,.009),a=ac(0,6.3),l=ac(.008,.017),w=pl(['#ff8420','#ff9a3a','#f6f1d8','#f3ecc8','#86b54e','#f0e6bb']);L.push(helai([[x,.017,z],[x+Math.cos(a)*l*.5,.024+ac(0,.006),z+Math.sin(a)*l*.35],[x+Math.cos(a)*l,.021+ac(-.003,.005),z+Math.sin(a)*l*.6]],ac(.0009,.0016),w,q?6:3,q?5:3,.0008))}return satu(L)}
function pisang(q){S_(43);const L=[];for(let i=0;i<4;i++){const a=(i-1.5)*.33;L.push(pindah(tonjol(new THREE.CapsuleGeometry(.0165,.078,q?8:3,q?18:8,q?22:8),(v,n)=>{const t=v[1]/.055,r=fb(v[0]*55+i*9,v[1]*48,v[2]*55),k=1-Math.abs(der(v[0]*95+i,v[1]*60,v[2]*95)-.5)*2,p=geser(v,n,(r-.45)*.012+k*k*.0026),s=1-.28*Math.max(0,-t);return[[p[0]*s,p[1],p[2]*.62*s],'#fff']}),Math.sin(a)*.058,Math.abs(i-1.5)*.0015,Math.cos(a)*.058-.035,Math.PI/2,0,-a))}
  L.push(pindah(tonjol(new THREE.IcosahedronGeometry(.022,q?9:4),(v,n)=>[geser([v[0]*1.15,v[1]*.55,v[2]],n,(fb(v[0]*60,v[1]*60,v[2]*60)-.45)*.013),'#fff']),0,0,-.036));
  for(let i=0;i<(q?40:10);i++){const a=ac(-.75,.75),r=ac(.03,.108),x=Math.sin(a)*r,z=Math.cos(a)*r-.035;L.push(tonjol(new THREE.IcosahedronGeometry(ac(.002,.0048),1),(v,n)=>[[x+v[0]*1.6,.009+v[1]*.8+ac(-.002,.001),z+v[2]*1.6],'#fff']))}return satu(L)}
const buatG={tempe,bakwan,tahu,pisang},geo={},geoK={};for(const k in buatG){geo[k]=buatG[k](true);geoK[k]=buatG[k](false)}

/* ---------- bubur ---------- */
const uW={value:0},uAduk={value:0};
const bahanBubur=(uAduk,uIsi)=>sisip(new THREE.MeshPhysicalMaterial({color:'#fff',roughness:.3,clearcoat:.7,clearcoatRoughness:.16}),'bubur',`float b1=f3(vO*55.),b2=n3(vO*330.),b3=n3(vO*620.);float an=atan(vO.z,vO.x),rd=length(vO.xz);
  float pu=n3(vec3(cos(an+rd*52.)*2.6,sin(an+rd*52.)*2.6,rd*38.)+b1*1.6);vec3 pt=vec3(.80,.72,.55)*(.86+.2*b2)+vec3(.05,.045,.03)*smoothstep(.62,.8,b3);
  vec3 kh=mix(pt,vec3(.66,.42,.10),smoothstep(.50,.72,b1)*.62*(1.-uAduk)*uIsi);diffuseColor.rgb=mix(kh,mix(vec3(.50,.29,.10),vec3(.70,.52,.29),smoothstep(.3,.7,pu)),uAduk);`,
  'tj=f3(vO*60.+vec3(0,uW*.12,0))*.004+n3(vO*300.)*.0011+n3(vO*560.)*.0005+uAduk*n3(vec3(cos(atan(vO.z,vO.x)+length(vO.xz)*52.)*2.6,sin(atan(vO.z,vO.x)+length(vO.xz)*52.)*2.6,1.))*.003;','roughnessFactor=mix(.22,.42,b1);',{uW,uAduk,uIsi});
const matBubur=bahanBubur(uAduk,{value:1}),buburPanci=bahanBubur({value:0},{value:0});
function kubah(r,t,s=40,k=.004){return tonjol(new THREE.CircleGeometry(r,s,0).toNonIndexed&&new THREE.RingGeometry(.0001,r,s,Math.max(6,s*.5|0)),v=>{const d=Math.hypot(v[0],v[1])/r;return[[v[0],t*(1-d*d)+(fb(v[0]*40+3,v[1]*40,1)-.45)*k*(1-d**6),-v[1]],'#fff']})}
/* ---------- topping ---------- */
const matAyam=bahanSaji('ayam',{clearcoat:.4},'diffuseColor.rgb*=.42+.62*n3(vO*vec3(500.,120.,500.));','tj=n3(vO*vec3(700.,160.,700.))*.0012;'),
 matCakwe=bahanSaji('cakwe',{clearcoat:.1,roughness:.7},'float po=smoothstep(.52,.68,n3(vO*330.));diffuseColor.rgb*=.8-.45*po;','tj=-smoothstep(.45,.7,n3(vO*330.))*.0025;'),
 matKacang=bahanSaji('kacang',{clearcoat:.8,clearcoatRoughness:.15,roughness:.4}),matKerupuk=bahanSaji('kerupuk',{clearcoat:.12,roughness:.62,side:THREE.DoubleSide},'float gl=n3(vO*420.);diffuseColor.rgb*=.5+.5*gl;','tj=(n3(vO*420.)+n3(vO*900.)*.4)*.0013;'),
 matDaun=bahanSaji('daun',{side:THREE.DoubleSide,clearcoat:.25,roughness:.55},'diffuseColor.rgb*=.75+.5*n3(vO*260.);','tj=n3(vO*420.)*.0008;'),
 matSambal=bahanSaji('sambal',{clearcoat:1,clearcoatRoughness:.06,roughness:.28},'diffuseColor.rgb*=.55+.8*f3(vO*170.);','tj=f3(vO*150.)*.0045;');
const yb=(x,z)=>.013*(1-(x*x+z*z)/.0117);
const topping=(()=>{const T={},PS={ayam:[0],cakwe:[1],kacang:[2],kerupuk:[3],seledri:[4,.045],sambal:[5,.05]},pusat=(k,r=.052)=>{const a=k*Math.PI/3+.4;return[Math.cos(a)*r,Math.sin(a)*r]};let c;
  S_(7);{const L=[];c=pusat(0);for(let i=0;i<34;i++){const x=c[0]+ac(-.026,.026),z=c[1]+ac(-.024,.024),a=ac(0,6.3),l=ac(.016,.034),y=yb(x,z)+ac(.001,.011);L.push(helai([[x-Math.cos(a)*l/2,y,z-Math.sin(a)*l/2],[x+ac(-.003,.003),y+ac(.001,.006),z+ac(-.003,.003)],[x+Math.cos(a)*l/2,y-.001,z+Math.sin(a)*l/2]],ac(.0012,.0027),pl(['#e3b98a','#d49b62','#c0814a','#efd2a8','#b06f38']),7,6,.0008))}T.ayam=[satu(L),matAyam]}
  {const L=[];c=pusat(1);for(let i=0;i<8;i++){const x=c[0]+ac(-.022,.022),z=c[1]+ac(-.022,.022),y=yb(x,z)+.005+i*.0012;const s=tonjol(new THREE.CylinderGeometry(.0125,.0125,.0075,22,3),(v,n)=>{const a=Math.atan2(v[2],v[0]),r=Math.hypot(v[0],v[2])/.0125,w=1+.16*Math.sin(a*2)+.06*Math.sin(a*5+i);return[[v[0]*w*1.2,v[1]+(der(v[0]*400,i,v[2]*400)-.5)*.0014,v[2]*w*.86],r>.93?'#a55c1d':'#f1d49b']});L.push(pindah(s,x,y,z,ac(-.7,.7),ac(0,6),ac(-.7,.7)))}T.cakwe=[satu(L),matCakwe]}
  {const L=[];c=pusat(2);for(let i=0;i<26;i++){const x=c[0]+ac(-.025,.025),z=c[1]+ac(-.025,.025);L.push(pindah(tonjol(new THREE.SphereGeometry(.0052,12,9),v=>[[v[0]*1.32,v[1]*(v[1]>0?1:.55),v[2]*(1-.12*Math.exp(-((v[0]/.0015)**2)))],pl(['#e0a94e','#d3963c','#eabf6e','#bd7a2a'])]),x,yb(x,z)+ac(.002,.0085),z,ac(-.6,.6),ac(0,6),ac(-.6,.6)))}T.kacang=[satu(L),matKacang]}
  {const L=[];c=pusat(3);for(let i=0;i<5;i++){const o=i*7;const s=tonjol(new THREE.PlaneGeometry(.048,.04,22,18).rotateX(-Math.PI/2),v=>{const x=v[0]/.024,z=v[2]/.02,r=Math.max(0,Math.hypot(x,z)-.75);return[[v[0]*(1-r*.42),Math.sin(v[0]*230+o)*.0024+Math.sin(v[2]*260+o*2)*.0022+x*x*.007+(der(v[0]*160+o,1,v[2]*160)-.5)*.005,v[2]*(1-r*.42)],der(v[0]*90+o,2,v[2]*90)>.6?'#ffd9ae':'#f7a45c']});L.push(pindah(s,c[0]+ac(-.012,.012),yb(...c)+.009+i*.0065,c[1]+ac(-.012,.012),ac(-.35,.35),ac(0,6),ac(-.35,.35)))}T.kerupuk=[satu(L),matKerupuk]}
  {const L=[];c=pusat(4,.045);const daun=()=>{const s=new THREE.Shape();s.moveTo(0,0);s.bezierCurveTo(.004,.002,.0065,.004,.0055,.0065);s.lineTo(.0075,.0085);s.lineTo(.004,.0095);s.lineTo(.003,.0135);s.lineTo(0,.011);s.lineTo(-.003,.0135);s.lineTo(-.004,.0095);s.lineTo(-.0075,.0085);s.lineTo(-.0055,.0065);s.bezierCurveTo(-.0065,.004,-.004,.002,0,0);const g=new THREE.ShapeGeometry(s,5).rotateX(-Math.PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,Math.abs(p.getX(i))*.42-p.getZ(i)**2*22);g.computeVertexNormals();g.userData.w=pl(['#3f8f2e','#56a83c','#2f7524','#74bb4d']);return g};
    for(let i=0;i<30;i++){const x=c[0]+ac(-.026,.026),z=c[1]+ac(-.024,.024);const d=daun(),w=d.userData.w,e=pindah(d,x,yb(x,z)+ac(.002,.008),z,ac(-.5,.5),ac(0,6.3),ac(-.5,.5),ac(.65,1));e.userData.w=w;L.push(e);if(i%3===0)L.push(helai([[x,yb(x,z)+.002,z],[x+.004,yb(x,z)+.005,z+.004],[x+ac(-.01,.01),yb(x,z)+.003,z+.011]],.0009,'#8cc365',5,5))}T.seledri=[satu(L),matDaun]}
  {const L=[];c=pusat(5,.05);L.push(tonjol(new THREE.IcosahedronGeometry(.02,14),(v,n)=>{const p=geser(v,n,(fb(v[0]*85,v[1]*85,v[2]*85)-.45)*.013);return[[c[0]+p[0]*1.1,yb(...c)+Math.max(-.002,p[1]*.5),c[1]+p[2]],der(v[0]*180,v[1]*180,v[2]*180)>.66?'#e8451c':'#b01208']}));for(let i=0;i<22;i++){const a=ac(0,6.3),r=ac(0,.017);L.push(pindah(P(bola(.0014,7),'#f7dd93'),c[0]+Math.cos(a)*r,yb(...c)+.0105*Math.sqrt(1-(r/.02)**2)+ac(-.0005,.0007),c[1]+Math.sin(a)*r))}for(const g of L)if(!g.attributes.color)g.userData.w='#f7dd93';T.sambal=[satu(L),matSambal]}
  for(const k in T)T[k].push(pusat(...PS[k]));return T})();

/* ---------- mangkok ayam jago ---------- */
const kMangkok=kanvas(1024,256,(x,w,h)=>{x.fillStyle='#f7f4ec';x.fillRect(0,0,w,h);x.fillStyle='#b8322a';x.fillRect(0,6,w,7);x.fillStyle='#2f6b45';x.fillRect(0,h-16,w,5);
  for(let k=0;k<3;k++){x.save();x.translate(170+k*342,140);x.scale(1.080,1.080);const e=(a,b,c,d,r,f)=>{x.fillStyle=f;x.beginPath();x.ellipse(a,b,c,d,r,0,7);x.fill()};
    for(let i=0;i<7;i++){x.strokeStyle=['#16201c','#22463a','#111'][i%3];x.lineWidth=9-i*.6;x.beginPath();x.moveTo(-28,-4);x.bezierCurveTo(-62-i*3,-44+i*6,-82,-22+i*11,-78+i*4,16+i*7);x.stroke()}
    e(0,4,40,27,-.2,'#c5391f');e(-8,-2,30,17,-.15,'#8e2413');e(-6,8,24,12,-.2,'#e0912e');e(28,-20,15,25,.45,'#e39a35');e(37,-41,11,11,0,'#d9772a');x.fillStyle='#d11f1a';for(const[a,b]of[[30,-54],[37,-58],[44,-54]])e(a,b,5,7,0,'#d11f1a');e(44,-30,4,8,.1,'#d11f1a');x.fillStyle='#e8b23a';x.beginPath();x.moveTo(47,-44);x.lineTo(60,-39);x.lineTo(47,-36);x.fill();e(40,-43,2.4,2.4,0,'#111');
    x.strokeStyle='#3a2a18';x.lineWidth=4;for(const a of[-6,10]){x.beginPath();x.moveTo(a,28);x.lineTo(a-3,50);x.moveTo(a-3,50);x.lineTo(a+8,54);x.stroke()}
    for(let i=0;i<9;i++){x.fillStyle=pl(['#2f7a48','#4a9a58','#1f5a3a']);x.save();x.translate(92+(i%3)*22,-20+i*8);x.rotate(i*.8);x.beginPath();x.ellipse(0,0,17,5,0,0,7);x.fill();x.restore()}e(108,-34,13,13,0,'#d8506a');e(108,-34,6,6,0,'#f2b4bd');x.strokeStyle='#2a5a38';x.lineWidth=2;for(let i=0;i<9;i++){x.beginPath();x.moveTo(-70+i*20,56);x.lineTo(-76+i*20,44+i%3*3);x.stroke()}x.restore()}});
const matKeramik=new THREE.MeshPhysicalMaterial({map:tekstur(kMangkok),roughness:.22,clearcoat:1,clearcoatRoughness:.05,side:THREE.DoubleSide}),matPolos=new THREE.MeshPhysicalMaterial({color:'#f7f4ec',roughness:.2,clearcoat:1,clearcoatRoughness:.05,side:THREE.DoubleSide});bahan.push(matKeramik,matPolos);
function buatMangkok(){const g=new THREE.Group(),V=a=>a.map(p=>new THREE.Vector2(...p));
  const l=new THREE.Mesh(new THREE.LatheGeometry(V([[.05,.012],[.062,.018],[.082,.032],[.1,.052],[.112,.074],[.12,.096]]),72),matKeramik),d=new THREE.Mesh(new THREE.LatheGeometry(V([[.12,.096],[.1225,.0985],[.12,.0995],[.116,.096],[.107,.072],[.094,.052],[.07,.03],[.001,.02]]),72),matPolos),k=new THREE.Mesh(new THREE.LatheGeometry(V([[.001,.004],[.044,.004],[.047,0],[.052,0],[.051,.013]]),48),matPolos);
  for(const m of[l,d,k]){m.castShadow=m.receiveShadow=true;g.add(m)}const isi=new THREE.Mesh(kubah(.108,.013,64,.004),matBubur);isi.position.y=.074;isi.receiveShadow=true;g.add(isi);const top=new THREE.Group();top.position.y=.074;g.add(top);return{g,isi,top}}
/* ---------- minyak panas ---------- */
const uT={value:0},uP={value:0};
const matMinyak=sisip(new THREE.MeshPhysicalMaterial({color:'#c98a1e',roughness:.12,specularIntensity:.35,clearcoat:.28,clearcoatRoughness:.05,transparent:true,opacity:.86}),'minyak','float r0=length(vO.xy);diffuseColor.rgb*=mix(.62,.2,smoothstep(.1,.265,r0));diffuseColor.a=mix(.84,.96,smoothstep(.1,.26,r0));',
  'tj=(n3(vec3(vO.xy*26.,uT*1.1))*.0030+n3(vec3(vO.xy*60.,uT*2.6))*.0010*uP)*(.25+uP*.75);','',{uT,uP});
const matGelembung=new THREE.MeshPhysicalMaterial({color:'#ffe9b0',roughness:.03,clearcoat:1,transparent:true,opacity:.5});bahan.push(matGelembung);

/* ---------- hidangan kios dan meja (satu mesh per hidangan) ---------- */
const matHidang=bahanSaji('hidang',{clearcoat:.45,clearcoatRoughness:.22},'diffuseColor.rgb*=.8+.4*f3(vO*150.);','tj=f3(vO*140.)*.0022;','');
const LP=(a,w,s=26)=>{const g=new THREE.LatheGeometry(a.map(p=>new THREE.Vector2(...p)),s);g.userData.w=w;return g},piring=()=>LP([[.001,.004],[.07,.004],[.1,.012],[.13,.024],[.132,.027],[.1,.018],[.07,.01],[.001,.01]],'#f4f1ea'),mangkok2=w=>LP([[.04,0],[.06,.012],[.095,.05],[.105,.075],[.1,.075],[.088,.05]],w);
const gumpal=(r,s,k,w,d=3,f=60)=>tonjol(new THREE.IcosahedronGeometry(r,d),(v,n)=>{const p=geser(v,n,(fb(v[0]*f+s,v[1]*f,v[2]*f)-.45)*r*k);return[[p[0],p[1],p[2]],typeof w==='string'?w:w[hs(Math.round(v[0]*120)+s,Math.round(v[1]*120),Math.round(v[2]*120))*w.length|0]]});
const nasi=(x,z)=>{const L=[pindah(gumpal(.045,3,.12,'#f6f2e6',4),x,.026,z)];for(let i=0;i<46;i++){const a=ac(0,6.3),e=ac(.15,1.5),r=.046;L.push(P(new THREE.OctahedronGeometry(.0046),'#fbf8ef',x+Math.cos(a)*Math.cos(e)*r,.026+Math.sin(e)*r*.97,z+Math.sin(a)*Math.cos(e)*r,ac(0,3),ac(0,3),ac(0,3),.5,1,.5))}return L};
const paha=(x,y,z,ry)=>satu([tonjol(new THREE.CapsuleGeometry(.024,.05,4,12,9),(v,n)=>{const t=(v[1]+.049)/.098,s=campur(1.35,.45,Math.max(0,t)**1.1),r=fb(v[0]*70,v[1]*70,v[2]*70);return[geser([v[0]*s,v[1],v[2]*s],n,(r-.45)*.017),r>.56?'#a4581a':r>.4?'#c9802c':'#dba04a']}),P(tabung(.0045,.0055,.03,8),'#efe3c8',0,.062,0),P(bola(.0085,8),'#efe3c8',0,.078,0)].map(g=>pindah(Object.assign(g,{}),0,0,0))).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,Math.PI/2)),new THREE.Vector3(1,1,1)));
const irisan=(n,x,z,r,w,y=.02)=>Array.from({length:n},()=>helai([[x+ac(-r,r),y,z+ac(-r,r)],[x+ac(-r,r),y+ac(.004,.012),z+ac(-r,r)],[x+ac(-r,r),y+ac(0,.004),z+ac(-r,r)]],ac(.0014,.0024),pl(w),6,5));
const daunK=(x,z,ry)=>{const g=tonjol(new THREE.PlaneGeometry(.075,.05,16,10).rotateX(-Math.PI/2),v=>[[v[0]*(1-.35*(v[2]/.025)**2),Math.sin(v[0]*170)*.003+Math.abs(v[2])*.25,v[2]],'#7fb646']);return pindah(g,x,.018,z,0,ry,0)};
const buatH={
  soto:()=>[mangkok2('#f2efe6'),pindah(kubah(.094,.002,30,.001),0,.062,0),...irisan(24,.02,.01,.04,['#efd9ae','#e2c088'],.064),...irisan(10,-.03,.02,.03,['#5fa03e','#82b957'],.066),pindah(gumpal(.02,2,.1,'#fdfaf2',4),-.03,.062,-.035),P(bola(.0105,10),'#f0a51e',-.03,.075,-.035,0,0,0,1,.7,1)],
  geprek:()=>[piring(),...nasi(-.045,.02),paha(.045,.036,-.005,.5),pindah(gumpal(.026,8,.5,['#c21d0c','#e0441a','#8f1006'],4,90),.05,.058,-.002),daunK(.01,-.075,.3),...[0,1,2].map(i=>P(tabung(.018,.018,.004,18),'#a9cf74',-.07+i*.024,.018,-.052+i*.004,.25,0,.1))],
  mie:()=>[mangkok2('#d8402c'),...irisan(64,0,0,.055,['#f0cf78','#e9c062','#f6dc96'],.06),pindah(gumpal(.03,5,.6,['#7a4420','#96592c','#5f3116'],4,100),.015,.068,.012),...irisan(12,-.035,-.02,.026,['#4e9238','#72ae50'],.07),pindah(gumpal(.017,9,.12,'#b9997c',4),-.045,.072,.035),pindah(gumpal(.017,6,.12,'#b9997c',4),-.02,.072,.052)],
  padang:()=>[piring(),...nasi(-.04,0),...[0,1,2].map(i=>pindah(gumpal(.021,i*5,.45,['#3f1d0c','#5a2a10','#2c1307'],4,80),.05+(i%2)*.018,.028+i*.004,-.03+i*.027)),...irisan(22,.0,.07,.028,['#3b7a32','#5a9a45','#2f6428'],.02),pindah(gumpal(.018,3,.35,['#c22a12','#e2551f'],3,90),-.02,.026,-.075)],
  es:()=>[LP([[.001,.002],[.03,.002],[.04,.13],[.038,.13],[.029,.008]],'#e8f1f2'),LP([[.001,.008],[.0285,.008],[.0365,.112],[.001,.112]],'#a8500f'),...Array.from({length:5},(_,i)=>P(kotak(.019,.019,.019),'#f3dcb8',Math.cos(i*1.3)*.017,.113+(i%2)*.006,Math.sin(i*1.3)*.017,i,i*2,i)),helai([[.01,.02,0],[.018,.1,.004],[.03,.18,.01]],.003,'#d8362a',6,8)],
  kopi:()=>[LP([[.001,.004],[.05,.004],[.07,.013],[.05,.01],[.001,.009]],'#f4f0e8'),LP([[.026,.01],[.036,.02],[.043,.06],[.04,.06],[.034,.024]],'#f4f0e8'),pindah(tonjol(new THREE.RingGeometry(.0001,.0405,30,8),v=>[[v[0],0,-v[1]],Math.sin(Math.hypot(v[0],v[1]*1.4-.006)*480)>0&&Math.hypot(v[0],v[1])<.028?'#f1dcb8':'#8a4f24']),0,.056,0),P(cincin(.014,.004,16),'#f4f0e8',.05,.036,0)]
};
const hidangan={};for(const k in buatH){S_(k.length*17+3);hidangan[k]=satu(buatH[k]())}

/* ---------- bakso, jjampong dan sundubu, sate ---------- */
const bahanItem=(o={})=>bahanSaji('hidang',{clearcoat:.45,clearcoatRoughness:.22,...o},'diffuseColor.rgb*=.8+.4*f3(vO*150.);','tj=f3(vO*140.)*.0022;','');
S_(97);const berwarna=(g,w)=>{g.userData.w=w;return g},satuItem=(...L)=>satu(L);
const tusuk=potongan=>satu([P(tabung(.0022,.0022,.21,6),'#d9b36a',0,.012,.02,Math.PI/2),...Array.from({length:4},(_,i)=>potongan(i,-.062+i*.033)).flat()]);
const geoB={halus:satuItem(pindah(gumpal(.031,3,.08,['#a8896f','#b39479'],4,50),0,.012,0)),urat:satuItem(pindah(gumpal(.035,8,.42,['#8a6850','#9d7c62','#785844'],5,70),0,.012,0)),telurb:satuItem(pindah(gumpal(.043,5,.08,['#ab8c72','#b7987d'],4,40),0,.014,0)),
  tahub:satuItem(berwarna(kotakBulat(.056,.034,.056,8,6,8,.007),'#d39a45'),pindah(gumpal(.02,4,.15,'#ab8c72',3,60),0,.02,0)),
  mandu:satuItem(tonjol(new THREE.SphereGeometry(.03,40,24),v=>{const j=Math.exp(-((v[2]/.0055)**2))*Math.max(0,v[1]/.03);return[[v[0]*1.35,v[1]*.62+.017+j*(.011+.0035*Math.sin(v[0]*620)),v[2]*(.86-.3*Math.abs(v[0])/.03)],j>.45?'#fbf1d8':'#efdcae']})),
  odeng:satuItem(tonjol(new THREE.BoxGeometry(.036,.008,.1,6,2,48),v=>[[v[0]*(1+.08*Math.sin(v[2]*210)),v[1]+.022+.0125*Math.sin(v[2]*190),v[2]],Math.abs(v[0])>.016?'#c98d48':der(v[0]*170,3,v[2]*170)>.6?'#d9a65f':'#ecc88c']),P(tabung(.0024,.0024,.16,6),'#d9b36a',0,.022,.018,Math.PI/2)),
  topoki:satu([[-.019,.01,0,.12],[0,.01,.004,-.1],[.019,.01,-.002,.06],[-.009,.026,0,.5],[.011,.026,.002,-.35]].map(([x,y,z,r],i)=>P(kapsul(.0098,.042,10),i%2?'#e4572a':'#d2431a',x,y,z,Math.PI/2,0,r))),
  udang:satu([...Array.from({length:9},(_,i)=>{const a=-.5+i*.42,r=.0145-i*.0009;return P(bola(r,14),i%2?'#f7ab84':'#ee7a48',Math.cos(a)*.026,.014,Math.sin(a)*.026,0,-a,0,1,1,1.25)}),...[-.5,.5].map(s=>P(bola(.009,8),'#e2592c',-.027+s*.006,.013,-.017+s*.014,0,s*1.2,0,1.5,.3,.7))]),
  sayam:tusuk((i,z)=>[pindah(gumpal(.0155,i*3,.35,['#c98a45','#b3702f','#d9a35c'],3,80),0,.012,z)]),skambing:tusuk((i,z)=>[pindah(gumpal(.0165,i*5+1,.5,['#6e3a20','#84492a','#5a2c17'],3,80),0,.012,z)]),
  skulit:tusuk((i,z)=>[pindah(gumpal(.0145,i*7+2,.8,['#e0a95a','#c98435','#edc27a'],3,120),0,.012,z)]),stelur:tusuk((i,z)=>[P(bola(.0145,14),'#d8b283',0,.012,z,0,0,0,.95,.95,1.12)])};
for(const k in geoB)geo[k]=geoK[k]=geoB[k];
{const p6=(k,r=.052)=>{const a=k*Math.PI/3+.4;return[Math.cos(a)*r,Math.sin(a)*r]},di=(k,r,n,f)=>{const c=p6(k,r),L=[];for(let i=0;i<n;i++){const x=c[0]+ac(-.025,.025),z=c[1]+ac(-.024,.024);L.push(f(x,yb(x,z),z,i))}return satu(L.flat())};
  const lengkung=(x,y,z,l,r,w)=>{const a=ac(0,6.3);return helai([[x-Math.cos(a)*l,y+.002,z-Math.sin(a)*l],[x+ac(-.006,.006),y+ac(.005,.011),z+ac(-.006,.006)],[x+Math.cos(a)*l,y+.002,z+Math.sin(a)*l]],r,w,7,5)},genang=(k,r,u,w)=>{const c=p6(k,r);return satu([pindah(gumpal(u,k+4,.35,w,4,60).applyMatrix4(new THREE.Matrix4().makeScale(1.2,.38,1)),c[0],yb(...c)+.003,c[1])])};
  topping.bihun=[di(0,.052,40,(x,y,z)=>lengkung(x,y,z,.018,.0012,pl(['#f7f4ea','#ece7d6']))),matHidang,p6(0)];
  topping.sawi=[di(1,.052,16,(x,y,z)=>lengkung(x,y,z,.017,ac(.002,.0038),pl(['#4e9238','#72ae50','#cfe0a0','#3c7d2c']))),matDaun,p6(1)];
  topping.jeruk=[satu([-1,1].flatMap(s=>{const c=p6(1);return[P(new THREE.SphereGeometry(.017,18,9,0,6.3,0,1.57),'#4f8f2a',c[0]+s*.013,yb(...c)+.016,c[1]+s*.009,Math.PI),P(tabung(.0162,.0162,.0015,18),'#d3e08c',c[0]+s*.013,yb(...c)+.0165,c[1]+s*.009)]})),matHidang,p6(1)];
  topping.bawang=[di(2,.052,60,(x,y,z)=>lengkung(x,y,z,ac(.004,.008),.0013,pl(['#8a4a1c','#b06a2a','#6e3612','#c98840']))),matAyam,p6(2)];
  topping.kecap=[genang(3,.052,.021,'#1d0c05'),matSambal,p6(3)];
  topping.acar=[di(4,.045,26,(x,y,z,i)=>P(kotak(.0085,.0065,.0085),['#9cc56a','#f08a2c','#dfe9b8'][i%3],x,y+.005,z,ac(-.4,.4),ac(0,3),ac(-.4,.4))),matHidang,p6(4,.045)];
  topping.kimchi=[di(0,.052,20,(x,y,z)=>lengkung(x,y+.002,z,ac(.01,.018),ac(.0028,.005),pl(['#d23a14','#e8612c','#f1d3a0','#b8260c']))),matHidang,p6(0)];
  topping.cumi=[di(1,.052,9,(x,y,z,i)=>P(cincin(.0098,.0034,18),i%3?'#f8f0e8':'#ecd3d0',x,y+.005+i*.0008,z,Math.PI/2+ac(-.5,.5),ac(-.5,.5))),matHidang,p6(1)];
  topping.kerang=[satu([[-.017,-.012,.4],[.016,-.014,2.1],[-.012,.017,3.6],[.018,.015,5]].flatMap(([x,z,r])=>{const c=p6(2),X=c[0]+x,Z=c[1]+z,y=yb(X,Z)+.0125;return[P(new THREE.SphereGeometry(.0125,18,8,0,6.3,1.57,1.57),'#20222c',X,y,Z,0,r,0,1.35,.85,.85),P(tabung(.0122,.0122,.0012,20),'#b9bccb',X,y,Z,0,r,0,1.35,1,.85),P(bola(.0085,12),'#f0913a',X,y+.0015,Z,0,r,0,1.3,.55,.8)]})),matHidang,p6(2)];
  topping.telurk=[satu([pindah(gumpal(.026,6,.22,'#fdfaf2',4,50).applyMatrix4(new THREE.Matrix4().makeScale(1.05,.3,.95)),p6(3)[0],yb(...p6(3))+.004,p6(3)[1]),P(bola(.0115,18),'#f39a12',p6(3)[0]+.002,yb(...p6(3))+.0125,p6(3)[1],0,0,0,1,.62,1)]),matHidang,p6(3)];
  topping.daunb=[di(4,.045,30,(x,y,z,i)=>P(tabung(.0046,.0046,.0045,10),['#5fae3c','#8cc95e','#d6ecb0'][i%3],x,y+ac(.002,.008),z,ac(-.7,.7),0,ac(-.7,.7))),matHidang,p6(4,.045)];
  topping.nori=[satu([0,1,2].map(i=>P(kotak(.036,.034,.0012),['#15241b','#1d3225','#12201a'][i],p6(5,.056)[0]+(i-1)*.009,yb(...p6(5,.056))+.012,p6(5,.056)[1]+i*.004,-.45,.35+i*.22,(i-1)*.14))),matHidang,p6(5,.056)];
  topping.saus=[genang(0,.05,.027,['#a8642e','#b87238','#8f5324']),matSambal,p6(0,.05)]}
// isi mangkok atau piring, y=0 di permukaan kuah
const dasar={bakso:satu(irisan(46,0,0,.075,['#f0cf78','#e9c062','#f6dc96'],.001)),mie:satu([...irisan(90,0,0,.07,['#f4cd86','#eebc6a','#f8dca4'],.004),...irisan(46,0,0,.045,['#f4cd86','#f8dca4'],.012),...irisan(14,0,0,.06,['#f08a2c','#fbeed6','#d8401a'],.012)]),
  sundubu:satu([...Array.from({length:11},(_,i)=>{const a=i*2.4,r=.02*Math.sqrt(i)+.004;return pindah(gumpal(ac(.017,.024),i*3+1,.4,['#fffaf0','#fbf2e2'],3,45).applyMatrix4(new THREE.Matrix4().makeScale(1.1,.6,1)),Math.cos(a)*r,.009,Math.sin(a)*r)}),...irisan(6,0,0,.07,['#e24a1a','#c22a0c'],.012),...Array.from({length:14},()=>P(tabung(.0036,.0036,.004,8),'#6fb846',ac(-.06,.06),.021,ac(-.06,.06),ac(-.6,.6)))]),
  sate:satu(Array.from({length:9},(_,i)=>{const a=i*.7,r=i?.058:0;return[P(tabung(.021,.021,.013,8),'#f1f0de',Math.cos(a)*r,.006,Math.sin(a)*r,.1,a),P(tabung(.0216,.0216,.009,8),'#b9cf8e',Math.cos(a)*r,.006,Math.sin(a)*r,.1,a)]}).flat())};
// mangkok batu hitam untuk sundubu, menutupi mangkok biasa
const batu=satu([LP([[.03,-.002],[.06,-.002],[.07,.012],[.09,.03],[.108,.05],[.12,.073],[.127,.096],[.1265,.103],[.119,.1035],[.113,.094],[.103,.071],[.098,.066]],'#2b2826',48)]);
return{batu,geo,geoK,bahanItem,dasar,bahanGoreng,topping,buatMangkok,matBubur,buburPanci,kubah,matMinyak,matGelembung,matHidang,hidangan,uT,uP,uW,uAduk,satu,pindah,matPolos}})();
