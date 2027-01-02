/* Dunia 3D: bahan, tekstur, food court, jalan, gedung, langit. Satuan meter, y ke atas. */
const acak=(a,b)=>a+Math.random()*(b-a), pilih=a=>a[Math.random()*a.length|0], jepit=(v,a,b)=>Math.max(a,Math.min(b,v)), campur=(a,b,t)=>a+(b-a)*t;
// Acak berbenih supaya kota selalu sama
let benih=7;const ac=(a=0,b=1)=>{benih=(benih*16807)%2147483647;return a+benih/2147483647*(b-a)}, pl=a=>a[ac(0,a.length)|0];

/* Ribuan benda di adegan jarang bergerak. Matriksnya hanya disusun ulang kalau posisi, putaran, ukuran, atau induknya berubah. */
THREE.Object3D.prototype.updateMatrix=function(){const p=this.position,q=this.quaternion,s=this.scale,c=this._mc??=new Float64Array(10);
  if(this._mp===this.parent&&c[0]===p.x&&c[1]===p.y&&c[2]===p.z&&c[3]===q._x&&c[4]===q._y&&c[5]===q._z&&c[6]===q._w&&c[7]===s.x&&c[8]===s.y&&c[9]===s.z)return;
  c[0]=p.x;c[1]=p.y;c[2]=p.z;c[3]=q._x;c[4]=q._y;c[5]=q._z;c[6]=q._w;c[7]=s.x;c[8]=s.y;c[9]=s.z;this._mp=this.parent;this.matrix.compose(p,q,s);this.matrixWorldNeedsUpdate=true};

/* ---------- penggabung geometri: banyak bagian kecil jadi satu mesh berwarna ---------- */
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_v=new THREE.Vector3(),_s=new THREE.Vector3(),_c=new THREE.Color();
function P(g,warna,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){
  const n=g.clone(); // indeks dipertahankan supaya GPU tidak menghitung titik yang sama berulang kali
  n.applyMatrix4(_m.compose(_v.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),_s.set(sx,sy,sz)));
  n.userData={w:warna};return n;
}
function gabung(bagian){
  let n=0,ni=0;for(const g of bagian){const k=g.attributes.position.count;n+=k;ni+=g.index?g.index.count:k}
  const p=new Float32Array(n*3),no=new Float32Array(n*3),u=new Float32Array(n*2),c=new Float32Array(n*3),ix=n>65535?new Uint32Array(ni):new Uint16Array(ni);let i=0,q=0;
  for(const g of bagian){const k=g.attributes.position.count;p.set(g.attributes.position.array,i*3);no.set(g.attributes.normal.array,i*3);
    if(g.attributes.uv)u.set(g.attributes.uv.array,i*2);_c.set(g.userData.w||'#fff');
    for(let j=i;j<i+k;j++){c[j*3]=_c.r;c[j*3+1]=_c.g;c[j*3+2]=_c.b}
    if(g.index){const a=g.index.array;for(let j=0;j<a.length;j++)ix[q++]=a[j]+i}else for(let j=0;j<k;j++)ix[q++]=i+j;i+=k}
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(no,3));
  g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setIndex(new THREE.BufferAttribute(ix,1));return g;
}
function mesh(bagian,mat,bayang=true){const m=new THREE.Mesh(Array.isArray(bagian)?gabung(bagian):bagian,mat);m.castShadow=bayang;m.receiveShadow=true;return m}
const kotak=(w,h,d)=>new THREE.BoxGeometry(w,h,d), tabung=(a,b,h,n=20,buka=false)=>new THREE.CylinderGeometry(a,b,h,n,1,buka), bola=(r,n=16)=>new THREE.SphereGeometry(r,n,Math.max(6,n*.7|0)), kapsul=(r,l,n=10)=>new THREE.CapsuleGeometry(r,l,4,n), cincin=(r,t,n=24)=>new THREE.TorusGeometry(r,t,8,n);

