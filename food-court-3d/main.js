/* Alur permainan: kendali, kamera, memasak, pembeli, kendaraan, antar pesanan, simpanan. */
(async()=>{
const $=i=>document.getElementById(i), FOTO={},ic=(n,m)=>`<img class="ic" alt="" src="${FOTO[m===true?n+'M':n]}">`;
const rp=n=>'Rp'+Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g,'.'), KEY='juragan-gorengan-3d-v1'/* nama lama dipertahankan supaya simpanan pemain tidak hilang */;
/* ---------- angka penyetel ---------- */
// Semua dagangan ada di dagangan.js. G = semua yang dimasak, DASAR = isi mangkok, BB = dasar dagangan yang sedang dipakai.
const G=Object.assign({},...Object.values(DAGANGAN).map(d=>d.item)),DASAR=Object.fromEntries(Object.values(DAGANGAN).map(d=>[d.dasar.k,d.dasar])),bar=k=>G[k]||DASAR[k];
const GOSONG=10,LARI=5.6,JALAN=2.1;
const T=Object.assign({},...Object.values(DAGANGAN).map(d=>d.top));
const U={wajan:{n:'Wajan penuh',d:'Tempat goreng dari 5 jadi 8',h:60000},nampan:{n:'Etalase besar',d:'Gorengan matang dari 10 jadi 20',h:50000},kompor:{n:'Kompor semawar',d:'Matang 25% lebih cepat',h:75000},lampu:{n:'Lampu hias gerobak',d:'Pembeli lebih sering datang',h:90000},motor:{n:'Servis motor',d:'Motor melaju lebih kencang',h:120000}};
const TUJUAN=[['Pos Ronda',-35,40],['Pasar Rakyat',0,41.5],['Kos Melati',-59,8],['Bengkel Motor',59,-6],['Warnet Galaksi',-24,-48],['Toko Kue Manis',28,-48],['Apotek Sehat',59,18],['Kantor Kelurahan',-59,-22]];

const baru=()=>({uang:40000,rep:3,energi:100,menit:1035,senja:1,stok:{...Object.fromEntries([...Object.keys(G),...Object.keys(DASAR)].map(k=>[k,0])),tempe:12,bakwan:12,tahu:6,pisang:6,bubur:8},up:{},layan:0,antar:0,langkah:0,bisu:false,g:[0,9.500,0],
  usaha:{gerobak:1,lapak:0,karyawan:0,kurir:0,belanja:0,jaga:1,antar:1,isi:1,target:15,dilapak:0,laku:0,hasil:0},
  cabang:Object.fromEntries(Object.entries(DAGANGAN).slice(1).map(([k,d])=>[k,{gerobak:0,lapak:0,karyawan:0,jaga:1,dilapak:0,laku:0,hasil:0,g:d.g}]))});
let S=baru(),mode='awal',panelBuka=true,sentuh=matchMedia('(pointer:coarse)').matches;
const DG=Object.fromEntries(Object.entries(DAGANGAN).map(([id,d])=>[id,{...d,id,K:Object.keys(d.item),pos:{x:d.g[0],z:d.g[1],yaw:0},C:{wajan:Array(8).fill(null),nampan:{},mangkok:null,suhu:0,buka:false,antre:[null,null,null],datang:2}}])),DL=Object.values(DG),DARI={};for(const d of DL)for(const k of[...d.K,d.dasar.k])DARI[k]=d;
const milik=d=>d.id==='gorengan'?S.usaha:S.cabang[d.id];
let DA=DG.gorengan,C=DA.C,GB=DA.pos,BB=DA.dasar; // dagangan yang sedang dipakai pemain
const slot=()=>S.up.wajan?8:5,muatN=()=>S.up.nampan?20:10,jumlahN=()=>Object.values(C.nampan).reduce((a,b)=>a+b,0);

/* ---------- mesin gambar ---------- */
let R;try{R=new THREE.WebGLRenderer({canvas:$('layar'),antialias:!RINGAN,powerPreference:'high-performance'})}catch(e){$('muatTeks').textContent='Browser ini tidak bisa menampilkan 3D. Coba nyalakan akselerasi grafis (WebGL) di pengaturan browser.';throw e}
R.shadowMap.enabled=true;R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=true;let genap=false;R.shadowMap.type=RINGAN?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.98;
// ketajaman: mendekati piksel asli layar, dibatasi jumlah pikselnya supaya monitor besar tidak keberatan
const HEMAT=sentuh||RINGAN,DPR=devicePixelRatio||1,RAWAL=Math.min(DPR,sentuh?1.75:RINGAN?1.25:2,Math.max(1,Math.sqrt((RINGAN?1.9e6:4e6)/(innerWidth*innerHeight)))),RMIN=Math.min(RAWAL,sentuh?1.1:.75);let rasio=RAWAL;R.setPixelRatio(rasio);let rasioMaks=rasio,tenang=0;
const kam=new THREE.PerspectiveCamera(60,1,.1,400);adegan.environment=buatPantulan(R);
try{await muatOrang(p=>$('muatTeks').textContent=`Memanggil warga food court, ${Math.round(p*100)}%`,HEMAT)}catch(e){$('muatTeks').textContent='Data tokoh gagal dimuat. Coba muat ulang halaman.';throw e}
$('muatTeks').textContent='Mengecat gedung dan mobil...';await Promise.all(ASETSIAP);
if(window.IKON)Object.assign(FOTO,IKON);else fotoMakanan(); // ikon.js berisi hasil foto; hapus berkasnya untuk memotret ulang
function ukur(){R.setSize(innerWidth,innerHeight,false);kam.aspect=innerWidth/innerHeight;kam.updateProjectionMatrix()}addEventListener('resize',ukur);ukur();

/* ---------- foto ikon dari model 3D ---------- */
function fotoMakanan(){
  const r=new THREE.WebGLRenderer({alpha:true,antialias:true});r.setSize(144,144,false);r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.1;const s=new THREE.Scene();s.environment=buatPantulan(r);for(const b of bahan)b.envMapIntensity=.45;const l=new THREE.DirectionalLight('#fff3e0',3.2);l.position.set(-.5,1,.55);s.add(l,new THREE.HemisphereLight('#ffffff','#b08a60',.9));
  const k=new THREE.PerspectiveCamera(24,1,.01,5),foto=(o,uk,y=0)=>{s.add(o);const d=uk/Math.tan(.21)*.56;k.position.set(0,y+d*.74,d*.72);k.lookAt(0,y,0);r.render(s,k);const u=r.domElement.toDataURL('image/png');s.remove(o);return u};
  const m=MK.bahanGoreng();for(const g in DAGANGAN.gorengan.item){const o=new THREE.Mesh(MK.geo[g],m);o.rotation.y=.5;m.userData.uM.value=1;const uk=g==='pisang'?.165:.125;m.envMapIntensity=.45;if(g==='pisang')o.rotation.y=0;FOTO[g]=foto(o,uk,g==='pisang'?-.012:0);m.userData.uM.value=.12;FOTO[g+'M']=foto(o,uk,g==='pisang'?-.012:0)}
  for(const t in T){const [g,b,p]=MK.topping[t],o=new THREE.Mesh(g,b);o.position.set(-p[0],-.01,-p[1]);FOTO[t]=foto(o,t==='kerupuk'?.092:.07,t==='kerupuk'?.018:.004)}
  const q=MK.buatMangkok();for(const t of['ayam','cakwe','kerupuk','seledri','kacang'])q.top.add(new THREE.Mesh(...MK.topping[t]));FOTO.bubur=foto(q.g,.26,.045);
  const mi=MK.bahanItem();mi.envMapIntensity=.45;for(const d of DL.slice(1)){for(const k of d.K){const o=new THREE.Mesh(MK.geo[k],mi),t=d.alat==='arang',uk=t?.2:k==='odeng'?.17:.1;o.rotation.y=t?.8:.4;mi.color.setRGB(1,1,1);FOTO[k]=foto(o,uk,.012);mi.color.setRGB(...d.mentah);FOTO[k+'M']=foto(o,uk,.012)}
    for(const j of d.ganda?[d.id,d.ganda]:[d.id]){const w=MK.buatMangkok(),i=new THREE.Mesh(MK.dasar[j],MK.matHidang);w.isi.material=new THREE.MeshPhysicalMaterial({color:d.id==='sate'?'#4f7a30':d.kuah,roughness:.2});w.isi.add(i);if(j===d.ganda)w.g.add(new THREE.Mesh(MK.batu,MK.matHidang));for(const t of Object.keys(d.top).slice(...(j===d.ganda?[3,5]:[0,3])))w.top.add(new THREE.Mesh(...MK.topping[t]));FOTO[j===d.id?d.dasar.k:j]=foto(w.g,.26,.045)}}
  window.FOTO_JADI=FOTO;r.dispose();r.forceContextLoss()}
/* ---------- hidangan di kios dan di meja pengunjung ---------- */
const JH={'Soto Lamongan':['soto'],'Ayam Geprek Juara':['geprek'],'Mie Ayam Pakde':['mie'],'Nasi Padang Uda':['padang'],'Es Teh & Jus':['es'],'Kopi Susu Senja':['kopi']},_hm=new THREE.Matrix4(),_hq=new THREE.Quaternion(),_h1=new THREE.Vector3(),_h2=new THREE.Vector3(1.150,1.150,1.150);
for(const s of KIOS){const j=JH[s.n];if(!j)continue;const W={soto:'#e0c080',geprek:'#c9802c',mie:'#ecc872',padang:'#5a2a10',es:'#a8500f',kopi:'#8a4f24'}[j[0]],si=Math.sin(s.yaw),co=Math.cos(s.yaw),ox=s.vx-si*.05,oz=s.vz-co*.05,tinggi=j[0]==='es';
  const ringan=MK.satu([P(tabung(tinggi?.038:.11,tinggi?.03:.06,tinggi?.12:.03,9),tinggi?W:'#f2efe6',0,tinggi?.065:.02,0),P(bola(.07,7),W,0,tinggi?.11:.035,0,0,0,0,tinggi?.4:1,.45,tinggi?.4:1)]);
  sebarDekat(MK.hidangan[j[0]],ringan,Array.from({length:6},(_,i)=>{const X=-2.1+i*.62;return[ox+X*co+.95*si,1.11,oz-X*si+.95*co,s.yaw+i*1.3,1.15]}),7,MK.matHidang)}
const SAJI=Array.from({length:24},(_,i)=>{const m=new THREE.Mesh(MK.hidangan[['soto','geprek','mie','padang'][i%4]],MK.matHidang);m.visible=false;m.castShadow=m.receiveShadow=true;adegan.add(m);return m});
function sajikan(){let i=0;for(const n of warga)if(n.kursi&&!n.jalur.length&&n.st==='makan'&&i<24){const m=SAJI[i++];m.visible=true;m.position.set(n.kursi.x+Math.sin(n.kursi.yaw)*.46,.802,n.kursi.z+Math.cos(n.kursi.yaw)*.46);m.rotation.y=n.kursi.yaw}for(;i<24;i++)SAJI[i].visible=false}
/* ---------- pemain, gerobak, kendaraan ---------- */
const aku={o:buatOrang({jenis:'pemain',kulit:'#cfb08c',baju:'#f4f0e6',kain:'#cf2f22',kain2:'#0c7a80'}),x:-1.900,z:10.800,y:0,vy:0,yaw:.1,v:0,duduk:null};adegan.add(aku.o);
const tas=mesh([P(kotak(.2,.24,.12),'#f4efe4',0,-.42,.02),P(cincin(.05,.006,12),'#cf2f22',0,-.28,.02)],M.kain);tas.visible=false;tas.position.y=.2;pegangan(aku.o).add(tas);
for(const d of DL){d.o=buatGerobak(d);adegan.add(d.o)}let ger=DA.o;
const kend=[{n:'motor',jenis:'motor',o:buatMotor(),x:5,z:17.5,yaw:Math.PI,v:0,st:0,r:.5,maks:15,gas:7},{n:'mobil',jenis:'mobil',o:buatMobil('#d8dcdf','mpv',1),x:-9.200,z:18.6,yaw:Math.PI,v:0,st:0,r:1.050,maks:21,gas:7.5}];kend.forEach(k=>adegan.add(k.o));
// mode ringan tidak memakai lampu sorot sendiri (tiap lampu dihitung di setiap piksel); lampu jalan terdekat dipinjam jadi lampu depan
const sorot=RINGAN?null:new THREE.SpotLight('#fff0cf',0,34,.55,.6,1.300);if(sorot)adegan.add(sorot,sorot.target);
let naik=null,dorong=false,cy=Math.PI,cp=.2,jarak=3.3,pertama=false,diamTikus=9;

/* ---------- hemat gambar ----------
   Yang jauh atau di luar pandangan kamera disembunyikan sekaligus rangkanya tidak dihitung. Radius 12 m selalu tampil supaya bayangannya tetap ada. */
const _ar=new THREE.Vector3();let arX=0,arZ=-1,arC=-1;
function siapPandang(){kam.getWorldDirection(_ar);const l=Math.hypot(_ar.x,_ar.z);if(Math.abs(_ar.y)>.5){arC=-2;return}arX=_ar.x/l;arZ=_ar.z/l;arC=Math.cos(Math.min(3,Math.atan(Math.tan(kam.fov*Math.PI/360)*kam.aspect)+.3))}
function tampak(o,R){const dx=o.position.x-kam.position.x,dz=o.position.z-kam.position.z,d=Math.hypot(dx,dz);return o.matrixWorldAutoUpdate=o.visible=d<12||(d<R&&dx*arX+dz*arZ>d*arC)}
/* Satu bahan yang dipakai bergantian oleh mesh biasa, instanced, dan bertulang membuat three.js mencari ulang shader di tiap gambar.
   Di sini tiap jenis mesh diberi salinan bahannya sendiri. */
function pisahBahan(){const per=new Map(),dI=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}),dS=dI.clone();
  adegan.traverse(o=>{if(!o.isMesh||Array.isArray(o.material))return;const m=o.material,j=o.isSkinnedMesh?'s':o.isInstancedMesh?(o.instanceColor?'iw':'i'):'m';
    if(o.castShadow&&!m.alphaTest&&j!=='m')o.customDepthMaterial=j==='s'?dS:dI;
    let p=per.get(m);if(!p)per.set(m,p={[j]:m});
    if(!p[j]){const k=m.clone();k.onBeforeCompile=m.onBeforeCompile;k.customProgramCacheKey=m.customProgramCacheKey;for(const L of[bahan,papanMat,KACA,CATMOBIL])if(L.includes(m))L.push(k);p[j]=k}
    o.material=p[j]})}

/* ---------- lalu lintas ---------- */
const lalin=[],armada=buatArmada(HEMAT?20:36);{
  const bikin=(o,balik)=>{const x=JX+o,a=JZ2-o,b=JZ1+o,r=5+o,p=new THREE.Path();p.moveTo(-x+r,b);p.lineTo(x-r,b);p.absarc(x-r,b-r,r,Math.PI/2,0,true);p.lineTo(x,a+r);p.absarc(x-r,a+r,r,0,-Math.PI/2,true);p.lineTo(-x+r,a);p.absarc(-x+r,a+r,r,-Math.PI/2,-Math.PI,true);p.lineTo(-x,b-r);p.absarc(-x+r,b-r,r,Math.PI,Math.PI/2,true);
    const n=p.getSpacedPoints(600);if(balik)n.reverse();return{n,L:p.getLength()}};
  // dua lajur mobil yang padat, motor menyelip di celah tengah
  const J=[bikin(-2.2,false),bikin(2.2,true)],JM=[bikin(-.6,false),bikin(.6,true)],W=['#e9e9e6','#23262b','#6d7276','#b9bec2','#e9e9e6','#7a1f1a','#2f4f7a','#17181a'],N=HEMAT?20:36;
  for(let i=0;i<N;i++){const t=['angkot','mpv','hatch','mpv','mpv','angkot','hatch'][i%7];lalin.push({o:{position:new THREE.Vector3(),rotation:{y:0},userData:{roda:[]}},tipe:t,warna:new THREE.Color(t==='angkot'?pilih(['#b3221c','#b3221c','#a81e18','#2f6fb5']):W[(i*3)%8]),rem:0,j:J[i%2],s:(i/N+.01)*J[i%2].L,v:0,maks:acak(6,8.5),x:0,z:0,yaw:0,...(t==='angkot'&&{isi:isiAwal()})})}lalin.JA=J;bangunHalte();
  for(let i=0;i<4;i++){const o=buatMotor(),s=orangAcak();s.position.set(0,0,-.32);o.userData.badan.add(s);o.userData.supir=s;adegan.add(o);lalin.push({o,j:JM[i%2],s:(i/4+.06)*JM[i%2].L,v:0,maks:acak(4.5,6.5),x:0,z:0,yaw:0})}
  // becak berjalan pelan di tepi jalan
  const JB=[bikin(-3.9,false),bikin(3.9,true)];for(let i=0;i<4;i++){const o=buatBecak(...[['#c4342a','#ffc928'],['#2f6fc4','#ffd86a'],['#2a8a5a','#f6f1e4'],['#d9822a','#2f6fc4']][i]),s=orangAcak(i%2?'rizal':'darto'),b=o.userData.badan;s.position.set(0,0,-.8);b.add(s);pasangCaping(s);o.userData.supir=s;if(i!==2){const p=orangAcak();p.position.set(0,.03,.36);b.add(p);o.userData.tamu=p}adegan.add(o);lalin.JB=JB;lalin.JM=JM;lalin.push({o,j:JB[i%2],s:(i/4+.1)*JB[i%2].L,v:0,maks:acak(2.2,2.9),x:0,z:0,yaw:0})}
}
function gerakLalin(dt){const lebar=c=>c.tipe||c.o.userData.gaya?1.7:.75;const dijalan=warga.filter(n=>(Math.abs(n.z-JZ1)<4.7||n.st==='naikangkot')&&!n.angkot?.duduk);for(const c of lalin){let maju=true,dp=1e9,vp=9;const lb=lebar(c);const fx=Math.sin(c.yaw),fz=Math.cos(c.yaw),cek=(x,z,r,l=lb)=>{const dx=x-c.x,dz=z-c.z,d=dx*fx+dz*fz;if(d>0&&d<r+c.v*.5&&Math.abs(dx*fz-dz*fx)<l)maju=false};
    if(!tumpang)cek(aku.x,aku.z,5);for(const d of punyaGerobak())cek(d.pos.x,d.pos.z,6);for(const k of kend)if(k!==naik||k.v>-9)cek(k.x,k.z,6.5);for(const q of lalin)if(q!==c&&q.j===c.j){const d=(q.s-c.s+c.j.L)%c.j.L;if(d<dp){dp=d;vp=q.v}if(d<(c.tipe?5.4:3.6)+c.v*.5)maju=false}
    // berhenti sebelum zebra cross, dan selalu mengalah pada orang yang masih di badan jalan
    if(Math.abs(c.z-JZ1)<4){if(!bolehMelaju()){const g=-c.x*Math.sign(fx)-SEBERANG.x;if(g>2.4&&g<4+c.v*.5)maju=false}for(const n of dijalan)cek(n.x,n.z,4,1.7)}
    // becak sewaan melambat menjelang tujuan; becak lain di lajur itu ikut mempercepat supaya tidak menghalangi
    let mk=c.maks;
    // ruas depan pasar padat merayap: gelombang berhenti-jalan, tapi tidak berhenti di atas zebra cross
    if(c.tipe&&Math.abs(c.z-JZ1)<4&&Math.abs(c.x)<41){const lancar=tumpang?.isi&&c.j===tumpang.j;mk=Math.min(mk,lancar?4.6:2.7);const e=-c.x*Math.sign(fx);if(!lancar&&(e>6.5||e<-20)&&Math.sin(jamMain*.6+c.s*.1)<-.35)maju=false;if(e>6&&e<11&&dp<e+10.5&&vp<2.2)maju=false}
    if(c.sewa)mk=c.maks&&Math.min(mk,Math.max(0,c.sisa)*1.1+.35);else if(tumpang?.sewa&&c.j===tumpang.j)mk=6.2;if(c.isi&&berhentiAngkot(c,dt))maju=false;
    c.v+=((maju?mk:0)-c.v)*Math.min(1,dt*(maju?.8:4));if(c.sewa){c.v=Math.min(c.v,mk);c.sisa-=c.v*dt}c.s=(c.s+c.v*dt)%c.j.L;
    const n=c.j.n.length-1,t=c.s/c.j.L*n,i=t|0,a=c.j.n[i],b=c.j.n[(i+1)%c.j.n.length];c.x=campur(a.x,b.x,t-i);c.z=campur(a.y,b.y,t-i);if(b.x!==a.x||b.y!==a.y)c.yaw=putarKe(c.yaw,Math.atan2(b.x-a.x,b.y-a.y),1-Math.exp(-dt*7));
    if(c.tipe)c.rem=campur(c.rem,!maju||c.v<.4?1:0,Math.min(1,dt*9));
    if(c.geser){const k=Math.exp(-dt*1.3);c.geser.x*=k;c.geser.z*=k;c.x+=c.geser.x;c.z+=c.geser.z}
    c.o.position.set(c.x,0,c.z);c.o.rotation.y=c.yaw;for(const r of c.o.userData.roda)r.userData.putar.rotation.x+=c.v*dt/.32;const u=c.o.userData;if(!c.tipe&&tampak(c.o,RINGAN?70:110)&&Math.hypot(c.x-kam.position.x,c.z-kam.position.z)<60){if(u.supir)pose(u.supir,u.gaya||'motor',u.gaya?c.v:0,dt);if(u.tamu)pose(u.tamu,'duduk',0,dt)}}
  urusBecak(dt);
  if((tinT-=dt)<0){tinT=acak(4,11);if(lalin.some(c=>c.tipe&&c.v<.3&&Math.hypot(c.x-aku.x,c.z-aku.z)<26))klakson(.022,pilih([1,1.12,.9]))}}
