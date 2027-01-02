/* Gedung, kios, dan perabot detail. Tekstur dan sebagian perabot dari Poly Haven (CC0), sisanya dibangun lewat kode.
   Dimuat sebelum dunia.js; fungsi di sini baru dipanggil dari sana. */
const ASETSIAP=[];
/* Mode grafis. 'ringan' untuk GPU bawaan laptop/HP: tanpa antialias, bayangan lebih kecil, keramaian dikurangi.
   Dipilih otomatis dari nama GPU, bisa diganti lewat menu (disimpan di localStorage). Harus tetap selama permainan
   karena mengubah lampu atau bayangan di tengah jalan memaksa semua shader dikompilasi ulang. */
const KUNCI_GRAFIS='juragan-grafis';
const RINGAN=(()=>{let p=null;try{p=localStorage.getItem(KUNCI_GRAFIS)}catch{}if(p==='ringan'||p==='tinggi')return p==='ringan';
  try{const g=document.createElement('canvas').getContext('webgl'),e=g.getExtension('WEBGL_debug_renderer_info'),n=g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER);g.getExtension('WEBGL_lose_context')?.loseContext();
    return /Intel(?!.*Arc)|Mali|Adreno|PowerVR|SwiftShader|Basic Render|llvmpipe|Radeon(\(TM\))? (Graphics|Vega|R[2-7] )/i.test(n)}catch{return false}})();
function gambarTeks(uri,srgb){const t=new THREE.Texture(),i=new Image();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=srgb?4:2;if(srgb)t.colorSpace=THREE.SRGBColorSpace;
  ASETSIAP.push(new Promise(ok=>{i.onload=()=>{t.image=i;t.needsUpdate=true;ok()};i.onerror=ok}));i.src=uri;return t}