/* ---------- tekstur prosedural ---------- */
function kanvas(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c}
function tekstur(c,ru=1,rv=1,srgb=true){const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(ru,rv);t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t}
function papanNama(t,bg,fg,w=512,h=128,sub=''){return tekstur(kanvas(w,h,x=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,bg);g.addColorStop(1,bg+'dd');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle=g;x.fillRect(0,0,w,h);x.strokeStyle=fg;x.lineWidth=5;x.strokeRect(9,9,w-18,h-18);
  x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';let s=h*.56;do{x.font=`${s}px "Lilita One","Arial Black",sans-serif`;s-=2}while(x.measureText(t).width>w-54);x.fillText(t,w/2,h*(sub?.42:.53));if(sub){x.font=`700 ${h*.17}px Figtree,Arial,sans-serif`;x.fillText(sub,w/2,h*.79)}}))}

/* ---------- bahan ---------- */
const bahan=[];const B=o=>{const m=new THREE.MeshStandardMaterial(o);bahan.push(m);return m};
const M={
  kain:B({vertexColors:true,roughness:.85}), licin:B({vertexColors:true,roughness:.32}), logam:B({vertexColors:true,metalness:.9,roughness:.28}),
  cat:B({vertexColors:true,metalness:.35,roughness:.25}),
  ubin:bahanFoto('ubin',{skala:.42,terang:.92,kasar:.45,normal:.7}), aspal:bahanFoto('aspal',{skala:.22,terang:1.05,kasar:1.05}),
  aspalJ:bahanFoto('aspal',{skala:.22,terang:.66,kasar:.6,normal:.75}),
  paving:bahanFoto('paving',{skala:.42,terang:1.6,kasar:1.05}), rumput:bahanFoto('rumput',{skala:.35,terang:.95}),
  kayu:bahanFoto('papan',{uv:true,terang:1.05,kasar:.75}), tembok:bahanFoto('plester',{skala:.4,terang:1.95,kotor:.12}),
  velg:B({vertexColors:true,metalness:.85,roughness:.24}), catMotor:B({vertexColors:true,metalness:.2,roughness:.16}), terpalM:B({vertexColors:true,roughness:.5,side:THREE.DoubleSide}),
  kaca:B({color:'#dff3f5',transparent:true,opacity:.16,roughness:.04,metalness:.1,depthWrite:false}),
  lampu:new THREE.MeshStandardMaterial({color:'#fff',emissive:'#ffdca0',emissiveIntensity:1.6}),
  daun:B({map:tekstur(kanvas(256,256,(x,w)=>{for(let i=0;i<150;i++){const a=ac(0,6.3),r=Math.sqrt(ac())*104;x.save();x.translate(128+Math.cos(a)*r,128+Math.sin(a)*r);x.rotate(ac(0,6.3));x.fillStyle=`hsl(${ac(78,112)},${ac(28,46)}%,${ac(52,86)}%)`;x.beginPath();x.moveTo(-15,0);x.quadraticCurveTo(0,-11,15,0);x.quadraticCurveTo(0,11,-15,0);x.fill();x.strokeStyle='#0003';x.beginPath();x.moveTo(-14,0);x.lineTo(14,0);x.stroke();x.restore()}})),vertexColors:true,alphaTest:.45,side:THREE.DoubleSide,roughness:.9}),
  jalan:new THREE.MeshStandardMaterial({color:'#eee',emissive:'#ffc67a',emissiveIntensity:0})
};
// Papan nama ikut menyala malam hari
const papanMat=[];function matPapan(t){const m=B({map:t,emissiveMap:t,emissive:'#fff',emissiveIntensity:.12,roughness:.75});papanMat.push(m);return m}
function ulangUV(g,u,v){const a=g.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,a.getX(i)*u,a.getY(i)*v);return g}

/* ---------- penghalang ---------- */
const HALANG=[];const halang=(x,z,w,d,h=9)=>HALANG.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h});
function dorongKeluar(o,r,y=0){let kena=false;for(const b of HALANG){if(y>=b.h||o.x<b.x0-r||o.x>b.x1+r||o.z<b.z0-r||o.z>b.z1+r)continue;
    const cx=jepit(o.x,b.x0,b.x1),cz=jepit(o.z,b.z0,b.z1);let dx=o.x-cx,dz=o.z-cz,d=Math.hypot(dx,dz);
    if(d>=r)continue;kena=true;
    if(d>1e-4){o.x=cx+dx/d*r;o.z=cz+dz/d*r}else{const a=[o.x-b.x0,b.x1-o.x,o.z-b.z0,b.z1-o.z],k=a.indexOf(Math.min(...a));if(k===0)o.x=b.x0-r;else if(k===1)o.x=b.x1+r;else if(k===2)o.z=b.z0-r;else o.z=b.z1+r}}
  const L=86;if(Math.abs(o.x)>L||Math.abs(o.z)>L)kena=true;o.x=jepit(o.x,-L,L);o.z=jepit(o.z,-L,L);return kena}