let tinT=5;
function klakson(v,n=1){if(!A||S.bisu)return;const t=A.currentTime,g=A.createGain(),f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=1500;f.connect(g).connect(A.destination);g.gain.setValueAtTime(0,t);const k=v>.05?1:1+(Math.random()*2|0);for(let i=0;i<k;i++){g.gain.setValueAtTime(v,t+i*.24);g.gain.setValueAtTime(0,t+i*.24+(v>.05?.38:.14))}for(const h of[392,494]){const o=A.createOscillator();o.type='square';o.frequency.value=h*n;o.connect(f);o.start(t);o.stop(t+.8)}}
/* ---------- angkot ----------
   Angkot menepi untuk: calon penumpang di halte, pemain yang menyetop, dan pemain yang bilang "kiri". */
const SUPIR={o:{position:new THREE.Vector3(),userData:{}},st:'duduk'}; // sopir angkot yang sedang diajak bicara
const titikDi=(j,s)=>j.n[Math.round(((s%j.L+j.L)%j.L)/j.L*(j.n.length-1))];
// geser titik berhenti keluar dari zebra cross dan tikungan
function titikAman(j,s){for(let i=0;i<40;i++,s+=1){const p=titikDi(j,s),zebra=Math.abs(p.y-JZ1)<5&&Math.abs(p.x)<9,belok=Math.abs(Math.abs(p.x)-JX)<8&&(Math.abs(p.y-JZ1)<8||Math.abs(p.y-JZ2)<8);if(!zebra&&!belok)break}return s%j.L}
const menunggu=h=>warga.filter(n=>n.st==='halte'&&n.halte===h),kursiKosong=c=>[1,2,3,4,5].filter(i=>!c.isi[i]),mauTurun=c=>warga.filter(n=>n.angkot?.c===c&&n.angkot.duduk&&n.angkot.t>45);
function berhentiAngkot(c,dt){const L=c.j.L,sisa=s=>(s-c.s+L)%L;c.jeda=Math.max(0,(c.jeda||0)-dt);const b=c.henti;
  if(!b){if(!c.jeda)for(const h of HALTE)if(lalin.JA[h.lajur]===c.j){h.s??=titikJalur(c.j,h.x,h.z)-PINTU[1];const d=sisa(h.s);if(d>2.5&&d<12&&(menunggu(h).length&&kursiKosong(c).length||mauTurun(c).length))c.henti={halte:h,s:h.s,batas:40}}return false}
  if(!b.sampai){const d=sisa(b.s);if(d>L/2||d<.05+c.v*.27)b.rem=true;if(!b.rem){if((b.batas-=dt)<0)c.henti=null;return false}if(c.v<.12){b.sampai=true;b.t=0}return true}
  b.t+=dt;let tahan;
  if(b.halte){const [px,pz]=diAngkot(c,PINTU[0]+.4,PINTU[1]);if(!b.panggil&&b.t<8&&lalin.some(q=>!q.tipe&&q.v>.4&&Math.hypot(q.x-px,q.z-pz)<4.5))return true; // tunggu becak lewat dulu
    if(!b.panggil){b.panggil=true;b.t=0;
      for(const n of mauTurun(c)){c.isi[n.angkot.k]=null;n.angkot=null;n.kursi=null;n.o.userData.lod=-1;[n.x,n.z]=diAngkot(c,PINTU[0]+.15,PINTU[1]);n.st='turunangkot';n.jalur=[[n.x+acak(-.7,.7),b.halte.z+b.halte.arah*acak(.1,.5)]]}
      const k=kursiKosong(c);for(const n of menunggu(b.halte).slice(0,k.length)){const i=k.shift(),[x,z]=diAngkot(c,...PINTU);c.isi[i]={n};n.angkot={c,k:i,t:0};n.st='naikangkot';n.jalur=[[x,z]]}}
    const naikan=warga.filter(n=>n.st==='naikangkot'&&n.angkot.c===c);if(b.t>12)naikan.forEach(dudukAngkot);tahan=naikan.length>0||b.t<1.5}
  else if(b.kiri){if(tumpang===c)turunAngkot(c);tahan=b.t<2.5}
  else tahan=tumpang!==c&&b.t<15&&Math.hypot(aku.x-c.x,aku.z-c.z)<13;
  if(!tahan){c.henti=null;c.jeda=6}return tahan}
function dudukAngkot(n){n.jalur=[];n.v=0;n.angkot.duduk=true;n.kursi={};n.st='angkot'}
function keHalte(n){const h=HALTE.find(h=>h.z>JZ1===n.z>JZ1),isi=warga.filter(m=>m.halte===h&&(m.st==='kehalte'||m.st==='halte')).map(m=>m.petak),k=[0,1,2,3].find(i=>!isi.includes(i));if(k===undefined)return false;
  pergi(n,h.x+(k-1.5)*.75,h.z+h.arah*(k%2)*.35,'kehalte');n.halte=h;n.petak=k;n.hadap=h.arah>0?Math.PI:0;return true}
// Pilihan untuk pemain yang berdiri di pinggir jalan
function aksiAngkot(){if(!(Math.abs(Math.abs(aku.x)-JX)<8||Math.abs(aku.z-JZ1)<8||Math.abs(aku.z-JZ2)<8))return null;let q=null,jd=1e9;const dekat=new Map(lalin.JA.map(j=>[j,titikJalur(j,aku.x,aku.z)]));for(const c of lalin){if(!c.isi)continue;const [x,z]=diAngkot(c,...PINTU),d=Math.hypot(aku.x-x,aku.z-z);if(d<2.1&&c.v<1.6&&d<jd){q=c;jd=d}}
  if(q)return['F','Naik angkot '+rp(ONGKOS),()=>naikAngkot(q)];
  for(const c of lalin){if(!c.isi)continue;if(c.henti&&!c.henti.halte&&!c.henti.kiri)return null;const s=dekat.get(c.j),p=titikDi(c.j,s);if(Math.hypot(p.x-aku.x,p.y-aku.z)>7)continue;const t=titikAman(c.j,s-PINTU[1]),d=(t-c.s+c.j.L)%c.j.L;if(d>3&&d<40&&d<jd){jd=d;q={c,t}}}
  return q&&['F','Stop angkot',()=>{q.c.henti={s:q.t,batas:60};ucap(aku,NASKAH.stop[0]);info('Angkotnya menepi, tunggu di pinggir jalan')}]}
const arahAngkot=c=>{cy=c.yaw+(pertama?1.3:-1.25);cp=pertama?.05:.16};
function naikAngkot(c){if(S.uang<ONGKOS)return info('Uangmu kurang untuk ongkos angkot');tumpang=c;aku.v=0;aku.y=0;arahAngkot(c);diamTikus=0;if(!sentuh)info('Tekan V untuk melihat dari dalam angkot');audio();sopirDi(c);ucap(SUPIR,pilih(NASKAH.angkotNaik));bunyi(523,659)}
const sopirDi=c=>{const [x,z]=diAngkot(c,KURSI_A[7][0],KURSI_A[7][1]);SUPIR.o.position.set(x,LANTAI_A,z)};
function bilangKiri(){const c=tumpang;if(c.henti?.kiri)return;c.henti={kiri:true,s:titikAman(c.j,c.s+1+c.v*.5),batas:60};ucap(aku,pilih(NASKAH.kiri))}
function turunAngkot(c){tumpang=null;S.uang=Math.max(0,S.uang-ONGKOS);[aku.x,aku.z]=diAngkot(c,3,PINTU[1]);aku.y=0;aku.yaw=c.yaw+Math.PI/2;cy=aku.yaw;dorongKeluar(aku,.32);sopirDi(c);ucap(SUPIR,pilih(NASKAH.angkotTurun));info('Bayar ongkos '+rp(ONGKOS));bunyi(659,784);simpan()}
// Tempat berikutnya yang dilewati angkot, supaya pemain tahu kapan harus bilang kiri
function depanAngkot(c){c.j.rambu??=[['Pujasera Nusantara',0,22],...TUJUAN].map(t=>({n:t[0],s:titikJalur(c.j,t[1],t[2])}));const L=c.j.rambu.map(r=>({n:r.n,d:(r.s-c.s+c.j.L)%c.j.L}));return{dekat:L.slice().sort((a,b)=>a.d-b.d)[0],misi:misi&&misi.bawa&&L.find(r=>r.n===misi.t[0])}}

/* ---------- becak sewaan ---------- */
let tumpang=null; // entri lalin yang sedang ditumpangi pemain
const mangkal=MANGKAL.map(b=>{const o=buatBecak(b.warna,b.aks),s=orangAcak(b.jenis);pasangCaping(s);o.userData.badan.add(s);o.userData.supir=s;o.position.set(b.x,0,b.z);o.rotation.y=b.yaw;adegan.add(o);return{...b,rumah:{x:b.x,z:b.z,yaw:b.yaw},o,s,c:null}});
const titikJalur=(j,x,z)=>{let k=0,d=1e9;j.n.forEach((p,i)=>{const r=Math.hypot(p.x-x,p.y-z);if(r<d){d=r;k=i}});return k/(j.n.length-1)*j.L};
// dua lajur becak berlawanan arah, jadi pilih yang jaraknya lebih pendek
function ruteBecak(b,x,z){return lalin.JB.map(j=>{const s=titikJalur(j,b.x,b.z);return{j,s,d:(titikJalur(j,x,z)-s+j.L)%j.L}}).sort((a,b)=>a.d-b.d)[0]}
function berangkat(b,r){if(b.c)lalin.splice(lalin.indexOf(b.c),1);const p=r.j.n[Math.round(r.s/r.j.L*(r.j.n.length-1))];b.c={o:b.o,j:r.j,s:r.s,v:0,maks:5.8,x:b.x,z:b.z,yaw:b.o.rotation.y,sewa:b,sisa:r.d,geser:{x:b.x-p.x,z:b.z-p.y}};b.pagar.h=-1;lalin.push(b.c);return b.c}
function pesanBecak(b){mode='jeda';const L=[['Pujasera Nusantara',0,22],...TUJUAN].filter(t=>Math.hypot(t[1]-b.x,t[2]-b.z)>18).map(t=>{const r=ruteBecak(b,t[1],t[2]);return{n:t[0],r,h:3000+Math.round(r.d*35/500)*500,m:misi&&misi.bawa&&misi.t[0]===t[0]}});
  const j=lalin.JB[1],s=titikJalur(j,b.x,b.z);L.push({n:'Keliling kota',r:{j,s,d:j.L-1},h:15000,k:1});
  panel(`<header><h2>Becak ${b.nama}</h2><p>Mau diantar ke mana? Bayar di depan, turunnya di pinggir jalan dekat tujuan.</p></header><section><div class="upg dua">${L.map((t,i)=>`<button id="bc-${i}" ${S.uang<t.h?'disabled':''}><span><b>${t.n}</b><small>${t.m?'Tujuan antaranmu, ':''}${t.k?'satu putaran, kembali ke pasar':Math.round(t.r.d)+' m'}</small></span><em>${rp(t.h)}</em></button>`).join('')}</div></section><footer><span class="big" style="font-size:26px">${rp(S.uang)}</span><button class="btn m" id="batalB">Tidak jadi</button></footer>`);
  $('batalB').onclick=()=>{mode='main';tutupPanel()};L.forEach((t,i)=>$('bc-'+i).onclick=()=>{S.uang-=t.h;mode='main';tutupPanel();tumpang=berangkat(b,t.r);tumpang.tujuan=t.n;aku.v=0;aku.y=0;cy=b.o.rotation.y+(pertama?0:.75);cp=pertama?.1:.34;diamTikus=9;if(!sentuh)info('Tekan V untuk melihat dari kursi penumpang');ucap(b,pilih(NASKAH.becakNaik));bunyi(1319,1319);simpan()})}
function turunBecak(sampai){const c=tumpang,b=c.sewa;tumpang=null;
  // turun di sisi trotoar: lajur luar ke arah luar, lajur dalam ke arah dalam
  const luar=c.j===lalin.JB[1]?1:-1,rx=Math.cos(c.yaw),rz=-Math.sin(c.yaw),s=(rx*c.x+rz*(c.z+4)>0?1:-1)*luar;aku.x=c.x+rx*s*1.7;aku.z=c.z+rz*s*1.7;aku.y=0;aku.yaw=Math.atan2(rx*s,rz*s);dorongKeluar(aku,.32);
  ucap(b,pilih(sampai?NASKAH.becakSampai:NASKAH.becakTurun));if(sampai)info(c.tujuan==='Keliling kota'?'Selesai keliling kota':'Sampai di '+c.tujuan);bunyi(659,784);
  c.pulang=true;c.tunggu=30; // menunggu sebentar, siapa tahu mau diantar pulang
  const h=titikJalur(c.j,b.rumah.x,b.rumah.z);c.sisa=(h-c.s+c.j.L)%c.j.L;simpan()}
function urusBecak(dt){for(const b of mangkal){const c=b.c;
    if(c){b.x=c.x;b.z=c.z;b.s.position.set(0,0,-.8);
      if(c.tunggu>0){c.tunggu-=dt;c.maks=0;if(Math.hypot(c.x-aku.x,c.z-aku.z)>14)c.tunggu=Math.min(c.tunggu,1)}else c.maks=5.8;
      if(!c.pulang){if(c.sisa<.3)turunBecak(true)}
      else if(c.sisa<.3&&!(c.tunggu>0)||(Math.hypot(c.x-aku.x,c.z-aku.z)>50&&Math.hypot(b.rumah.x-aku.x,b.rumah.z-aku.z)>50)){lalin.splice(lalin.indexOf(c),1);b.c=null;if(c.sisa>=.3)b.o.position.set(b.rumah.x,0,b.rumah.z)}}
    else{const k=1-Math.exp(-dt*1.6),r=b.rumah,p=b.o.position;p.x=campur(p.x,r.x,k);p.z=campur(p.z,r.z,k);b.o.rotation.y=putarKe(b.o.rotation.y,r.yaw,k);b.x=p.x;b.z=p.z;
      if(Math.hypot(p.x-r.x,p.z-r.z)<.15){if(b.pagar.h<0&&Math.hypot(aku.x-r.x,aku.z-r.z)>1.5)b.pagar.h=1.4;b.s.position.set(0,.03,.36);if(p.distanceTo(kam.position)<45)pose(b.s,'duduk',0,dt)}else pose(b.s,'kayuh',1.5,dt)}}}
const selisih=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d},putarKe=(a,b,t)=>a+selisih(a,b)*t;

/* ---------- warga ---------- */
const warga=[],TITIK=[[-3,12],[5,12.5],[-16,11],[16,11],[-10,15.5],[10,15.5],[-18,4],[18,4],[-30,22.5],[30,22.5],[-24,14],[24,14],[12,22],[-14,22.800],...KIOS.map(k=>[k.x,k.z])];
for(let i=0;i<18;i++){const o=orangAcak(),n={o,nama:o.userData.nama,x:0,z:0,yaw:acak(0,6),jalur:[],st:'diam',t:acak(0,6),kursi:null,laju:acak(1.05,1.45)*(o.userData.bungkuk?.72:1),v:0};
  if(i<8){const k=KURSI[(i*13+5)%KURSI.length];k.isi=n;Object.assign(n,{kursi:k,x:k.x,z:k.z,yaw:k.yaw,st:i%2?'makan':'duduk',t:acak(10,50)})}else{const p=TITIK[i%TITIK.length];n.x=p[0]+acak(-.6,.6);n.z=p[1]+acak(-.4,.4)}
  adegan.add(o);warga.push(n)}
/* pengunjung pasar: datang dari ujung jalan, belanja di beberapa lapak, sebagian mampir makan di food court, lalu pulang */
const UJUNG=[[-37.5,41],[37.5,41],[-30,22.5],[30,22.5],[-36,59],[36,59],[-70,39.5],[70,39.5]],JAUH=HEMAT?45:75;
const TASB=['#f4f1ea','#d8402c','#2f2f33','#e9b84a','#3f9a6a'].map(w=>gabung([P(bola(.13,10),w,0,-.24,0,0,0,0,1,1.15,.62),P(cincin(.05,.007,10),w,0,-.07,0),P(new THREE.ConeGeometry(.045,.2,6),'#4f8f3c',.045,-.08,.01,.2,0,-.35),P(new THREE.ConeGeometry(.04,.18,6),'#6fae3c',-.04,-.09,0,-.2,0,.4)]));
function tenteng(n){if(!n.tas){n.tas=new THREE.Mesh(pilih(TASB),M.kain);pegangan(n.o).add(n.tas)}return n.tas}
for(let i=0;i<(sentuh?18:RINGAN?26:42);i++){const o=orangAcak(),n={o,nama:o.userData.nama,x:0,z:0,yaw:acak(0,6),jalur:[],st:'diam',t:acak(0,5),kursi:null,laju:acak(1.05,1.5)*(o.userData.bungkuk?.72:1),v:0,pasar:true,belanja:0,mau:1+(Math.random()*3|0),kenyang:false};
  const lp=LAPAK[(i*7+3)%LAPAK.length],s=lp.titik[i%lp.titik.length],k=i%4===1&&KURSI[(i*7+3)%KURSI.length];if(k&&!k.isi){k.isi=n;Object.assign(n,{kursi:k,x:k.x,z:k.z,yaw:k.yaw,st:'makan',t:acak(8,50),belanja:n.mau,kenyang:true});tenteng(n)}else if(i%3!==2&&!s.isi){n.titik=s;s.isi=n;n.x=s.x;n.z=s.z;n.hadap=n.yaw=lp.yaw+Math.PI;n.rendah=lp.duduk&&i%2>0;n.st='belanja';n.t=acak(1,12)}else{const p=UJUNG[i%UJUNG.length];n.x=p[0]+acak(-2,2);n.z=p[1]+acak(-1,1)}
  if(i%9===4&&['sari','lia','ratna'].includes(o.userData.w.jenis))pasangBakul(o);
  adegan.add(o);warga.push(n)}
const pedagang=[...LAPAK.map((l,i)=>({...l,x:l.vx,z:l.vz,gaya:l.duduk?'jongkok':'diam',caping:l.duduk&&i%3===0,jenis:l.duduk?['ratna','darto','sari','rizal'][i%4]:0})),...PELAKU].map(l=>{const o=orangAcak(l.jenis);o.position.set(l.x,0,l.z);o.rotation.y=l.yaw;if(l.caping)pasangCaping(o);adegan.add(o);return{o,nama:o.userData.nama,teriak:l.teriak,gaya:l.gaya||'diam',st:l.gaya==='jongkok'||l.gaya==='duduk'?'duduk':'',x:l.x,z:l.z,hit:0,ak:0}});
const gerakPasar=hidupkanPasar();let teriakT=3;
const penjual=KIOS.map(k=>{const o=orangAcak();o.position.set(k.vx,.03,k.vz);o.rotation.y=k.yaw;adegan.add(o);return{o,nama:o.userData.nama}});
// Rute ke seberang selalu lewat zebra cross. Titik bertanda 1 baru boleh dituju saat lampu pejalan hijau.
function rute(n,x,z){const hd=[...punyaGerobak().map(d=>({x:d.pos.x,z:d.pos.z,r:1.3})),...kend.filter(k=>k!==naik).map(k=>({x:k.x,z:k.z,r:k.r+.9}))],s=z>JZ1?1:-1;let r;
  if(n.z>JZ1!==z>JZ1&&!(Math.abs(n.z-JZ1)<5&&Math.abs(n.x)<4.2)){const X=s*acak(.4,2.3),b=JZ1+s*5.4;r=[...cariJalur(n.x,n.z,X,JZ1-s*acak(5.2,7),hd),[X,b,1],...cariJalur(X,b,x,z,hd)]}else r=cariJalur(n.x,n.z,x,z,hd);
  // ambil lajur kiri masing-masing supaya yang berpapasan tidak bertabrakan
  const l=n.laju*.5-.42;for(let i=r.length-2;i>=0;i--){const p=r[i],a=r[i-1]||[n.x,n.z],b=r[i+1],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,X=p[0]+(b[1]-a[1])/d*l,Z=p[1]-(b[0]-a[0])/d*l;if(!p[2]&&!terblok(X,Z))r[i]=[X,Z]}
  return r}
