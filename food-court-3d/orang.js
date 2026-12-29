/* Tokoh manusia: mesh, kulit, dan baju dari MakeHuman (CC0), diolah oleh alat/bake_orang.py. */
const MATA_KAMERA=new THREE.Vector3();
const _w={}; // geometri dan tekstur per jenis tokoh, dipakai bersama
function urai(s,T){const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new T(a.buffer)}
async function muatOrang(maju,kecil){const N=Object.keys(ORANG);let n=0;for(const k of N){const d=ORANG[k];
  const at=(a,i,nm)=>new THREE.BufferAttribute(a,i,nm),P=Float32Array.from(urai(d.P,Int16Array),v=>v/15000),A={position:at(P,3),normal:at(urai(d.N,Int8Array),3,true),uv:at(urai(d.U,Uint16Array),2,true),skinIndex:at(urai(d.I,Uint8Array),4),skinWeight:at(urai(d.W,Uint8Array),4,true),aReg:at(urai(d.R,Uint8Array),1)},F=urai(d.F,Uint16Array);
  const geo=(o,l)=>{const g=new THREE.BufferGeometry();for(const q in A)g.setAttribute(q,A[q]);g.setIndex(at(F.slice(o,o+l),1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.9,0),1.4);return g};
  const gambar=async(u,srgb)=>{const im=new Image();im.src=u;await im.decode();let s=im;if(kecil){s=document.createElement('canvas');s.width=s.height=srgb?1024:512;s.getContext('2d').drawImage(im,0,0,s.width,s.height)}const t=new THREE.Texture(s);t.anisotropy=4;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t};
  const [map,nor]=await Promise.all([gambar(d.tex,true),gambar(d.nor,false)]);
  _w[k]={jenis:k,d,map,nor,padat:d.L.map(l=>geo(l[0],l[1])),tembus:d.L.map(l=>geo(l[2],l[3]))};ORANG[k]=0;maju?.(++n/N.length);await new Promise(r=>setTimeout(r))}}
// daerah: kulit, baju, celana, sepatu, mata, rambut, kain, kain2
const KASAR=[.52,.88,.9,.55,.12,.42,.86,.88];
function bahanOrang(w,warna,tembus){
  const m=new THREE.MeshStandardMaterial({map:w.map,normalMap:w.nor,normalScale:new THREE.Vector2(.9,.9),side:tembus?THREE.DoubleSide:THREE.FrontSide,alphaTest:tembus?.15:0,alphaToCoverage:tembus&&!RINGAN});
  if(!tembus)m.side=THREE.DoubleSide;
  m.onBeforeCompile=s=>{s.uniforms.uW={value:warna};s.uniforms.uK={value:KASAR};
    s.vertexShader='attribute float aReg;uniform vec3 uW[8];uniform float uK[8];varying vec3 vW;varying float vK,vS;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nint rg=int(aReg+.5);vW=uW[rg];vK=uK[rg];vS=rg==0?1.:0.;');
    s.fragmentShader='varying vec3 vW;varying float vK,vS;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=vW;').replace('#include <roughnessmap_fragment>',tembus?'float roughnessFactor=max(vK,.8);':'float roughnessFactor=vK;').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n'+(tembus?'material.specularColor*=.3;material.specularF90=.12;':'material.specularF90=.6;'))
      // cahaya yang menembus kulit: bagian redup dibuat lebih hangat
      .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nfloat sg=clamp(dot(normal,normalize(vViewPosition)),0.,1.);reflectedLight.indirectDiffuse*=mix(vec3(1.),vec3(1.22,1.,.92)+vec3(.25,.06,.03)*(1.-sg),vS);')};
  m.customProgramCacheKey=()=>'orang'+tembus;(typeof bahan!=='undefined')&&bahan.push(m);return m}