/* ---------- bangun dunia ---------- */
const KIPAS=[];let kipas=null;function putarKipas(t){if(!kipas)return;KIPAS.forEach(([x,z],i)=>kipas.setMatrixAt(i,_t4(x,5.85,z,-t*(3.6+i*.25),1.35)));kipas.instanceMatrix.needsUpdate=true}
const adegan=new THREE.Scene(), KURSI=[], KIOS=[], LAMPU=[], PETA=[];
function lantai(x,z,w,d,mat,y){const g=new THREE.PlaneGeometry(w,d);g.setAttribute('color',new THREE.Float32BufferAttribute(Array(12).fill(1),3));g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,mat);m.position.set(x,y,z);m.receiveShadow=true;adegan.add(m);return m}
const JX=46, JZ1=30, JZ2=-38, LEBAR=9;
{
  siapkanBahan();Object.assign(MG,{licinK:M.licin,kacaK:M.kaca,kainK:M.kain,nyala:M.lampu,layar:new THREE.MeshStandardMaterial({color:'#1c6f8c',emissive:'#5cc6e8',emissiveIntensity:.55})});
  const WD=new Wilayah();
  lantai(0,0,420,420,M.rumput,-.08);
  // jalan, trotoar, halaman
  lantai(0,JZ1,420,LEBAR,M.aspalJ,0,6);lantai(0,JZ2,420,LEBAR,M.aspalJ,0,6);lantai(-JX,0,LEBAR,420,M.aspalJ,.012,6);lantai(JX,0,LEBAR,420,M.aspalJ,.012,6);
  lantai(0,-4,83,59,M.paving,-.035,2);
  lantai(0,JZ1+9.500,420,10,M.paving,-.03,2);lantai(0,JZ2-9.500,420,10,M.paving,-.03,2);lantai(-JX-9.500,-4,10,420,M.paving,-.04,2);lantai(JX+9.500,-4,10,420,M.paving,-.04,2);
  lantai(0,20.200,44,9,M.aspal,.012,6);lantai(0,0,44,30,M.ubin,.03);
  const cat=[],kerb=[];
  for(let x=-88;x<90;x+=6){if(Math.abs(Math.abs(x)-JX)<7)continue;for(const z of[JZ1,JZ2])cat.push(P(kotak(2.6,.01,.14),'#e8e4d8',x,.03,z))}
  for(let z=-86;z<88;z+=6){if(Math.abs(z-JZ1)<7||Math.abs(z-JZ2)<7)continue;for(const x of[-JX,JX])cat.push(P(kotak(.14,.01,2.6),'#e8e4d8',x,.035,z))}
  for(let i=0;i<8;i++)cat.push(P(kotak(.5,.01,5),'#e8e4d8',-3.5+i,.045,JZ1).rotateY(0));
  for(let i=0;i<12;i++)cat.push(P(kotak(.1,.01,4.5),'#e8e4d8',-19+i*2.500,.05,18.6));
  for(const [x,z,w,d] of[[0,25.3,82,.25],[0,-33.3,82,.25],[-41.3,-4,.25,58.6],[41.3,-4,.25,58.6]])for(let i=0,n=Math.max(w,d)/1.2|0;i<n;i++){const t=(i+.5)/n-.5;if(z>20&&Math.abs(t*w)<8)continue;kerb.push(P(kotak(w>1?1.2:.25,.16,d>1?1.2:.25),i%2?'#e9e6dc':'#2f3033',x+(w>1?t*w:0),.04,z+(d>1?t*d:0)))}
  adegan.add(mesh(cat,M.kain,false),mesh(kerb,M.kain,false));

  // ---- bangunan food court ----
  const t=[],k=[],l=[],lp=[];
  t.push(P(kotak(44,6.2,.4),'#f3dfb8',0,3.1,-15.2),P(kotak(.4,6.2,20),'#e8c98f',-22.2,3.1,-5),P(kotak(.4,6.2,20),'#e8c98f',22.2,3.1,-5));
  halang(0,-15.2,44.8,.5);halang(-22.2,-5,.5,20);halang(22.2,-5,.5,20);
  t.push(P(kotak(46,.35,12.6),'#d9d2c4',0,6.350,-9.300),P(kotak(46,.35,11),'#d9d2c4',0,6.350,10.500));
  for(let x=-21;x<=21;x+=3)k.push(P(kotak(.16,.34,9),'#fff',x,6.2,1));
  for(let z=-14;z<16;z+=1.500)if(z<-3||z>5)k.push(P(kotak(44,.16,.1),'#d8b48a',0,6.08,z));
  k.push(P(kotak(46,.5,.2),'#fff',0,6.300,16.05));
  for(const x of[-21,-10.500,10.500,21])for(const z of[14.5,5.300]){if(z<10&&Math.abs(x)<20)continue;l.push(P(kotak(.5,6.2,.5),'#e4ddcf',x,3.1,z),P(kotak(.62,.9,.62),'#0c7a80',x,.45,z));halang(x,z,.6,.6)}
  const lis=[P(kotak(44,1.5,.05),'#7fc4c6',0,.75,-14.97),P(kotak(.05,1.5,20),'#7fc4c6',-21.98,.75,-5),P(kotak(.05,1.5,20),'#7fc4c6',21.98,.75,-5)];
  for(const y of[1.53])l.push(P(kotak(44,.07,.09),'#0c7a80',0,y,-14.95),P(kotak(.09,.07,20),'#0c7a80',-21.96,y,-5),P(kotak(.09,.07,20),'#0c7a80',21.96,y,-5));
  // talang, pipa, dan rangka baja di bawah atap
  for(const x of[-21.6,21.6])l.push(P(tabung(.07,.07,30,10),'#c9ccc8',x,5.8,0,Math.PI/2));for(let x=-21;x<=21;x+=6)l.push(P(kotak(.1,.1,30),'#3b3f42',x,5.95,.8));
  adegan.add(mesh(t,M.tembok),mesh(k,MG.papan),mesh(l,M.tembok),mesh(lis,MG.keramik,false));
  const kacaAtap=mesh(kotak(46,.05,8.2),M.kaca,false);kacaAtap.position.set(0,6.450,1);adegan.add(kacaAtap);
  const pd=new THREE.Mesh(new THREE.PlaneGeometry(16,1.9),matPapan(papanNama('PUJASERA NUSANTARA','#0c7a80','#ffc928',1024,128)));pd.position.set(0,7.100,16.2);adegan.add(pd);
  const pdb=mesh(kotak(16.3,2.1,.15),B({color:'#333'}));pdb.position.set(0,7.100,16.1);adegan.add(pdb);

  // ---- meja dan kursi ----
  const pos=[],kr0=[];for(const x of[-14,-7,0,7,14])for(const z of[-7,-1.5,4])pos.push([x,z]);
  const md=mejaDetail(),WK=['#f4f3ee','#c8443a','#2f8f94','#f4f3ee'];for(const [k,mt] of[['kayu',M.kayu],['besi',M.logam]]){const im=new THREE.InstancedMesh(gabung(md[k]),mt,pos.length);im.castShadow=im.receiveShadow=true;pos.forEach(([x,z],i)=>im.setMatrixAt(i,_t4(x,.03,z,i*1.9)));im.computeBoundingSphere();adegan.add(im)}sebarDekat(gabung(md.licin),null,pos.map(([x,z],i)=>[x,.03,z,i*1.9]),9,M.licin);
  pos.forEach(([x,z],i)=>{halang(x,z,.8,.8,.8);for(let q=0;q<4;q++){const a=q*Math.PI/2;kr0.push([x+Math.sin(a)*.9,.03,z+Math.cos(a)*.9,a+Math.PI,1,WK[(i+q)%4]]);KURSI.push({x:x+Math.sin(a)*.86,z:z+Math.cos(a)*.86,yaw:a+Math.PI,isi:null})}
    if(z!==-1.5)lp.push(P(tabung(.01,.01,.95,6),'#1b1c1e',x,5.62,z),P(tabung(.06,.06,.05,12),'#1b1c1e',x,6.02,z))});
  {const k=perabot('kursi',{roughness:.75});sebarDekat(k.geo[0],k.geo[1],kr0,6,k.mat,true)}
  const LG=pos.filter(p=>p[1]!==-1.5);sebar('lampu',LG.map(([x,z])=>[x,5.2,z,0,1]),{bayang:false,bahan:{metalness:.35}});adegan.add(mesh(lp,M.licin,false));
  const bl=new THREE.InstancedMesh(bola(.085,12),M.lampu,LG.length);LG.forEach(([x,z],i)=>bl.setMatrixAt(i,new THREE.Matrix4().makeTranslation(x,3.985,z)));adegan.add(bl);
  for(const p of[[-10.5,-1.5],[-3.5,-1.5],[3.5,-1.5],[10.5,-1.5]])KIPAS.push(p);kipas=sebar('kipas',KIPAS.map(([x,z])=>[x,5.85,z,0,1.35]),{bayang:false});kipas.frustumCulled=false;
  sebar('jam',[[11.25,3.2,-14.93,0,2.2]],{bayang:false});
  sebar('gas',[[-18.4,.03,-14.2,.4,.95],[-10.9,.03,-13.1,2,.95],[-4.05,.03,-13.2,1,.95],[4.05,.03,-13.1,.2,.95]]);sebar('dus',[[-20.9,.03,-3.9,.3,1.3],[-20.85,.47,-3.95,-.2,1.1],[-20.3,.03,-4.4,1.2,1.2],[20.8,.03,2.6,.5,1.2],[18.6,.03,-14.1,.2,1.3],[18.65,.47,-14.1,.9,1]]);

  // ---- deretan kios ----
  const kios=(n,sub,bg,fg,x,z,yaw)=>{kiosDetail(WD,n,sub,bg,fg,x,z,yaw);const si=Math.sin(yaw),co=Math.cos(yaw);if(Math.abs(si)>.5)halang(x+si*.1,z,2.5,6);else halang(x,z+co*.1,6,2.5);
    KIOS.push({n,sub,x:x+si*2,z:z+co*2,vx:x+si*.05,vz:z+co*.05,yaw,menu:sub})};
  kios('Soto Lamongan','Soto ayam Rp12.000','#d9a520','#3a1c0a',-15,-13.6,0,['#e8c878','#f3ead0','#6ba045']);
  kios('Ayam Geprek Juara','Ayam geprek Rp14.000','#c4261b','#ffffff',-7.500,-13.6,0,['#d98a35','#b8341c','#e9b064']);
  kios('Mie Ayam Pakde','Mie ayam Rp11.000','#1f6f43','#ffe9a8',0,-13.6,0,['#ecc872','#8a5228','#5f9a3f']);
  kios('Nasi Padang Uda','Nasi rendang Rp15.000','#7a1f1f','#ffc928',7.500,-13.6,0,['#5b2c16','#3f7d3a','#c9601f']);
  kios('Es Teh & Jus','Es teh Rp5.000','#e0592a','#ffffff',15,-13.6,0,['#f0a02c','#d8483a','#7bb54a']);
  kios('Toko Sembako','Bahan dan peralatan gerobak','#1b5fa8','#ffffff',-20.600,-1,Math.PI/2,['#f3ead0','#e8b95c','#d9d0b8']);
  kios('Kopi Susu Senja','Kopi susu Rp10.000','#3c2a20','#f3d9a4',20.600,-1,-Math.PI/2,['#5b3a22','#d8b48a','#f6ead6']);
  for(const k in DAGANGAN){const d=DAGANGAN[k];d.id=k;lapakDetail(WD,d);HALANG.push(d.lp.kotak(-2.95,2.95,-1.7,-.8),d.lp.kotak(0,2.95,-1.65,1.15),d.lp.kotak(-2.95,-2.79,-1.65,1.05))}
  const kr=[];for(let i=0;i<9;i++)kr.push(P(kapsul(.24,.35,10),pl(['#e6dcc2','#d8c9a0','#efe9d8']),-20.5+ac(-.5,.5),.27+(i>5?.4:0),3.2+(i%6)*.42,0,ac(-.3,.3),Math.PI/2,1,1,1.150));adegan.add(mesh(kr,M.kain));halang(-20.5,4.2,1.6,3,1);

  // ---- tanaman pot, tempat sampah ----
  const PT=[[-20.5,13],[20.5,13],[-12.2,14.3],[12.2,14.3],[21,5],[-11.2,-14],[11.2,-14]];for(const [x,z] of PT)halang(x,z,.6,.6,.6);
  sebar('pot',PT.map(([x,z],i)=>[x,.03,z,i*1.3,1.5]));sebar('daunpot',PT.map(([x,z],i)=>[x,.03,z,i*1.3,1.5]),{bahan:{daun:1}});
  WD.jadikan(['kacaK','nyala','layar','terpal','papan','baja','licinK','keramik']);

  // ---- gedung kota ----
  const pn={},DAFTAR=['Apotek Sehat','Fotokopi Jaya','Laundry Kiloan','Bengkel Motor','Salon Ayu','Toko Bangunan','Klinik Gigi','Kos Melati','Warnet Galaksi','Optik Terang','Toko Kue Manis','Barbershop Bang Jek'];let no=0;const WL={},wil=(x,z)=>WL[Math.round(x/40)+','+Math.round(z/45)]??=new Wilayah();
  const gedung=(x,z,w,d,h,hadap)=>{const [sx,sz]=hadap,lx=sz?w:d,ld=sz?d:w,ry=sz?(sz>0?0:Math.PI):(sx>0?Math.PI/2:-Math.PI/2),W=wil(x,z);halang(x,z,w,d,h);PETA.push([x-w/2,z-d/2,w,d]);
    const {M4,zf}=rukoDetail(W,x,z,lx,ld,h,ry,{sisi:[...[-1,1].filter(s=>{const X=x+s*Math.cos(ry)*(lx/2+4),Z=z-s*Math.sin(ry)*(lx/2+4);return Math.abs(Math.abs(X)-JX)<12&&!!sz||Math.abs(Z-JZ1)<12&&!!sx||Math.abs(Z-JZ2)<12&&!!sx||(Math.abs(x)<40&&Z>3)}).map(s=>[s*Math.PI/2,lx/2,ld]),...(Math.abs(x)<40&&Math.abs(z)<30?[[Math.PI,ld/2,lx]]:[])]}),n=DAFTAR[no++%DAFTAR.length],lp2=Math.min(7,lx-1);
    W.tambah('cat',P(kotak(lp2+.14,1.2,.2),'#2b2c2e',0,3.8,zf+.3),M4);W.tambah('baja',P(kotak(lp2+.2,.05,.24),'#b9bfc1',0,4.41,zf+.3),M4);W.tambah('baja',P(kotak(lp2+.2,.05,.24),'#b9bfc1',0,3.19,zf+.3),M4);for(const q of[-.3,0,.3])W.tambah('cat',P(tabung(.012,.012,.5,5),'#1b1c1e',q*lp2,4.5,zf+.5,1.2),M4),W.tambah('cat',P(tabung(.03,.08,.12,10),'#1b1c1e',q*lp2,4.5,zf+.74,.6),M4);
    (pn[n]??=[]).push(P(new THREE.PlaneGeometry(lp2,1.1),'#fff',0,3.8,zf+.405).applyMatrix4(M4));return n};
  for(let x=-78;x<=78;x+=13){if(Math.abs(Math.abs(x)-JX)<11)continue;gedung(x,JZ1+(Math.abs(x)<33?40:21),12.4,13,pl([7,10.5,10.5,14]),[0,-1]);gedung(x,JZ2-21,12.4,13,pl([7,10.5,14,17.5]),[0,1])}
  for(let z=-27;z<=20;z+=12){gedung(-JX-21,z,13,11.5,pl([7,10.5,14]),[1,0]);gedung(JX+21,z,13,11.5,pl([7,10.5,14]),[-1,0])}
  for(const s of[-1,1])for(let z=-25;z<8;z+=11)gedung(s*31.500,z,10,10,pl([7,7,10.5]),[s,0]);
  gedung(-8,-24.5,14,9,7,[0,-1]);gedung(9,-24.5,14,9,10.5,[0,-1]);
  // tiang listrik, perlengkapan trotoar
  const T1=[],T2=[];for(let x=-84;x<=84;x+=21){T1.push([x+10.5,JZ1+5.6]);T2.push([x-4,JZ2-5.6])}T1.dir=T2.dir=1;for(const L of[T1,T2]){kabelListrik(L,wil(0,L[0][1]));for(const [x,z] of L)halang(x,z,.35,.35,8)}
  for(const k in WL)WL[k].jadikan();
  const acG=perabot('ac',{}),acI=new THREE.InstancedMesh(acG.geo[1],acG.mat,ACLUAR.length);ACLUAR.forEach(([M4,x,y,z],i)=>acI.setMatrixAt(i,M4.clone().multiply(_t4(x+.02,y-.05,z,0,.95))));acI.castShadow=!RINGAN;acI.receiveShadow=true;acI.frustumCulled=false;adegan.add(acI);
  DEKAT.push({a:acI,b:null,L:ACLUAR.map(([M4,x,y,z],i)=>{const m=new THREE.Matrix4();acI.getMatrixAt(i,m);return[m.elements[12],m.elements[14],m]}),jarak:RINGAN?45:110}); // unit AC yang jauh tidak digambar
  const TG=[[-17,24.7,.3],[17,24.7,1.4],[-30,JZ1+5.8,2],[8,JZ1+5.8,.5],[52,2,1],[-51.4,-22,2.2]];sebar('tong',TG.map(([x,z,r])=>[x,-.02,z,r,1]));for(const [x,z] of TG)halang(x,z,.6,.6,.9);
  const GD=[[-24.5,JZ1+6.2,Math.PI],[33,JZ1+6.2,Math.PI],[-20,JZ2-6.2,0]];sebar('gardu',GD.map(([x,z,r])=>[x,-.02,z,r,1.15]));for(const [x,z] of GD)halang(x,z,.6,.5,1.2);
  sebar('lubang',[[-20,JZ1+1.6],[15,JZ1-1.8],[-JX+1.5,3],[JX-1.4,-12],[4,JZ2+1.6]].map(([x,z])=>[x,-.015,z,x,1.1]),{bayang:false});
  sebar('mobiltutup',[[-17.4,.02,20.2,0,1.05]],{bahan:{color:'#cfd3d6'}});halang(-17.4,20.2,2,4.6,1.4);
  Object.entries(pn).forEach(([n,g],i)=>{const[c,d]=[['#ffffff','#1b7a4b'],['#ffd23c','#222222'],['#1b5fa8','#ffffff'],['#c4261b','#ffffff'],['#f3b7c8','#6a1f3c']][i%5];adegan.add(mesh(g,matPapan(papanNama(n,c,d)),false))});

  // ---- pohon ----
  const ph=[],dn=[];const pohon=(x,z,s)=>{ph.push(P(tabung(.12*s,.2*s,2.8*s,9),'#5d4632',x,1.4*s,z,ac(-.05,.05)));halang(x,z,.4,.4,3);
    for(let i=0;i<4;i++){const q=i*1.6+ac(0,1);ph.push(P(tabung(.03*s,.07*s,1.700*s,6),'#5d4632',x+Math.sin(q)*.5*s,3.100*s,z+Math.cos(q)*.5*s,Math.cos(q)*.7,0,-Math.sin(q)*.7))}
    // tajuk: lembaran daun dengan normal mengarah keluar supaya cahayanya lembut
    for(let i=0;i<95;i++){const u=ac(-1,1),t=ac(0,6.3),c=Math.sqrt(1-u*u),r=Math.cbrt(ac(.25,1)),nx=c*Math.cos(t),ny=u,nz=c*Math.sin(t),k=ac(.9,1.500)*s;
      const g=P(new THREE.PlaneGeometry(k,k),['#4a6b34','#5b8040','#6f9449','#86a857'][jepit((ny+1)*1.500+ac(0,1),0,3)|0],x+nx*r*1.750*s,(3.900+ny*r*1.250)*s,z+nz*r*1.750*s,ac(0,6.3),ac(0,6.3),ac(0,6.3)),n=g.attributes.normal;for(let j=0;j<n.count;j++)n.setXYZ(j,nx,ny*.8+.35,nz);dn.push(g)}};
  for(let x=-37;x<=37;x+=9.250)if(Math.abs(x)>9)pohon(x,24,ac(.9,1.2));
  for(let x=-84;x<=84;x+=14){if(Math.abs(Math.abs(x)-JX)>7){if(x)pohon(x,JZ1+6.5,ac(.9,1.3));pohon(x,JZ2-6.5,ac(.9,1.3))}}
  for(let z=-28;z<=18;z+=11.5){pohon(-39.500,z,1);pohon(39.500,z,1);pohon(JX+6.5,z+5,1.1)}
  adegan.add(mesh(ph,M.kain),mesh(dn,M.daun));

  // ---- lampu jalan ----
  const lj=[],lh=[];const tiang=(x,z,dx,dz)=>{lj.push(P(tabung(.06,.09,6,8),'#4b5054',x,3,z),P(kotak(Math.abs(dx)*1.6+.08,.08,Math.abs(dz)*1.6+.08),'#4b5054',x+dx*.8,5.950,z+dz*.8));lh.push(P(kotak(.3+Math.abs(dx)*.35,.07,.3+Math.abs(dz)*.35),'#fff',x+dx*1.500,5.880,z+dz*1.500));LAMPU.push([x+dx*1.500,z+dz*1.500]);halang(x,z,.2,.2,6)};
  for(let x=-76;x<=76;x+=19){if(Math.abs(Math.abs(x)-JX)<7)continue;tiang(x||6.2,JZ1+5.200,0,-1);tiang(x,JZ2-5.200,0,1)}
  for(let z=-24;z<20;z+=16){tiang(-JX-5.200,z,1,0);tiang(JX+5.200,z,-1,0)}
  adegan.add(mesh(lj,M.logam),mesh(lh,M.jalan,false));
  bangunPasar();
  bangunJalan();
  // benda kota tidak pernah bergerak, jadi matriksnya cukup dihitung sekali
  adegan.updateMatrixWorld(true);for(const o of adegan.children)if(o.isMesh)o.matrixAutoUpdate=o.matrixWorldAutoUpdate=false;
}