function pergi(n,x,z,st){if(n.kursi){n.kursi.isi=null;n.kursi=null}if(n.titik){n.titik.isi=null;n.titik=null}n.nyebrang=false;n.jalur=rute(n,x,z);n.st=st}
function keLapak(n){const jr=l=>Math.hypot(l.x-n.x,l.z-n.z),[a,b]=[pilih(LAPAK),pilih(LAPAK)],L=n.st==='belanja'&&jr(a)>jr(b)?b:a,t=L.titik.filter(t=>!t.isi);if(!t.length)return pergi(n,acak(-3,3),acak(40.5,46),'jalan');const q=pilih(t);pergi(n,q.x,q.z,'kelapak');n.titik=q;q.isi=n;n.hadap=L.yaw+Math.PI;n.rendah=L.duduk&&Math.random()<.6}
function keKios(n){const k=pilih(KIOS.filter(k=>k.n!=='Toko Sembako'));n.hadap=k.yaw+Math.PI;pergi(n,k.x+acak(-1.2,1.2)*Math.cos(k.yaw)+acak(-.3,.4)*Math.sin(k.yaw),k.z-acak(-1.2,1.2)*Math.sin(k.yaw)+acak(-.3,.4)*Math.cos(k.yaw),'kepesan')}
// Dipanggil setiap kali seseorang selesai dengan kegiatannya
function rencana(n){
  if(n.st==='dilapakku')return jualLapak(n);
  if(n.st==='belanja'){n.belanja++;if(n.belanja===1||n.pasar)tenteng(n)}
  if(n.st==='pesan'){n.makan=n.kenyang=true;return keKursi(n)}
  if(!n.pasar){const r=Math.random();return n.st==='diam'&&r<.45?keKursi(n):r<.65?keLapak(n):pergi(n,...pilih(TITIK).map(v=>v+acak(-.5,.5)),'jalan')}
  const antre=n.st==='halte';n.halte=null;if(n.st==='ujung'){n.belanja=0;n.mau=1+(Math.random()*3|0);n.kenyang=Math.random()<.1}
  if(n.belanja<n.mau)return keLapak(n);
  if(!n.kenyang&&Math.random()<.9)return keKios(n);
  if(!antre&&Math.random()<.55&&keHalte(n))return;
  const u=pilih(UJUNG);pergi(n,u[0]+acak(-1.5,1.5),u[1]+acak(-1,1),'keujung')}
function keKursi(n){const k=KURSI.filter(k=>!k.isi);if(!k.length)return pergi(n,...pilih(TITIK),'jalan');const q=pilih(k);pergi(n,q.x,q.z,'kekursi');n.kursi=q;q.isi=n}
function gerakWarga(dt){for(const n of warga){
  if(n.angkot?.duduk){const {c,k}=n.angkot,[x,z,h]=KURSI_A[k];n.angkot.t+=dt;[n.x,n.z]=diAngkot(c,x,z);n.yaw=c.yaw+h*Math.PI/2;const d=Math.hypot(n.x-kam.position.x,n.z-kam.position.z);tampak(n.o,45);n.o.userData.badan.castShadow=false;if(n.tas)n.tas.visible=false;n.o.position.set(n.x,LANTAI_A,n.z);n.o.rotation.y=n.yaw;n.o.userData.tengok=[Math.sin(jamMain*.3+k)*.6,0];if(d<25)duduki(n.o,'duduk',dt);continue}
  const d=Math.hypot(n.x-kam.position.x,n.z-kam.position.z);tampak(n.o,JAUH);n.o.userData.badan.castShadow=d<(RINGAN?13:20);if(n.tas)n.tas.visible=n.belanja>0&&!n.kursi&&d<40;
  if(n.jalur.length&&n.jalur[0][2]&&!n.nyebrang&&!bolehNyebrang()){n.v=0;n.yaw=putarKe(n.yaw,Math.atan2(n.jalur[0][0]-n.x,n.jalur[0][1]-n.z),Math.min(1,dt*4))}
  else if(n.jalur.length){if(n.jalur[0][2])n.nyebrang=true;const[a,b]=n.jalur[0],dx=a-n.x,dz=b-n.z,r=Math.hypot(dx,dz);n.v=campur(n.v,n.laju*(n.nyebrang?1.25:1),Math.min(1,dt*5));
    const hx=aku.x-n.x,hz=aku.z-n.z;if(!naik&&!tumpang&&Math.hypot(hx,hz)<.8&&hx*dx+hz*dz>0){n.v=Math.min(n.v,.5);const k=(hx*dz-hz*dx>0?-1:1)*dt*1.1/(r||1),X=n.x+dz*k,Z=n.z-dx*k;if(!terblok(X,Z)){n.x=X;n.z=Z}else n.v=0} // menyingkir ke samping pemain
    if(r<n.v*dt+.12){if(n.jalur.shift()[2])n.nyebrang=false}else{
      if(n.v>.3&&d<40)for(const m of warga)if(m!==n&&!m.kursi&&Math.abs(m.x-n.x)<.5&&Math.abs(m.z-n.z)<.5){const ex=n.x-m.x,ez=n.z-m.z,e=Math.hypot(ex,ez);if(e<.5&&e>.01){const k=(.5-e)*dt*2/e,X=n.x+ex*k,Z=n.z+ez*k;if(!terblok(X,Z)){n.x=X;n.z=Z}}}
      n.x+=dx/r*n.v*dt;n.z+=dz/r*n.v*dt;n.yaw=putarKe(n.yaw,Math.atan2(dx,dz),1-Math.exp(-dt*8))}
    if(!n.jalur.length){n.x=a;n.z=b;if(n.st==='kekursi'){n.st=n.makan?'makan':'duduk';n.t=acak(18,45);n.x=n.kursi.x;n.z=n.kursi.z;n.yaw=n.kursi.yaw;n.makan=false}else if(n.st==='keantre'){n.st='antre';sebutPesanan(n)}else if(n.st==='kelapakku'){n.st='dilapakku';n.t=acak(4,7);pesanLapak(n)}else if(n.st==='kelapak'){n.st='belanja';n.t=acak(9,24)}else if(n.st==='kepesan'){n.st='pesan';n.t=acak(3,7)}else if(n.st==='keujung'){n.st='ujung';n.t=acak(1,6)}else if(n.st==='kehalte'){n.st='halte';n.t=acak(70,110)}else if(n.st==='naikangkot')dudukAngkot(n);else if(n.st==='turunangkot'){n.st='ujung';n.t=.4}else{n.st='diam';n.t=acak(3,10)}}
  }else{n.v=0;if(n.st==='antre')n.yaw=putarKe(n.yaw,Math.atan2(GB.x-n.x,GB.z-n.z),Math.min(1,dt*6));
    else{if(n.st==='belanja'||n.st==='pesan'||n.st==='halte'||n.st==='dilapakku')n.yaw=putarKe(n.yaw,n.hadap??n.yaw,Math.min(1,dt*5));if((n.t-=dt)<0)rencana(n)}}
  // menghindar dari kendaraan
  if(naik&&Math.abs(naik.v)>1.500){const dx=n.x-naik.x,dz=n.z-naik.z,r=Math.hypot(dx,dz);if(r<naik.r+1.1&&!n.kursi){n.x+=dx/r*dt*6;n.z+=dz/r*dt*6;naik.v*=1-dt*4;if(!(n.marah>jamMain)){n.marah=jamMain+6;ucap(n,pilih(NASKAH.marah),true);S.rep=Math.max(0,S.rep-.05)}}}
  n.o.position.set(n.x,.03,n.z);n.o.rotation.y=n.yaw;
  const da=Math.hypot(aku.x-n.x,aku.z-n.z);n.o.userData.tengok=da<3.4&&!naik&&(n.st==='antre'||n.o.userData.bicara>0||da<2.2)?[selisih(n.yaw,Math.atan2(aku.x-n.x,aku.z-n.z)),n.kursi&&!n.jalur.length?-.25:0]:n.st==='belanja'?[Math.sin(jamMain*.6+n.laju*40)*.45,.28]:null;
  n.ak=(n.ak||0)+dt;n.hit=(n.hit||0)+1;if(n.o.visible&&(d<17||n.hit%(d<40?kunci30?2:3:5)===0)){pose(n.o,n.jalur.length?'jalan':n.st==='duduk'||n.st==='makan'?n.st:n.st==='belanja'&&n.rendah?'jongkok':'diam',n.v,Math.min(.15,n.ak));n.ak=0}}
  sajikan();
  for(const p of penjual)if(tampak(p.o,45))pose(p.o,'diam',0,dt);
  for(const p of pedagang){const d=Math.hypot(p.x-kam.position.x,p.z-kam.position.z),a=Math.hypot(aku.x-p.x,aku.z-p.z);tampak(p.o,JAUH);p.o.userData.badan.castShadow=d<(RINGAN?13:20);p.ak+=dt;if(!p.o.visible||(d>17&&++p.hit%4))continue;p.o.userData.tengok=a<4.5&&!naik?[selisih(p.o.rotation.y,Math.atan2(aku.x-p.x,aku.z-p.z)),0]:null;pose(p.o,p.gaya,0,Math.min(.15,p.ak));p.ak=0}
  gerakPasar(jamMain,dt);
  if(mode==='main'&&!obrol&&(teriakT-=dt)<0){teriakT=acak(5,9);const L=[...pedagang,...mangkal.filter(b=>!b.c)].filter(p=>Math.hypot(aku.x-p.x,aku.z-p.z)<13);if(L.length){const p=pilih(L);ucap(p,pilih(p.teriak))}}}
let jamMain=0;const ucapan=[];
// "|" di dalam kalimat hanya pemisah rekaman, tidak ditampilkan
const tampil=t=>t.replace(/\s*\|\s*/g,' ').replace(/(^|[.!?] )([a-z])/g,(_,a,b)=>a+b.toUpperCase()).replace(/,$/,'!');
function ucap(n,t,penting=false){let u=ucapan.find(u=>u.n===n);if(!u){const e=document.createElement('div');e.className='ucap';$('ucapan').append(e);ucapan.push(u={n,e})}const x=u.e.textContent=tampil(t),l=Suara.lama(t);u.t=jamMain+Math.max(3.5,l+1);n.o.userData.bicara=l;u.h?.henti?.();const h=u.h=bersuara(n,t,penting);
  h.mulai=d=>{n.o.userData.bicara=d;if(u.e.textContent===x)u.t=jamMain+Math.max(3,d+.8)};return h}
/* ---------- suara orang bicara ---------- */
const jenisOrang=n=>n===aku?'pemain':(n.s||n.o).userData.suara||(n.s||n.o).userData.w?.jenis||n.jenis||'rizal',PANGGILAN=Object.values(SAPAAN),sapa=n=>{const a=(n.nama||'').split(' ')[0];return PANGGILAN.includes(a)?a:SAPAAN[jenisOrang(n)]||'Mas'},jarakKe=n=>n===aku||n===SUPIR?0:Math.hypot(n.o.position.x-aku.x,n.o.position.z-aku.z);
function bersuara(n,t,penting){const d=jarakKe(n),bisu={habis:false,sampai:performance.now()+Suara.lama(t)*1000};if(!A||S.bisu||d>15)return bisu;
  const dx=n.o.position.x-aku.x,dz=n.o.position.z-aku.z,pan=d<.5?0:jepit((-dx*Math.cos(cy)+dz*Math.sin(cy))/d,-1,1)*.7;return Suara.ucapkan(A,t,{jenis:jenisOrang(n),keras:jepit(1.1-d/14,.12,1),pan,penting:penting||d<.5,nada:(n.s||n.o).userData.nada||1})}
// Percakapan bergiliran: baris = [[siapa,teks]...], orang = [n0,n1]
let obrol=null,obrolT=4;
function mulaiObrol(orang,baris,penting=false){obrol?.h?.henti?.();obrol={orang,baris,i:0,h:null,jeda:0,penting}}
function jalanObrol(dt){
  if(!obrol){if((obrolT-=dt)<0){obrolT=acak(3,7);cariObrol()}return}
  const o=obrol;if(o.h){if(!o.h.habis&&performance.now()<o.h.sampai)return;o.h=null;o.jeda=.3}
  if((o.jeda-=dt)>0)return;const lain=o.orang.find(n=>n!==aku)||aku;
  if(o.i>=o.baris.length||jarakKe(lain)>(o.penting?7:13)||(!o.penting&&o.orang.some(n=>n.jalur?.length||n.angkot))){obrol=null;return}
  if(!o.penting&&!S.bisu&&Suara.sibuk())return; // tunggu orang lain selesai bicara
  const [k,t]=o.baris[o.i++];for(const n of o.orang)if(n.t!==undefined&&!n.jalur?.length)n.t=Math.max(n.t,8);o.h=ucap(o.orang[k],t,o.penting)}
// cari orang di dekat pemain yang pantas bercakap: pembeli dan pedagang, pemesan di kios, teman semeja
function cariObrol(){if(naik||tumpang)return;const P=[],dekat=warga.filter(n=>!n.jalur.length&&!n.angkot&&jarakKe(n)<12);
  for(const n of dekat){
    if(n.st==='belanja'&&n.titik){const i=LAPAK.findIndex(l=>l.titik.includes(n.titik)),p=pedagang[i];if(p)P.push(()=>mulaiObrol([n,p],dialogTawar(LAPAK[i].jenis,sapa(p))))}
    else if(n.st==='pesan'){const i=KIOS.map((k,i)=>[Math.hypot(k.x-n.x,k.z-n.z),i]).sort((a,b)=>a[0]-b[0])[0][1],p=penjual[i];P.push(()=>mulaiObrol([n,p],dialogPesan(KIOS[i].sub.split(' Rp')[0].toLowerCase(),sapa(p))))}
    else if(n.kursi){const m=dekat.find(m=>m!==n&&m.kursi&&Math.hypot(m.x-n.x,m.z-n.z)<2);if(m)P.push(()=>mulaiObrol([n,m],pilih(NASKAH.meja)))}}
  if(P.length)pilih(P)()}
function sebutPesanan(n){if(n.p)ucap(n,kataPesanan(n.p),mode==='masak')}
const pv=new THREE.Vector3();function gambarUcap(){for(let i=ucapan.length;i--;){const u=ucapan[i];if(jamMain>u.t){u.e.remove();ucapan.splice(i,1);continue}pv.copy(u.n.o.position);pv.y+=u.n.st==='duduk'||u.n.st==='makan'?1.55:2;pv.project(kam);u.e.hidden=pv.z>1;u.e.style.transform=`translate(${jepit((pv.x+1)/2*innerWidth,110,innerWidth-110)}px,${jepit((1-pv.y)/2*innerHeight,mode==='masak'?bawahKartu+u.e.offsetHeight+6:60,innerHeight)}px) translate(-50%,-100%)`}}

/* ---------- suara ---------- */
let A=null,desis,mesinG,mesinO;
function audio(){if(A){A.resume();return}try{A=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'playback'}); // penyangga besar: suara tidak putus saat gambar sedang berat
  
  const b=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(Math.random()<.02?1:.3);
  const isi=(tipe,f,v)=>{const s=A.createBufferSource(),q=A.createBiquadFilter(),g=A.createGain();s.buffer=b;s.loop=true;q.type=tipe;q.frequency.value=f;g.gain.value=v;s.connect(q).connect(g).connect(A.destination);s.start();return g};
  desis=isi('highpass',3500,0);mesinO=A.createOscillator();mesinO.type='sawtooth';mesinG=A.createGain();mesinG.gain.value=0;const f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=420;mesinO.connect(f).connect(mesinG).connect(A.destination);mesinO.start();Latar.siap(A);aturLatar();Suara.siap()}catch{A=null}}
// riuh terdengar di food court dan pasar, suara jalan makin keras di dekat aspal
function aturLatar(){const luar=(x,z,l,d)=>Math.hypot(Math.max(0,Math.abs(aku.x-x)-l),Math.max(0,Math.abs(aku.z-z)-d)),dekat=(j,r)=>jepit(1-j/r,0,1),
    jalan=Math.min(Math.abs(aku.z-JZ1),Math.abs(aku.z-JZ2),Math.abs(Math.abs(aku.x)-JX)),sepi=S.menit<330||S.menit>1350?.45:1;
  Latar.atur({bisu:S.bisu,musik:!S.tanpaMusik,malam:gelap,ramai:Math.max(dekat(luar(0,0,20,13),16),dekat(luar(0,52,30,9),14))*sepi,lalin:.12+.88*dekat(Math.max(0,jalan-5),24),jeda:mode==='jeda'||mode==='awal',bicara:!!obrol?.penting||Suara.penting()})}
function bunyi(...n){if(!A||S.bisu)return;n.forEach((f,i)=>{const o=A.createOscillator(),g=A.createGain(),t=A.currentTime+i*.08;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.13,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g).connect(A.destination);o.start(t);o.stop(t+.17)})}
// tinggi meja masak dan kartu pesanan, supaya pesan dan balon ucapan tidak menutupinya
let bawahKartu=0;{const ro=new ResizeObserver(()=>{document.body.style.setProperty('--dapur',$('dapur').offsetHeight+'px');bawahKartu=$('kartu').offsetHeight});ro.observe($('dapur'));ro.observe($('kartu'))}
let pesanT;function info(t){$('pesan').textContent=t;$('pesan').classList.add('on');clearTimeout(pesanT);pesanT=setTimeout(()=>$('pesan').classList.remove('on'),2600)}

/* ---------- isi gerobak 3D ---------- */
const matMatang=MK.bahanGoreng(),matMatangA=()=>matMatang;
for(const d of DL){const u=d.V=d.o.userData,asli=d.alat==='wajan',bakar=d.alat==='arang';
  u.wj=d.C.wajan.map((_,i)=>{const m=new THREE.Mesh(MK.geo[d.K[0]],asli?MK.bahanGoreng():MK.bahanItem());const a=i*Math.PI*2/7,r=i===7?0:asli?.165:.185;if(bakar)m.position.set(.2+i*.085,1.1,-.18);else m.position.set(.5+Math.sin(a)*r,1.112,-.16+Math.cos(a)*r);m.rotation.y=bakar?0:a+.4;m.visible=false;m.castShadow=true;m.userData.i=i;d.o.add(m);return m});
  const ms=asli?matMatangA():MK.bahanItem();
  u.etal=Array.from({length:20},(_,i)=>{const m=new THREE.Mesh(MK.geoK[d.K[0]],ms);m.position.set(.8-(i%10)*.178,1.035+(i>9?.045:0),.3+(bakar?0:i%2?.06:-.06));m.rotation.y=bakar?0:i*1.3;m.visible=false;m.castShadow=true;d.o.add(m);return m})}
let {bubur,top:topG,isi:isiPanci,wj,etal}=DA.V;
const gelembung=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,6,0,Math.PI*2,0,Math.PI/2),MK.matGelembung,120);gelembung.frustumCulled=gelembung.visible=false;ger.add(gelembung);const _gm=new THREE.Matrix4();
const uap=Array.from({length:12},(_,i)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:uapT(),transparent:true,opacity:0,depthWrite:false}));s.userData.f=i/12;ger.add(s);return s});
function uapT(){return uapT.t??=tekstur(kanvas(64,64,x=>{const g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'#fffc');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,64,64)}))}
function gambarGerobak(){
  const isi=[];for(const k in C.nampan)for(let i=0;i<C.nampan[k];i++)isi.push(k);etal.forEach((m,i)=>{m.visible=!!isi[i];if(isi[i])m.geometry=MK.geoK[isi[i]]});
  const b=C.mangkok;bubur.visible=topG.visible=!!b;if(DA.V.pisah)DA.V.pisah.visible=!!b&&b.aduk;if(DA.V.ganda){const s=!!b&&b.aduk,[m,n,k]=DA.V.ganda;m.visible=!s;n.visible=k.visible=s}MK.uAduk.value=b&&b.aduk?1:0;topG.clear();
  if(b)b.top.forEach(k=>{const m=new THREE.Mesh(MK.topping[k][0],MK.topping[k][1]);m.castShadow=m.receiveShadow=true;if(b.aduk&&DA.alat==='wajan'){m.position.y=-.005;m.scale.set(.86,.7,.86);m.rotation.y=k.length*1.7}topG.add(m)});isiPanci.visible=S.stok[BB.k]>0;for(const d of DL)d.V.hias.visible=!!S.up.lampu;
}

/* ---------- memasak ---------- */
function susunMeja(){$('mentah').innerHTML=DA.K.map((k,i)=>`<button class="bh" id="m-${k}" data-k="${k}">${ic(k,true)}<span></span></button>`).join('');
  $('topping').innerHTML=Object.keys(DA.top).map(k=>`<button class="bh" id="t-${k}" data-k="${k}" aria-pressed="false">${ic(k)}${T[k]}</button>`).join('');$('tuang').textContent=BB.tuang;$('aduk').textContent=DA.beda.tombol;$('adukpanci').textContent=BB.rawat}
