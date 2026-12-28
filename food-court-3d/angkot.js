/* Angkot yang bisa ditumpangi: kabin tembus pandang, bangku berhadapan, sopir dan penumpang.
   Dimuat setelah orang.js dan jalan.js, sebelum main.js. Logika halte dan naik-turun ada di main.js. */
const ONGKOS=5000,LANTAI_A=.35;
// Kursi dalam koordinat angkot (+z depan, +x sisi pintu): x, z, arah duduk, jenis tokoh. 0 = tempat pemain, 7 = sopir.
const KURSI_A=[[-.46,-.08,1,''],[-.46,-.54,1,'rizal'],[-.46,-1.0,1,'lia'],[-.46,-1.45,1,'ratna'],[.46,-1.42,-1,'sari'],[.46,-.97,-1,'rizal'],[.36,.42,0,'ratna'],[-.36,.42,0,'darto']];
const diAngkot=(c,x,z)=>{const s=Math.sin(c.yaw),k=Math.cos(c.yaw);return[c.x+k*x+s*z,c.z-s*x+k*z]};
const PINTU=[1.2,-.22];
// Tempat menunggu di pinggir jalan. lajur: 0 searah food court, 1 searah pasar
const HALTE=[{x:-13,z:24.95,lajur:0,arah:-1},{x:26,z:35.05,lajur:1,arah:1}];

function bangunHalte(){for(const h of HALTE){const x=h.x+(h.lajur?-2.3:2.3),L=[P(tabung(.035,.04,2.7,8),'#dfe3e5',x,1.35,h.z)];
    const m=matPapan(papanNama('ANGKOT S.12','#14508f','#ffffff',512,160));for(const s of[-1,1]){const q=new THREE.Mesh(new THREE.PlaneGeometry(1.05,.33),m);q.position.set(x+s*.05,2.5,h.z+h.arah*.2);q.rotation.y=s*Math.PI/2;adegan.add(q)}
    L.push(P(kotak(.06,.39,1.11),'#dfe3e5',x,2.5,h.z+h.arah*.2));adegan.add(mesh(L,M.kain));halang(x,h.z,.14,.14,2.7)}}

/* Lubang jendela dan pintu dihitung dari letak di atlas cat: 1 = kaca, 2 = terbuka */
const GLSL_LUBANG=`varying float vPx;
float lubang(vec2 u){vec2 p=u*1536.;float h=0.;
  if(p.y<685.){float z=p.x/340.-2.2,y=2.-p.y/340.;
    if(vPx>0.&&z>-.76&&z<.3&&y>.43&&y<1.7)h=2.;
    else if(y>1.12&&y<1.64&&z>-1.82&&z<1.36-(y-1.12)*1.07&&abs(z-.62)>.05&&abs(z+1.02)>.04&&abs(z+.2)>.04)h=z>.6?1.:2.;}
  else if(p.y<1000.){float z=p.x/340.-2.2,x=(p.y-690.)/340.;if(z>.84&&z<1.46&&x<.61+(z-.84)*.12)h=1.;}
  else{float x=(p.x-741.)/380.-.95,y=1.98-(p.y-1015.)/265.;if(p.x>730.&&abs(x)<.6&&y>1.12&&y<1.58)h=1.;}return h;}
`;
function pasangLubang(m,kaca){const lama=m.onBeforeCompile;m.side=THREE.DoubleSide;m.onBeforeCompile=s=>{lama(s);s.vertexShader='varying float vPx;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPx=position.x;');
    s.fragmentShader=GLSL_LUBANG+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nfloat lb_=lubang(vUvA);if('+(kaca?'lb_<.5||lb_>1.5':'lb_>.5')+')discard;').replace(/vUvA/g,'vMapUv')};m.customProgramCacheKey=()=>'angkot'+(kaca?'K':'B')}

function kabinAngkot(){const L=[],jok='#5c2320',jk2='#6d2b26',b='#26282a';
  L.push(P(kotak(1.42,.03,3.0),'#3a3c3e',0,LANTAI_A,-.3),P(kotak(1.44,.55,.05),b,0,.62,1.2),P(kotak(1.36,.2,.34),'#1d1f21',0,.98,1.2,-.25));
  // bangku panjang berhadapan
  L.push(P(kotak(.4,.1,1.98),jok,-.53,.8,-.72),P(kotak(.34,.42,1.94),b,-.55,.57,-.72),P(kotak(.07,.34,1.98),jk2,-.72,1.0,-.72),P(kotak(.4,.1,1.0),jok,.53,.8,-1.24),P(kotak(.34,.42,.96),b,.55,.57,-1.24),P(kotak(.07,.34,1.0),jk2,.72,1.0,-1.24));
  // jok depan, setir, pegangan
  for(const s of[-1,1])L.push(P(kotak(.5,.12,.46),jok,s*.36,.8,.46),P(kotak(.46,.4,.4),b,s*.36,.57,.46),P(kotak(.5,.52,.1),jk2,s*.36,1.1,.2,-.12));
  L.push(P(cincin(.17,.016,18),'#141517',-.36,1.1,.92,-.95),P(tabung(.02,.02,.3,6),'#141517',-.36,1.02,1.04,1.0),P(tabung(.014,.014,1.7,6),'#c9ced1',-.3,1.76,-.85,Math.PI/2),P(tabung(.014,.014,1.2,6),'#c9ced1',.76,1.1,-.76));
  return L}

/* Penumpang jauh: tokoh yang sama, dibekukan dalam pose duduk dan digambar sekaligus */
function duduk(jenis){const o=orangAcak(jenis),U=o.userData,H=[],p=new THREE.Vector3(),q=new THREE.Vector3();o.scale.setScalar(1);pose(o,'duduk',0,10);o.updateMatrixWorld(true);
  for(const [m,g] of[[U.badan,U.w.padat[2]],[U.bulu,U.w.tembus[2]]]){const A=g.attributes,ix=g.index.array,id=new Map(),I=[],X=[],N=[],T=[],R=[];
    for(const i of ix){let k=id.get(i);if(k===undefined){id.set(i,k=id.size);p.fromBufferAttribute(A.position,i);q.fromBufferAttribute(A.normal,i).multiplyScalar(.01).add(p);m.applyBoneTransform(i,p);m.applyBoneTransform(i,q);q.sub(p).normalize();X.push(p.x,p.y,p.z);N.push(q.x,q.y,q.z);T.push(A.uv.getX(i),A.uv.getY(i));R.push(A.aReg.getX(i))}I.push(k)}
    const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(X,3));h.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));h.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));h.setAttribute('aReg',new THREE.Float32BufferAttribute(R,1));h.setIndex(I);H.push(h)}
  return{H,w:U.w,warna:U.warna}}