/* ---------- jalur pejalan kaki (A* di atas petak 1 m) ---------- */
const NP=180,blok=new Uint8Array(NP*NP);
for(let i=0;i<NP;i++)for(let j=0;j<NP;j++){const x=i-90+.5,z=j-90+.5;for(const b of HALANG)if(x>b.x0-.42&&x<b.x1+.42&&z>b.z0-.42&&z<b.z1+.42){blok[j*NP+i]=1;break}}
// Badan jalan mahal dilewati, kecuali zebra cross di depan pasar
const biaya=new Float32Array(NP*NP).fill(1);for(let i=0;i<NP;i++)for(let j=0;j<NP;j++){const x=i-89.5,z=j-89.5,l=LEBAR/2;if((Math.abs(z-JZ1)<l&&Math.abs(x)>SEBERANG.x)||Math.abs(z-JZ2)<l||(Math.abs(Math.abs(x)-JX)<l&&z<JZ1+l&&z>JZ2-l))biaya[j*NP+i]=8}
const terblok=(x,z)=>!!blok[jepit(Math.floor(z+90),0,NP-1)*NP+jepit(Math.floor(x+90),0,NP-1)];
const _jg=new Float32Array(NP*NP),_jd=new Int32Array(NP*NP),_jc=new Uint32Array(NP*NP),_jt=new Uint32Array(NP*NP);let _jn=0;
// hindar = [{x,z,r}...] benda bergerak yang sebaiknya diputari
function cariJalur(x0,z0,x1,z1,hindar=[]){
  const id=(x,z)=>jepit(Math.floor(z+90),0,NP-1)*NP+jepit(Math.floor(x+90),0,NP-1),A=id(x0,z0),Z=id(x1,z1),zx=Z%NP,zz=Z/NP|0,no=++_jn;
  const h=n=>Math.hypot(n%NP-zx,(n/NP|0)-zz),T=[[h(A),A]];let dekat=A,hd=h(A),lang=0;_jg[A]=0;_jc[A]=no;_jd[A]=-1;
  const masuk=e=>{T.push(e);let i=T.length-1;while(i){const p=i-1>>1;if(T[p][0]<=T[i][0])break;[T[p],T[i]]=[T[i],T[p]];i=p}},ambil=()=>{const r=T[0],e=T.pop();if(T.length){T[0]=e;let i=0;for(;;){let c=i*2+1;if(c>=T.length)break;if(c+1<T.length&&T[c+1][0]<T[c][0])c++;if(T[i][0]<=T[c][0])break;[T[c],T[i]]=[T[i],T[c]];i=c}}return r};
  while(T.length&&lang++<20000){const n=ambil()[1];if(_jt[n]===no)continue;_jt[n]=no;const hn=h(n);if(hn<hd){hd=hn;dekat=n}if(n===Z){dekat=Z;break}
    const nx=n%NP,nz=n/NP|0;
    for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b)continue;const X=nx+a,Y=nz+b;if(X<0||Y<0||X>=NP||Y>=NP)continue;const m=Y*NP+X;if(m!==Z&&blok[m])continue;
      if(a&&b&&(blok[nz*NP+X]||blok[Y*NP+nx]))continue;let w=biaya[m];for(const q of hindar)if(Math.hypot(X-89.5-q.x,Y-89.5-q.z)<q.r)w+=25;
      const c=_jg[n]+Math.hypot(a,b)*w;if(_jc[m]!==no||c<_jg[m]){_jg[m]=c;_jc[m]=no;_jd[m]=n;masuk([c+h(m),m])}}}
  const r=[];for(let n=dekat;n!==-1&&n!==A;n=_jd[n])r.unshift([n%NP-89.5,(n/NP|0)-89.5]);
  if(dekat===Z)r.pop();r.push([x1,z1]);return r;
}