susunMeja();
$('kartu').innerHTML=[0,1,2].map(i=>`<button id="k-${i}" data-i="${i}" hidden></button>`).join('');
function gambarDapur(){
  for(const k of DA.K){$('m-'+k).disabled=!S.stok[k];$('m-'+k).lastChild.textContent=G[k].n+' '+S.stok[k]}
  $('isi').innerHTML=`Etalase ${jumlahN()}/${muatN()}`+DA.K.map(k=>`<span>${ic(k)}<i>${C.nampan[k]||0}</i></span>`).join('');
  const b=C.mangkok;$('tuang').disabled=!!b||!S.stok[BB.k];$('aduk').disabled=DA.ganda?!!b||!S.stok[BB.k]:!b||b.aduk;$('buang').disabled=!b;$('porsi').textContent=`${BB.panci}: ${S.stok[BB.k]} porsi`;
  for(const k in DA.top){$('t-'+k).disabled=!b||b.aduk&&!DA.ganda;$('t-'+k).setAttribute('aria-pressed',!!b&&b.top.includes(k))}
  $('lapak').textContent=C.buka?'Tutup lapak':'Buka lapak';gambarGerobak();for(let i=0;i<3;i++)gambarKartu(i);
}
function gambarKartu(i){const n=C.antre[i],e=$('k-'+i);e.hidden=!n;if(!n)return;const p=n.p,g=Object.entries(p.g).map(([k,q])=>`<span class="row ${q?'':'done'}">${ic(k)}<i>${q||'ok'}</i></span>`).join('');
  e.innerHTML=`<b>${n.nama}</b><div class="bar"><i></i></div>${g?`<div class="row">${g}</div>`:''}${p.b?`<div class="${p.ok?'done':''}"><div class="row">${ic(p.b.aduk&&DA.ganda||BB.k)}${p.b.top.map(k=>ic(k)).join('')}</div><span class="tag ${p.b.aduk?'ad':''}">${p.b.aduk?DA.beda.ya:DA.beda.tidak}</span></div>`:''}`;
  e.setAttribute('aria-label',`Layani ${n.nama}: ${Object.entries(p.g).map(([k,q])=>q+' '+G[k].n).join(', ')}${p.b?` ${DA.ganda?'mangkok':BB.n} ${p.b.top.map(k=>T[k]).join(', ')}, ${p.b.aduk?DA.beda.ya:DA.beda.tidak}`:''}`)}
function goreng(k){if(!S.stok[k])return info(G[k].n+' habis. Beli di Toko Sembako.');const i=C.wajan.findIndex((x,i)=>!x&&i<slot());if(i<0)return info(DA.wadah+' penuh');S.stok[k]--;C.wajan[i]={k,t:0};wj[i].geometry=MK.geo[k];wj[i].visible=true;bunyi(330);gambarDapur()}
const matangT=k=>G[k].t*(S.up.kompor?.75:1),tahap=x=>x.t<matangT(x.k)?0:x.t<matangT(x.k)+GOSONG?1:2;
function angkat(i,diam){const x=C.wajan[i];if(!x)return false;const s=tahap(x);if(s===0){if(!diam)info('Belum matang, tunggu sebentar');return false}
  if(s===1){if(jumlahN()>=muatN()){info('Etalase penuh');return false}C.nampan[x.k]=(C.nampan[x.k]||0)+1;bunyi(784)}else bunyi(147);C.wajan[i]=null;wj[i].visible=false;return true}
function angkatSemua(){let n=0;for(let i=0;i<8;i++)if(angkat(i,true))n++;if(!n)info('Belum ada yang matang');gambarDapur()}
function racik(a,k){const b=C.mangkok;if(a==='tuang'){if(b||!S.stok[BB.k])return;S.stok[BB.k]--;C.mangkok={top:[],aduk:false};bunyi(262,330)}
  else if(a==='panci'){C.suhu=0;bunyi(294,349)}else if(a==='aduk'&&DA.ganda){if(b||!S.stok[BB.k])return;S.stok[BB.k]--;C.mangkok={top:[],aduk:true};bunyi(262,392)}else if(!b)return info(DA.ganda?'Isi mangkok dulu':BB.tuang+' dulu');else if(a==='aduk'){b.aduk=true;bunyi(392,349)}else if(a==='buang'){C.mangkok=null;bunyi(147)}
  else if(!b.aduk||DA.ganda){b.top.includes(k)?b.top.splice(b.top.indexOf(k),1):b.top.push(k);bunyi(494)}gambarDapur()}
function pesanan(){const asli=DA.alat==='wajan',p={d:DA.id,g:{},b:null,ok:false,harga:0},ada=DA.K.filter(k=>S.stok[k]+(C.nampan[k]||0)+C.wajan.filter(x=>x&&x.k===k&&tahap(x)<2).length-C.antre.reduce((a,n)=>a+(n?n.p.g[k]||0:0),0)>0),bub=S.stok[BB.k]-C.antre.filter(n=>n&&n.p.b&&!n.p.ok).length>0;
  if(!ada.length&&!bub)return null;const mau=bub&&(!ada.length||Math.random()<DA.campur);
  if(mau){const t=Object.keys(DA.top).sort(()=>Math.random()-.5).slice(0,1+(Math.random()*Math.min(4,2+S.layan/12)|0));p.b={top:t,aduk:Math.random()<.4};p.harga+=BB.j+t.length*1000}
  if(ada.length&&(!mau||Math.random()<(asli?.4:.75)))for(const k of ada.sort(()=>Math.random()-.5).slice(0,mau&&asli?1:1+(Math.random()*2|0))){const sisa=S.stok[k]+(C.nampan[k]||0)+C.wajan.filter(x=>x&&x.k===k&&tahap(x)<2).length-C.antre.reduce((a,n)=>a+(n?n.p.g[k]||0:0),0);p.g[k]=Math.min(sisa,1+(Math.random()*3|0));p.harga+=p.g[k]*G[k].j}
  p.maks=p.sabar=Math.max(45,75-S.layan*.4)+(milik(DA).dilapak?15:0);return p}
const keDunia=(x,z)=>[GB.x+x*Math.cos(GB.yaw)+z*Math.sin(GB.yaw),GB.z-x*Math.sin(GB.yaw)+z*Math.cos(GB.yaw)];
function lepas(i,puas){const n=C.antre[i];C.antre[i]=null;n.p=null;if(puas){n.makan=true;keKursi(n)}else pergi(n,...pilih(TITIK),'jalan');gambarKartu(i)}
function bubar(){for(let i=0;i<3;i++)if(C.antre[i])lepas(i,false)}
function layani(i){const n=C.antre[i];if(!n)return;if(n.st!=='antre')return info(n.nama+' masih berjalan ke gerobak');const p=n.p,b=C.mangkok;let beri=0,salah='';
  for(const k in p.g){const q=Math.min(p.g[k],C.nampan[k]||0);p.g[k]-=q;if(q)C.nampan[k]-=q;beri+=q}
  if(p.b&&!p.ok&&b){const kr=p.b.top.find(k=>!b.top.includes(k)),lb=b.top.find(k=>!p.b.top.includes(k));if(kr)salah='Kurang '+T[kr].toLowerCase()+'.';else if(lb)salah='Saya tidak pesan '+T[lb].toLowerCase()+'.';else if(b.aduk!==p.b.aduk)salah=DA.protes[p.b.aduk?0:1];else{p.ok=true;C.mangkok=null;beri++}}
  if(!Object.values(p.g).some(Boolean)&&(!p.b||p.ok)){const f=p.sabar/p.maks,tip=Math.round(p.harga*.25*f/100)*100;S.uang+=p.harga+tip;S.layan++;S.rep=Math.min(5,S.rep+.04+.06*f);ucap(n,pilih(NASKAH.puas),true);info(`+${rp(p.harga+tip)}, termasuk tip ${rp(tip)}`);bunyi(659,784,1047);lepas(i,true)}
  else if(salah){ucap(n,salah,true);info(`${n.nama}: "${salah}"`);if(!beri){p.sabar-=p.maks*.06;bunyi(196,165)}}else if(beri)bunyi(587,659);else info(n.nama+' masih menunggu pesanannya');
  gambarDapur()}
function jalanDapur(dt){
  const dekat=Math.hypot(aku.x-GB.x,aku.z-GB.z)<14&&!naik;let nyala=0,ubah=false;
  if(dekat&&!dorong){C.wajan.forEach((x,i)=>{if(!x)return;const a=tahap(x);x.t+=dt;const b=tahap(x),m=matangT(x.k);if(b<2)nyala++;if(a!==b){bunyi(...(b===1?[1175]:[165,131]));if(b===2)info(G[x.k].n+' gosong!');ubah=true}
      if(DA.alat==='wajan')wj[i].material.userData.uM.value=b===0?Math.pow(x.t/m,1.150):1+Math.pow(jepit((x.t-m)/GOSONG,0,1),1.500)*1.050;else{const c=DA.mentah,k=jepit((x.t-m)/GOSONG,0,1)**1.5,q=jepit(x.t/m,0,1);wj[i].material.color.setRGB(...c.map(v=>campur(campur(v,1,q),.16,k)))}
      if(DA.alat==='arang'){wj[i].rotation.z=Math.floor(x.t/1.6)*1.57;return}wj[i].position.y=1.112+Math.sin(jamMain*7+i*2)*.0022*(b<2);wj[i].rotation.x=Math.sin(jamMain*5+i)*.025*(b<2);wj[i].rotation.z=Math.cos(jamMain*4.300+i)*.025*(b<2)});
    if(mode==='masak'&&S.stok[BB.k]){C.suhu+=dt/50;if(C.suhu>=1){C.suhu=.3;S.stok[BB.k]=Math.max(0,S.stok[BB.k]-2);info(BB.gosong);bunyi(165,131);ubah=true}}
    for(let i=0;i<3;i++){const n=C.antre[i];if(!n||n.st!=='antre')continue;n.p.sabar-=dt;if(n.p.sabar<=0){S.rep=Math.max(0,S.rep-.2);ucap(n,NASKAH.lama[0],true);bunyi(220,175,147);lepas(i,false)}}
    if(C.buka&&(C.datang-=dt)<0){C.datang=acak(6,11)*(S.up.lampu?.7:1)*(milik(DA).dilapak?.8:1)*(1.3-S.rep*.08);const i=C.antre.indexOf(null);
      if(i>=0){const n=warga.filter(n=>!C.antre.includes(n)&&n.st!=='makan'&&!n.angkot&&!n.st.endsWith('lapakku')).map(n=>[Math.hypot(n.x-GB.x,n.z-GB.z),n]).sort((a,b)=>a[0]-b[0])[Math.random()*4|0]?.[1],p=n&&pesanan();
        if(p){n.p=p;pergi(n,...keDunia((1-i)*.95,1.45),'keantre');C.antre[i]=n;gambarKartu(i);if(mode==='masak')bunyi(440)}else if(n&&mode==='masak')info('Dagangan habis. Belanja dulu di Toko Sembako.')}}}
  if(desis)desis.gain.value=S.bisu||mode==='jeda'?0:Math.min(.07,nyala*.014);
  // minyak mendidih dan gelembung di sekitar gorengan
  MK.uT.value=MK.uW.value=jamMain;putarKipas(jamMain);aturDekat(aku.x,aku.z,[kam.position.x,kam.position.z,arX,arZ,arC]);MK.uP.value=campur(MK.uP.value,Math.min(1,nyala/4),Math.min(1,dt*3));const ada=C.wajan.map((x,i)=>x&&tahap(x)<2?i:-1).filter(i=>i>=0),bs=mode==='masak'||Math.hypot(aku.x-GB.x,aku.z-GB.z)<6;gelembung.visible=ada.length>0&&bs&&DA.alat!=='arang';
  if(gelembung.visible){for(let i=0;i<120;i++){const w=wj[ada[i%ada.length]].position,f=(jamMain*(1.1+(i%7)*.17)+i*.377)%1,put=Math.floor(jamMain*(1.1+(i%7)*.17)+i*.377),a=i*2.399+put*1.3,r=.046+((i*37+put*17)%23)/23*.024,z=(.0025+((i*13)%11)/11*.0052)*Math.sin(Math.min(1,f*1.15)*Math.PI*.62);_gm.makeScale(z,z*.8,z).setPosition(w.x+Math.cos(a)*r,1.1085,w.z+Math.sin(a)*r);gelembung.setMatrixAt(i,_gm)}gelembung.instanceMatrix.needsUpdate=true}
  uap.forEach((s,i)=>{const w=i<8,u=s.userData;u.f=(u.f+dt*.45)%1;const hidup=w?nyala>0:S.stok[BB.k]>0&&DA.alat!=='arang';s.material.opacity=hidup?Math.sin(u.f*Math.PI)*.2:0;s.position.set((w?.5:-.16)+Math.sin(i*2.1+u.f*3)*.12,1.18+u.f*.7,-.16+Math.cos(i*1.7)*.1);s.scale.setScalar(.12+u.f*.28)});
  if(ubah)gambarDapur();
  if(mode==='masak'){$('suhu').style.transform=`scaleX(${C.suhu})`;$('suhu').style.background=C.suhu>.7?'#ff5a45':'#ffc928';
    C.antre.forEach((n,i)=>{const e=n&&$('k-'+i).querySelector('.bar i');if(e){const f=n.p.sabar/n.p.maks;e.style.transform=`scaleX(${f})`;e.style.background=f>.5?'#1f9d55':f>.25?'#f0a000':'#cf2f22'}})}
}

/* ---------- antar pesanan ---------- */
let misi=null,tawar=null,tungguMisi=35;
const tanda=new THREE.Mesh(new THREE.CylinderGeometry(1.500,1.500,3,32,1,true),new THREE.MeshBasicMaterial({color:'#ffc928',transparent:true,opacity:.4,side:THREE.DoubleSide,depthWrite:false,map:tekstur(kanvas(4,64,x=>{const g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,'#fff0');g.addColorStop(1,'#fff');x.fillStyle=g;x.fillRect(0,0,4,64)}))}));tanda.visible=false;adegan.add(tanda);
function pesananBaru(x,z,jenis=DA.K){const t=pilih(TUJUAN),k=pilih(jenis),n=3+(Math.random()*4|0),d=Math.hypot(t[1]-x,t[2]-z);return{t,k,n,upah:n*G[k].j+Math.round(d*250/500)*500,w:Math.round(55+d*1.300),sisa:25}}
function tawarkan(){tawar=pesananBaru(GB.x,GB.z);const{t,k,n}=tawar;$('tn').textContent='Pesanan dari '+t[0];$('tt').textContent=`${n} ${G[k].n}, diantar. Bayaran ${rp(tawar.upah)}.`;$('telp').hidden=false;bunyi(880,1047,880,1047)}
function terima(){if(!tawar)return;misi={...tawar,bawa:false};tawar=null;$('telp').hidden=true;document.pointerLockElement||0;bunyi(659,880);cekBungkus(true)}
function cekBungkus(diam){if(!misi||misi.bawa)return;const q=DARI[misi.k],ada=q.C.nampan[misi.k]||0;if(ada<misi.n||Math.hypot(aku.x-q.pos.x,aku.z-q.pos.z)>5){if(!diam)info(`Butuh ${misi.n} ${G[misi.k].n} matang di etalase, baru ada ${ada}`);return}
  q.C.nampan[misi.k]-=misi.n;misi.bawa=true;misi.sisa=misi.w;tas.visible=true;tanda.visible=true;tanda.position.set(misi.t[1],1.500,misi.t[2]);info('Pesanan dibungkus. Ikuti tanda kuning di peta!');bunyi(523,784);gambarDapur()}
function jalanMisi(dt){
  if(tawar&&(tawar.sisa-=dt)<0){tawar=null;$('telp').hidden=true}
  if(S.layan>=2&&(kurirSiap()||!misi&&!tawar)&&(tungguMisi-=dt)<0){tungguMisi=kurirAntar()?acak(25,45):acak(50,80);if(tungguMisi>=50&&!misi&&!tawar)tawarkan()}
  if(misi&&misi.bawa){misi.sisa-=dt;tanda.rotation.y+=dt;tanda.material.opacity=.32+Math.sin(jamMain*4)*.1;
    if(Math.hypot(aku.x-misi.t[1],aku.z-misi.t[2])<2.600&&(!naik||Math.abs(naik.v)<4)){const telat=misi.sisa<0,b=telat?Math.round(misi.upah*.6/500)*500:misi.upah+Math.round(misi.sisa*60/500)*500;S.uang+=b;S.antar++;S.rep=jepit(S.rep+(telat?-.05:.15),0,5);info(telat?`Telat, dibayar ${rp(b)} saja`:`Pesanan sampai! +${rp(b)}`);bunyi(523,659,784,1047);misi=null;tas.visible=tanda.visible=false}}
}
function tugas(){let j='Tugas',t;
  if(tumpang?.isi){const q=depanAngkot(tumpang);[j,t]=[tumpang.henti?.kiri?'Angkot mau menepi':'Naik angkot S.12',q.misi?`Tujuan antaranmu, ${q.misi.n}, ${Math.round(q.misi.d)} m lagi.`:`Di depan: ${q.dekat.n}, ${Math.round(q.dekat.d)} m lagi. Bilang kiri kalau mau turun.`]}
  else if(tumpang)[j,t]=[tumpang.tujuan==='Keliling kota'?'Keliling kota naik becak':'Naik becak ke '+tumpang.tujuan,`${Math.max(0,Math.round(tumpang.sisa))} m lagi. Santai, lihat-lihat pemandangan.`];
  else if(misi)[j,t]=misi.bawa?[`Antar ke ${misi.t[0]}`,`${misi.sisa>0?Math.ceil(misi.sisa)+' detik lagi':'Sudah telat'}, jarak ${Math.round(Math.hypot(aku.x-misi.t[1],aku.z-misi.t[2]))} m. Naik motor biar cepat.`]:['Siapkan antaran',`${misi.n} ${G[misi.k].n} untuk ${misi.t[0]}. Matang ${DARI[misi.k].C.nampan[misi.k]||0}, lalu bungkus di gerobak ${DARI[misi.k].sebut}.`];
  else if(!S.layan)t=mode==='masak'?'Goreng atau racik sesuai kartu pesanan, lalu ketuk kartunya.':'Hampiri gerobakmu di depan food court dan mulai memasak.';
  else if(S.layan<2)t='Bagus! Layani satu pembeli lagi.';
  else if(!S.antar)t='Tunggu telepon pesanan antar, atau jalan-jalan dulu.';
  else if(S.energi<30)t='Energimu rendah. Makan di kios atau duduk sebentar.';
  else [j,t]=langkahUsaha();
  if($('ti').textContent!==t)$('ti').textContent=t;if($('tj').textContent!==j)$('tj').textContent=j}

/* ---------- usaha: banyak dagangan, lapak, karyawan, kurir ----------
   Semua upah dipotong dari hasil kerja mereka, jadi mempekerjakan orang tidak pernah membuat pemain berutang. */
const LANGKAH={gerobak:{n:d=>'Gerobak '+d.sebut,d:d=>'Buka dagangan baru: '+d.K.map(k=>G[k].n.toLowerCase()).join(', '),butuh:d=>d.dulu&&!milik(DG[d.dulu]).karyawan?'karyawan '+DG[d.dulu].sebut:''},
  lapak:{n:d=>'Lapak '+d.sebut,d:()=>'Tempat tetap di food court. Pembeli lebih sering datang dan lebih sabar',butuh:d=>milik(d).gerobak?'':'gerobak '+d.sebut},
  karyawan:{n:()=>'Karyawan',d:()=>'Menjaga lapak dan jualan sendiri, upah 20% dari penjualan',butuh:d=>milik(d).lapak?'':'lapak '+d.sebut},
  karyawan2:{n:()=>'Karyawan kedua',d:()=>'Pembeli di lapak dilayani hampir dua kali lebih cepat',butuh:d=>milik(d).karyawan?'':'karyawan pertama'}};
const KANTOR={belanja:{n:'Kurir bahan baku',d:'Belanja sendiri saat bahan menipis untuk semua dagangan, ongkos 10%',h:120000,s:'isi',butuh:()=>S.usaha.lapak?'':'lapak gorengan'},
  kurir:{n:'Kurir pesanan online',d:'Mengantar pesanan semua lapak yang ada karyawannya, upah 30%',h:150000,s:'antar',butuh:()=>S.usaha.karyawan?'':'karyawan gorengan'}},GROSIR=[-24,-48];