function buatPenumpang(maks){const K={},_a=new THREE.Matrix4();
  for(const j of new Set(KURSI_A.map(k=>k[3]).filter(Boolean))){const d=duduk(j),n=maks*KURSI_A.filter(k=>k[3]===j).length,w=d.warna.map(c=>c.clone());w[1].set('#fff');w[6].set('#fff');const aw=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3);
    K[j]={n:0,aw,m:d.H.map((g,t)=>{g.setAttribute('aWarna',aw);const b=bahanOrang(d.w,w,!!t),lama=b.onBeforeCompile;b.onBeforeCompile=s=>{lama(s);s.vertexShader='attribute vec3 aWarna;\n'+s.vertexShader.replace('vW=uW[rg];','vW=uW[rg];if(rg==1||rg==6)vW*=aWarna;')};b.customProgramCacheKey=()=>'dudukA'+t;
      const q=new THREE.InstancedMesh(g,b,n);q.frustumCulled=false;q.count=0;q.receiveShadow=true;adegan.add(q);return q})}}
  // beberapa tokoh sungguhan untuk angkot terdekat, supaya mereka bergerak dan menoleh
  const asli=KURSI_A.map(k=>{if(!k[3])return null;const o=orangAcak(k[3]);o.scale.setScalar(1);o.userData.badan.castShadow=false;o.visible=false;adegan.add(o);return o});
  return{mulai(){for(const j in K)K[j].n=0},
    isi(c){KURSI_A.forEach(([x,z,h,j],i)=>{const p=c.isi[i];if(!p||!p.warna)return;const q=K[j],[X,Z]=diAngkot(c,x,z);_a.makeRotationY(c.yaw+h*Math.PI/2).setPosition(X,LANTAI_A,Z);for(const m of q.m)m.setMatrixAt(q.n,_a);q.aw.setXYZ(q.n++,p.warna.r,p.warna.g,p.warna.b)})},
    akhir(){for(const j in K){const q=K[j];q.aw.needsUpdate=true;for(const m of q.m){m.count=q.n;m.visible=q.n>0;m.instanceMatrix.needsUpdate=true}}},
    dekat(c,dt){KURSI_A.forEach(([x,z,h],i)=>{const o=asli[i];if(!o)return;const p=c&&c.isi[i];o.visible=!!(p&&p.warna);if(!o.visible)return;const [X,Z]=diAngkot(c,x,z),U=o.userData;o.position.set(X,LANTAI_A,Z);o.rotation.y=c.yaw+h*Math.PI/2;
        const w=U.warna;w[1].copy(p.warna);w[6].copy(p.warna);const t=performance.now()/1000;U.tengok=[i===7?Math.sin(t*.4)*.25:Math.sin(t*.23+i*2.1)*.7,i===7?0:Math.sin(t*.17+i)*.15];duduki(o,i===7?'sopir':'duduk',dt)})}}}
// tokoh di dalam kabin memakai mesh sedang walaupun dekat, supaya tetap ringan
let urutDuduk=0;function duduki(o,gaya,dt){const U=o.userData;U.tunda=(U.tunda??=urutDuduk++%3)+1;U.akD=(U.akD||0)+dt;if(U.tunda%3&&U.lod>=0&&U.sudah)return;pose(o,gaya,0,Math.min(.15,U.akD));U.akD=0;U.sudah=true;if(U.lod===0){U.badan.geometry=U.w.padat[1];U.bulu.geometry=U.w.tembus[1]}}
const BAJU_A=['#3f7fc4','#c94a38','#f2efe6','#4c8f69','#e0ad3c','#7a5a9c','#d98ca4','#7fb0bf','#d9d2c4'];
const isiBaru=i=>({warna:new THREE.Color(KURSI_A[i][3]==='ratna'||KURSI_A[i][3]==='darto'?['#ffffff','#e8d9c0','#cfe0ea'][Math.random()*3|0]:BAJU_A[Math.random()*BAJU_A.length|0])});
// kursi 0 selalu disisakan untuk pemain, dan satu kursi lain untuk calon penumpang
function isiAwal(){const L=[null],kosong=1+(Math.random()*5|0);for(let i=1;i<7;i++)L.push(i!==kosong&&Math.random()<.68?isiBaru(i):null);L.push(isiBaru(7));return L}