/* ---------- langit, matahari, malam ---------- */
const langitMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{atas:{value:new THREE.Color()},bawah:{value:new THREE.Color()},sinar:{value:new THREE.Color()},arah:{value:new THREE.Vector3(0,1,0)},malam:{value:0}},
  vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;uniform vec3 atas,bawah,sinar,arah;uniform float malam;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(bawah,atas,pow(y,.55));float s=max(dot(v,arah),0.);c+=sinar*(pow(s,6.)*.18+pow(s,60.)*.35+smoothstep(.9993,.9997,s)*2.);
  if(v.y>.02){vec2 p=v.xz/(v.y+.12)*1.3;float a=n(p)*.5+n(p*2.1)*.27+n(p*4.3)*.15+n(p*9.)*.08;a=smoothstep(.5,.82,a)*smoothstep(.02,.25,v.y);c=mix(c,mix(vec3(1.),sinar+bawah*.6,.45)*(1.-malam*.88),a*.75);
  c+=malam*(1.-a)*step(.9975,h(floor(v.xz/(v.y+.3)*170.)))*.8;}gl_FragColor=vec4(c,1.);}`});
const langit=new THREE.Mesh(new THREE.SphereGeometry(280,32,20),langitMat);langit.frustumCulled=false;langit.renderOrder=9;adegan.add(langit);
const surya=new THREE.DirectionalLight('#fff',3);surya.castShadow=true;const LB=RINGAN?20:32;surya.shadow.mapSize.setScalar(RINGAN?1024:2048);Object.assign(surya.shadow.camera,{left:-LB,right:LB,top:LB,bottom:-LB,near:1,far:160});surya.shadow.normalBias=.05;surya.shadow.bias=-.0003;
const rata=new THREE.HemisphereLight('#cfe4ff','#8a7a62',1);adegan.add(surya,surya.target,rata);adegan.fog=new THREE.Fog('#fff',45,250);
const lampuDalam=[[-10,-2],[10,-2]].map(([x,z])=>{const p=new THREE.PointLight('#ffce8f',40,32,1.55);p.position.set(x,4.800,z);adegan.add(p);return p});
const lampuLuar=[0].map(()=>{const p=new THREE.PointLight('#ffb766',0,22,1.600);adegan.add(p);return p});
const WARNA={malam:['#0a1230','#1c2648','#33406e'],senja:['#5d5768','#dba487','#ff9458'],siang:['#5585bd','#ced8d9','#fff0d0']};
const ambilW=(k,i)=>new THREE.Color().setStyle(WARNA[k][i],THREE.LinearSRGBColorSpace);
let gelap=0,terangLampu=0;
function aturWaktu(menit,px,pz){
  const j=menit/60,el=Math.sin((j-6)/12*Math.PI),az=(j-6)/12*Math.PI, s=jepit(el/.38,0,1), m=jepit(-el/.16+.15,0,1);gelap=m;
  [['atas',0],['bawah',1],['sinar',2]].forEach(([u,i])=>langitMat.uniforms[u].value.copy(ambilW('senja',i)).lerp(ambilW('siang',i),s).lerp(ambilW('malam',i),m));
  langitMat.uniforms.malam.value=m;
  const v=_v.set(Math.cos(az),Math.max(.16,Math.abs(el)*.9),.62).normalize();langitMat.uniforms.arah.value.set(Math.cos(az),el*.9,.62).normalize();
  surya.position.set(px+v.x*70,v.y*70,pz+v.z*70);surya.target.position.set(px,0,pz);
  surya.color.set('#ffb070').lerp(_c.set('#fff2dc'),s).lerp(_c.set('#8fa6e0'),m);surya.intensity=campur(campur(2.2,3.6,s),.5,m);
  rata.intensity=campur(campur(.8,1.150,s),.35,m);rata.color.set('#ffd9bd').lerp(_c.set('#cfe4ff'),s).lerp(_c.set('#5468a8'),m);
  adegan.fog.color.copy(langitMat.uniforms.bawah.value).convertSRGBToLinear();
  const e=campur(campur(.35,.6,s),.13,m);for(const b of bahan)b.envMapIntensity=e;
  uMalam.value=m;const kc=campur(1.15,.16,m);for(const b of KACA)b.envMapIntensity=kc;for(const b of CATMOBIL)b.envMapIntensity=kc*.95;terangLampu=Math.max(m,(1-s)*.75);M.jalan.emissiveIntensity=terangLampu*5;for(const p of papanMat)p.emissiveIntensity=campur(.04,.8,m);
  for(const l of lampuDalam)l.intensity=campur(24,72,m);
  const dkt=LAMPU.map(p=>[Math.hypot(p[0]-px,p[1]-pz),p]).sort((a,b)=>a[0]-b[0]);lampuLuar.forEach((l,i)=>{l.position.set(dkt[i][1][0],5.600,dkt[i][1][1]);l.intensity=m*85});
}
/* Mode ringan: cahaya sekitar yang lembut dihitung dengan rumus (dicocokkan dengan langit di buatPantulan), bukan dibaca dari tekstur di tiap piksel. */
if(RINGAN){const a=[0,0,0],b=[[0,0,0],[0,0,0],[0,0,0]],N=6000,m=Math.sqrt(.25+.36+.36),lk=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t);
  for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),f=i*2.399963,d=[r*Math.cos(f),y,r*Math.sin(f)],t=jepit(((d[0]*.5+d[1]*.6+d[2]*.6)/m-.93)/.05,0,1),k=t*t*(3-2*t),c=y>0?lk([1.1,1,.9],[.35,.55,.95],Math.pow(y,.6)):lk([.5,.42,.34],[.2,.17,.14],-y);
    [7,6,4.6].forEach((w,j)=>{const v=(c[j]+w*k)/N;a[j]+=v;for(let e=0;e<3;e++)b[e][j]+=2*v*d[e]})}
  const v3=q=>'vec3('+q.map(v=>v.toFixed(4)).join(',')+')',S=THREE.ShaderChunk,n='envmap_physical_pars_fragment',L='vec4 envMapColor = textureCubeUV( envMap, worldNormal, 1.0 );';
  S[n]=S[n].replace(L,`vec4 envMapColor = vec4(max(vec3(0.),${v3(a)}+worldNormal.x*${v3(b[0])}+worldNormal.y*${v3(b[1])}+worldNormal.z*${v3(b[2])}),1.);`)}
function buatPantulan(r){const s=new THREE.Scene(),g=new THREE.SphereGeometry(20,24,12);s.add(new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;void main(){vec3 c=d.y>0.?mix(vec3(1.1,1.0,.9),vec3(.35,.55,.95),pow(d.y,.6)):mix(vec3(.5,.42,.34),vec3(.2,.17,.14),-d.y);c+=vec3(7.,6.,4.6)*smoothstep(.93,.98,dot(normalize(d),normalize(vec3(.5,.6,.6))));gl_FragColor=vec4(c,1.);}'})));
  const p=new THREE.PMREMGenerator(r),t=p.fromScene(s,.02).texture;p.dispose();return t}
/* pantulan suasana kota untuk kaca dan cat mobil: langit, deretan gedung di cakrawala, aspal */
function pantulanKota(r){const s=new THREE.Scene();s.add(new THREE.Mesh(new THREE.SphereGeometry(20,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;float h(float n){return fract(sin(n*127.1)*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=dot(i,vec2(1.,57.));return mix(mix(h(a),h(a+1.),f.x),mix(h(a+57.),h(a+58.),f.x),f.y);}
  void main(){vec3 v=normalize(d);float a=(atan(v.z,v.x)/6.2832+.5)*26.,i=floor(a),y=v.y/length(v.xz),t=.16+.34*h(i+3.);vec3 c;
  if(v.y>0.){c=mix(vec3(1.25,1.2,1.1),vec3(.28,.5,.95),pow(v.y,.5));vec2 p=v.xz/(v.y+.15);c=mix(c,vec3(1.7),smoothstep(.5,.85,n2(p*2.)*.6+n2(p*5.)*.4)*.8);}else c=mix(vec3(.42,.38,.33),vec3(.10,.10,.105),smoothstep(0.,-.35,v.y));
  if(y<t&&y>0.){vec3 w=mix(vec3(.75,.62,.45),vec3(.55,.6,.62),h(i+9.))*(.45+.6*h(i+1.));vec2 u=fract(vec2(a*4.,y*22.));w=mix(w,vec3(.08,.11,.14),step(.3,u.x)*step(.35,u.y)*step(.05,y));c=w;}
  c+=vec3(9.,8.,6.4)*smoothstep(.955,.985,dot(v,normalize(vec3(.5,.62,.6))));gl_FragColor=vec4(c,1.);}`})));
  const p=new THREE.PMREMGenerator(r),t=p.fromScene(s,0).texture;p.dispose();for(const b of[...KACA,...CATMOBIL])b.envMap=t;return t}