const punya=(k,d)=>!d?!!S.usaha[k]:k==='karyawan2'?milik(d).karyawan>1:!!milik(d)[k],kerja=d=>milik(d).karyawan>0&&!!milik(d).jaga,kerjaKurir=k=>!!S.usaha[k]&&!!S.usaha[KANTOR[k].s];
const punyaGerobak=()=>DL.filter(d=>milik(d).gerobak),bahanSemua=()=>punyaGerobak().flatMap(d=>[...d.K,d.dasar.k]),targetStok=k=>DASAR[k]?Math.ceil(S.usaha.target*.6):S.usaha.target;
// bahan yang belum dipesan pembeli di gerobak
const sediaan=k=>S.stok[k]-DARI[k].C.antre.reduce((a,n)=>a+(!n?0:DASAR[k]?(n.p.b&&!n.p.ok?1:0):n.p.g[k]||0),0);
/* --- bangunan --- */
const matSaji=MK.bahanItem();
for(const d of DL){const g=new THREE.Group(),alat=new THREE.Group(),papan=[0,1].map(i=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(5.6,1.15),matPapan(i?papanNama(d.merk,...d.warna,640,132,d.slogan):papanNama('LAPAK DIJUAL','#ffc928','#1f1712',640,132,rp(d.h.lapak)+', cocok untuk '+d.sebut)));m.position.set(0,3.4,1.125);return m});
  const pintu=mesh([P(kotak(5.58,2.64,.04),'#aab2b4',0,1.37,1.14)],MG.rolling,false);g.position.set(d.lp.x,.03,d.lp.z);g.rotation.y=d.lp.yaw;g.add(...papan,pintu,alat);adegan.add(g);
  const lathe=(a,s=28)=>new THREE.LatheGeometry(a.map(p=>new THREE.Vector2(...p)),s),L=[P(kotak(.66,.07,.5),'#aeb6b9',2.2,1.1,.68),P(kotak(1.44,.02,.42),'#c5ccce',1,1.08,.76)];let isi=new THREE.CircleGeometry(.262,32),mi=d.V.minyak.material,yi=1.248;
  if(d.alat==='wajan')L.push(P(tabung(.15,.15,.04,16),'#333',2.2,1.15,.68),P(lathe([[.001,0],[.14,.012],[.24,.05],[.3,.11],[.318,.115],[.31,.125],[.29,.118],[.23,.065],[.13,.03],[.001,.022]]),'#3b3d40',2.2,1.16,.68));
  else if(d.alat==='panci'){L.push(P(lathe([[.001,0],[.25,0],[.265,.02],[.265,.3],[.28,.305],[.27,.312],[.255,.3],[.25,.02],[.001,.012]]),'#c9ced1',2.2,1.14,.68));isi=new THREE.CircleGeometry(.255,32);yi=1.4}
  else{L.push(P(kotak(.8,.12,.03),'#33363a',2.2,1.19,.5),P(kotak(.8,.12,.03),'#33363a',2.2,1.19,.86),P(kotak(.03,.12,.38),'#33363a',1.8,1.19,.68),P(kotak(.03,.12,.38),'#33363a',2.6,1.19,.68));isi=new THREE.PlaneGeometry(.77,.33);yi=1.17}
  alat.add(mesh(L,M.logam),mesh([P(kotak(1.5,.34,.012),'#fff',1,1.25,1),P(kotak(.012,.34,.44),'#fff',.25,1.25,.78),P(kotak(.012,.34,.44),'#fff',1.75,1.25,.78),P(kotak(1.5,.012,.46),'#fff',1,1.42,.78)],M.kaca,false));
  const mn=new THREE.Mesh(isi,mi);mn.rotation.x=-Math.PI/2;mn.position.set(2.2,yi,.68);alat.add(mn);
  for(let i=0;i<12;i++){const k=d.K[i/3|0],m=new THREE.Mesh(MK.geoK[k],d.alat==='wajan'?matMatang:matSaji);m.position.set(.42+(i/3|0)*.38+(i%3)*.1,1.105,d.alat==='arang'?.74:.68+(i%2)*.16);m.rotation.y=d.alat==='arang'?0:i*1.3;m.userData.jual=k;m.userData.no=i%3;alat.add(m)}
  if(d.alat==='arang')for(let i=0;i<7;i++){const m=new THREE.Mesh(MK.geoK[d.K[i%2]],matSaji);m.position.set(1.9+i*.1,1.25,.68);alat.add(m)}
  Object.assign(d,{papan,pintu,isiLapak:alat,tutup:d.lp.kotak(-2.95,.1,-.8,1.15),meja:[null,null,null],jagaT:3,habisT:0,orang:d.staf.map(([j,nama],i)=>{const o=orangAcak(j),[x,z]=d.lp.ke(i?2.2:1.05,0);o.userData.nama=nama;o.position.set(x,.03,z);o.rotation.y=d.lp.yaw;adegan.add(o);return{o,nama,x,z,i}})})}
/* --- kurir --- */
const KURIR=[['kurir','rizal','Bang Rizal',12.25,'#e0792a'],['belanja','darto','Pak Joko',14.75,'#2a8a5a']].map(([id,j,nama,x,warna])=>{const o=buatMotor(),s=orangAcak(j);s.userData.nama=nama;s.position.set(0,0,-.32);o.userData.badan.add(s);o.userData.supir=s;
  const box=mesh([P(kotak(.46,.4,.42),warna,0,1.02,-.86),P(kotak(.47,.05,.43),'#f6f1e4',0,1.1,-.86)],M.licin);o.userData.badan.add(box);adegan.add(o);return{id,o,s,nama,warna,x,z:18.6,r:.5,rumah:{x,z:18.6},st:'parkir',c:null,bawa:null}});
const kurirParkir=()=>KURIR.filter(k=>S.usaha[k.id]&&!k.c),[KA,KB]=KURIR;
/* --- gerobak yang sedang dipakai pemain --- */
function pakai(d){if(d===DA)return;bubar();C.buka=false;DA=d;C=d.C;GB=d.pos;ger=d.o;BB=d.dasar;({bubur,top:topG,isi:isiPanci,wj,etal}=d.V);ger.add(gelembung,...uap);susunMeja();gambarDapur()}
function taruhDiLapak(d){const p=d.pos;[p.x,p.z]=d.lp.ke(-1.4,.35);p.yaw=d.lp.yaw}
function parkirLapak(d=DA){pakai(d);bubar();const dr=dorong;dorong=false;milik(d).dilapak=1;taruhDiLapak(d);pasangGerobak();aturUsaha();if(dr){[aku.x,aku.z]=d.lp.ke(-1.4,2.8);aku.yaw=cy=d.lp.yaw+Math.PI;info('Gerobak sudah masuk lapak')}bunyi(523,659);simpan()}
// Samakan tampilan dengan apa yang sudah dimiliki
function aturUsaha(){for(const d of DL){const u=milik(d),i=HALANG.indexOf(d.tutup),perlu=!u.lapak||!!u.dilapak;if(perlu&&i<0)HALANG.push(d.tutup);else if(!perlu&&i>=0)HALANG.splice(i,1);
    d.o.visible=d.o.matrixWorldAutoUpdate=!!u.gerobak;d.papan[0].visible=d.pintu.visible=!u.lapak;d.papan[1].visible=!!u.lapak;d.isiLapak.visible=u.karyawan>0;for(const s of d.orang)if(u.karyawan<=s.i)s.o.visible=s.o.matrixWorldAutoUpdate=false}
  for(const k of KURIR){if(k.st==='parkir'){k.x=k.rumah.x;k.z=k.rumah.z;k.o.position.set(k.x,0,k.z);k.o.rotation.y=0}if(!S.usaha[k.id])k.o.visible=k.o.matrixWorldAutoUpdate=false}}
/* --- karyawan --- */
// selama karyawan bekerja, gerobak yang ditinggal ditutup supaya pembelinya tidak menunggu sia-sia
function serahkan(){if(kerja(DA)&&C.buka){C.buka=false;bubar()}}
const stafDekat=n=>n.dg.orang[milik(n.dg).karyawan>1&&n.meja>1?1:0],diLapak=n=>n&&(n.st==='kelapakku'||n.st==='dilapakku');
function jagaLapak(d,dt){const u=milik(d),mj=d.meja,yaw=d.lp.yaw;for(let i=0;i<3;i++)if(mj[i]&&!(diLapak(mj[i])&&mj[i].dg===d&&mj[i].meja===i))mj[i]=null;d.habisT-=dt;
  for(const s of d.orang)if(u.karyawan>s.i&&tampak(s.o,RINGAN?32:45)){s.o.userData.tengok=Math.hypot(aku.x-s.x,aku.z-s.z)<4?[selisih(yaw,Math.atan2(aku.x-s.x,aku.z-s.z)),0]:null;pose(s.o,s.i&&mj.some(Boolean)?'dorong':'diam',0,dt)}
  if(u.karyawan){d.isiLapak.visible=Math.hypot(d.lp.x-kam.position.x,d.lp.z-kam.position.z)<30;if(d.isiLapak.visible)for(const m of d.isiLapak.children)if(m.userData.jual)m.visible=S.stok[m.userData.jual]>m.userData.no*3}
  if(!kerja(d)||(d.jagaT-=dt)>0)return;d.jagaT=acak(13,19)*(u.karyawan>1?.55:1)*(1.3-S.rep*.08);const i=mj.indexOf(null);if(i<0)return;
  if(![...d.K,d.dasar.k].some(k=>sediaan(k)>0)){if(d.habisT<=0){d.habisT=60;lapor(d.orang[0],'habis',`Bahan ${d.sebut} habis. Belanja dulu, atau pekerjakan kurir bahan baku.`)}return}
  const[x,z]=d.lp.ke(.75+i*.85,1.9),n=warga.filter(n=>!C.antre.includes(n)&&!diLapak(n)&&n.st!=='makan'&&!n.angkot&&!n.nyebrang).map(n=>[Math.hypot(n.x-x,n.z-z),n]).sort((a,b)=>a[0]-b[0])[Math.random()*4|0]?.[1];
  if(n){pergi(n,x,z,'kelapakku');n.hadap=yaw+Math.PI;n.meja=i;n.dg=d;mj[i]=n}}
function pesanLapak(n){const d=n.dg,p=n.beli={d:d.id,g:{},b:null},ada=d.K.filter(k=>sediaan(k)>0).sort(()=>Math.random()-.5),asli=d.alat==='wajan';
  if(sediaan(d.dasar.k)>0&&(!ada.length||Math.random()<(asli?.35:d.campur)))p.b={aduk:Math.random()<.4};
  if(!p.b||(!asli&&Math.random()<.65))for(const k of ada.slice(0,1+(Math.random()*2|0)))p.g[k]=Math.min(sediaan(k),1+(Math.random()*3|0));
  if(milik(d).karyawan&&(p.b||ada.length)&&!obrol&&mode==='main'&&jarakKe(n)<12)mulaiObrol([n,stafDekat(n)],[[0,kataPesanan(p)],[1,pilih(NASKAH.tunggu)]])}
function jualLapak(n){const p=n.beli||{g:{}},d=n.dg,u=milik(d);n.beli=null;let h=0;if(u.karyawan){for(const k in p.g){const q=Math.max(0,Math.min(p.g[k],sediaan(k)));S.stok[k]-=q;h+=q*G[k].j}if(p.b&&sediaan(d.dasar.k)>0){S.stok[d.dasar.k]--;h+=d.dasar.j+2000}}
  if(!h)return pergi(n,...pilih(TITIK),'jalan');h=Math.round(h*.8/100)*100;S.uang+=h;u.hasil+=h;u.laku++;S.rep=Math.min(5,S.rep+.01);if(jarakKe(n)<12){bunyi(784);if(!obrol)ucap(stafDekat(n),pilih(NASKAH.selamat))}
  if(mode==='masak')gambarDapur();n.makan=n.kenyang=true;keKursi(n)}
/* --- kurir: parkir > keluar > jalan > sampai > pulang > masuk > parkir --- */
const lapor=(n,k,t)=>{if(jarakKe(n)<15)ucap(n,pilih(NASKAH.staf[k]));info(t)};
const ruteMotor=(ax,az,x,z)=>lalin.JM.map(j=>{const s=titikJalur(j,ax,az);return{j,s,d:(titikJalur(j,x,z)-s+j.L)%j.L}}).sort((a,b)=>a.d-b.d)[0];
const kurirSiap=()=>kerjaKurir('kurir')&&KA.st==='parkir';
function kurirAntar(){if(!kurirSiap())return false;const ada=DL.filter(d=>milik(d).karyawan).flatMap(d=>d.K).filter(k=>sediaan(k)>=3);if(!ada.length)return false;const p=pesananBaru(KA.x,KA.z,ada);p.n=Math.min(p.n,sediaan(p.k));p.upah=Math.round(p.upah*.7/500)*500;S.stok[p.k]-=p.n;
  KA.bawa={stok:{[p.k]:p.n},p};suruh(KA,p.t[1],p.t[2]);lapor(KA,'antar',`${KA.nama} mengantar ${p.n} ${G[p.k].n} ke ${p.t[0]}`);if(mode==='masak')gambarDapur();return true}
let cekT=2,kurangT=0;
function kurirBelanja(){const BAHAN=bahanSemua();if(!kerjaKurir('belanja')||KB.st!=='parkir'||!BAHAN.some(k=>S.stok[k]<=targetStok(k)*.4))return;const isi={};let modal=0;
  // isi yang paling kurang dulu, sisakan Rp10.000 di kantong pemain
  for(;;){const k=BAHAN.filter(k=>S.stok[k]+(isi[k]||0)<targetStok(k)).sort((a,b)=>(S.stok[a]+(isi[a]||0))/targetStok(a)-(S.stok[b]+(isi[b]||0))/targetStok(b)).find(k=>(modal+bar(k).m)*1.1<=S.uang-10000);if(!k)break;isi[k]=(isi[k]||0)+1;modal+=bar(k).m}
  const n=Object.values(isi).reduce((a,b)=>a+b,0);if(n<5){if(kurangT<=0){kurangT=90;lapor(KB,'kurang','Uangmu kurang untuk belanja bahan')}return}
  const h=Math.round(modal*1.1/100)*100;S.uang-=h;KB.bawa={stok:isi,n};suruh(KB,...GROSIR);lapor(KB,'belanja',`${KB.nama} belanja ${n} bahan ke grosir, ${rp(h)}`);simpan()}
function suruh(k,x,z){k.tujuan=[x,z];k.r1=ruteMotor(k.x,k.z,x,z);k.st='keluar';k.umur=0}
function naikJalur(k,r){if(k.c)lalin.splice(lalin.indexOf(k.c),1);const p=titikDi(r.j,r.s);k.c={o:k.o,j:r.j,s:r.s,v:k.c?0:3,maks:8,x:k.x,z:k.z,yaw:k.o.rotation.y,sewa:k,sisa:r.d,geser:{x:k.x-p.x,z:k.z-p.y}};lalin.push(k.c);k.umur=0}
function lurus(k,x,z,dt){const dx=x-k.x,dz=z-k.z,d=Math.hypot(dx,dz),v=Math.min(5,d*1.5+.6)*dt;if(d<=v+.05)return true;k.x+=dx/d*v;k.z+=dz/d*v;k.o.rotation.y=putarKe(k.o.rotation.y,Math.atan2(dx,dz),1-Math.exp(-dt*5));k.o.position.set(k.x,0,k.z);for(const r of k.o.userData.roda)r.userData.putar.rotation.x+=v/.32;return false}
function sampaiTujuan(k){const b=k.bawa;k.bawa=null;if(!b)return;if(k===KA){S.uang+=b.p.upah;milik(DARI[b.p.k]).hasil+=b.p.upah;S.antar++;S.rep=Math.min(5,S.rep+.05);lapor(k,'sampai',`Pesanan ke ${b.p.t[0]} sampai, +${rp(b.p.upah)}`);bunyi(659,784);simpan()}else k.bawa=b}
function gerakKurir(k,dt){if(!S.usaha[k.id])return;const r=k.rumah;k.umur=(k.umur||0)+dt;
  if(k.st==='keluar'){const p=titikDi(k.r1.j,k.r1.s);if(lurus(k,p.x,p.y,dt)){naikJalur(k,k.r1);k.st='jalan'}}
  else if(k.c){const c=k.c;k.x=c.x;k.z=c.z;const tiba=c.sisa<.35||k.umur>150; // 150 detik: jalan terhalang, anggap sampai
    if(k.st==='jalan'&&tiba){k.st='sampai';k.umur=0;c.maks=0;sampaiTujuan(k)}
    else if(k.st==='sampai'&&k.umur>4){naikJalur(k,ruteMotor(k.x,k.z,r.x,r.z));k.st='pulang'}
    else if(k.st==='pulang'&&tiba){lalin.splice(lalin.indexOf(c),1);k.c=null;k.st='masuk';if(Math.hypot(k.x-r.x,k.z-r.z)>20){k.x=r.x;k.z=r.z}}}
  else if(k.st==='masuk'){if(lurus(k,r.x,r.z,dt)){k.st='parkir';if(k.bawa){for(const b in k.bawa.stok)S.stok[b]+=k.bawa.stok[b];lapor(k,'isi',`${k.nama} kembali, ${k.bawa.n} bahan masuk`);k.bawa=null;gambarDapur();simpan()}}}
  else k.o.rotation.y=putarKe(k.o.rotation.y,0,Math.min(1,dt*3));
  if(!k.c&&tampak(k.o,70))pose(k.s,'motor',0,dt)}
function ulangKurir(){for(const k of KURIR){if(k.c)lalin.splice(lalin.indexOf(k.c),1);k.c=k.bawa=null;k.st='parkir'}}
function jalanUsaha(dt){for(const d of DL)if(milik(d).lapak)jagaLapak(d,dt);for(const k of KURIR)gerakKurir(k,dt);kurangT-=dt;if((cekT-=dt)<0){cekT=2;kurirBelanja()}}
/* --- petunjuk langkah berikutnya --- */
const URUTAN=[[DG.gorengan,'lapak'],[DG.gorengan,'karyawan'],[null,'belanja'],[null,'kurir'],...DL.slice(1).flatMap(d=>['gerobak','lapak','karyawan'].map(k=>[d,k])),...DL.map(d=>[d,'karyawan2'])];
const hargaUsaha=(d,k)=>d?d.h[k]:KANTOR[k].h,totalUsaha=k=>DL.reduce((a,d)=>a+milik(d)[k],0);
function langkahUsaha(){for(const [d,k] of URUTAN)if(!punya(k,d)){const h=hargaUsaha(d,k),s=h-S.uang,t=!d?'mempekerjakan '+KANTOR[k].n.toLowerCase():{gerobak:`beli gerobak ${d.sebut}`,lapak:`beli lapak ${d.sebut} di food court`,karyawan:`mempekerjakan karyawan ${d.sebut}`,karyawan2:`menambah karyawan ${d.sebut}`}[k];
    return['Kembangkan usaha',s>0?`Kumpulkan ${rp(h)} untuk ${t}. Kurang ${rp(s)}.`:`Uangmu cukup untuk ${t}. ${sentuh?'Buka Menu, lalu Usaha':'Tekan U'}.`]}
  return['Raja food court',`Hasil usaha ${rp(totalUsaha('hasil'))}. ${S.layan+totalUsaha('laku')} pembeli dilayani, ${S.antar} pesanan diantar.`]}
function beliUsaha(k,d){const u=d?milik(d):S.usaha;S.uang-=hargaUsaha(d,k);if(k==='karyawan2')u.karyawan=2;else u[k]=1;if(k==='karyawan')d.jagaT=2;
  if(k==='gerobak'){for(const b of d.K)S.stok[b]+=6;S.stok[d.dasar.k]+=8;const p=d.pos;[p.x,p.z,p.yaw]=d.g;for(let i=0;i<8&&(punyaGerobak().some(q=>q!==d&&Math.hypot(q.pos.x-p.x,q.pos.z-p.z)<2.3)||Math.hypot(aku.x-p.x,aku.z-p.z)<1.3);i++)p.z-=i%2?-2.4*(i+1)/2:2.4*(i+1)/2;for(let i=0;i<4;i++)dorongKeluar(p,.98);pasangGerobak(d)}
  aturUsaha();bunyi(523,659,784,1047);const n=!d?(k==='kurir'?KA:KB):k==='karyawan'?d.orang[0]:k==='karyawan2'?d.orang[1]:null;simpan();
  return n?()=>{if(jarakKe(n)<15)ucap(n,NASKAH.staf.mulai[0],true);info(n.nama+' mulai bekerja untukmu')}:()=>info(k==='gerobak'?`Gerobak ${d.sebut} datang, lengkap dengan bahan! Ada di depan food court`:`Lapak ${d.sebut} sekarang milikmu! Tekan E di depannya untuk masak di sini`)}