const _tk={},teks=k=>_tk[k]??=[gambarTeks(TEKS[k][0],true),gambarTeks(TEKS[k][1],false)];
// Tekstur normal dikemas: R = x, G = kekasaran, B = y
const BACA_NORMAL=`vec3 tn=texture2D(normalMap,vNormalMapUv).xyz;vec2 nxy=(tn.xz*2.-1.)*normalScale;normal=normalize(tbn*vec3(nxy,sqrt(max(.0,1.-dot(nxy,nxy)))));`;
/* bahan foto: UV dihitung dari posisi dunia (ubin tidak pernah melar), kecuali uv:true */
function bahanFoto(k,{skala=.5,terang=1,kasar=1,normal=1,uv=false,kotor=0,...o}={}){
  const [d,n]=teks(k),m=B({map:d,normalMap:n,normalScale:new THREE.Vector2(normal,normal),roughness:kasar,vertexColors:true,...o}),L=kotor?teks('lumut')[0]:null;
  m.onBeforeCompile=s=>{if(L)s.uniforms.tL={value:L};s.uniforms.uF={value:new THREE.Vector3(skala,terang,kotor)};
    s.vertexShader='varying vec3 vWp;uniform vec3 uF;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vec4 wp=vec4(position,1.);vec3 wn=normal;
      #ifdef USE_INSTANCING
      wp=instanceMatrix*wp;wn=mat3(instanceMatrix)*wn;
      #endif
      vWp=(modelMatrix*wp).xyz;wn=mat3(modelMatrix)*wn;`+(uv?'':`{vec3 an=abs(wn);vec2 q=an.y>.7*(an.x+an.z)?vWp.xz*vec2(1.,-1.):an.x>an.z?vec2(-vWp.z*sign(wn.x),vWp.y):vec2(vWp.x*sign(wn.z),vWp.y);vMapUv=vNormalMapUv=q*uF.x;}`));
    s.fragmentShader='varying vec3 vWp;uniform vec3 uF;\n'+(L?'uniform sampler2D tL;\n':'')+s.fragmentShader.replace('#include <map_fragment>',`vec3 tx=texture2D(map,vMapUv).rgb;
      diffuseColor.rgb*=tx*uF.y;`+(L?`{vec3 lm=texture2D(tL,vMapUv*.37+.13).rgb;float l0=dot(lm,vec3(.333));float bw=smoothstep(1.6,.1,vWp.y),lu=texture2D(tL,vec2(vMapUv.x*.9,vMapUv.y*.06)).g;
        float k=clamp(uF.z*(.25+.9*bw+.75*smoothstep(.36,.12,lu)),0.,.85);diffuseColor.rgb*=mix(vec3(1.),lm*2.1,k);}`:`{float mk=texture2D(map,vMapUv*.13).g;diffuseColor.rgb*=.86+.28*smoothstep(.1,.6,mk);}`))
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(roughness*texture2D(normalMap,vNormalMapUv).g,.04,1.);').replace('#include <normal_fragment_maps>',BACA_NORMAL)};
  m.customProgramCacheKey=()=>['foto',uv,!!kotor].join();return m}

/* ---------- perabot hasil pindaian ---------- */
const _pb={};
function buka(s,T){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)}
function perabot(n,o={}){if(_pb[n])return _pb[n];const a=PERABOT[n],p=buka(a.P,Int16Array),P=new Float32Array(p.length);for(let i=0;i<p.length;i++)P[i]=p[i]/32767*a.sk;
  const N=new THREE.BufferAttribute(buka(a.N,Int8Array),3,true),U=new THREE.BufferAttribute(buka(a.U,Float32Array),2),A=new THREE.BufferAttribute(P,3),daun=o.daun;delete o.daun;
  const geo=a.I.map(i=>{const g=new THREE.BufferGeometry();g.setAttribute('position',A);g.setAttribute('normal',N);g.setAttribute('uv',U);g.setIndex(new THREE.BufferAttribute(buka(i,Uint16Array),1));return g});
  const d=gambarTeks(a.d,true),q=gambarTeks(a.n,false);d.flipY=q.flipY=false;const m=B({map:d,normalMap:q,roughness:1,side:THREE.DoubleSide,...o});
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','vec4 tx=texture2D(map,vMapUv);'+(daun?'if(max(tx.g,tx.r)<.022)discard;':'')+'diffuseColor*=tx;').replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(roughness*texture2D(normalMap,vNormalMapUv).g,.05,1.);').replace('#include <normal_fragment_maps>',BACA_NORMAL)};
  m.customProgramCacheKey=()=>'perabot'+!!daun;return _pb[n]={geo,mat:m}}
const _t4=(x,y,z,ry=0,s=1,rx=0)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,0)),typeof s==='number'?new THREE.Vector3(s,s,s):new THREE.Vector3(...s));
// L = [[x,y,z,ry,skala,warna]...]
function sebar(n,L,{lod=0,bayang=true,warna=false,bahan:o={}}={}){const p=perabot(n,o),m=new THREE.InstancedMesh(p.geo[Math.min(lod,p.geo.length-1)],p.mat,L.length);L.forEach((a,i)=>{m.setMatrixAt(i,_t4(a[0],a[1],a[2],a[3]||0,a[4]||1));if(warna)m.setColorAt(i,_c.set(a[5]||'#fff'))});m.castShadow=bayang;m.receiveShadow=true;m.computeBoundingSphere();adegan.add(m);return m}

// Tingkat detail: benda di dekat pemain memakai model rapat, sisanya model ringan. Disusun ulang saat pemain bergeser.
// Yang di belakang kamera dan jauh tidak ikut dikirim ke GPU. pandang = [x kamera, z kamera, arah x, arah z, cos setengah sudut pandang].
const DEKAT=[];let _dx=1e9,_dz=0,_dp=[0,0,0,0,-2];
function sebarDekat(rapat,ringan,L,jarak,bahan,warna){const buat=g=>{if(!g)return null;const m=new THREE.InstancedMesh(g,bahan,L.length);if(warna)m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(L.length*3),3);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.count=0;adegan.add(m);return m};DEKAT.push({a:buat(rapat),b:buat(ringan),L:L.map(l=>[l[0],l[2],_t4(l[0],l[1],l[2],l[3],l[4]||1),new THREE.Color(l[5]||'#fff')]),jarak,warna})}
function aturDekat(x,z,p=[x,z,0,0,-2]){if(Math.hypot(x-_dx,z-_dz)<1.5&&Math.hypot(p[0]-_dp[0],p[1]-_dp[1])<1.5&&p[2]*_dp[2]+p[3]*_dp[3]>(p[4]===-2&&_dp[4]===-2?-1:.989)&&Math.abs(p[4]-_dp[4])<.06)return;_dx=x;_dz=z;_dp=p;const [kx,kz,ax,az,ac]=p;for(const d of DEKAT){let i=0,j=0;for(const [X,Z,m,w] of d.L){const r=Math.hypot(X-x,Z-z),ux=X-kx,uz=Z-kz,u=Math.hypot(ux,uz);if(u>12&&ux*ax+uz*az<u*ac)continue;if(r<d.jarak){d.a.setMatrixAt(i,m);if(d.warna)d.a.setColorAt(i,w);i++}else if(d.b&&r<60){d.b.setMatrixAt(j,m);if(d.warna)d.b.setColorAt(j,w);j++}}
  for(const [m,n] of[[d.a,i],[d.b,j]])if(m){m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}}}

/* ---------- kaca dengan ruangan di baliknya (interior mapping) ---------- */
// warna titik: r = benih acak, g = lebar ruang / 8, b = tinggi ruang / 8
const uMalam={value:0},KACA=[];
const kDalam=()=>kanvas(1024,1024,(x)=>{
  const rak=(X,Y,isi)=>{x.save();x.translate(X,Y);x.beginPath();x.rect(0,0,512,512);x.clip();isi();x.restore()},kot=(a,b,c,d,f)=>{x.fillStyle=f;x.fillRect(a,b,c,d)};
  const botol=(a,y,w,h,f)=>{kot(a,y-h,w,h,f);kot(a+w*.3,y-h-6,w*.4,7,f);kot(a,y-h*.65,w,h*.35,`hsla(${ac(0,360)},50%,85%,.85)`);kot(a,y-h,w*.22,h,'#fff4')};
  // minimarket
  rak(0,0,()=>{kot(0,0,512,512,'#e9e4d8');for(let r=0;r<5;r++){const y=96+r*88;kot(0,y,512,9,'#b9b4aa');kot(0,y+9,512,12,'#0004');for(let a=4;a<508;){const w=ac(14,34);ac()<.5?botol(a,y,w*.8,ac(38,64),`hsl(${ac(0,360)},${ac(45,80)}%,${ac(35,60)}%)`):(kot(a,y-ac(34,62),w,64,`hsl(${ac(0,360)},${ac(40,75)}%,${ac(38,62)}%)`),kot(a+3,y-26,w-6,10,'#ffffffb0'));kot(a,y-3,w,5,'#fff');a+=w+2}kot(0,y+1,512,7,'#d5362b')}});
  // apotek
  rak(512,0,()=>{kot(0,0,512,512,'#f2f4f1');kot(0,0,512,46,'#1b8a5a');x.fillStyle='#fff';x.fillRect(236,8,40,30);x.fillStyle='#1b8a5a';x.fillRect(252,12,8,22);x.fillRect(245,19,22,8);for(let r=0;r<6;r++){const y=112+r*62;kot(14,y,484,6,'#c9cfcb');for(let a=18;a<492;){const w=ac(12,30),h=ac(20,46);kot(a,y-h,w,h,`hsl(${pl([200,150,20,350,220])},${ac(25,70)}%,${ac(62,90)}%)`);kot(a+2,y-h*.6,w-4,5,`hsl(${pl([210,160,0])},65%,45%)`);a+=w+1.5}}kot(0,430,512,82,'#dfe6e2');kot(0,428,512,8,'#fff')});
  // busana atau binatu
  rak(0,512,()=>{kot(0,0,512,512,'#d8cbb8');for(const y of[70,290]){kot(20,y,472,7,'#6d6f72');for(let a=26;a<480;a+=ac(15,24)){const h=ac(120,165),w=ac(22,34);x.fillStyle=`hsl(${ac(0,360)},${ac(12,48)}%,${ac(25,72)}%)`;x.beginPath();x.moveTo(a,y+16);x.lineTo(a+w/2,y+6);x.lineTo(a+w,y+16);x.lineTo(a+w+4,y+h);x.lineTo(a-3,y+h);x.fill();x.strokeStyle='#0003';x.stroke()}}kot(0,470,512,42,'#8d7355')});
  // kantor atau salon
  rak(512,512,()=>{kot(0,0,512,512,'#cfd3d0');for(let i=0;i<3;i++){kot(40+i*155,110,120,190,'#6b5a48');const g=x.createLinearGradient(0,110,120,300);g.addColorStop(0,'#eef4f6');g.addColorStop(1,'#93a6ad');x.fillStyle=g;x.fillRect(48+i*155,118,104,174);kot(30+i*155,330,140,12,'#7a5c3e');kot(70+i*155,360,60,90,'#26282b');botol(50+i*155,330,10,26,'#b45');botol(66+i*155,330,9,20,'#48a')}kot(0,480,512,32,'#8b8f8e')})});
let _kd;
function bahanDalam(toko){_kd??=tekstur(kDalam());const m=new THREE.MeshStandardMaterial({color:'#050607',roughness:.045,vertexColors:true});KACA.push(m);
  m.onBeforeCompile=s=>{s.uniforms.tD={value:_kd};s.uniforms.uMalam=uMalam;
    s.vertexShader='varying vec3 vWp,vWn;varying vec2 vU;varying vec3 vR;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;vWn=mat3(modelMatrix)*normal;vU=uv;vR=color;');
    s.fragmentShader='varying vec3 vWp,vWn;varying vec2 vU;varying vec3 vR;uniform sampler2D tD;uniform float uMalam;\nfloat hh(float a){return fract(sin(a*91.7)*4375.5);}\n'+s.fragmentShader.replace('#include <color_fragment>','').replace('#include <emissivemap_fragment>',`{
      vec3 V=normalize(vWp-cameraPosition),N=normalize(vWn),U=normalize(cross(vec3(0.,1.,0.),N));float W=vR.g*8.,H=vR.b*8.,D=${toko?'3.4':'3.'},sd=vR.r;
      vec3 o=vec3(vU.x*W,vU.y*H,0.),d=vec3(dot(V,U),V.y,-dot(V,N));d+=vec3(1e-4);vec3 b=vec3(d.x>0.?W:0.,d.y>0.?H:0.,D),t3=(b-o)/d;float t=min(t3.x,min(t3.y,t3.z));vec3 p=o+d*t,q=p/vec3(W,H,D),c;
      float lampu=step(.42,hh(sd*7.3)),dd=1.-q.z*.45;`+(toko?`
      vec2 sel=vec2(step(.5,hh(sd)),step(.5,hh(sd+.37)))*.5;
      if(t==t3.z)c=textureGrad(tD,(clamp(q.xy,.01,.99))*.5+sel,dFdx(vU)*.5,dFdy(vU)*.5).rgb;
      else if(t==t3.x)c=textureGrad(tD,vec2(clamp(q.z,.01,.99),clamp(q.y,.01,.99))*.5+vec2(sel.y,sel.x),dFdx(vU)*.5,dFdy(vU)*.5).rgb*.7;
      else if(d.y<0.){vec2 u=fract(p.xz*1.7);c=mix(vec3(.42,.38,.32),vec3(.30,.27,.23),step(.96,max(u.x,u.y)));}
      else{vec2 u=abs(fract(vec2(p.x/1.6,p.z/1.7))-.5);c=mix(vec3(.55),vec3(2.6,2.5,2.3),step(max(u.x*.9,u.y*2.6),.22));}
      // meja pajang di tengah ruangan
      float tm=(1.25-o.z)/d.z;vec3 pm=o+d*tm;if(tm<t&&pm.y<.95&&abs(pm.x-W*.5)<W*.3){c=mix(vec3(.5,.33,.2),vec3(.75,.7,.62),step(.88,pm.y));dd=.9;}
      totalEmissiveRadiance+=c*c*dd*mix(.75,1.05,uMalam);`:`
      vec3 dinding=mix(vec3(.62,.56,.46),vec3(.42,.5,.52),hh(sd+.7));c=dinding;if(t==t3.y)c=d.y>0.?vec3(.8):vec3(.25,.18,.12);if(t==t3.z){vec2 g=abs(q.xy-vec2(.3+.4*hh(sd+.2),.6));c=mix(c,vec3(.2,.16,.13),step(max(g.x*1.2,g.y),.17));}
      // gorden tepat di balik kaca
      vec3 pg=o+d*(.14/d.z);float gx=pg.x/W,bk=mix(.12,.52,hh(sd+.9)),lp=.72+.28*sin(gx*W*46.+sin(gx*W*9.)*1.5);vec3 gw=mix(vec3(.78,.7,.56),mix(vec3(.45,.2,.16),vec3(.25,.37,.42),hh(sd+.5)),step(.45,hh(sd+.3)));
      float ada=step(gx,bk)+step(1.-bk,gx);float tirai=min(ada,1.)*step(.25,hh(sd+.11));
      vec3 siang=mix(c*.10,gw*lp*.34,tirai),mlm=lampu*mix(c*vec3(1.35,1.02,.62)*dd,gw*lp*vec3(1.15,.8,.45),tirai);totalEmissiveRadiance+=mix(siang,mlm,uMalam);`)+`}`)
      .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor=vec3(.11);')};
  m.customProgramCacheKey=()=>'dalam'+toko;return m}

/* ---------- gedung ruko ---------- */
const MG={};
function siapkanBahan(){Object.assign(MG,{temb:M.tembok,
  dinding:bahanFoto('plester',{skala:.33,terang:2.1,kasar:1.05,kotor:.34}), beton:bahanFoto('plester',{skala:.5,terang:1.7,kasar:1.1,kotor:.7}),
  genteng:bahanFoto('genteng',{terang:1.15,uv:true}), rolling:bahanFoto('rolling',{skala:.55,terang:1.7,kasar:.85,metalness:.25}), keramik:bahanFoto('keramik',{skala:.8,terang:1.25,kasar:.55}),
  papan:bahanFoto('papan',{skala:.6,terang:1.15,kasar:.8}), seng:bahanFoto('seng',{skala:.6,terang:1.5,metalness:.5}),
  cat:B({vertexColors:true,roughness:.42,metalness:.15}), terpal:B({vertexColors:true,roughness:.82,side:THREE.DoubleSide}), baja:B({vertexColors:true,roughness:.24,metalness:.92}),
  batu:B({vertexColors:true,roughness:.16,metalness:0}), kaca:bahanDalam(false), etalase:bahanDalam(true)})}
const WARNARUKO=['#f3ead6','#efc9a0','#cfdccf','#f0dca4','#e2d3c6','#c5d6dc','#f1eee6','#e6b3a0','#d8dcc0'];
const petakKaca=(w,h,benih,x,y,z,ry=0)=>{const g=P(new THREE.PlaneGeometry(w,h),'#fff',x,y,z,0,ry,0);g.userData.w=new THREE.Color(benih,w/8,h/8);return g};
// Semua bagian dikumpulkan per wilayah kota supaya yang di belakang kamera tidak ikut digambar
class Wilayah{constructor(){this.b={}}
  tambah(k,g,M4){if(M4)g.applyMatrix4(M4);(this.b[k]??=[]).push(g)}
  jadikan(tanpaBayang=['kaca','etalase','cat','baja','batu','rolling']){for(const k in this.b){const m=mesh(this.b[k],MG[k],!tanpaBayang.includes(k)&&!(RINGAN&&(k==='kainK'||k==='licinK')));adegan.add(m)}this.b={}}}
const ACLUAR=[];let noPlat=0;
function terpal(w,y,z,maju,turun,w1,w2,kali=.42){ // kanopi kain bergaris dengan rumbai
  const L=[],n=Math.max(4,Math.round(w/kali)),s=w/n;const lk=t=>[z+maju*t,y-turun*(t*.55+t*t*.45)];
  for(let i=0;i<n;i++){const x=-w/2+(i+.5)*s,c=i%2?w1:w2;for(let k=0;k<3;k++){const [z0,y0]=lk(k/3),[z1,y1]=lk((k+1)/3),l=Math.hypot(z1-z0,y1-y0);L.push(P(new THREE.PlaneGeometry(s,l),c,x,(y0+y1)/2,(z0+z1)/2,-Math.PI/2+Math.atan2(y0-y1,z1-z0)))}
    const [ze,ye]=lk(1);L.push(P(new THREE.PlaneGeometry(s,.14),c,x,ye-.07,ze),P(new THREE.CircleGeometry(s/2,8,Math.PI,Math.PI),c,x,ye-.14,ze))}
  return L}
// sisi belakang hiasan fasad tidak pernah terlihat, jadi dibuang
function tanpaBelakang(g){const n=g.attributes.normal,a=g.index?g.index.array:null,m=a?a.length:n.count,ix=[];for(let i=0;i<m;i+=3){const p=a?a[i]:i,q=a?a[i+1]:i+1,r=a?a[i+2]:i+2;if(n.getZ(p)>-.9||n.getZ(q)>-.9)ix.push(p,q,r)}if(ix.length!==m)g.setIndex(ix);return g}
function rukoDetail(W,x,z,lw,ld,h,ry,opsi={}){
  const M4=_t4(x,0,z,ry),T=(k,g,utuh)=>W.tambah(k,k==='dinding'||utuh?g:tanpaBelakang(g),M4),zf=ld/2,nf=Math.round(h/3.5),kol=Math.max(2,Math.round(lw/3.7)),c=lw/kol,wr=pl(WARNARUKO),aks=pl(['#ffffff','#f4efe4','#8d8a84','#b9674a','#5f7d86']),gaya=pl([0,1,2,3]),benih=()=>ac(.02,.98);
  const pelana=nf===2&&ac()>.45,at=h+(pelana?0:.75);
  T('dinding',P(kotak(lw,at,ld),wr,0,at/2,0));T('batu',P(kotak(lw+.06,.42,ld+.06),pl(['#4a4540','#5b4a42','#3e4446']),0,.21,0));
  // kolom, balok lantai, bibir atap
  for(let i=0;i<=kol;i++)T('dinding',P(kotak(.32,at,.22),aks,-lw/2+i*c+(i===0?.16:i===kol?-.16:0),at/2,zf+.1));
  for(let f=1;f<nf;f++)T('dinding',P(kotak(lw,.3,.16),aks,0,f*3.5,zf+.08));
  if(pelana){const m=lw/2+.45,t=2.1,hy=ld/2+.5,l=Math.hypot(hy,t),sd=Math.atan2(t,hy);
    for(const s of[1,-1]){const g=new THREE.BoxGeometry(m*2,.12,l);ulangUV(g,m*2/2.6,l/2.6);T('genteng',P(g,'#fff',0,h+t/2+.02,s*hy/2,s*sd))}
    const sh=new THREE.Shape();sh.moveTo(-ld/2,0);sh.lineTo(ld/2,0);sh.lineTo(0,t*ld/(ld+1));sh.closePath();const e=new THREE.ExtrudeGeometry(sh,{depth:lw,bevelEnabled:false});e.rotateY(Math.PI/2);T('dinding',P(e,wr,-lw/2,h-.06,0));T('dinding',P(kotak(m*2,.2,.05),'#f4efe4',0,h-.02,hy));T('genteng',P(tabung(.11,.11,m*2,8),'#c8a090',0,h+t+.05,0,0,0,Math.PI/2))}
  else{T('beton',P(kotak(lw+.24,.14,ld+.24),'#fff',0,at+.05,0));const r=ac();
    if(r>.25){const X=ac(-lw/3,lw/3),Z=ac(-ld/4,ld/5),w=pl(['#e2751f','#e2751f','#2c67a8','#cfd4d6']),q=[[.001,0],[.62,0],[.66,.06]];for(let i=0;i<7;i++)q.push([.66,.1+i*.17],[.635,.16+i*.17]);q.push([.64,1.32],[.45,1.5],[.2,1.56],[.2,1.64],[.001,1.65]);
      T('cat',P(new THREE.LatheGeometry(q.map(a=>new THREE.Vector2(...a)),18),w,X,at+1.1,Z));for(const a of[-.5,.5])for(const b of[-.5,.5])T('baja',P(tabung(.035,.035,1.1,6),'#8b9092',X+a,at+.55,Z+b));T('baja',P(kotak(1.3,.05,1.3),'#8b9092',X,at+1.08,Z))}
    if(r<.6){const X=ac(-lw/2.6,lw/2.6);T('baja',P(tabung(.02,.02,2.6,5),'#9aa0a2',X,at+1.3,zf-1));for(let i=0;i<6;i++)T('baja',P(tabung(.007,.007,.9-i*.1,4),'#c5cacc',X,at+2.55,zf-1.4+i*.15,0,0,Math.PI/2));T('baja',P(tabung(.01,.01,1,4),'#c5cacc',X,at+2.55,zf-1,Math.PI/2))}
    if(r>.7)T('cat',P(new THREE.SphereGeometry(.45,14,6,0,6.3,0,1.05),'#d9dbd8',ac(-lw/3,lw/3),at+.55,zf-.6,1.9,0,0))}
  // lantai atas: jendela, balkon, teralis
  for(let f=1;f<nf;f++)for(let i=0;i<kol;i++){const X=-lw/2+(i+.5)*c,y=f*3.5,bal=(gaya===1&&f<3)||(gaya===2&&i%2===f%2),b=benih();
    if(bal){const w=Math.min(2.3,c-.7);T('kaca',petakKaca(w,2.2,b,X,y+1.3,zf+.03));bingkai(T,X,y+1.3,zf+.05,w,2.2,3,pl(['#e8e8e4','#4b3a2e']));
      T('beton',P(kotak(c-.35,.14,1.05),'#fff',X,y+.17,zf+.52));for(let k=0;k<=12;k++)T('cat',P(kotak(.022,.82,.022),'#23272a',X-(c-.5)/2+k*(c-.5)/12,y+.66,zf+.98));for(const yy of[.3,1.08])T('cat',P(kotak(c-.45,.045,.05),'#23272a',X,y+yy,zf+.98));for(const s of[-1,1])for(let k=0;k<4;k++)T('cat',P(kotak(.022,.82,.022),'#23272a',X+s*(c-.45)/2,y+.66,zf+.2+k*.24));for(const s of[-1,1])T('cat',P(kotak(.05,.045,.95),'#23272a',X+s*(c-.45)/2,y+1.08,zf+.5))}
    else{const w=Math.min(gaya===3?2.6:1.9,c-.9),t=gaya===3?1.25:1.55,yc=y+1.02+t/2;T('kaca',petakKaca(w,t,b,X,yc,zf+.03));bingkai(T,X,yc,zf+.05,w,t,gaya===3?4:2,gaya===0?'#f0efe9':'#50555a');
      T('beton',P(kotak(w+.36,.09,.42),'#fff',X,yc+t/2+.16,zf+.2),P(kotak(w+.24,.07,.2),'#fff',X,yc-t/2-.09,zf+.1));T('beton',P(kotak(w+.24,.07,.2),'#fff',X,yc-t/2-.09,zf+.1));
      if(gaya===0&&f===1)for(let k=0;k<=9;k++)T('cat',P(kotak(.018,t,.018),'#33383b',X-w/2+k*w/9,yc,zf+.17));
      if(ac()>.62){const [u,v]=[X+w/2+.02,y+.52];ACLUAR.push([M4.clone(),u-.3,v,zf+.24])}}
    }
  // sisi samping yang terlihat dari simpang jalan
  for(const [sd,jr,lb] of opsi.sisi||[])for(let f=1;f<nf;f++)for(const q of[-lb/3.4,lb/3.4,...(lb>9?[0]:[])]){const g=[],T2=(k,o)=>g.push([k,o]);T2('kaca',petakKaca(1.3,1.3,benih(),q,f*3.5+1.75,jr+.03));bingkai(T2,q,f*3.5+1.75,jr+.05,1.3,1.3,2,'#f0efe9');T2('beton',P(kotak(1.6,.08,.36),'#fff',q,f*3.5+2.55,jr+.16));if(ac()>.6)ACLUAR.push([M4.clone().multiply(_t4(0,0,0,sd)),q+.2,f*3.5+.45,jr+.24]);for(const [k,o] of g)T(k,o.applyMatrix4(_t4(0,0,0,sd)),1)}
  // pipa air hujan
  const px=(ac()>.5?1:-1)*(lw/2-.42);T('cat',P(tabung(.055,.055,at-.3,8),'#d8d5cc',px,at/2,zf+.27));for(let y=1;y<at;y+=1.7)T('cat',P(kotak(.16,.05,.1),'#a9a69e',px,y,zf+.24));
  // lantai dasar: etalase kaca atau pintu rolling
  const buka=ac()>.3;for(let i=0;i<kol;i++){const X=-lw/2+(i+.5)*c,w=c-.42,tp=buka?(ac()>.18?0:1):(ac()>.75?0:1),hh=2.62;
    T('baja',P(kotak(w+.06,.34,.3),'#a8adae',X,hh+.32,zf+.15));for(const s of[-1,1])T('baja',P(kotak(.07,hh+.1,.1),'#9aa0a2',X+s*w/2,hh/2+.1,zf+.1));
    if(tp){T('rolling',P(kotak(w,hh,.03),opsi.shutter||pl(['#ffffff','#b9d0dc','#cfd8c0','#e8cfa8']),X,hh/2+.14,zf+.06));T('baja',P(kotak(w,.1,.07),'#7c8284',X,.2,zf+.07),P(kotak(.3,.06,.08),'#2a2c2e',X,.62,zf+.09))}
    else{T('etalase',petakKaca(w,hh,benih(),X,hh/2+.15,zf+.03));const pt=i===(kol>>1)?1:0,k='#3a3d40';for(const s of[-1,1])T('cat',P(kotak(.06,hh,.07),k,X+s*(w/2-.05),hh/2+.15,zf+.06));T('cat',P(kotak(w,.07,.07),k,X,hh+.1,zf+.06),P(kotak(w,.12,.07),k,X,.2,zf+.06),P(kotak(w,.05,.06),k,X,2.16,zf+.06),P(kotak(.05,hh,.06),k,X,hh/2+.15,zf+.06));T('cat',P(kotak(w,.05,.06),k,X,2.16,zf+.06));T('cat',P(kotak(.05,2,.06),k,X,1.15,zf+.06));T('cat',P(kotak(w,.12,.07),k,X,.2,zf+.06));
      if(pt)for(const s of[-1,1])T('baja',P(tabung(.016,.016,.5,6),'#d5dadc',X+s*.09,1.15,zf+.13));else if(ac()>.5)T('cat',P(kotak(w*.8,.16,.02),pl(['#d5362b','#1b7a4b','#1b5fa8','#e2a62e']),X,1.92,zf+.05))}
    T('batu',P(kotak(c,.1,.75),'#8d867c',X,.05,zf+.3))}
  // kanopi, papan nama kotak
  if(ac()>.3)for(const g of terpal(lw-.5,3.02,zf+.18,1.45,.5,...pl([['#f4efe2','#b3392b'],['#f4efe2','#2e6d5b'],['#f4efe2','#30557d'],['#c98a2b','#c98a2b'],['#2e6d5b','#2e6d5b']])))T('terpal',g);
  else{T('seng',P(kotak(lw-.4,.04,1.4),'#dfe6e8',0,3.05,zf+.85,.14));for(const s of[-1,0,1])T('baja',P(kotak(.05,.05,1.4),'#777c7e',s*(lw/2-.5),3,zf+.85,.14))}
  return{M4,zf}}
function bingkai(T,X,Y,Z,w,h,n,warna){T('cat',P(kotak(w+.1,.07,.09),warna,X,Y+h/2,Z));T('cat',P(kotak(w+.1,.07,.09),warna,X,Y-h/2,Z));for(let i=0;i<=n;i++)T('cat',P(kotak(i===0||i===n?.07:.045,h,i%2?.07:.09),warna,X-w/2+i*w/n,Y,Z))}

/* ---------- tiang listrik dan kabel ---------- */
function kabelListrik(L,W){for(const [x,z] of L){W.tambah('beton',P(tabung(.1,.16,8.4,10),'#cfccc4',x,4.2,z));W.tambah('baja',P(kotak(L.dir?.1:1.7,.09,L.dir?1.7:.1),'#7f8587',x,7.9,z));W.tambah('baja',P(kotak(L.dir?.1:1.2,.08,L.dir?1.2:.1),'#7f8587',x,7.3,z));for(const s of[-.75,-.35,.35,.75])W.tambah('batu',P(tabung(.035,.05,.13,8),'#6b3b26',x+(L.dir?0:s),8.02,z+(L.dir?s:0)))}
  for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i];for(const [s,y,k] of[[-.75,8.07,.5],[-.35,8.07,.55],[.35,8.07,.52],[.75,8.07,.6],[0,7.2,.75],[.12,7.1,.95],[-.1,6.95,.8]]){const p=[];for(let q=0;q<=8;q++){const t=q/8;p.push(new THREE.Vector3(campur(a[0],b[0],t)+(L.dir?0:s),y-k*4*t*(1-t),campur(a[1],b[1],t)+(L.dir?s:0)))}W.tambah('cat',P(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),8,y>8?.012:.02,4),'#1b1c1e'))}}}

/* ---------- meja food court ---------- */
const putar=(a,n=18)=>new THREE.LatheGeometry(a.map(p=>new THREE.Vector2(...p)),n);
function botolSaus(w,t,x,z,y=.775){return[P(putar([[.001,0],[.03,0],[.032,.01],[.032,.085],[.026,.105],[.014,.118],[.014,.13],[.001,.13]],9),w,x,y,z),P(putar([[.015,.128],[.015,.142],[.006,.15],[.003,.185],[.001,.186]],6),t,x,y,z),P(tabung(.0326,.0326,.04,14,true),'#f3ead2',x,y+.045,z)]}
function mejaDetail(){const kayu=[P(tabung(.55,.55,.028,40),'#fff',0,.757,0)],besi=[P(putar([[.552,-.016],[.562,-.01],[.562,.01],[.552,.016]],40),'#c9ced0',0,.757,0),P(tabung(.035,.035,.66,14),'#d2d6d8',0,.4,0),P(putar([[.035,0],[.07,-.02],[.09,-.05]],16),'#3a3d40',0,.12,0),P(tabung(.16,.16,.02,16),'#3a3d40',0,.732,0)],licin=[];
  for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;besi.push(P(kapsul(.026,.3,8).rotateX(Math.PI/2+.1),'#33363a',Math.sin(a)*.18,.06,Math.cos(a)*.18,0,a,0,1.2,.8,1),P(tabung(.028,.032,.02,10),'#1d1f21',Math.sin(a)*.34,.012,Math.cos(a)*.34))}
  licin.push(...botolSaus('#c22318','#f2efe8',.12,.03),...botolSaus('#2c1510','#c22318',.045,.1),...botolSaus('#e07a1c','#f2efe8',.15,-.055));
  licin.push(P(kotak(.13,.075,.1),'#e9e6de',-.1,.812,.08,0,.3),P(kotak(.055,.05,.004),'#ffffff',-.1,.862,.08,.2,.3),P(kotak(.1301,.02,.1001),'#1d8c90',-.1,.8,.08,0,.3));
  besi.push(P(putar([[.001,0],[.04,0],[.046,.1],[.044,.1],[.038,.006]],16),'#c9ced0',-.1,.772,-.07));for(let i=0;i<6;i++){const a=i*1.05;besi.push(P(tabung(.0025,.0035,.13,5),'#dfe3e5',-.1+Math.sin(a)*.026,.86,-.07+Math.cos(a)*.026,Math.cos(a)*.18,0,-Math.sin(a)*.18),P(bola(.011,5),'#dfe3e5',-.1+Math.sin(a)*.038,.928,-.07+Math.cos(a)*.038,0,a,0,1,1.5,.35))}
  return{kayu,besi:besi.slice(0,12),licin:[...licin,...besi.slice(12)]}}

/* ---------- kios ---------- */
function papanMenu(judul,L,bg,fg){return tekstur(kanvas(512,320,(x,w,h)=>{x.fillStyle='#1d1a17';x.fillRect(0,0,w,h);x.fillStyle=bg;x.fillRect(0,0,w,58);x.fillStyle=fg;x.textBaseline='middle';x.font='34px "Lilita One","Arial Black",sans-serif';x.fillText(judul,20,31);x.font='700 23px Figtree,Arial,sans-serif';
  L.forEach(([n,r],i)=>{const y=88+i*38;x.fillStyle='#f6efdd';x.textAlign='left';x.fillText(n,22,y);x.fillStyle='#ffc928';x.textAlign='right';x.fillText(r,w-22,y);x.strokeStyle='#fff3';x.setLineDash([2,5]);x.beginPath();x.moveTo(30+x.measureText(n).width+180>w?w-130:240,y+6);x.lineTo(w-90,y+6);x.stroke()});x.textAlign='left'}))}
const ISIMENU={'Soto Lamongan':[['Soto ayam','12.000'],['Soto daging','16.000'],['Soto babat','15.000'],['Nasi putih','4.000'],['Telur asin','5.000'],['Kerupuk','2.000']],'Ayam Geprek Juara':[['Ayam geprek','14.000'],['Geprek keju','18.000'],['Geprek mozza','22.000'],['Paket nasi + teh','19.000'],['Tahu tempe','6.000'],['Extra sambal','2.000']],'Mie Ayam Pakde':[['Mie ayam','11.000'],['Mie ayam bakso','15.000'],['Mie yamin','13.000'],['Pangsit goreng','7.000'],['Bakso urat','14.000'],['Ceker','5.000']],
 'Nasi Padang Uda':[['Nasi rendang','15.000'],['Nasi ayam pop','16.000'],['Nasi gulai ikan','18.000'],['Dendeng balado','19.000'],['Perkedel','4.000'],['Sayur nangka','5.000']],'Es Teh & Jus':[['Es teh','5.000'],['Es jeruk','8.000'],['Jus alpukat','13.000'],['Jus mangga','12.000'],['Es campur','14.000'],['Air mineral','4.000']],'Toko Sembako':[['Tempe','800'],['Tahu','1.000'],['Pisang','1.200'],['Tepung terigu','12.000'],['Minyak goreng','18.000'],['Beras 5 kg','74.000']],'Kopi Susu Senja':[['Kopi susu','10.000'],['Kopi tubruk','6.000'],['Americano','14.000'],['Cappuccino','18.000'],['Cokelat','15.000'],['Roti bakar','12.000']]};
/* Lapak yang bisa dibeli pemain. Kiri (x<0) tempat memarkir gerobak, kanan meja karyawan. */
function lapakDetail(W,d){const {x,z,yaw}=d.lp;
  const M4=_t4(x,.03,z,yaw),T=(k,...L)=>{for(const g of L)W.tambah(k,g,M4)},[mr,kn]=d.warna,tl=d.id==='gorengan'?'#0c7a80':d.badan;
  T('keramik',P(kotak(5.62,2.6,.05),'#ffffff',0,1.3,-1.6),P(kotak(2.62,.62,.03),'#ffffff',1.46,.62,1.05));
  for(const s of[-1,1])T('temb',P(kotak(.14,3.5,2.74),'#efe7d6',s*2.86,1.75,-.28));T('temb',P(kotak(5.86,.14,2.74),'#efe7d6',0,2.76,-.28),P(kotak(5.86,3.5,.05),'#efe7d6',0,1.75,-1.66));
  T('cat',P(kotak(.1,1,2.5),tl,.08,.5,-.3),P(kotak(2.7,1,.62),tl,1.47,.5,.72),P(kotak(2.72,.055,.72),kn,1.47,.97,.73));
  T('batu',P(kotak(2.82,.055,.86),'#2b2724',1.45,1.035,.71));T('baja',P(kotak(2.84,.02,.02),'#c9ced0',1.45,1.035,1.15));
  T('baja',P(kotak(2.6,.04,.5),'#c5cacc',1.48,.9,-1.33),P(kotak(2.6,.82,.03),'#a3a9ab',1.48,.46,-1.11));
  for(const y of[1.52,2]){T('papan',P(kotak(5.4,.035,.3),'#d8b48a',0,y,-1.42));for(const X of[-2.4,-.8,.8,2.4])T('cat',P(kotak(.03,.16,.24),'#23272a',X,y-.09,-1.44));
    for(let i=0;i<14;i++){const X=-2.5+i*.38+(i*7%5)*.012;if((i+(y>1.9?1:0))%3)T('licinK',P(tabung(.055,.05,.14,14),[mr,'#e2a62e','#3f7d4a','#e9e2d0'][i%4],X,y+.088,-1.42),P(tabung(.0565,.0565,.012,14),'#c9ced0',X,y+.16,-1.42));else T('licinK',P(kotak(.13,.18,.08),['#e9b84a','#f0e6d0'][i%2],X,y+.11,-1.42,0,.1),P(kotak(.131,.05,.081),mr,X,y+.12,-1.42,0,.1))}}
  for(const g of terpal(5.7,2.86,1.1,.8,.34,'#f6f1e4',mr,.38))T('terpal',g);
  T('cat',P(kotak(5.86,1.28,.2),'#26221f',0,3.4,1.02));for(const y of[2.77,4.03])T('cat',P(kotak(5.9,.05,.26),mr,0,y,1.04));
  for(let i=0;i<4;i++){const X=-2.1+i*1.4;T('cat',P(tabung(.012,.012,.4,6),'#1b1c1e',X,4.14,1.25,1.2),P(tabung(.03,.075,.12,12),'#1b1c1e',X,4.12,1.48,.6))}
  for(let i=0;i<3;i++)T('nyala',P(kotak(1.2,.03,.09),'#fff',-1.8+i*1.8,2.66,.1))}
function kiosDetail(W,n,sub,bg,fg,x,z,yaw){
  const M4=_t4(x,.03,z,yaw),T=(k,...L)=>{for(const g of L)W.tambah(k,g,M4)},minum=/Es|Kopi/.test(n),sembako=/Sembako/.test(n);
  // rangka dan dinding
  T('keramik',P(kotak(5.62,2.6,.05),'#ffffff',0,1.3,-.93),P(kotak(5.2,.62,.03),'#ffffff',0,.62,1.262));
  for(const s of[-1,1])T('temb',P(kotak(.14,3.5,1.95),'#efe7d6',s*2.86,1.75,0));T('temb',P(kotak(5.86,.14,2),'#efe7d6',0,2.72,-.02));
  T('cat',P(kotak(5.6,1,.62),bg,0,.5,.92),P(kotak(5.62,.1,.72),'#26282a',0,.05,.93),P(kotak(5.62,.055,.72),bg,0,.97,.93));
  T('batu',P(kotak(5.8,.055,.9),'#2b2724',0,1.035,.9));T('baja',P(kotak(5.82,.02,.02),'#c9ced0',0,1.035,1.36));
  // meja belakang, rak, isi rak
  T('baja',P(kotak(5.4,.04,.5),'#c5cacc',0,.9,-.66),P(kotak(5.4,.82,.03),'#a3a9ab',0,.46,-.44));
  for(const y of[1.52,2]){T('papan',P(kotak(5.4,.035,.3),'#d8b48a',0,y,-.76));for(const X of[-2.4,-.8,.8,2.4])T('cat',P(kotak(.03,.16,.24),'#23272a',X,y-.09,-.78))
    for(let i=0;i<20;i++){if(y>1.9&&i>6&&i<14)continue;const X=-2.55+i*.268+ac(-.03,.03),r=ac();if(r<.42)T('licinK',P(putar([[.001,0],[.045,0],[.047,.01],[.047,.13],[.03,.16],[.016,.18],[.016,.215]],7),pl(['#6b2a1a','#2f5a33','#c98a1e','#7a3b1a','#d8d2c0','#1f2c3a']),X,y+.018,-.76),P(tabung(.018,.018,.022,8),pl(['#c22318','#e8b23a','#f2efe8']),X,y+.243,-.76),P(tabung(.0476,.0476,.06,10,true),pl(['#f3ead2','#e0b23a','#d5533a']),X,y+.09,-.76));
      else if(r<.75)T('licinK',P(tabung(.05,.05,.12,14),pl(['#c33f28','#e2a62e','#3f7d4a','#2f6fb5','#e9e2d0']),X,y+.078,-.76),P(tabung(.0515,.0515,.008,14),'#c9ced0',X,y+.138,-.76),P(tabung(.0505,.0505,.05,14,true),'#f6f1e4',X,y+.075,-.76));
      else T('licinK',P(kotak(.1,.17,.07),pl(['#e9b84a','#d5533a','#6ba045','#f0e6d0']),X,y+.105,-.76,0,ac(-.15,.15)),P(kotak(.101,.05,.071),'#f7f3ea',X,y+.12,-.76))}}
  // kompor dan panci, atau mesin minuman
  if(minum){T('baja',P(kotak(.62,.42,.42),'#b9bfc1',-1.7,1.13,-.68),P(tabung(.03,.03,.1,10),'#33363a',-1.82,.99,-.44),P(tabung(.03,.03,.1,10),'#33363a',-1.58,.99,-.44),P(tabung(.015,.015,.2,8),'#e4e8ea',-1.35,1.1,-.46,.2));T('cat',P(kotak(.5,.1,.02),'#1b1c1e',-1.7,1.26,-.46));for(let i=0;i<3;i++)T('kacaK',P(putar([[.001,0],[.09,0],[.11,.3],[.1,.3],[.085,.01]],16),'#fff',-.7+i*.36,.92,-.66));for(let i=0;i<3;i++)T('licinK',P(tabung(.096,.086,.22,16),['#e8932a','#b8d06a','#d8483a'][i],-.7+i*.36,1.04,-.66),P(tabung(.114,.114,.02,16),'#23272a',-.7+i*.36,1.23,-.66))}
  else if(!sembako){for(const [X,r,t] of[[-1.7,.2,.3],[-1.05,.17,.22]]){T('cat',P(kotak(.5,.07,.42),'#23272a',X,.955,-.66));T('baja',P(putar([[.001,.01],[r*.96,0],[r,.02],[r,t],[r+.012,t+.004],[r-.01,t]],24),'#ccd2d4',X,1,-.66),P(putar([[r+.01,t],[r*.8,t+.045],[r*.25,t+.07],[.001,t+.072]],24),'#dfe3e5',X,1,-.66),P(bola(.022,10),'#1b1c1e',X,1.09+t,-.66),P(cincin(.035,.008,12),'#aeb4b6',X+r+.03,1+t*.75,-.66),P(cincin(.035,.008,12),'#aeb4b6',X-r-.03,1+t*.75,-.66))}
    T('licinK',P(putar([[.001,0],[.15,0],[.17,.04],[.17,.2],[.15,.25],[.05,.275],[.001,.28]],22),'#f0ede6',.1,.925,-.66),P(kotak(.09,.06,.02),'#c22318',.1,1.0,-.485));for(let i=0;i<9;i++)T('licinK',P(putar([[.001,0],[.06,0],[.11,.018],[.108,.022],[.001,.008]],18),'#f6f3ec',.75,.925+i*.014,-.66),P(putar([[.001,0],[.045,0],[.085,.05],[.081,.05],[.001,.008]],18),i%2?'#d8402c':'#f3efe5',1.1,.925+i*.018,-.66))}
  // etalase kaca di atas meja, baki, kasir
  if(!sembako){for(const X of[-2.45,1.4])for(const zz of[.72,1.24])T('baja',P(tabung(.012,.012,.42,8),'#d5dadc',X,1.27,zz));T('kacaK',P(kotak(3.86,.36,.008),'#fff',-.525,1.28,1.25,-.06),P(kotak(3.86,.008,.54),'#fff',-.525,1.48,.98));T('baja',P(kotak(3.9,.016,.016),'#d5dadc',-.525,1.48,1.245),P(kotak(3.9,.016,.016),'#d5dadc',-.525,1.48,.71));for(let i=0;i<6;i++)T('baja',P(kotak(.54,.014,.4),'#b9bfc1',-2.1+i*.62,1.07,.95),P(kotak(.56,.02,.012),'#dfe3e5',-2.1+i*.62,1.078,1.15),P(kotak(.56,.02,.012),'#dfe3e5',-2.1+i*.62,1.078,.75))}
  else{for(let i=0;i<5;i++){T('papan',P(kotak(.56,.12,.44),'#c99a68',-2.1+i*.66,1.12,.92));const w=['#efe3c0','#e6b23c','#f4f0e6','#c9813a','#7fae45'][i];for(let k=0;k<16;k++)T('kainK',P(i===1?kapsul(.022,.1,7):i===4?bola(.035,8):i===0||i===2?kotak(.075,.05,.075):bola(.03,7),w,-2.1+i*.66+ac(-.2,.2),1.19+ac(0,.05),.92+ac(-.15,.15),ac(-.4,.4),ac(0,3),i===1?1.4:ac(-.3,.3)))}}
  T('cat',P(kotak(.34,.03,.26),'#23272a',2.2,1.08,.84),P(kotak(.03,.16,.03),'#23272a',2.2,1.16,.82),P(kotak(.36,.25,.022),'#191b1d',2.2,1.33,.84,-.28,0,0));T('layar',P(new THREE.PlaneGeometry(.32,.21),'#fff',2.2,1.334,.827,.28,Math.PI,0));T('licinK',P(putar([[.001,0],[.05,0],[.055,.12],[.045,.14]],14),'#d9ecec',1.75,1.063,1.05),P(kotak(.12,.09,.09),'#f2efe8',1.78,1.11,.78));
  // kanopi, papan nama kotak, lampu sorot
  for(const g of terpal(5.7,2.86,.95,.85,.34,'#f6f1e4',bg,.38))T('terpal',g);
  T('cat',P(kotak(5.86,1.28,.2),'#26221f',0,3.36,.92));for(const y of[2.73,3.99])T('cat',P(kotak(5.9,.05,.26),bg,0,y,.94));
  for(let i=0;i<4;i++){const X=-2.1+i*1.4;T('cat',P(tabung(.012,.012,.4,6),'#1b1c1e',X,4.1,1.15,1.2),P(tabung(.03,.075,.12,12),'#1b1c1e',X,4.08,1.38,.6))}
  for(let i=0;i<3;i++)T('nyala',P(kotak(1.2,.03,.09),'#fff',-1.8+i*1.8,2.62,.2));
  const s=new THREE.Mesh(new THREE.PlaneGeometry(5.6,1.15),matPapan(papanNama(n,bg,fg,640,132,sub)));s.position.set(0,3.36,1.025);const mn=new THREE.Mesh(new THREE.PlaneGeometry(1.66,1.02),matPapan(papanMenu('Daftar menu',ISIMENU[n],bg,fg)));mn.position.set(0,2.17,-.6);mn.material.emissiveIntensity=.3;
  const g=new THREE.Group();g.position.set(x,.03,z);g.rotation.y=yaw;g.add(s,mn);adegan.add(g)}