const _x=new THREE.Vector3(1,0,0),_bwh=new THREE.Vector3(),_u=new THREE.Vector3(),_a1=new THREE.Quaternion(),_a2=new THREE.Quaternion(),_a3=new THREE.Quaternion(),_a4=new THREE.Quaternion();
function buatOrang(o){
  const w=_w[o.jenis],d=w.d,g=new THREE.Group(),B={},pos={},L=[];
  for(const [n,ind,p] of d.tulang){const b=new THREE.Bone();pos[n]=new THREE.Vector3(...p);b.position.copy(pos[n]);if(ind){b.position.sub(pos[ind]);B[ind].add(b)}else g.add(b);B[n]=b;L.push(b)}
  const sk=new THREE.Skeleton(L,d.tulang.map(t=>new THREE.Matrix4().makeTranslation(-t[2][0],-t[2][1],-t[2][2])));
  const c=(v,z='#fff')=>new THREE.Color(v||z),warna=[c(o.kulit,'#d8bf9f'),c(o.baju),c(o.celana),c(o.sepatu),c('#fff'),c(o.rambut,'#4a3b31'),c(o.kain),c(o.kain2)];
  const buat=(gm,t)=>{const m=new THREE.SkinnedMesh(gm[0],bahanOrang(w,warna,t));m.bind(sk,new THREE.Matrix4());m.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.9,0),1.4);m.castShadow=m.receiveShadow=true;g.add(m);return m};
  const R={};for(const s of['a','b']){const t=s==='a'?1:-1,q=(a,b,x,z)=>new THREE.Quaternion().setFromUnitVectors(_u.copy(pos[b]).sub(pos[a]).normalize(),_bwh.set(t*x,-1,z).normalize());R['la'+s]=q('la'+s,'sa'+s,.13,0);R['sa'+s]=q('sa'+s,'tangan'+s,.1,.02);R['ta'+s]=q('tangan'+s,'j1'+s,.02,.04);R['jr'+s]=new THREE.Vector3(...d.sumbu[s]).normalize()}
  g.userData={warna,B,pos,R,badan:buat(w.padat,false),bulu:buat(w.tembus,true),w,lod:0,fase:Math.random()*6,s:{},kedip:Math.random()*4,tx:0,ty:0,tengok:null,bicara:0,tinggiHip:pos.pinggul.y,paha:pos.paa.y-pos.baa.y,betis:pos.baa.y-pos.kakia.y,mata:pos.kakia.y};
  return g;
}
// Pegangan di tangan kanan: sumbu -y mengarah ke bawah saat lengan turun
function pegangan(o){const h=new THREE.Group();h.quaternion.copy(o.userData.R.tab).invert();o.userData.B.tanganb.add(h);return h}
function pose(o,jenis,laju,dt){
  const U=o.userData,{B,R,s}=U;let f=U.fase+=dt*(laju>3?laju*1.950:laju*4.1);
  const jr=MATA_KAMERA.distanceTo(o.getWorldPosition(_u)),lod=jr<(RINGAN?3:5.5)?0:jr<(RINGAN?11:17)?1:2;if(lod!==U.lod){U.lod=lod;U.badan.geometry=U.w.padat[lod];U.bulu.geometry=U.w.tembus[lod];U.bulu.castShadow=lod<2&&!RINGAN}
  const T={la:0,lb:0,sa:-.22,sb:-.22,aa:0,ab:0,pa:0,pb:0,ba:.04,bb:.04,xa:-.085,xb:-.085,tw:1.250,cx:0,dd:0,pt:0,jr:.35,y:0};let tetap=true;
  if(jenis==='jalan'&&laju>.1){const a=Math.min(.9,.27+laju*.115),n=Math.sin(f),k=Math.cos(f),lari=laju>3;T.pa=-n*a-a*.12;T.pb=n*a-a*.12;T.ba=.08+Math.max(0,k+.15)*a*(lari?1.9:1.550);T.bb=.08+Math.max(0,-k+.15)*a*(lari?1.9:1.550);T.la=n*a*.85;T.lb=-n*a*.85;T.sa=lari?-1.5:-.3-Math.max(0,-n)*.3;T.sb=lari?-1.5:-.3-Math.max(0,n)*.3;T.cx=lari?.17:.035;T.pt=n*(lari?.16:.085);T.jr=lari?1:.45}
  else if(jenis==='duduk'){T.pa=T.pb=-1.480;T.ba=T.bb=1.5;T.la=T.lb=-.62;T.sa=T.sb=-.62;T.y=.585;T.xa=T.xb=0;T.cx=-.05;tetap=false}
  else if(jenis==='sopir'){T.pa=T.pb=-1.42;T.ba=T.bb=1.2;T.la=T.lb=-.78;T.sa=T.sb=-.62;T.aa=T.ab=-.04;T.y=.585;T.xa=T.xb=0;T.jr=1.1;tetap=false}
  else if(jenis==='makan'){T.pa=T.pb=-1.480;T.ba=T.bb=1.5;f=U.fase+=dt*1.7;const n=Math.max(0,Math.sin(f));T.la=-.75-n*.42;T.sa=-1.0-n*.95;T.lb=-.62;T.sb=-.85;T.y=.585;T.cx=.08;T.xa=T.xb=0;T.jr=.8;tetap=false}
  else if(jenis==='motor'){T.pa=T.pb=-1.180;T.ba=T.bb=1.330;T.la=T.lb=-.98;T.sa=T.sb=-.42;T.aa=T.ab=.16;T.y=.905;T.cx=.1;T.jr=1.150;T.tw=2.700;T.xa=T.xb=.05;tetap=false}
  // jongkok: tinggi pinggul mengikuti tekukan kaki, jadi telapak tetap menapak
  else if(jenis==='jongkok'){T.pa=T.pb=-1.95;T.ba=T.bb=2.2;T.xa=T.xb=-.2;U.fase+=dt*1.2;const n=Math.sin(U.fase*.6);T.la=-.95-Math.max(0,n)*.25;T.lb=-.85;T.sa=-.45-Math.max(0,n)*.2;T.sb=-.5;T.cx=.3;T.jr=.6}
  else if(jenis==='kayuh'){f=U.fase+=dt*laju*1.2;const n=Math.sin(f),k=Math.cos(f);T.pa=-.95-n*.32;T.pb=-.95+n*.32;T.ba=1.15+k*.32;T.bb=1.15-k*.32;T.la=T.lb=-.72;T.sa=T.sb=-.3;T.aa=T.ab=.2;T.y=1.04;T.cx=.22;T.jr=1.15;T.tw=2.7;T.xa=T.xb=0;tetap=false}
  else if(jenis==='dorong'){const n=Math.sin(f),k=Math.cos(f),a=Math.min(.42,laju*.28);T.pa=-n*a-.1;T.pb=n*a-.1;T.ba=.1+Math.max(0,k)*a*1.5;T.bb=.1+Math.max(0,-k)*a*1.5;T.la=T.lb=-.86;T.sa=T.sb=-.5;T.cx=.15;T.jr=1.150;T.tw=2.700;T.aa=T.ab=.12}
  else if(jenis==='lompat'){T.pa=-.75;T.pb=.1;T.ba=1.1;T.bb=.8;T.la=T.lb=-.5;T.sa=T.sb=-.7;T.aa=T.ab=.3}
  else{U.fase+=dt*1.5;const n=Math.sin(f*.5);T.la=n*.03;T.lb=-n*.03;T.pt=n*.02;T.dd=n*.012;if(jenis==='pegang'){T.lb=-.5+n*.04;T.sb=-1.2;T.jr=1}}
  const q=1-Math.exp(-dt*13);for(const n in T)s[n]=s[n]===undefined?T[n]:campur(s[n],T[n],q);
  // pinggul mengikuti kaki yang menapak
  const kaki=x=>U.paha*Math.cos(s['p'+x])+U.betis*Math.cos(s['p'+x]+s['b'+x]),berdiri=Math.max(kaki('a'),kaki('b'))+U.mata+(U.tinggiHip-U.pos.paa.y);
  B.pinggul.position.y=tetap&&s.y<.3?berdiri:campur(berdiri,s.y,jepit(s.y/Math.max(.01,T.y||.585),0,1));
  B.pinggul.rotation.set(s.cx*.35,s.pt,0);B.perut.rotation.set(s.cx*.4+(U.bungkuk||0),-s.pt*1.1,0);B.dada.rotation.set(s.cx*.25+Math.sin(U.fase*.9+jenis.length)*.006,-s.pt*.8,s.dd);
  if(lod<2){ // menoleh, berkedip, bicara
    const t=U.tengok;U.tx=campur(U.tx,t?jepit(t[0],-1.1,1.1):0,1-Math.exp(-dt*5));U.ty=campur(U.ty,t?jepit(t[1],-.4,.4):0,1-Math.exp(-dt*5));B.leher.rotation.set(-s.cx*.4-(U.bungkuk||0)*.7+U.ty*.4,U.tx*.4,0);B.kepala.rotation.set(-s.cx*.45+U.ty*.6,U.tx*.6,0);
    U.kedip-=dt;if(U.kedip<-.13)U.kedip=1.5+Math.random()*4;B.kelopak.rotation.x=U.kedip<0?Math.sin(-U.kedip/.13*Math.PI)*.5:0;
    if(U.bicara>0)U.bicara-=dt;B.rahang.rotation.x=U.bicara>0?.03+Math.sin(U.bicara*17)*.03:0}
  for(const x of['a','b']){const t=x==='a'?1:-1;
    _a1.setFromAxisAngle(_x,s['l'+x]).multiply(_a4.setFromAxisAngle(_u.set(0,0,1),t*s['a'+x])).multiply(R['la'+x]);B['bahu'+x].quaternion.setFromAxisAngle(_u.set(0,0,1),-t*.11);B['la'+x].quaternion.copy(B['bahu'+x].quaternion).invert().multiply(_a1);
    _a2.setFromAxisAngle(_x,s['l'+x]+s['s'+x]).multiply(_a4.setFromAxisAngle(_u.set(0,1,0),-t*s.tw*.5)).multiply(R['sa'+x]);B['sa'+x].quaternion.copy(_a1).invert().multiply(_a2);
    _a3.setFromAxisAngle(_x,s['l'+x]+s['s'+x]).multiply(_a4.setFromAxisAngle(_u.set(0,1,0),-t*s.tw)).multiply(R['ta'+x]);B['tangan'+x].quaternion.copy(_a2).invert().multiply(_a3);
    if(lod<2){B['j1'+x].quaternion.setFromAxisAngle(R['jr'+x],t*s.jr*.7);B['j2'+x].quaternion.setFromAxisAngle(R['jr'+x],t*s.jr)}
    B['pa'+x].rotation.set(s['p'+x],0,t*s['x'+x]);B['ba'+x].rotation.x=s['b'+x];B['kaki'+x].rotation.x=jepit(-(s['p'+x]+s['b'+x]),-.75,.55)}
}
/* ---------- warga acak ---------- */
const KULIT=['#d9bd9b','#c4a27d','#cfb08c','#b28f6c','#e2cbb0'],BAJU=['#3f7fc4','#c94a38','#f2efe6','#4c8f69','#e0ad3c','#7a5a9c','#4a5058','#d98ca4','#7fb0bf','#9c4a38'],CELANA=['#ffffff','#b9c0cc','#8c8f98','#e9dcc8'];
const JENIS_L=['bayu','darto','rizal','haji'],JENIS_P=['sari','lia','ratna'],NAMA_J={bayu:['Mas Bayu','Dimas','Andi','Mas Ucup'],darto:['Pak Darto','Pak Joko','Koh Hendra'],haji:['Pak Haji Salim','Pak Hasan','Mbah Karto'],rizal:['Bang Rizal','Bli Made','Bang Togar'],lia:['Kak Lia','Ci Mei','Putri'],sari:['Mbak Sari','Neng Dewi','Mbak Ayu','Teh Rina'],ratna:['Bu Ratna','Bu Tuti','Bu Haji Nur']};
let urutN=0;
function orangAcak(jenis){const i=urutN++,j=jenis||(i%2?JENIS_P[(i>>1)%3]:JENIS_L[(i>>1)%4]),nn=NAMA_J[j],pl=['darto','ratna'].includes(j);
  const nenek=j==='ratna'&&(jenis?i%2>0:(i>>1)%2>0),sepuh=nenek||j==='haji';
  const g=buatOrang({jenis:j,kulit:pilih(KULIT),baju:j==='haji'?'#ffffff':pl?pilih(['#ffffff','#e8d9c0','#cfe0ea']):pilih(BAJU),celana:pilih(CELANA),rambut:j==='haji'?'#c9c5bd':j==='darto'?'#75706a':pilih(['#4a3b31','#3c3029','#5f4938']),
    kain:j==='haji'?'#1d1a1c':nenek?pilih(['#f1eee6','#d9d5cc','#c9bfb0','#b9b4bd']):pilih(['#e6d3bb','#8a4a63','#40607a','#cf9484','#66754f','#e9e4dc','#7b5a8f']),kain2:pilih(['#3a3f4c','#5a4636','#2f4a46','#6d4a58','#4b4a52'])});
  g.scale.setScalar(acak(.965,1.035)*(nenek?.94:1));g.userData.nama=nenek?['Nek Ijah','Mbah Sum','Nek Rumi','Mbah Tini'][(i/7|0)%4]:nn[(i/14|0)%nn.length];
  g.userData.suara=nenek?'nenek':j;g.userData.nada=acak(.95,1.05);g.userData.bungkuk=sepuh?(nenek?.2:.13):0;return g}