let sambutan=[];
/* pl = yang dipilih untuk dibeli: {id,k,d,n}. Uang baru dipotong setelah tombol Beli di bawah ditekan. */
function usaha(gulir=0,m='main',pl=null){if(mode==='main'||mode==='masak')m=mode;mode='jeda';const u=S.usaha,baru1=DL.find(d=>!milik(d).gerobak),siap=baru1&&!LANGKAH.gerobak.butuh(baru1),tampil=[...(siap?[baru1]:[]),...punyaGerobak().reverse()],nanti=baru1&&!siap?[baru1]:[];
  const tombol=(id,n,ket,h,p,s,b)=>`<button id="us-${id}" ${p?(s===null?'disabled':`aria-pressed="${!!s}"`):b?'disabled':pl?.id===id?'class="pilih"':''}><span><b>${n}</b><small>${b&&!p?`Butuh ${b} dulu`:ket}</small></span><em>${p?(s===null?'Punya':s?'Kerja':'Libur'):rp(h)}</em></button>`;
  const bagian=L=>L.map(d=>{const q=milik(d);return`<section><h3>${d.nama}</h3>${q.laku?`<p style="margin:-4px 0 8px"><small>${q.laku} pembeli dilayani karyawan, hasil ${rp(q.hasil)}</small></p>`:''}<div class="upg dua">${Object.keys(LANGKAH).filter(k=>q.gerobak?k!=='gerobak':k==='gerobak').map(k=>tombol(d.id+'-'+k,LANGKAH[k].n(d),LANGKAH[k].d(d),d.h[k],punya(k,d),k==='karyawan'?q.jaga:null,LANGKAH[k].butuh(d))).join('')}</div></section>`}).join('');
  const ket=k=>k==='kurir'&&KA.bawa?'Sedang mengantar ke '+KA.bawa.p.t[0]:k==='belanja'&&KB.bawa?'Sedang belanja ke grosir':KANTOR[k].d;
  const harga=pl?hargaUsaha(pl.d,pl.k):0,kurang=S.uang<harga;
  panel(`<header><h2>Usaha</h2><p>${u.lapak?`Hasil karyawan dan kurir sejauh ini ${rp(totalUsaha('hasil'))}. Ketuk yang sedang kerja untuk meliburkannya.`:'Mulai dari gerobak, beli lapak, lalu pekerjakan orang. Setelah itu buka dagangan berikutnya.'}</p></header>${bagian(tampil)}<section><h3>Kurir</h3><div class="upg dua">${Object.entries(KANTOR).map(([k,q])=>tombol(k,q.n,ket(k),q.h,!!u[k],u[q.s],q.butuh())).join('')}${u.belanja?`<button id="us-target"><span><b>Batas isi bahan</b><small>Kurir mengisi tiap bahan sampai jumlah ini</small></span><em>${u.target}</em></button>`:''}</div></section>${bagian(nanti)}${pl?`<footer class="kasir"><div id="rincian"><span>${pl.n} <b>${rp(harga)}</b></span></div><div class="hitung"><span>Uang <b>${rp(S.uang)}</b></span><span>Harga <b class="big">${rp(harga)}</b></span><span class="${kurang?'kurang':''}">${kurang?'Uang kurang':'Sisa'} <b>${rp(Math.abs(S.uang-harga))}</b></span></div><div class="tb2"><button class="btn p" id="batalU">Batal</button><button class="btn m" id="beliU" ${kurang?'disabled':''}>${kurang?'Uang kurang':'Beli'}</button></div></footer>`:`<footer><span class="big" style="font-size:26px">${rp(S.uang)}</span><button class="btn m" id="tutupU">Selesai</button></footer>`}`);
  $('panel').scrollTop=gulir;const pilihU=(id,k,d,n)=>{bunyi(587);usaha($('panel').scrollTop,m,pl?.id===id?null:{id,k,d,n});$('us-'+id).focus({preventScroll:true})},lagi=k=>{usaha($('panel').scrollTop,m);$('us-'+k)?.focus({preventScroll:true})},saklar=(o,s)=>{o[s]=o[s]?0:1;bunyi(o[s]?587:294)};
  for(const d of[...tampil,...nanti])for(const k in LANGKAH){const e=$('us-'+d.id+'-'+k);if(e)e.onclick=()=>{if(!punya(k,d))return pilihU(d.id+'-'+k,k,d,/^karyawan/.test(k)?LANGKAH[k].n(d)+' '+d.sebut:LANGKAH[k].n(d));saklar(milik(d),'jaga');lagi(d.id+'-'+k)}}
  for(const k in KANTOR)$('us-'+k).onclick=()=>{if(!u[k])return pilihU(k,k,undefined,KANTOR[k].n);saklar(u,KANTOR[k].s);lagi(k)};
  if(u.belanja)$('us-target').onclick=()=>{u.target={15:25,25:40,40:15}[u.target]||15;bunyi(494);lagi('target')};
  if(pl){$('batalU').onclick=()=>{bunyi(440);lagi(pl.id)};$('beliU').onclick=()=>{if(punya(pl.k,pl.d))return lagi(pl.id);if(S.uang<harga){info('Uangmu kurang '+rp(harga-S.uang));return usaha($('panel').scrollTop,m,pl)}
    sambutan.push(beliUsaha(pl.k,pl.d));info(`${pl.n} dibeli, ${rp(harga)}. Sisa uang ${rp(S.uang)}`);lagi(pl.k==='gerobak'?pl.d.id+'-lapak':pl.id)}}
  else $('tutupU').onclick=()=>{mode=m;if(m==='main')serahkan();tutupPanel();gambarDapur();simpan();sambutan.forEach((f,i)=>setTimeout(f,i*2800));sambutan=[]}}

/* ---------- tawar-menawar di pasar ----------
   Pedagang punya harga terendah yang dirahasiakan (batas) dan kesabaran. Tawaran di atas batas biasanya diterima;
   kalau ditolak, harganya turun sedikit. Tawaran nekat menghabiskan kesabaran dua kali lipat. */
let nego=null;
const ribu=n=>rp(n*1000),bilang=(...b)=>mulaiObrol([aku,nego.pd],b,true);
function mulaiNego(pd,d){const lama=pd.nego;nego=lama&&jamMain<lama.sampai?lama:pd.nego={pd,d,harga:d.h,batas:Math.min(d.h-1,bulatHarga(d.h*acak(.52,.75))),sabar:2+(Math.random()*2|0),sampai:jamMain+90,dipanggil:false};
  bilang([0,`${permisi(sapa(pd))}|${d.b} berapa?`],[1,`${sebutHarga(nego.harga)}|${pilih(nego.sabar>0?NASKAH.bagus:NASKAH.pas)}`]);aksiKunci=''}
function hasilBeli(d){return d.stok?Object.entries(d.stok).map(([k,n])=>bar(k).n+' +'+n).join(', '):d.energi?'Energi +'+d.energi:'Reputasi naik'}
function aksiNego(){const g=nego,L=[['E','Beli '+ribu(g.harga),()=>bayarNego(pilih(NASKAH.bungkus))]];
  if(g.sabar>0){const a=bulatHarga(g.harga*.82),b=bulatHarga(g.harga*.6);if(a<g.harga)L.push(['F','Tawar '+ribu(a),()=>tawarNego(a)]);if(b<a)L.push(['R','Tawar nekat '+ribu(b),()=>tawarNego(b)])}
  L.push(['G','Tidak jadi',batalNego]);return L}
function tawarNego(p){const g=nego,kata=`${pilih(NASKAH.mahal)}|${tawarHarga(p)}`;if(S.uang<p*1000)return info('Uangmu kurang');
  if(p>=g.batas&&Math.random()<.85){g.harga=p;return bayarNego(kata,pilih(NASKAH.setuju))}
  const nekat=p<g.batas*.85;g.sabar-=nekat?2:1;g.harga=Math.min(g.harga,Math.max(g.batas,bulatHarga((g.harga+Math.max(p,g.batas))/2)));
  bilang([0,kata],[1,`${pilih(nekat?NASKAH.nekat:NASKAH.belum)}|${sebutHarga(g.harga)}${g.sabar>0?'':'|'+pilih(NASKAH.pas)}`]);bunyi(294)}
function bayarNego(kata,setuju){const g=nego,d=g.d,h=g.harga*1000;if(S.uang<h)return info('Uangmu kurang');if(d.energi&&S.energi>97)return info('Masih kenyang');if(d.rep&&S.rep>=5)return info('Reputasimu sudah penuh');
  S.uang-=h;for(const k in d.stok)S.stok[k]+=d.stok[k];if(d.energi)S.energi=Math.min(100,S.energi+d.energi);if(d.rep)S.rep=Math.min(5,S.rep+d.rep);
  const hemat=d.h-g.harga;bilang([0,kata],[1,(setuju?setuju+'|':'')+pilih(NASKAH.laku)]);info(`${d.n}: ${hasilBeli(d)}${hemat>0?'. Hemat '+ribu(hemat):''}`);bunyi(523,659,784);g.pd.nego=null;nego=null;gambarDapur();simpan()}
function batalNego(){const g=nego,pamit=pilih(NASKAH.pergi);
  if(!g.dipanggil&&g.harga>g.batas&&Math.random()<.45){g.dipanggil=true;g.harga=g.batas;g.sabar=0;return bilang([0,pamit],[1,`${NASKAH.panggil[0]}|${sebutHarga(g.harga)}|${pilih(NASKAH.pas)}`])}
  bilang([0,pamit],[1,NASKAH.balik[0]]);nego=null}

/* ---------- aksi di sekitar pemain ---------- */
let aksi=[],aksiKunci='';
function cariAksi(){const r=aksiDekat();if(mode==='main'&&!tumpang&&!naik&&!dorong&&!aku.duduk){const a=aksiAngkot();if(a)r.push(a)}return r}
function aksiDekat(){const r=[],jr=(x,z)=>Math.hypot(aku.x-x,aku.z-z),[dG,dK]=punyaGerobak().map(d=>[jr(d.pos.x,d.pos.z),d]).sort((a,b)=>a[0]-b[0])[0];
  if(mode!=='main')return r;
  if(tumpang?.isi)return tumpang.henti?.kiri?[]:[['E','Kiri, Bang!',bilangKiri]];
  if(tumpang)return[['E','Turun di sini',()=>turunBecak(false)]];
  if(naik)return[['E','Turun',turun],['H','Klakson',()=>klakson(.08)]];if(aku.duduk)return[['E',aku.makan?'Sudah kenyang':'Berdiri',()=>{selesaiMakan();const k=aku.duduk;k.isi=null;aku.duduk=null;aku.x=k.x-Math.sin(k.yaw)*.6;aku.z=k.z-Math.cos(k.yaw)*.6}]];
  const [dL,lp]=DL.map(d=>[jr(...d.lp.ke(0,1.9)),d]).sort((a,b)=>a[0]-b[0])[0],us=milik(lp),bungkus=d=>{if(misi&&!misi.bawa&&DARI[misi.k]===d)r.push(['T','Bungkus antaran',()=>cekBungkus()])};
  if(dorong)return[...(milik(DA).lapak&&jr(...DA.lp.ke(0,1.9))<4.2?[['E','Parkir di lapak',()=>parkirLapak()]]:[]),['G','Lepas gerobak',lepasDorong]];
  if(dL<2.7&&us.lapak){const dkt=us.dilapak||(dG<2.1&&dK===lp);r.push(['E','Masak di lapak '+lp.sebut,()=>{if(!us.dilapak)parkirLapak(lp);mulaiMasak(lp)}],['R','Urus usaha',()=>usaha()]);if(dkt){r.push(['G','Dorong gerobak',()=>mulaiDorong(lp)]);bungkus(lp)}return r}
  if(dG<2.100){r.push(['E',dK.id==='gorengan'?'Masak dan jualan':'Masak '+dK.sebut,()=>mulaiMasak(dK)],['G','Dorong gerobak',()=>mulaiDorong(dK)]);if(dL<2.7)r.push(['R','Beli lapak '+lp.sebut,()=>usaha()]);bungkus(dK);return r}
  if(dL<2.7)return[['E',`Beli lapak ${lp.sebut} ${rp(lp.h.lapak)}`,()=>usaha()]];
  const k=kend.find(k=>jr(k.x,k.z)<k.r+1.300);if(k)return[['E','Naik '+k.n,()=>naiki(k)]];
  const s=KIOS.find(s=>jr(s.x,s.z)<1.900);if(s)return[['E',s.n==='Toko Sembako'?'Belanja bahan':`Beli ${s.sub.split(' Rp')[0].toLowerCase()} Rp${s.sub.split(' Rp')[1]}`,()=>s.n==='Toko Sembako'?toko():jajan(s)]];
  const bc=mangkal.find(b=>(!b.c||b.c.tunggu>0)&&jr(b.x,b.z)<2.3);if(bc)return[['E','Naik becak '+bc.nama,()=>pesanBecak(bc)]];
  const kk=KAKI.find(k=>jr(k.x,k.z)<1.8||jr(k.vx,k.vz)<1.5);if(kk)return[['E',`Beli ${kk.n} ${rp(kk.h)}`,()=>jajanKaki(kk)]];
  if(nego){if(jr(nego.pd.x,nego.pd.z)<4)return aksiNego();nego=null}
  const pd=pedagang.filter(p=>jr(p.x,p.z)<2.9).sort((a,b)=>jr(a.x,a.z)-jr(b.x,b.z))[0];if(pd){const d=DAGANG[LAPAK[pedagang.indexOf(pd)]?.jenis];return[['E',d?'Beli '+d.n.toLowerCase():'Sapa '+pd.nama,()=>d?mulaiNego(pd,d):mulaiObrol([aku,pd],[[0,permisi(sapa(pd))],[1,pilih(pd.teriak)]],true)]]}
  const n=warga.map(n=>[jr(n.x,n.z),n]).filter(a=>a[0]<1.700).sort((a,b)=>a[0]-b[0])[0];if(n)r.push(['E','Ngobrol dengan '+n[1].nama,()=>{const w=n[1];if(!w.kursi&&!w.jalur.length)w.yaw=Math.atan2(aku.x-w.x,aku.z-w.z);mulaiObrol([aku,w],[[0,halo(sapa(w))],[1,pilih(['haji','nenek'].includes(jenisOrang(w))&&Math.random()<.6?NASKAH.sepuh:NASKAH.obrol)]],true)}]);
  const q=KURSI.map(k=>[jr(k.x,k.z),k]).filter(a=>a[0]<1.200&&!a[1].isi).sort((a,b)=>a[0]-b[0])[0];if(q)r.push([n?'G':'E','Duduk',()=>{q[1].isi=aku;aku.duduk=q[1];aku.v=0}]);
  return r}
function gambarAksi(){aksi=cariAksi();const k=aksi.map(a=>a[0]+a[1]).join();if(k===aksiKunci)return;aksiKunci=k;$('aksi').innerHTML=aksi.map((a,i)=>`<button data-i="${i}"><span class="k">${a[0]}</span>${a[1]}</button>`).join('')}
$('aksi').onclick=e=>{const b=e.target.closest('button');if(b)aksi[+b.dataset.i]?.[2]()};
function jajan(s){const h=+s.sub.split(' Rp')[1].replace('.','');if(S.uang<h)return info('Uangmu kurang');if(S.energi>97)return info('Masih kenyang');S.uang-=h;S.energi=Math.min(100,S.energi+h/250);{const p=penjualOf(s);mulaiObrol([aku,p],[[0,`${permisi(sapa(p))}|${s.sub.split(' Rp')[0].toLowerCase()} satu, ya.`],[1,pilih(NASKAH.selamat)]],true)}bunyi(523,659)}
// Jajan di gerobak kaki lima: duduk di bangku plastik, energi naik sedikit demi sedikit selama makan
const piring={};for(const j in JAJANAN)piring[j]=hidanganKaki(j);
function jajanKaki(k){if(S.uang<k.h)return info('Uangmu kurang');if(S.energi>97)return info('Masih kenyang');S.uang-=k.h;const b=k.bangku.slice().sort((a,b)=>Math.hypot(a.x-aku.x,a.z-aku.z)-Math.hypot(b.x-aku.x,b.z-aku.z))[0],p=pedagang.find(p=>p.x===k.vx&&p.z===k.vz);
  aku.duduk=b;aku.v=0;cy=b.yaw+.9;cp=.3;aku.makan={j:k.jenis,n:k.n,sisa:k.e,laju:k.e/8};if(p)ucap(p,pilih(NASKAH.kaki[k.jenis]));bunyi(523,659);simpan()}
function selesaiMakan(){if(!aku.makan)return;S.energi=Math.min(100,S.energi+aku.makan.sisa);piring[aku.makan.j].visible=false;aku.makan=null}
const penjualOf=s=>penjual[KIOS.indexOf(s)];
function mulaiMasak(d=DA){pakai(d);mode='masak';C.buka=true;document.exitPointerLock?.();$('masak').hidden=false;document.body.classList.add('memasak');const[x,z]=keDunia(0,-1.250);aku.x=x;aku.z=z;aku.yaw=GB.yaw;aku.v=0;gambarDapur();if(!S.layan)info('Lapak buka! Goreng dulu, pembeli segera datang.')}
function selesaiMasak(){mode='main';$('masak').hidden=true;document.body.classList.remove('memasak');aku.o.visible=true;cy=GB.yaw;cp=.2;if(milik(DA).dilapak){[aku.x,aku.z]=DA.lp.ke(-1.4,2.8);aku.yaw=cy=GB.yaw+Math.PI}serahkan();simpan()}
function mulaiDorong(d=DA){pakai(d);bubar();if(milik(d).dilapak){milik(d).dilapak=0;[GB.x,GB.z]=d.lp.ke(-1.4,3);aturUsaha();pasangGerobak()}dorong=true;aku.yaw=GB.yaw;[aku.x,aku.z]=keDunia(0,-1.450);cy=GB.yaw;info('Dorong gerobak ke tempat ramai mana pun')}
function lepasDorong(){dorong=false;simpan()}
function naiki(k){naik=k;lepasStik();lepasPedal();aku.v=0;cy=k.yaw;cp=.22;audio();bunyi(196,262,330);info(sentuh?'Panah kiri untuk belok, gas dan rem di kanan':'W gas, S rem atau mundur, A dan D belok')}
function turun(){const k=naik;lepasPedal();k.v=0;naik=null;for(const s of[1,-1]){const o={x:k.x+Math.cos(k.yaw)*s*(k.r+.75),z:k.z-Math.sin(k.yaw)*s*(k.r+.75)},a={...o};dorongKeluar(o,.32);if(Math.hypot(o.x-a.x,o.z-a.z)<.3||s<0){aku.x=o.x;aku.z=o.z;break}}aku.yaw=k.yaw;aku.o.visible=true;aku.o.rotation.set(0,k.yaw,0)}

/* ---------- masukan ---------- */
const tb={},stik={x:0,y:0};let lariS=false;const ketik=new Set(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' ']);
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();
  if(mode==='main'&&!panelBuka){if(ketik.has(k))e.preventDefault();tb[k]=true;if(e.repeat)return;
    const a=aksi.find(a=>a[0].toLowerCase()===k);if(a)return a[2]();if(k==='t'&&tawar)terima();else if(k==='v')pandang();else if(k===' ')lompat();else if(k==='p')menu();else if(k==='u')usaha()}
  else if(mode==='masak'&&!panelBuka&&!e.repeat){const g=DA.K['1234'.indexOf(k)],t=Object.keys(DA.top)['567890'.indexOf(k)],l='fgh'.indexOf(k);
    if(g)goreng(g);else if(t)racik('top',t);else if(l>=0)layani(l);else if(k===' '){e.preventDefault();angkatSemua()}else if(k==='b')racik('tuang');else if(k==='q')racik('aduk');else if(k==='x')racik('buang');else if(k==='r')racik('panci');else if(k==='e'||k==='escape')selesaiMasak()}});
addEventListener('keyup',e=>{tb[e.key.toLowerCase()]=false});addEventListener('blur',()=>{for(const k in tb)tb[k]=false});
const pandang=()=>{pertama=!pertama;if(tumpang?.isi)arahAngkot(tumpang)};
const lompat=()=>{if(!naik&&!tumpang&&!dorong&&!aku.duduk&&aku.y<=lantaiY()+.01)aku.vy=4.300};
function lihat(dx,dy,s){cy-=dx*s;cp=jepit(cp+dy*s,-.5,1.200);diamTikus=0}
const L=$('layar');let geser=null;
L.addEventListener('pointerdown',e=>{audio();if(panelBuka)return;if(mode==='masak')return ketuk3D(e);if(e.pointerType==='mouse')try{L.requestPointerLock?.()?.catch?.(()=>{})}catch{}geser={id:e.pointerId,x:e.clientX,y:e.clientY};try{L.setPointerCapture(e.pointerId)}catch{}});
L.addEventListener('pointermove',e=>{if(mode!=='main'||panelBuka)return;if(document.pointerLockElement===L)lihat(e.movementX,e.movementY,.0024);else if(geser&&geser.id===e.pointerId){lihat(e.clientX-geser.x,e.clientY-geser.y,.0055);geser.x=e.clientX;geser.y=e.clientY}});
for(const n of['pointerup','pointercancel'])L.addEventListener(n,()=>geser=null);
L.addEventListener('wheel',e=>{jarak=jepit(jarak+e.deltaY*.004,1.9,8);e.preventDefault()},{passive:false});
const sinarR=new THREE.Raycaster();function ketuk3D(e){sinarR.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),kam);const k=sinarR.intersectObjects(wj.filter(m=>m.visible),false)[0];if(k){angkat(k.object.userData.i);return gambarDapur()}
  const n=C.antre.findIndex(n=>n&&sinarR.intersectObject(n.o,true).length);if(n>=0)layani(n)}
const st=$('stik');let sid=null;const gs2=e=>{const r=st.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/46,y=(e.clientY-r.top-r.height/2)/46;const d=Math.hypot(x,y);if(d>1){x/=d;y/=d}stik.x=x;stik.y=-y;st.firstChild.style.transform=`translate(${x*40}px,${y*40}px)`};
st.onpointerdown=e=>{sid=e.pointerId;st.setPointerCapture(sid);audio();gs2(e)};st.onpointermove=e=>{if(e.pointerId===sid)gs2(e)};function lepasStik(){sid=null;stik.x=stik.y=0;st.firstChild.style.transform=''}st.onpointerup=st.onpointercancel=st.onlostpointercapture=lepasStik;
// tombol setir dan pedal: tiap jari dicatat sendiri, dan jari boleh digeser ke tombol sebelahnya tanpa diangkat
const pedal={kiri:0,kanan:0,gas:0,rem:0},jari=new Map();
function hitungPedal(){for(const k in pedal)pedal[k]=0;for(const a of jari.values())pedal[a]=1;for(const e of document.querySelectorAll('.pedal i'))e.classList.toggle('on',!!pedal[e.dataset.a])}
function lepasPedal(){jari.clear();hitungPedal()}
for(const w of document.querySelectorAll('.pedal')){const pilihT=e=>{const [a,b]=w.children,r=a.getBoundingClientRect(),q=b.getBoundingClientRect();jari.set(e.pointerId,(e.clientX<(r.right+q.left)/2?a:b).dataset.a);hitungPedal()},lepas=e=>{if(jari.delete(e.pointerId))hitungPedal()};
  w.onpointerdown=e=>{e.preventDefault();w.setPointerCapture(e.pointerId);audio();pilihT(e)};w.onpointermove=e=>{if(jari.has(e.pointerId))pilihT(e)};w.onpointerup=w.onpointercancel=w.onlostpointercapture=lepas;w.oncontextmenu=e=>e.preventDefault()}
