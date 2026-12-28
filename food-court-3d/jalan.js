/* Suasana jalan raya Jakarta: jalan layang, marka, trotoar hitam-putih, papan reklame, rambu hijau, gedung tinggi,
   dan armada mobil untuk kemacetan. Dimuat sebelum dunia.js; bangunJalan dipanggil dari sana, buatArmada dari main.js. */
const LAYANG={x:-55.5,l:4.3,y0:8.5,y1:10.6}; // jalan layang di sisi barat, dipakai juga oleh kamera

function reklame(baris,sub,c1,c2,fg){return tekstur(kanvas(1024,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,c1);g.addColorStop(1,c2);x.fillStyle=g;x.fillRect(0,0,w,h);
  x.globalAlpha=.16;x.fillStyle='#fff';for(let i=0;i<5;i++){x.beginPath();x.arc(w*.86,h*.5,70+i*70,0,7);x.fill()}x.globalAlpha=1;x.textBaseline='middle';x.fillStyle=fg;
  baris.forEach((t,i)=>{let s=i?104:158;do{x.font=`${s}px "Lilita One","Arial Black",sans-serif`;s-=4}while(x.measureText(t).width>w-110);x.fillText(t,54,h*(i?.55:.27))});
  x.fillStyle='#0009';x.fillRect(0,h*.77,w,h*.23);x.fillStyle='#fff';let s=50;do{x.font=`700 ${s}px Figtree,Arial,sans-serif`;s-=2}while(x.measureText(sub).width>w-110);x.fillText(sub,54,h*.885);
  x.fillStyle='#0001';for(let i=1;i<6;i++)x.fillRect(i*w/6,0,3,h)}))}
// panah: 'kiri', 'lurus', 'kanan'
function rambuHijau(L){return tekstur(kanvas(640,256,(x,w,h)=>{x.fillStyle='#0d6b4a';x.fillRect(0,0,w,h);x.strokeStyle='#fff';x.lineWidth=7;x.strokeRect(9,9,w-18,h-18);const n=L.length,b=w/n;x.textBaseline='middle';
  L.forEach(([p,...t],i)=>{if(i){x.lineWidth=5;x.beginPath();x.moveTo(i*b,12);x.lineTo(i*b,h-12);x.stroke()}x.save();x.translate(i*b+52,h/2);x.rotate({lurus:0,kiri:-Math.PI/2,kanan:Math.PI/2}[p]);x.lineWidth=15;x.beginPath();x.moveTo(0,62);x.lineTo(0,-50);x.moveTo(-26,-22);x.lineTo(0,-56);x.lineTo(26,-22);x.stroke();x.restore();
    x.fillStyle='#fff';t.forEach((s,j)=>{let u=46;do{x.font=`700 ${u}px Figtree,Arial,sans-serif`;u-=2}while(x.measureText(s).width>b-116);x.fillText(s,i*b+98,h/2+(j-(t.length-1)/2)*62)})})}))}