$('bLari').onclick=()=>{lariS=!lariS;$('bLari').setAttribute('aria-pressed',lariS)};$('bLompat').onclick=lompat;$('bPandang').onclick=pandang;$('bJeda').onclick=menu;$('bSuara').onclick=()=>{S.bisu=!S.bisu;if(S.bisu)Suara.diam();info(S.bisu?'Suara mati':'Suara nyala')};
$('tya').onclick=terima;$('tno').onclick=()=>{tawar=null;$('telp').hidden=true};
$('mentah').onclick=e=>{const b=e.target.closest('.bh');if(b)goreng(b.dataset.k)};$('topping').onclick=e=>{const b=e.target.closest('.bh');if(b)racik('top',b.dataset.k)};$('kartu').onclick=e=>{const b=e.target.closest('button');if(b)layani(+b.dataset.i)};
$('tuang').onclick=()=>racik('tuang');$('aduk').onclick=()=>racik('aduk');$('buang').onclick=()=>racik('buang');$('adukpanci').onclick=()=>racik('panci');$('angkat').onclick=angkatSemua;$('keluar').onclick=selesaiMasak;$('lapak').onclick=()=>{C.buka=!C.buka;if(!C.buka)bubar();gambarDapur()};

/* ---------- gerak ---------- */
const lantaiY=()=>Math.abs(aku.x)<22&&Math.abs(aku.z)<15?.03:0;
function gerak(dt){
  let mx=(tb.d||tb.arrowright?1:0)-(tb.a||tb.arrowleft?1:0)+stik.x+pedal.kanan-pedal.kiri,mz=(tb.w||tb.arrowup?1:0)-(tb.s||tb.arrowdown?1:0)+stik.y+pedal.gas*(1-pedal.rem)-pedal.rem;if(mode!=='main'||panelBuka)mx=mz=0;
  const lari=(tb.shift||lariS)&&S.energi>3;
  for(const k of kend){const di=k===naik,gas=di?jepit(mz,-1,1):0,maks=k.maks*(k.jenis==='motor'&&S.up.motor?1.4:1);
    if(gas>0)k.v+=k.gas*(1-jepit(k.v/maks,0,1))*gas*dt*(k.v<0?3:1);else if(gas<0)k.v+=(k.v>.3?-15:-4)*dt*-gas;k.v*=1-dt*(di&&gas?.05:di?.45:3);if(k.v<-4)k.v=-4;
    k.st=campur(k.st,di?-jepit(mx,-1,1):0,1-Math.exp(-dt*6));const lj=Math.abs(k.v);k.yaw+=k.st*Math.sign(k.v)*Math.min(lj*.42,2.100-Math.min(1.1,lj*.055))*dt;
    if(lj>.02){const fx=Math.sin(k.yaw),fz=Math.cos(k.yaw);k.x+=fx*k.v*dt;k.z+=fz*k.v*dt;let kena=false;
      for(const o of k.jenis==='mobil'?[1.050,-1.050]:[.4,-.4]){const p={x:k.x+fx*o,z:k.z+fz*o},a={...p};if(dorongKeluar(p,k.r*.9)){kena=true;k.x+=p.x-a.x;k.z+=p.z-a.z}}
      for(const c of[...lalin,...kend.filter(q=>q!==k),...kurirParkir(),...punyaGerobak().map(d=>d.pos)]){const dx=k.x-c.x,dz=k.z-c.z,d=Math.hypot(dx,dz),m=k.r+(c.tipe?(k.jenis==='motor'?.95:1.2):c.o?(c.o.userData.gaya?.8:.4):1);if(d<m&&d>.01){k.x+=dx/d*(m-d);k.z+=dz/d*(m-d);kena=true}}
      if(kena&&lj>2){k.v*=-.25;bunyi(90,70)}else if(kena)k.v*=.8}
    const b=k.o.userData.badan;k.o.position.set(k.x,0,k.z);k.o.rotation.y=k.yaw;b.rotation.z=k.jenis==='motor'?-k.st*Math.min(.5,lj*.045)+(di?0:.14):k.st*Math.min(.05,lj*.004);for(const r of k.o.userData.roda)r.userData.putar.rotation.x+=k.v*dt/.3}
  if(mesinG){mesinG.gain.value=naik&&!S.bisu&&!panelBuka?.035+Math.min(.04,Math.abs(naik.v)*.003):0;if(naik)mesinO.frequency.value=(naik.jenis==='motor'?62:44)+Math.abs(naik.v)*7}
  if(naik){aku.x=naik.x;aku.z=naik.z;aku.yaw=naik.yaw;aku.o.visible=naik.jenis==='motor';aku.o.position.set(naik.x-Math.sin(naik.yaw)*.32,0,naik.z-Math.cos(naik.yaw)*.32);aku.o.rotation.set(0,naik.yaw,0,'YXZ');aku.o.rotation.z=naik.o.userData.badan.rotation.z;pose(aku.o,'motor',0,dt);
    diamTikus+=dt;if(diamTikus>1&&Math.abs(naik.v)>1)cy=putarKe(cy,naik.yaw+(naik.v<-1?0:0),1-Math.exp(-dt*3));return}
  aku.o.rotation.z=0;
  if(tumpang?.isi){const c=tumpang,[x,z]=diAngkot(c,KURSI_A[0][0],KURSI_A[0][1]);sopirDi(c);aku.x=c.x;aku.z=c.z;aku.yaw=c.yaw+Math.PI/2;aku.v=0;aku.o.position.set(x,LANTAI_A,z);aku.o.rotation.y=aku.yaw;pose(aku.o,'duduk',0,dt);S.energi=Math.min(100,S.energi+dt*.5);diamTikus+=dt;if(diamTikus>2.5)cy=putarKe(cy,c.yaw+(pertama?1.3:-1.25),1-Math.exp(-dt*2));return}
  if(tumpang){const c=tumpang,fx=Math.sin(c.yaw),fz=Math.cos(c.yaw);aku.x=c.x;aku.z=c.z;aku.yaw=c.yaw;aku.v=0;aku.o.position.set(c.x+fx*.36,.03,c.z+fz*.36);aku.o.rotation.y=c.yaw;pose(aku.o,'duduk',0,dt);S.energi=Math.min(100,S.energi+dt*.5);diamTikus+=dt;if(diamTikus>1.5)cy=putarKe(cy,c.yaw+(pertama?0:.75),1-Math.exp(-dt*2));return}
  if(aku.duduk){const k=aku.duduk;S.energi=Math.min(100,S.energi+dt*2);aku.x=k.x;aku.z=k.z;aku.o.position.set(k.x,.03,k.z);aku.yaw=k.yaw;aku.o.rotation.y=k.yaw;const m=aku.makan;pose(aku.o,m?'makan':'duduk',0,dt);
    if(m){const q=piring[m.j],e=Math.min(m.sisa,m.laju*dt);m.sisa-=e;S.energi=Math.min(100,S.energi+e);aku.o.updateMatrixWorld(true);aku.o.userData.B.tanganb.getWorldPosition(q.position);q.position.x+=Math.sin(k.yaw)*.07;q.position.z+=Math.cos(k.yaw)*.07;q.position.y+=.02;q.rotation.y=k.yaw;q.visible=true;if(m.sisa<=.01){selesaiMakan();info(`Kenyang! ${m.n[0].toUpperCase()+m.n.slice(1)}nya enak.`);bunyi(659,784)}}
    else if(Math.hypot(mx,mz)>.5)aksi[0]?.[2]();return}
  if(mode==='masak'){aku.o.position.set(aku.x,lantaiY(),aku.z);aku.o.rotation.y=aku.yaw;aku.o.visible=false;return}
  if(dorong){aku.v=campur(aku.v,jepit(mz,-1,1)*1.700,Math.min(1,dt*4));const y=aku.yaw-mx*dt*1.050,fx=Math.sin(y),fz=Math.cos(y),nx=aku.x+fx*aku.v*dt,nz=aku.z+fz*aku.v*dt,p={x:nx+fx*1.450,z:nz+fz*1.450},a={...p};
    const kenaK=kend.some(k=>Math.hypot(k.x-p.x,k.z-p.z)<k.r+1)||punyaGerobak().some(d=>d!==DA&&Math.hypot(d.pos.x-p.x,d.pos.z-p.z)<1.9),q={x:nx,z:nz};if(!dorongKeluar(p,.98)&&!dorongKeluar(q,.3)&&!kenaK){aku.x=nx;aku.z=nz;aku.yaw=y;GB.x=a.x;GB.z=a.z;GB.yaw=y}else aku.v=0;
    if(mx||mz)cy=putarKe(cy,aku.yaw,1-Math.exp(-dt*2.500));pasangGerobak();aku.o.position.set(aku.x,lantaiY(),aku.z);aku.o.rotation.y=aku.yaw;pose(aku.o,'dorong',Math.abs(aku.v)*1.300,dt);return}
  const m=Math.min(1,Math.hypot(mx,mz)),tuju=m*(lari?LARI:JALAN)*(m>.1);aku.v=campur(aku.v,tuju,1-Math.exp(-dt*9));
  if(m>.1){const a=cy+Math.atan2(-mx,mz);aku.yaw=putarKe(aku.yaw,a,1-Math.exp(-dt*11))}
  aku.x+=Math.sin(aku.yaw)*aku.v*dt;aku.z+=Math.cos(aku.yaw)*aku.v*dt;dorongKeluar(aku,.3,aku.y);
  for(const c of[...lalin.map(c=>({x:c.x,z:c.z,r:1.100})),...kend,...kurirParkir(),...punyaGerobak().map(d=>({x:d.pos.x,z:d.pos.z,r:.82})),...warga.filter(n=>!n.kursi).map(n=>({x:n.x,z:n.z,r:.18}))]){const dx=aku.x-c.x,dz=aku.z-c.z,d=Math.hypot(dx,dz),r=c.r+.27;if(d<r&&d>.01){aku.x=c.x+dx/d*r;aku.z=c.z+dz/d*r}}
  aku.vy-=11*dt;aku.y+=aku.vy*dt;const ly=lantaiY();if(aku.y<=ly){aku.y=ly;aku.vy=0}
  if(lari&&aku.v>3)S.energi=Math.max(0,S.energi-dt*1.1);
  aku.o.position.set(aku.x,aku.y,aku.z);aku.o.rotation.y=aku.yaw;pose(aku.o,aku.y>ly+.05?'lompat':aku.v>.15?'jalan':'diam',aku.v,dt)}
function pasangGerobak(d=DA){const p=d.pos;d.o.position.set(p.x,Math.abs(p.x)<22&&Math.abs(p.z)<15?.03:0,p.z);d.o.rotation.y=p.yaw}

/* ---------- kamera ---------- */
const kp=new THREE.Vector3(0,3,22),kl=new THREE.Vector3(0,1.500,0),t1=new THREE.Vector3(),t2=new THREE.Vector3();let dekatK=4,geserY=0;
const lokal=(v,x,y,z)=>{const[a,b]=keDunia(x,z);return v.set(a,y+ger.position.y,b)};
function gerakKamera(dt){let halus=1-Math.exp(-dt*7),fov=60;
  if(mode==='awal'){const a=jamMain*.05;t1.set(Math.sin(a)*1.200-.8,1.750,zAwal());t2.set(-.7,1.250,7);}
  else if(mode==='masak'){const s=kam.aspect<.8;lokal(t1,0,s?2.080:1.980,s?-1.950:-1.480);lokal(t2,0,s?1.120:1.180,.1);fov=s?76:66}
  else{const t=tumpang?(pertama?1.2:1.45):naik?(naik.jenis==='mobil'?1.500:1.350):aku.duduk?1.2:1.560,k=pertama&&!dorong,fx=Math.sin(cy),fz=Math.cos(cy);
    if(k){const m=naik&&naik.jenis==='mobil';aku.o.visible=false;const h=t+aku.y+(naik?.1:.1);t1.set(aku.x+fx*.1-(m?Math.cos(naik.yaw)*-.32:0),h,aku.z+fz*.1);if(tumpang?.isi){const [x,z]=diAngkot(tumpang,KURSI_A[0][0]+.06,KURSI_A[0][1]);t1.set(x,LANTAI_A+1.2,z)}t2.set(t1.x+fx*Math.cos(cp),h-Math.sin(cp),t1.z+fz*Math.cos(cp));halus=1;fov=70}
    else{if(!naik)aku.o.visible=true;const mau=(naik?jarak*(naik.jenis==='mobil'?1.65:1.250)+Math.abs(naik.v)*.06:tumpang?jarak*(tumpang.isi?1.5:1.35):dorong?jarak*1.200:jarak),c=Math.cos(cp),s=Math.sin(cp),bx=naik||dorong||tumpang?0:-Math.cos(cy)*.42,bz=naik||dorong||tumpang?0:Math.sin(cy)*.42,ox=aku.x+bx,oy=aku.y+t,oz=aku.z+bz;let d=mau;
      cari:for(let i=1;i<=16;i++){const q=mau*i/16,x=ox-fx*c*q,y=oy+s*q,z=oz-fz*c*q;if(y<.25||(y>5.900&&y<6.800&&Math.abs(x)<23&&Math.abs(z)<16)||(z>LOS.z0&&Math.abs(y-atapLos(x,z)-.05)<.35)||(Math.abs(x-LAYANG.x)<LAYANG.l&&y>LAYANG.y0-.7&&y<LAYANG.y1)){d=mau*(i-1)/16;break}for(const b of HALANG)if(y<b.h&&b.x1-b.x0>.45&&x>b.x0-.2&&x<b.x1+.2&&z>b.z0-.2&&z<b.z1+.2){d=mau*(i-1)/16;break cari}}
      dekatK=d<dekatK?d:campur(dekatK,d,1-Math.exp(-dt*4));d=Math.max(.5,dekatK);t1.set(ox-fx*c*d,Math.max(.25,oy+s*d),oz-fz*c*d);t2.set(ox+fx*2,oy-Math.tan(cp)*2*.6,oz+fz*2);halus=1-Math.exp(-dt*22);if(naik)fov=60+Math.min(14,Math.abs(naik.v)*.6)}}
  // geser pusat gambar ke atas supaya panel tidak menutupi adegan
  const gp=mode==='masak'?$('dapur').offsetHeight/2:mode==='awal'&&panelBuka?$('panel').firstChild.offsetHeight/2:0;geserY=campur(geserY,gp,Math.min(1,dt*7));if(Math.abs(geserY-gp)<.5)geserY=gp;if(geserY>.5)kam.setViewOffset(innerWidth,innerHeight,0,geserY,innerWidth,innerHeight);else if(kam.view)kam.clearViewOffset();
  kp.lerp(t1,halus);kl.lerp(t2,halus);kam.position.copy(kp);MATA_KAMERA.copy(kp);aku.o.userData.tengok=mode==='main'&&!aku.duduk?[selisih(aku.yaw,cy),(cp-.2)*.5]:null;kam.lookAt(kl);if(Math.abs(kam.fov-fov)>.1){kam.fov=campur(kam.fov,fov,Math.min(1,dt*5));kam.updateProjectionMatrix()}
}

/* ---------- peta kecil ---------- */
const petaD=kanvas(720,720,x=>{x.scale(4,4);x.translate(90,90);x.fillStyle='#8d9a6a';x.fillRect(-90,-90,180,180);x.fillStyle='#c4b9a6';x.fillRect(-41,-33,82,58);x.fillStyle='#4d5054';for(const z of[JZ1,JZ2])x.fillRect(-90,z-4.500,180,9);for(const q of[-JX,JX])x.fillRect(q-4.500,-90,9,180);x.fillStyle='#867a70';for(const p of PETA)x.fillRect(...p);x.fillStyle='#f6e5b8';x.fillRect(-22,-15,44,30);x.fillStyle='#8f8a81';x.fillRect(-59.7,-90,8.4,180);x.fillStyle='#d9c08a';x.fillRect(-33,36,66,26);x.fillStyle='#b5563a';x.fillRect(-16.6,44.2,33.2,16.6);for(const l of LAPAK){x.fillStyle=JENIS_LAPAK[l.jenis].w[0];const q=l.duduk?.9:1.6;x.fillRect(l.x-q,l.z-q,q*2,q*2)}x.fillStyle='#e8e4d8';for(let i=0;i<8;i++)x.fillRect(-3.75+i,27.5,.5,5);x.fillStyle='#c98d55';for(const k of KIOS)x.fillRect(k.vx-1.500,k.vz-1.500,3,3);for(const d of DL){x.fillStyle=d.warna[0];x.fillRect(d.lp.x-1.1,d.lp.z-2.9,2.2,5.8)}}),pk=$('peta').getContext('2d');
function gambarPeta(){const s=naik?3.100:4.300,a=-Math.PI/2-Math.atan2(Math.cos(cy),Math.sin(cy)),x=pk;x.setTransform(1,0,0,1,0,0);x.fillStyle='#8d9a6a';x.fillRect(0,0,340,340);x.translate(170,170);x.rotate(a);x.scale(s,s);x.translate(-aku.x,-aku.z);x.drawImage(petaD,-90,-90,180,180);
  const t=(px,pz,w,r)=>{const dx=px-aku.x,dz=pz-aku.z,d=Math.hypot(dx,dz),m=155/s,q=d>m?m/d:1;x.fillStyle='#fff';x.beginPath();x.arc(aku.x+dx*q,aku.z+dz*q,(r+3)/s,0,7);x.fill();x.fillStyle=w;x.beginPath();x.arc(aku.x+dx*q,aku.z+dz*q,r/s,0,7);x.fill()};
  for(const c of lalin){x.fillStyle='#ddd';x.beginPath();x.arc(c.x,c.z,1,0,7);x.fill()}const tk=KIOS.find(k=>k.n==='Toko Sembako');t(tk.x,tk.z,'#1b5fa8',8);for(const k of kend)if(k!==naik)t(k.x,k.z,'#222',7);for(const b of mangkal)if(!b.c)t(b.x,b.z,'#2a8a5a',6);for(const h of HALTE)t(h.x,h.z,'#14508f',6);for(const d of punyaGerobak()){t(...d.lp.ke(0,1.5),'#8a4fd0',6);if(d!==DA)t(d.pos.x,d.pos.z,d.peta,8)}for(const k of KURIR)if(S.usaha[k.id])t(k.x,k.z,k.warna,6);t(GB.x,GB.z,DA.peta,10);if(misi&&misi.bawa)t(misi.t[1],misi.t[2],'#ffc928',13);
  x.setTransform(1,0,0,1,170,170);x.rotate(a+Math.PI/2+Math.atan2(Math.cos(aku.yaw),Math.sin(aku.yaw)));x.fillStyle='#fff';x.strokeStyle='#1f1712';x.lineWidth=4;x.beginPath();x.moveTo(0,-17);x.lineTo(12,13);x.lineTo(0,6);x.lineTo(-12,13);x.closePath();x.stroke();x.fill()}