function bangunJalan(){
  const WL={},V=(x,z,k,...L)=>{const W=WL[Math.round(x/45)+','+Math.round(z/45)]??=new Wilayah();for(const g of L)W.tambah(k,g)};
  // ---- trotoar luar hitam-putih, garis tepi, tambalan aspal, saluran air ----
  const kr=[],gr=[],simpang=t=>Math.abs(Math.abs(t)-JX)<5.4,simpangZ=t=>Math.abs(t-JZ1)<5.4||Math.abs(t-JZ2)<5.4;
  const HP=i=>i%2?pl(['#e4e1d8','#d5d1c6','#dcd9cf']):pl(['#1d1e20','#26272a']);
  for(let i=0;i<176;i++){const t=-87.5+i;if(!simpang(t)){if(Math.abs(t)>4.2)kr.push(P(kotak(1,.2,.3),HP(i),t,.05,JZ1+4.66));kr.push(P(kotak(1,.2,.3),HP(i),t,.05,JZ2-4.66))}if(!simpangZ(t))for(const s of[-1,1])kr.push(P(kotak(.3,.2,1),HP(i),s*(JX+4.66),.05,t))}
  const ruas=[[-200,-JX-6],[-JX+6,JX-6],[JX+6,200]],ruasZ=[[-200,JZ2-6],[JZ2+6,JZ1-6],[JZ1+6,200]];
  for(const [a,b] of ruas)for(const z of[JZ1,JZ2])for(const s of[-1,1]){const L=z===JZ1&&a>-100&&a<0?[[a,-5],[5,b]]:[[a,b]];for(const [c,d] of L)gr.push(P(kotak(d-c,.01,.13),'#d9d6cc',(c+d)/2,.022,z+s*3.15))}
  for(const [a,b] of ruasZ)for(const x of[-JX,JX])for(const s of[-1,1])gr.push(P(kotak(.13,.01,b-a),'#d9d6cc',x+s*3.15,.03,(a+b)/2));
  for(let i=0;i<30;i++){const h=ac()<.55,t=ac(-84,84);if(h?simpang(t)||Math.abs(t)<6:simpangZ(t))continue;const s=pl([-1,1]),o=s*4.15,x=h?t:pl([-JX,JX])+o,z=h?pl([JZ1,JZ2])+o:t;for(let k=0;k<7;k++)gr.push(P(kotak(h?.05:.34,.012,h?.34:.05),'#0d0e0f',x+(h?(k-3)*.1:0),.028,z+(h?0:(k-3)*.1)))}
  for(let i=0;i<20;i++){const h=ac()<.6,t=ac(-84,84);gr.push(P(new THREE.PlaneGeometry(ac(1,3.6),ac(.6,1.6)),pl(['#3b3c40','#424347','#37383b']),h?t:pl([-JX,JX])+ac(-2.4,2.4),.0165,h?pl([JZ1,JZ2])+ac(-2.4,2.4):t,-Math.PI/2,0,h?0:Math.PI/2))}
  for(let i=0;i<420;i++){const h=ac()<.6,t=ac(-86,86),o=pl([-1,1])*ac(3.2,4.45);gr.push(P(new THREE.PlaneGeometry(ac(.05,.13),ac(.04,.09)),pl(['#8a7a35','#a5893a','#6f6a35','#7a5a2c','#b5b0a4']),h?t:pl([-JX,JX])+o,.034,h?pl([JZ1,JZ2])+o:t,-Math.PI/2,0,ac(0,6)))}
  adegan.add(mesh(kr,M.kain,false),mesh(gr,M.kain,false));

  // ---- jalan layang ----
  const X=LAYANG.x,bt='#aaa59b',bt2='#8f8a81';for(let z=-196;z<=196;z+=28){V(X,z,'beton',P(kotak(8.4,.5,28.02),bt,X,9,z),P(kotak(.28,1.15,28.02),bt,X-4.2,9.75,z),P(kotak(.28,1.15,28.02),bt,X+4.2,9.75,z),P(kotak(.4,.16,28.02),bt2,X+4.2,10.38,z),P(kotak(.4,.16,28.02),bt2,X-4.2,10.38,z));for(const o of[-2.7,-.9,.9,2.7])V(X,z,'beton',P(kotak(.55,.75,28.02),bt2,X+o,8.5,z));V(X,z,'cat',P(kotak(7.6,.02,28.02),'#2a2b2d',X,9.27,z))}
  for(const z of[-196,-180,-164,-148,-132,-116,-100,-84,-68,-50,-26,-10,5,20,41,58,74,90,106,122,138,154,170,186]){V(X,z,'beton',P(kotak(1.5,7.4,1.5),bt,X,3.7,z),P(kotak(1.9,.5,1.9),bt2,X,.2,z),P(kotak(7.6,.85,1.7),bt,X,7.75,z),P(kotak(4.4,.7,1.6),bt,X,7.1,z));if(Math.abs(z)<90)halang(X,z,1.7,1.7,8);
    V(X,z,'cat',P(tabung(.06,.08,4.4,6),'#5b6064',X,12,z),P(kotak(3,.06,.08),'#5b6064',X,14.1,z));V(X,z,'nyala',P(kotak(.7,.05,.16),'#fff',X-1.4,14.06,z),P(kotak(.7,.05,.16),'#fff',X+1.4,14.06,z))}
  // pagar hijau dan tanaman di tepi bawah jalan layang; ada celah ke tiap tujuan
  for(const [a,b] of[[-31,-25],[-19,5],[11,23.5]]){const x=-51.95,l=b-a,m=(a+b)/2;halang(x-.3,m,1.1,l,1.15);for(const y of[.15,1.02])V(x,m,'cat',P(kotak(.04,.05,l),'#1c6b43',x,y,m));for(let i=0;i<=l/.2;i++)V(x,m,'cat',P(kotak(.022,1.1,.022),'#1c6b43',x,.55,a+i*.2));for(let i=0;i<=l/2;i++)V(x,m,'cat',P(kotak(.07,1.25,.07),'#14522f',x,.62,a+i*2));
    V(x,m,'kainK',P(kotak(.7,.45,l),'#2f4a25',x-.5,.22,m));for(let i=0;i<l*34;i++)V(x,m,'kainK',P(new THREE.ConeGeometry(.06,.3,3),pl(['#3f6a2c','#55803a','#c8641e','#d98a2a','#b5431c','#6f8f3a']),x-.5+ac(-.38,.38),.5+ac(-.06,.14),a+ac(.05,l-.05),ac(-.5,.5),ac(0,6),ac(-.5,.5)))}
  for(let i=0;i<15;i++){const z=-17+i*1.02;if(Math.abs(z+10)<1.6||Math.abs(z-3.5)<2)continue;PARKIR.push([-56.4+ac(-.1,.1),z,Math.PI/2+ac(-.1,.1),pl(['#c5281c','#17181a','#1f4fa0','#e6e6e2','#1d6a4a','#6d7276'])])}

  // ---- papan reklame ----
  const RK=[[['MACET?','MENDING MAKAN DULU'],'Pujasera Nusantara, parkir luas','#c4261b','#7a130d','#ffd23c'],[['KREDIT MOTOR','DP RINGAN, HATI TENANG'],'Angsuran sampai lupa kapan mulai','#14508f','#0b2a55','#ffffff'],[['KOPI SACHET','CAP BEGADANG'],'Melek sampai lampu hijau','#5a3218','#2a160a','#ffd86a'],[['RUMAH IDAMAN','5 MENIT DARI TOL*'],'*kalau tidak macet','#1b7a4b','#0a3f28','#ffffff']],
    rm=RK.map(r=>matPapan(reklame(...r)));
  [[40.4,38,Math.PI/2,0,1],[-39.6,37.4,Math.PI/2,2,0],[53.4,-6,0,1,3],[-22,-46.6,Math.PI/2,3,0],[53.4,-46.5,Math.PI/4,2,1]].forEach(([x,z,r,a,b],i)=>{const t=6.6+i%2,co=Math.cos(r),si=Math.sin(r);V(x,z,'cat',P(tabung(.2,.26,t,12),'#4a4f53',x,t/2,z),P(kotak(7.3,3.75,.35),'#26282b',x,t+1.8,z,0,r),P(kotak(7.3,.08,1.1),'#4a4f53',x,t-.2,z,0,r));halang(x,z,.5,.5,8);
    for(const [s,k] of[[1,a],[-1,b]]){const q=new THREE.Mesh(new THREE.PlaneGeometry(7,3.5),rm[k]);q.position.set(x+si*.19*s,t+1.8,z+co*.19*s);q.rotation.y=r+(s<0?Math.PI:0);adegan.add(q);for(const u of[-2,0,2])V(x,z,'nyala',P(kotak(.4,.06,.12),'#fff',x+u*co+si*.75*s,t-.1,z-u*si+co*.75*s,0,r))}});
  // ---- rambu penunjuk arah di atas jalan dan rambu dilarang berhenti ----
  const rh=(x,z,ry,px,pz,L)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(4.3,1.72),matPapan(rambuHijau(L)));q.position.set(x,6.1,z);q.rotation.y=ry;adegan.add(q);const h=Math.abs(Math.sin(ry))>.5;V(x,z,'cat',P(kotak(h?.08:4.4,1.82,h?4.4:.08),'#5b6064',x-Math.sin(ry)*.06,6.1,z-Math.cos(ry)*.06),P(tabung(.12,.15,7.2,10),'#7d8386',px,3.6,pz),P(kotak(h?.12:Math.abs(x-px)+2,.12,h?Math.abs(z-pz)+2:.12),'#7d8386',(x+px)/2-Math.sin(ry)*.14,6.5,(z+pz)/2-Math.cos(ry)*.14));halang(px,pz,.3,.3,7)};
  rh(-32.6,JZ1-2,-Math.PI/2,-32.6,24.7,[['kanan','Kp. Rambutan'],['lurus','Ps. Minggu','Ps. Rakyat']]);rh(34,JZ1+2,Math.PI/2,34,JZ1+5.3,[['kiri','Pondok Indah'],['lurus','Fatmawati','Lebak Bulus']]);
  rh(JX+2,-28,Math.PI,JX+5.3,-28,[['kiri','Ps. Rakyat'],['lurus','Cilandak','Pasar Rebo']]);rh(-JX-2,18,0,-JX-5.3,18,[['kiri','Kp. Rambutan'],['lurus','Blok M','Kebayoran']]);
  const ts=tekstur(kanvas(128,128,x=>{x.fillStyle='#f4f2ee';x.beginPath();x.arc(64,64,62,0,7);x.fill();x.strokeStyle='#c8201a';x.lineWidth=13;x.beginPath();x.arc(64,64,55,0,7);x.stroke();x.fillStyle='#17181a';x.font='900 78px Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('S',64,68);x.beginPath();x.moveTo(26,26);x.lineTo(102,102);x.stroke()})),tm=[];
  for(const [x,z,r] of[[29.9,35.1,Math.PI/2],[-34.4,35.1,Math.PI/2],[-20,-42.95,-Math.PI/2],[50.9,12,Math.PI]]){V(x,z,'cat',P(tabung(.03,.035,2.6,8),'#8d9497',x,1.3,z));tm.push(P(new THREE.CircleGeometry(.3,24),'#fff',x+Math.sin(r)*.05,2.5,z+Math.cos(r)*.05,0,r));halang(x,z,.12,.12,2.6)}adegan.add(mesh(tm,B({map:ts,roughness:.5,side:THREE.DoubleSide}),false));
  // ---- gerobak nasi goreng di pinggir jalan ----
  gerobakKaki({tambah:(k,g,M4)=>{if(M4)g.applyMatrix4(M4);V(36,37,k,g)}},36.4,37.6,Math.PI,'NASI GORENG','Bumbu spesial, soto Lamongan','#1f5f9a','#ffe9a8','nasgor');
  for(const k in WL)WL[k].jadikan(['cat','baja','batu','nyala','kainK']);

  // ---- gedung tinggi dan kota padat di kejauhan ----
  const kc=(lit)=>kanvas(256,256,x=>{let b=99;const r=()=>(b=b*16807%2147483647)/2147483647;x.fillStyle=lit?'#000':'#fff';x.fillRect(0,0,256,256);for(let i=0;i<8;i++)for(let j=0;j<8;j++){const n=r(),q=r();x.fillStyle=lit?(n>.62?`rgb(${230*q+25|0},${180*q+20|0},${105*q+12|0})`:'#000'):`rgb(${128+n*40|0},${140+n*38|0},${152+n*36|0})`;x.fillRect(i*32+2,j*32+7,28,18)}});
  const mt=B({map:tekstur(kc(0)),emissiveMap:tekstur(kc(1)),emissive:'#fff',emissiveIntensity:.1,vertexColors:true,roughness:.45,metalness:.1});papanMat.push(mt);
  const tw=[],bebas=(x,z,r)=>Math.abs(z-JZ1)>r&&Math.abs(z-JZ2)>r&&Math.abs(Math.abs(x)-JX)>r&&Math.abs(x-X)>r,uk=(g,w,h)=>ulangUV(g,Math.max(1,Math.round(w/9)),Math.max(1,Math.round(h/20)));
  for(let i=0,n=0;n<38&&i<400;i++){const a=ac(0,6.283),r=ac(122,215),x=Math.cos(a)*r,z=Math.sin(a)*r,w=ac(11,20),d=ac(11,20),h=ac(26,58)+(ac()<.3?34:0);if(!bebas(x,z,16))continue;n++;const c=pl(['#c9d3da','#9fb4c4','#d8cdbd','#b8b2aa','#8ea6b8']);
    if(ac()<.22)tw.push(P(uk(new THREE.CylinderGeometry(w/2,w/2,h,18,1,true),w*3,h),c,x,h/2,z),P(tabung(w/2,w/2,.5,18),'#8d8f90',x,h,z));else{tw.push(P(uk(kotak(w,h,d),w,h),c,x,h/2,z,0,ac(-.2,.2)));if(ac()<.5)tw.push(P(uk(kotak(w*.6,h*.22,d*.6),w,9),c,x,h*1.1,z))}}
  for(let i=0;i<260;i++){const a=ac(0,6.283),r=ac(96,178),x=Math.cos(a)*r,z=Math.sin(a)*r,w=ac(8,15),h=ac(4,12);if(!bebas(x,z,17)||(Math.abs(x)<92&&Math.abs(z)<92))continue;tw.push(P(uk(kotak(w,h,ac(8,14)),w,h),pl(['#d8cdbd','#c9b9a4','#b8b2aa','#cfc6b6']),x,h/2,z))}
  const tk=mesh(tw,mt,false);tk.receiveShadow=false;adegan.add(tk);
}

/* ---------- armada mobil: satu perintah gambar per jenis ---------- */
function buatArmada(maks){
  const T={},_a=new THREE.Matrix4(),_b=new THREE.Matrix4(),im=(g,m,b,w)=>{const q=new THREE.InstancedMesh(g,m,maks);if(w)q.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(maks*3).fill(1),3);q.frustumCulled=false;q.castShadow=b;q.receiveShadow=b;q.count=0;adegan.add(q);return q};
  for(const t in TIPE){const c=TIPE[t],W=c.W,L=[],zm=c.atap[1]-.17,ym=c.belt+.09;
    for(const z of c.roda)for(const s of[-1,1]){const x=s*(W-.1);L.push(P(new THREE.CylinderGeometry(c.R+.056,c.R+.056,.3,12,1,true,0,Math.PI),'#0a0a0b',s*(W-.17),c.R,z,0,0,Math.PI/2),P(tabung(c.R,c.R,.19,18),'#161718',x,c.R,z,0,0,Math.PI/2),P(tabung(c.R*.66,c.R*.66,.2,16),'#2a2c2e',x,c.R,z,0,0,Math.PI/2));for(let i=0;i<5;i++)L.push(P(kotak(.21,c.R*.6,.05),'#aeb4b7',x,c.R+Math.cos(i*1.2566)*c.R*.32,z+Math.sin(i*1.2566)*c.R*.32,i*1.2566))}
    L.push(P(kotak(W*1.6,.12,c.L*1.86),'#101112',0,c.hb+.03,0));for(const s of[-1,1])L.push(P(new THREE.SphereGeometry(.09,8,6),'#1b1c1e',s*(W+.1),ym+.02,zm,0,0,0,.95,.72,.62),P(kotak(.01,.035,.16),'#cfd4d7',s*(W+.03),c.belt-.1,c.pintu[1]+.17));
    if(t==='angkot')L.push(P(kotak(1.05,.2,.34),'#1b1b1b',0,1.97,.35),...kabinAngkot());
    const m0=bahanCat(t,'#fffffe'),lama=m0.onBeforeCompile;m0.clearcoat=0;m0.onBeforeCompile=s=>{lama(s);s.fragmentShader=s.fragmentShader.replace('tx.rgb*diffuse,cat_','tx.rgb*vColor,cat_').replace('.08,kc_),.38,cat_)','.08,kc_),.2,cat_)').replace('#include <color_fragment>','').replace('material.clearcoat*=max(cat_,kc_*.8);','')};m0.customProgramCacheKey=()=>'mobilArmada';if(t==='angkot')pasangLubang(m0);
    T[t]={bodi:im(bodiMobil(t,.36),m0,true,true),alat:im(gabung(L),M.terpalM,false),n:0}}
  // kaca depan dan belakang angkot, lalu isi kabinnya
  const mk=new THREE.MeshStandardMaterial({map:_mb.Tangkot,color:'#9fb4ba',transparent:true,opacity:.26,roughness:.08,metalness:.1,depthWrite:false});pasangLubang(mk,true);const kaca=im(T.angkot.bodi.geometry,mk,false),orang=buatPenumpang(Math.ceil(maks/3));kaca.renderOrder=4;
  // papan trayek dan pelat kuning angkot
  const pt=tekstur(kanvas(512,256,x=>{x.fillStyle='#1b1b1b';x.fillRect(0,0,512,92);x.fillStyle='#ffc928';x.textAlign='center';x.textBaseline='middle';x.font='44px "Lilita One","Arial Black",sans-serif';x.fillText('S.12  PS. MINGGU - LB. BULUS',256,48,490);x.fillStyle='#f3f1ea';x.fillRect(0,96,256,160);x.fillStyle='#17181a';x.font='900 84px Arial,sans-serif';x.fillText('S.12',128,158);x.font='700 27px Arial,sans-serif';x.fillText('PS. MINGGU - LB. BULUS',128,222,236);x.fillStyle='#f0b51e';x.fillRect(260,96,252,160);x.strokeStyle='#17181a';x.lineWidth=5;x.strokeRect(267,103,238,146);x.fillStyle='#17181a';x.font='900 58px Arial,sans-serif';x.fillText('B 1212 PJS',386,176,226)})),
    uv=(g,x0,y0,x1,y1)=>{const a=g.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,campur(x0,x1,a.getX(i))/512,1-campur(y0,y1,1-a.getY(i))/256);return g},Lk=TIPE.angkot.L;
  const trayek=im(gabung([uv(P(new THREE.PlaneGeometry(1.02,.18),'#fff',0,1.97,.525),0,0,512,92),uv(P(new THREE.PlaneGeometry(.4,.24),'#fff',0,1.42,-Lk+.02,.1,Math.PI),0,96,256,256),uv(P(new THREE.PlaneGeometry(.5,.17),'#fff',0,.76,-Lk-.045,0,Math.PI),260,96,512,256)]),matPapan(pt),false);
  // cahaya lampu: bundaran di lampu dan pantulan memanjang di aspal basah. Sel kiri = lampu, sel kanan = pantulan.
  const tc=tekstur(kanvas(256,128,x=>{x.fillStyle='#000';x.fillRect(0,0,256,128);let g=x.createRadialGradient(64,64,2,64,64,62);g.addColorStop(0,'#fff');g.addColorStop(.16,'#ccc');g.addColorStop(.4,'#3a3a3a');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,128,128);x.save();x.translate(192,64);x.scale(1,1);g=x.createRadialGradient(0,0,2,0,0,62);g.addColorStop(0,'#777');g.addColorStop(.5,'#262626');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(-64,-64,128,128);x.restore()}),1,1),
    sel=(g,k)=>{const a=g.attributes.uv;for(let i=0;i<a.count;i++)a.setX(i,(a.getX(i)*.96+.02+k)/2);return g},mc=()=>new THREE.MeshBasicMaterial({map:tc,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,vertexColors:true}),
    sinar=(z,ry,y,uk,pj)=>gabung([...[-1,1].map(s=>sel(P(new THREE.PlaneGeometry(uk,uk),'#fff',s*.74,y,z,0,ry),0)),...[-1,1].map(s=>sel(P(new THREE.PlaneGeometry(.85,pj),'#fff',s*.7,.045,z+Math.sign(z)*(pj/2-.2),-Math.PI/2),1))]);
  const rem=im(sinar(-2.13,Math.PI,1.0,.85,3.4),mc(),false,true),depan=im(sinar(2.12,0,.74,.8,5),mc(),false,true);rem.renderOrder=depan.renderOrder=5;
  const arah=new THREE.Vector3(),C=new THREE.Color();
  return{gambar(L,kam,terang,dt=0){kam.getWorldDirection(arah);let na=0,nr=0,nd=0,dk=null,jd=8;orang.mulai();for(const c of L)if(c.isi){const j=Math.hypot(c.x-kam.position.x,c.z-kam.position.z);if(j<jd){jd=j;dk=c}}orang.dekat(dk,dt);for(const t in T)T[t].n=0;
    for(const c of L){if(!c.tipe)continue;const dx=c.x-kam.position.x,dz=c.z-kam.position.z,j=Math.hypot(dx,dz);if(j>150||dx*arah.x+dz*arah.z<-7)continue;
      const t=T[c.tipe];_a.makeRotationY(c.yaw).setPosition(c.x,0,c.z);t.bodi.setMatrixAt(t.n,_a);t.bodi.setColorAt(t.n,c.warna);t.alat.setMatrixAt(t.n++,_a);if(c.tipe==='angkot'){if(j<55&&c!==dk)orang.isi(c);kaca.setMatrixAt(na,_a);trayek.setMatrixAt(na++,_a)}
      const sk=TIPE[c.tipe].L/2.12;_b.copy(_a).scale(_v.set(1,1,sk));const e=Math.max(c.rem,terang*.3);if(e>.02){rem.setMatrixAt(nr,_b);rem.setColorAt(nr++,C.setRGB(e*1.5,e*.1,e*.06))}if(terang>.03){depan.setMatrixAt(nd,_b);depan.setColorAt(nd++,C.setRGB(terang*.95,terang*.85,terang*.65))}}
    const akhir=(m,n)=>{m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true};for(const t in T){akhir(T[t].bodi,T[t].n);akhir(T[t].alat,T[t].n)}akhir(trayek,na);akhir(kaca,na);orang.akhir();akhir(rem,nr);akhir(depan,nd)}}}