/* ---------- lembar ---------- */
function panel(h,k=''){Suara.diam();obrol=null;const p=$('panel');p.className=k;p.innerHTML='<div>'+h+'</div>';p.hidden=false;panelBuka=true;document.body.classList.add('berpanel');document.exitPointerLock?.();for(const q in tb)tb[q]=false}
function tutupPanel(){$('panel').hidden=true;panelBuka=false;document.body.classList.remove('berpanel')}
const KENDALI=()=>sentuh?'<p>Stik kiri untuk berjalan. Saat menyetir, panah kiri untuk belok, gas dan rem di kanan. Geser layar untuk melihat sekeliling. Tombol aksi muncul saat kamu dekat dengan sesuatu.</p>':`<div class="kunci">${[['W A S D','Jalan, menyetir'],['Shift','Lari'],['Spasi','Lompat'],['E','Aksi, naik, bicara'],['F','Stop atau naik angkot'],['G','Dorong gerobak'],['V','Ganti kamera'],['U','Usaha'],['Mouse','Lihat sekeliling'],['P','Menu']].map(a=>`<div><span class="k">${a[0]}</span>${a[1]}</div>`).join('')}</div>`;
// mundurkan kamera pembuka kalau gerobak tersimpan tepat di depannya
const zAwal=()=>Math.abs(GB.x)<4&&GB.z>9.6&&GB.z<22?GB.z+4.8:14.3;
/* HP: layar penuh dan mendatar kalau peramban mengizinkan (iPhone tidak), selebihnya pemain memutar sendiri */
async function layarPenuh(){try{await document.documentElement.requestFullscreen({navigationUI:'hide'});await screen.orientation.lock('landscape');return true}catch{return false}}
$('putarNanti').onclick=()=>document.body.classList.add('tegak');
$('putarYa').onclick=async()=>{const bisa=await layarPenuh();document.body.classList.add('tegak');if(!bisa)info('Putar HP ke samping. Kalau layarnya tidak ikut, matikan dulu kunci rotasi.')};
function awal(){mode='awal';panel(`<header><h2>Juragan Food Court</h2><p>Mulai dari satu gerobak gorengan di Pujasera Nusantara, kembangkan sampai punya banyak lapak. Masak, dorong gerobak, kenalan dengan warga, jalan-jalan ke pasar rakyat di seberang, atau keliling kota naik motor. Terserah kamu.</p></header><section>${KENDALI()}</section><footer><span>${S.layan?`Lanjut dengan ${rp(S.uang)}`:'Modal awal '+rp(S.uang)}</span><button class="btn m" id="mulai">Mulai main</button></footer>`,'awal');$('mulai').onclick=()=>{audio();bunyi(523,659,784);mode='main';tutupPanel();$('hud').hidden=false;if(sentuh&&innerWidth>innerHeight)layarPenuh();cy=Math.PI;kp.set(aku.x,2.500,aku.z+5)}}
const labelMusik=()=>'Musik: '+(S.tanpaMusik?'mati':'nyala');
function menu(){if(panelBuka)return;const m=mode;mode='jeda';simpan();panel(`<header><h2>Istirahat dulu</h2><p>${S.layan} pembeli dilayani, ${S.antar} pesanan diantar. Kemajuan tersimpan di browser ini.</p></header><section><h3>Kendali</h3>${KENDALI()}${sentuh?'<p>Saat memasak: ketuk bahan untuk memasak, ketuk makanan di wajan untuk mengangkat, lalu ketuk kartu pembeli untuk melayani.</p>':'<p>Di pasar: E membeli, F menawar, R menawar nekat, G tidak jadi. Saat memasak: 1 sampai 4 menggoreng, spasi mengangkat, B isi mangkok, 5 sampai 0 topping, Q aduk (di kedai Korea: isi sundubu), X buang, R aduk panci, F G H melayani.</p>'}<p><small>Suara tokoh dibuat dengan AI (Supertonic 3).</small></p></section><footer><button class="btn" id="bUsaha">Usaha</button><button class="btn p" id="musik">${labelMusik()}</button><button class="btn p" id="grafis">Grafis: ${RINGAN?'ringan':'tinggi'}</button>${sentuh&&document.documentElement.requestFullscreen?`<button class="btn p" id="penuh">${document.fullscreenElement?'Keluar layar penuh':'Layar penuh'}</button>`:''}<button class="btn p" id="ulang">Mulai dari awal</button><button class="btn m" id="lanjut">Lanjut main</button></footer>`);
  if($('penuh'))$('penuh').onclick=()=>{document.fullscreenElement?document.exitFullscreen():layarPenuh();mode=m;tutupPanel()};
  $('bUsaha').onclick=()=>usaha(0,m);$('musik').onclick=e=>{S.tanpaMusik=!S.tanpaMusik;e.target.textContent=labelMusik();aturLatar();simpan()};$('lanjut').onclick=()=>{mode=m;tutupPanel()};$('grafis').onclick=()=>{simpan();try{localStorage.setItem(KUNCI_GRAFIS,RINGAN?'tinggi':'ringan')}catch{}location.reload()};$('ulang').onclick=e=>{if(!e.target.dataset.y){e.target.dataset.y=1;e.target.textContent='Yakin? Kemajuan akan hilang';return}if(tumpang)tumpang.isi?turunAngkot(tumpang):turunBecak(false);for(const c of lalin)if(c.henti&&!c.henti.halte)c.henti=null;selesaiMakan();aku.duduk=null;bubar();S=baru();ulangKurir();dorong=false;for(const d of DL){d.C.nampan={};d.C.mangkok=null;d.C.buka=false;d.C.wajan.fill(null);d.V.wj.forEach(q=>q.visible=false);d.V.etal.forEach(q=>q.visible=false);d.meja.fill(null)}misi=tawar=null;tas.visible=tanda.visible=false;$('telp').hidden=true;pasangSimpanan();simpan();mode='main';tutupPanel()}}
/* kr = keranjang: {b:{bahan:jumlah}, u:{peralatan:1}}. Uang baru dipotong saat tombol Beli ditekan. */
function toko(gulir=0,kr={b:{},u:{}}){mode='jeda';const br=bahanSemua();
  if(S.uang<4000&&br.every(k=>S.stok[k]<2)&&!jumlahN()){S.uang+=30000;info('Penjaga toko meminjamkan Rp30.000 supaya kamu bisa jualan lagi')}
  const isi=[...br.filter(k=>kr.b[k]).map(k=>[kr.b[k]+' '+bar(k).n,bar(k).m*kr.b[k]]),...Object.keys(U).filter(k=>kr.u[k]).map(k=>[U[k].n,U[k].h])],total=isi.reduce((a,b)=>a+b[1],0),sisa=S.uang-total,kurang=sisa<0;
  panel(`<header><h2>Toko Sembako</h2><p>Pilih dulu, cek totalnya, lalu tekan Beli. Bahannya langsung masuk ke gerobak.</p></header>${punyaGerobak().map((d,i,A)=>`<section><h3>${A.length>1?'Bahan '+d.sebut:'Bahan'}</h3><div class="stok dua">${[...d.K,d.dasar.k].map(k=>{const g=bar(k),n=kr.b[k]||0;return`<div>${ic(k)}<span><b>${g.n}</b> <span class="punya">stok ${S.stok[k]}</span><small>modal ${rp(g.m)}, jual ${rp(g.j)}</small></span><button class="btn p" id="m5-${k}" ${n?'':'disabled'} aria-label="Kurangi 5 ${g.n}">−5</button><span class="big">${n}</span><button class="btn" id="p-${k}" aria-label="Tambah 5 ${g.n}">+5</button></div>`}).join('')}</div></section>`).join('')}<section><h3>Peralatan</h3><div class="upg dua">${Object.entries(U).map(([k,u])=>`<button id="u-${k}" ${S.up[k]?'disabled':''} aria-pressed="${!!kr.u[k]}"><span><b>${u.n}</b><small>${kr.u[k]?'Masuk belanjaan, ketuk untuk batal':u.d}</small></span><em>${S.up[k]?'Punya':rp(u.h)}</em></button>`).join('')}</div></section><footer class="kasir"><div id="rincian">${isi.length?isi.map(([n,h])=>`<span>${n} <b>${rp(h)}</b></span>`).join(''):'Belum ada yang dipilih'}</div><div class="hitung"><span>Uang <b>${rp(S.uang)}</b></span><span>Total <b class="big" id="total">${rp(total)}</b></span>${total?`<span class="${kurang?'kurang':''}">${kurang?'Uang kurang':'Sisa'} <b>${rp(Math.abs(sisa))}</b></span>`:''}</div><div class="tb2"><button class="btn p" id="tutup">Tutup</button><button class="btn m" id="beli" ${!total||kurang?'disabled':''}>${kurang?'Uang kurang':'Beli'}</button></div></footer>`,'toko');
  $('panel').scrollTop=gulir;const lagi=f=>{toko($('panel').scrollTop,kr);const e=$(f);(e.disabled?$(f.replace('m5-','p-')):e).focus({preventScroll:true})};
  for(const k of br){$('p-'+k).onclick=()=>{kr.b[k]=(kr.b[k]||0)+5;bunyi(587);lagi('p-'+k)};$('m5-'+k).onclick=()=>{kr.b[k]=Math.max(0,(kr.b[k]||0)-5);bunyi(440);lagi('m5-'+k)}}
  for(const k in U)$('u-'+k).onclick=()=>{kr.u[k]=kr.u[k]?0:1;bunyi(kr.u[k]?587:440);lagi('u-'+k)};
  $('beli').onclick=()=>{if(!total)return;if(S.uang<total){info('Uangmu kurang '+rp(total-S.uang));return toko($('panel').scrollTop,kr)}
    S.uang-=total;for(const k in kr.b)S.stok[k]+=kr.b[k];for(const k in kr.u)if(kr.u[k])S.up[k]=1;bunyi(523,784);gambarGerobak();simpan();toko($('panel').scrollTop);info(`Belanjaan dibeli, ${rp(total)}. Sisa uang ${rp(S.uang)}`)};
  $('tutup').onclick=e=>{if(total&&!e.target.dataset.y){e.target.dataset.y=1;e.target.textContent='Tidak jadi beli?';return}mode='main';tutupPanel();gambarDapur();simpan()}}

/* ---------- simpan ---------- */
// Gorengan yang sedang diolah dan isi etalase dikembalikan sebagai stok supaya tidak hilang.
function data(){const s={...S,stok:{...S.stok},cabang:{},aktif:DA.id};for(const d of DL){const g=[d.pos.x,d.pos.z,d.pos.yaw];if(d.id==='gorengan')s.g=g;else s.cabang[d.id]={...milik(d),g};for(const k in d.C.nampan)s.stok[k]+=d.C.nampan[k];for(const x of d.C.wajan)if(x&&tahap(x)<2)s.stok[x.k]++}if(misi&&misi.bawa)s.stok[misi.k]+=misi.n;for(const q of KURIR)for(const k in q.bawa?.stok)s.stok[k]+=q.bawa.stok[k];return s}
function simpan(){try{localStorage.setItem(KEY,JSON.stringify(data()))}catch{}}
function pasangSimpanan(){for(const d of DL)[d.pos.x,d.pos.z,d.pos.yaw]=d.id==='gorengan'?S.g:milik(d).g;aturUsaha();for(const d of DL){if(milik(d).dilapak)taruhDiLapak(d);else for(let i=0;i<4;i++)dorongKeluar(d.pos,.98);pasangGerobak(d)}pakai(DG[S.aktif]||DG.gorengan);gambarDapur()}

/* ---------- putaran utama ---------- */
let akhir=performance.now(),kecil=0,simpanT=0,bingkai=0;
function perbarui(dt){jamMain+=dt;if(!panelBuka||mode==='awal')aturSeberang(SEBERANG.jam=(SEBERANG.jam||0)+dt);
  if(!panelBuka){S.menit=(S.menit+dt*(S.menit>1005&&S.menit<1110?.4:1))%1440;S.energi=Math.max(0,S.energi-dt*.05);siapPandang();jalanDapur(dt);jalanMisi(dt);jalanUsaha(dt);jalanObrol(dt);gerakWarga(dt);gerakLalin(dt);gerak(dt)}
  else if(mode==='awal'){siapPandang();gerakWarga(dt);gerakLalin(dt);gerak(dt)}else{if(desis)desis.gain.value=0;if(mesinG)mesinG.gain.value=0}
  gerakKamera(dt);
  if(!sorot){if(naik&&gelap>.05){lampuLuar[0].position.set(naik.x+Math.sin(naik.yaw)*5,1.7,naik.z+Math.cos(naik.yaw)*5);lampuLuar[0].intensity=gelap*45}}else if(sorot.intensity=naik?gelap*90:0,naik){sorot.position.set(naik.x+Math.sin(naik.yaw)*.9,1,naik.z+Math.cos(naik.yaw)*.9);sorot.target.position.set(naik.x+Math.sin(naik.yaw)*12,0,naik.z+Math.cos(naik.yaw)*12)}
  langit.position.copy(kam.position);armada.gambar(lalin,kam,terangLampu,dt);
  if((kecil-=dt)<0){kecil=.12;aturWaktu(S.menit,aku.x,aku.z);
    $('uang').textContent=rp(S.uang);const m=S.menit|0;$('jam').textContent=String(m/60|0).padStart(2,'0')+'.'+String(m%60).padStart(2,'0');$('rep').textContent=S.rep.toFixed(1).replace('.',',');$('bSuara').setAttribute('aria-pressed',!!S.bisu);aturLatar();$('energi').style.transform=`scaleX(${S.energi/100})`;
    document.body.classList.toggle('menyetir',!!naik);$('laju').hidden=!naik;if(naik){const r=naik.v<.3?'Mundur':'Rem';if($('tRem').textContent!==r)$('tRem').textContent=r}if(naik)$('laju').textContent=Math.round(Math.abs(naik.v)*3.6)+' km/jam';tugas();gambarAksi()}
  if(mode==='main'&&(petaT=!petaT||!RINGAN||kunci30))gambarPeta();gambarUcap();if((simpanT+=dt)>10&&!panelBuka){simpanT=0;simpan()}
}
let petaT=false,langkah=1/60;
/* Ritme gambar. Kalau komputer tidak sanggup mengejar tiap refresh layar, jeda antar-gambar meloncat-loncat (16 lalu 33 ms) dan itu yang
   terasa patah-patah. Lebih halus dikunci rata di sekitar 30, lalu sisa tenaganya dipakai untuk resolusi yang tajam.
   selangV = jarak antar-refresh; laptop sering turun ke 48 Hz saat memakai baterai, dan 48 tidak bisa dibagi rata jadi 30, jadi di sana resolusinya dulu yang mengalah. */
let kunci30=RINGAN&&!sentuh,gagal60=kunci30,selangV=16.7,akhirV=0,lewat=false,sibukF=0;
const bagi=()=>Math.max(1,Math.round((kunci30||(panelBuka&&mode!=='awal')?33.4:16.7)/selangV)),bisaKunci=()=>Math.round(33.4/selangV)*selangV<36;
const ukurLayar=()=>new Promise(ok=>{const d=[];let a=0;const f=t=>{if(a)d.push(t-a);a=t;if(d.length<15)requestAnimationFrame(f);else{d.sort((x,y)=>x-y);selangV=jepit(d[7],6,24);ok()}};requestAnimationFrame(f);setTimeout(ok,1200)});
// detak layar hanya dipercaya kalau puluhan contohnya seragam; saat GPU sibuk jaraknya acak dan diabaikan
const detak=[];function catatDetak(dv){if(detak.push(dv)<60)return;detak.sort((a,b)=>a-b);if(detak[48]-detak[6]<1.2&&detak[30]<24)selangV=detak[30];detak.length=0}
function putar(t){requestAnimationFrame(putar);const dv=t-akhirV,n=bagi();akhirV=t;if(dv>5&&(lewat||dv<selangV*.9))catatDetak(dv);
  if(lewat=n>1&&t-akhir<(n-.5)*selangV)return;
  const mulaiF=performance.now(),nyata=(t-akhir)/1000;akhir=t;if(document.hidden)return;
  // jeda antar-frame diratakan supaya gerakan tidak ikut tersendat saat satu frame terlambat
  langkah=nyata>.25?1/60:campur(langkah,Math.max(0,nyata),.3);perbarui(Math.min(.05,langkah));R.shadowMap.needsUpdate=(genap=!genap);
  aturMutu(nyata);R.render(adegan,kam);sibukF+=performance.now()-mulaiF} // mutu diatur sebelum menggambar: mengganti ukuran kanvas menghapus isinya, jadi layar sempat kosong
/* Mutu otomatis. Dicoba secepat layar dulu; kalau tidak sanggup, dikunci di 30 dengan resolusi penuh. Resolusi turun kalau 30 pun tidak terkejar
   (atau kalau tidak bisa dikunci), dan dikembalikan kalau menurunkannya ternyata tidak menolong. Sesekali 60 dicoba lagi bila bebannya tampak ringan. */
let jumlahF=0,lamaF=0,telatF=0,sebelum=0,tahan=0,coba=8,cobaLama=8,uji60=false,saranCas=false,kunciCas=false;
function gantiRasio(r){rasio=r;R.setPixelRatio(r);ukur();bingkai=0}
function gantiRitme(k){kunci30=k;kunciCas=k&&!bisaKunci();uji60=!k;bingkai=jumlahF=lamaF=telatF=sibukF=sebelum=tenang=0;if(k){gagal60=true;coba=cobaLama=Math.min(500,cobaLama*3);rasioMaks=RAWAL;if(rasio!==RAWAL)gantiRasio(RAWAL)}}
function aturMutu(nyata){if(tahan>=1e8||panelBuka)return;if(++bingkai<20||nyata>.25){sibukF=0;return}const jeda=bagi()*selangV/1000;jumlahF++;lamaF+=nyata;if(nyata>jeda*1.25)telatF++;if(jumlahF<(uji60?30:kunci30?40:60))return;
  const rt=lamaF/jumlahF,telat=telatF/jumlahF,sibuk=sibukF/jumlahF,bisa=bisaKunci();jumlahF=lamaF=telatF=sibukF=0;
  if(kunci30&&!bisa&&!kunciCas){kunci30=false;sebelum=0;return}
  if(!kunci30&&bisa){if(rt<jeda*1.08&&telat<.12){uji60=false;sebelum=0;return}
    if(gagal60||rasio<=RAWAL*.8||(sebelum&&rt>sebelum.rt*.95))return gantiRitme(true);sebelum={rt,telat,rasio};return gantiRasio(rasio*.85)}
  if(sebelum){const s=sebelum;sebelum=0;if(rt>s.rt*.94&&telat>s.telat*.7){if(!kunci30&&rt>1/36)return gantiRitme(true);tahan=20;rasioMaks=RAWAL;return gantiRasio(kunci30?s.rasio:RAWAL)}}
  if(tahan>0){tahan--;return}
  if(kunci30&&telat<.05&&sibuk<12&&--coba<=0)return gantiRitme(false);
  if(!bisa&&telat>.3&&!saranCas&&selangV>19){saranCas=true;info(`Layar sedang berjalan di ${Math.round(1000/selangV)} Hz, biasanya karena memakai baterai. Colok charger supaya gerakannya lebih halus.`)}
  if(!bisa&&!kunci30&&rasio<=RMIN&&telat>.3&&rt>1/36)return gantiRitme(true); // di 48 Hz kuncinya jatuh di 24: lebih jarang, tapi rata
  if(telat>.15&&rasio>RMIN){sebelum={rt,telat,rasio};rasioMaks=rasio;tenang=0;gantiRasio(Math.max(RMIN,rasio*.88))}
  else if(telat<.04&&rasio<rasioMaks*.95&&++tenang>20){tenang=0;gantiRasio(Math.min(rasioMaks*.95,rasio*1.08))}}
document.addEventListener('visibilitychange',()=>{if(A)document.hidden?A.suspend():A.resume();if(document.hidden&&(mode==='main'||mode==='masak'))menu()});
addEventListener('touchstart',()=>{sentuh=true;document.body.classList.add('sentuh')},{once:true,passive:true});if(sentuh)document.body.classList.add('sentuh');
let sudah=false;function mulai(d){if(sudah)return;sudah=true;let s=d&&d.stok?d:null;if(!s)try{s=JSON.parse(localStorage.getItem(KEY))}catch{}
  if(s&&s.stok){const b=baru();S={...b,...s,stok:{...b.stok,...s.stok},up:{...s.up},usaha:{...b.usaha,...s.usaha},cabang:Object.fromEntries(Object.entries(b.cabang).map(([k,v])=>[k,{...v,...s.cabang?.[k]}]))};for(const [a,c] of[['pangsit','mandu'],['siomay','odeng'],['telurm','topoki'],['ceker','udang'],['mim','kuahk']])if(S.stok[a]!==undefined){S.stok[c]+=S.stok[a];delete S.stok[a]} // bahan mi ayam dari simpanan lama
    if(!s.senja){S.menit=1035;S.senja=1}}
  pasangSimpanan();aturWaktu(S.menit,0,0);kam.position.set(0,1.900,zAwal());kam.lookAt(0,1.250,7);$('muatTeks').textContent='Menyalakan lampu dan kompor...';wj[0].visible=true;siapkan().then(ukurLayar,ukurLayar).then(()=>{wj[0].visible=false;akhir=performance.now();awal();$('muat').remove();requestAnimationFrame(putar)})}
async function siapkan(){pantulanKota(R);pisahBahan();aturDekat(aku.x,aku.z);aturWaktu(S.menit,0,0);const t=[topG,gelembung,tas,tanda,...SAJI].map(o=>[o,o.visible]);for(const k in MK.topping)topG.add(new THREE.Mesh(...MK.topping[k]));t.forEach(a=>a[0].visible=true);// tekstur dikirim ke GPU sebelum shader dikompilasi; kalau sesudahnya, ia ikut mengantre jauh lebih lama
  const tx=new Set();adegan.traverse(o=>{if(o.isMesh)for(const m of[].concat(o.material))for(const k in m)if(m[k]?.isTexture&&!m[k].isRenderTargetTexture&&m[k].image)tx.add(m[k])});for(const q of tx){R.initTexture(q);await new Promise(r=>setTimeout(r))}
  const p=R.compileAsync?R.compileAsync(adegan,kam):null;t.forEach(a=>a[0].visible=a[1]);if(p)await Promise.race([p,new Promise(r=>setTimeout(r,15000))]);topG.clear();gambarGerobak();
  // gambar semuanya sekali di balik layar muat, supaya tekstur dan geometri tidak dikirim ke GPU di tengah permainan
  const u=[];adegan.traverse(o=>{u.push([o,o.visible,o.frustumCulled]);if(!o.isLight)o.visible=true;o.frustumCulled=false});R.shadowMap.needsUpdate=true;R.render(adegan,kam);for(const [o,v,f] of u){o.visible=v;o.frustumCulled=f}}
window.claude?.hot?.snapshot?.(data);
/*UJI*/
window.claude?.hot?.ready?window.claude.hot.ready(mulai):mulai(window.claude?.hot?.data);
})();
