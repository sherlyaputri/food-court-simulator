/* Pasar tradisional di seberang jalan, tepat di depan food court, berikut lampu penyeberangannya.
   Dimuat sebelum dunia.js; fungsi di sini baru dipanggil dari sana. */
const LAPAK=[]; // {n,jenis,x,z,yaw,vx,vz,titik:[{x,z,isi}]}
const LOS={x:16.6,z0:44.2,z1:60.8,tepi:4.1}; // atap los pasar, juga dipakai kamera

/* ---------- barang dagangan ---------- */
const JENIS_LAPAK={
  sayur:{n:['Sayur Bu Tini','Sayur Segar Lembang'],w:['#2f7d3a','#ffffff'],teriak:['Sayur segar, baru turun dari Lembang!','Kangkung dua ikat lima ribu, Bu!']},
  buah:{n:['Buah Pak Slamet','Kios Buah Manis'],w:['#e0792a','#ffffff'],teriak:['Jeruknya manis, boleh dicoba dulu!','Mangga harum manis, mumpung musim!']},
  bumbu:{n:['Bumbu Dapur Mak Ijah','Cabai & Bawang'],w:['#b3231a','#ffe9a8'],teriak:['Cabai lagi turun harga, ayo!','Bawang merah Brebes, asli!']},
  ikan:{n:['Ikan Segar Muara','Ikan Laut Bang Udin'],w:['#1b5fa8','#ffffff'],teriak:['Ikan segar, baru datang subuh tadi!','Kembung, tongkol, bandeng, pilih saja!']},
  ayam:{n:['Ayam Potong Barokah','Ayam Kampung Pak Min'],w:['#ffc928','#8a1c14'],teriak:['Ayam potong baru, mau dibersihkan sekalian?','Ayam kampung, kuahnya pasti gurih!']},
  tahu:{n:['Tahu Tempe Mbah Jo','Tahu Sumedang Asli'],w:['#f2ead2','#4a2c16'],teriak:['Tempenya masih anget dari daun!','Tahu putih, tahu kuning, monggo!']},
  beras:{n:['Beras & Palawija','Toko Beras Makmur'],w:['#7a4a1f','#ffe9a8'],teriak:['Beras pulen, sekilo dua belas ribu!','Kacang hijau, kedelai, jagung, komplet!']},
  kue:{n:['Jajanan Pasar Yu Sri','Kue Basah Bu Endang'],w:['#d14d7a','#ffffff'],teriak:['Klepon, lapis, onde-onde, masih baru!','Jajan pasar, seribuan saja!']},
  baju:{n:['Batik & Daster Ayu','Kaos Tiga Seratus'],w:['#4b2f7a','#ffe9a8'],teriak:['Daster batik, adem dipakai!','Boleh ditawar, Kak, lihat-lihat dulu!']},
  perabot:{n:['Perabot Serba Ada','Ember & Gerabah'],w:['#0c7a80','#ffffff'],teriak:['Ember, sapu, cobek, semua ada!','Cobek batu asli, tidak gampang aus!']},
  kelapa:{n:['Kelapa Parut Bang Oji','Kelapa & Pisang'],w:['#55752b','#ffffff'],teriak:['Kelapa parut, langsung diparutkan!','Pisang kepok, bagus buat digoreng!']},
  bunga:{n:['Kembang Mbak Wati','Bunga Tabur & Melati'],w:['#a8327a','#ffffff'],teriak:['Melatinya wangi, baru dipetik!','Mawar seikat sepuluh ribu!']}};
const _g=(f=>k=>_g.c[k]??=f[k]())({bulat:()=>bola(1,8),panjang:()=>kapsul(.5,1.6,6),cabai:()=>new THREE.ConeGeometry(.5,3,5),kubus:()=>kotak(1,1,1),kerucut:()=>new THREE.ConeGeometry(1,1,7),kuntum:()=>new THREE.IcosahedronGeometry(1,0)});_g.c={};
// Tumpukan membulat: isian gelap di dalam, barang tersusun di permukaannya
function gunung(T,k,bentuk,warna,x,y,z,r,t,n,s,acakPutar=1){
  T(k,P(_g('bulat'),new THREE.Color(warna[0]).multiplyScalar(.55),x,y,z,0,0,0,r*.92,t*.8,r*.92));
  for(let i=0;i<n;i++){const q=Math.sqrt((i+.5)/n),a=i*2.4,S=Array.isArray(s)?s:[s,s,s],j=ac(.88,1.12);
    T(k,P(_g(bentuk),pl(warna),x+Math.cos(a)*r*q,y+t*(1-q*q)+S[1]*.35,z+Math.sin(a)*r*q,ac(-.4,.4)*acakPutar,ac(0,6.3),bentuk==='cabai'||bentuk==='panjang'?Math.PI/2+ac(-.3,.3):ac(-.4,.4)*acakPutar,S[0]*j,S[1]*j,S[2]*j))}}
// Karung goni berdiri dengan mulut terikat
const karung=(T,x,z,w)=>T('kainK',P(putar([[.001,0],[.2,0],[.25,.08],[.26,.3],[.22,.5],[.1,.6],[.07,.64],[.12,.72],[.001,.7]],10),w||pl(['#b99b68','#a98a58','#c4ab7c']),x,0,z,0,ac(0,6),0),P(cincin(.075,.014,8),'#6b4f2c',x,.64,z,Math.PI/2));
const tampah=(T,x,y,z,r)=>T('kainK',P(tabung(r,r*.86,.07,14),pl(['#c79a5c','#b98a4c','#d3ab6e']),x,y+.035,z),P(cincin(r,.018,16),'#8f6632',x,y+.07,z,Math.PI/2));
const ISI={
  sayur:[['bulat',['#b9d48a','#a5c873','#cfe0a4'],6,.13],['bulat',['#d9392a','#c92f22','#e4553a'],16,.05],['cabai',['#ef8427','#e6761c'],14,[.05,.075,.05]],['panjang',['#4f8f3c','#3f7a30'],12,[.055,.09,.055]],['kerucut',['#2f7a33','#3f9140','#57a548'],16,[.06,.22,.06]],['bulat',['#c9a26a','#b88f58'],14,.06],['panjang',['#5b2c6d','#6d3580'],8,[.08,.1,.08]],['kerucut',['#7cbc4a','#93cc5e'],14,[.08,.2,.08]]],
  buah:[['bulat',['#f0932a','#f2a23c','#e8841e'],18,.062],['bulat',['#c62f2a','#d8483a','#b8261f'],16,.062],['bulat',['#e6b53a','#9db84a','#d9a52c'],12,.08],['bulat',['#6a4327','#7b5130'],18,.045],['bulat',['#5b2a63','#47204f'],26,.03],['bulat',['#8dbb4b','#a5cc5e'],14,.065],['bulat',['#24502a','#2f6334'],4,.17],['panjang',['#f0c93a','#e8bd2e'],14,[.05,.085,.05]]],
  bumbu:[['cabai',['#cf1f16','#b8170f','#dd3a24'],34,[.028,.04,.028]],['cabai',['#3f8f34','#57a845'],30,[.028,.04,.028]],['bulat',['#8c2f4f','#a33f60','#74243f'],28,.036],['bulat',['#efe8d8','#e2d8c2'],24,.04],['panjang',['#c39a5e','#b0874c'],16,[.05,.045,.05]],['cabai',['#e8541f','#f0742a'],34,[.02,.026,.02]],['panjang',['#d9861f','#c97716'],18,[.04,.035,.04]],['bulat',['#4a3626','#5b4431'],30,.026]],
  beras:[['bulat',['#f4efe2','#ece5d2'],26,.03],['bulat',['#8c2f22','#7a2519'],26,.028],['bulat',['#6f8f3a','#5f7f2e'],26,.026],['bulat',['#efc04a','#e6b23c'],26,.028],['bulat',['#e2c993','#d8bd84'],26,.028],['bulat',['#2b2320','#3a2f2a'],26,.026]],
  bunga:[['kuntum',['#d9263a','#e8485a'],18,.06],['kuntum',['#ffffff','#f6f3e6'],26,.04],['kuntum',['#f0b429','#f4c64a'],18,.06],['kuntum',['#e57ba6','#f0a0c0'],18,.06],['kuntum',['#8e5bb5','#a675c9'],18,.055],['kuntum',['#ef7d2a','#f39a4e'],18,.06]],
  kelapa:[['bulat',['#6b4527','#7a5130','#5b3a20'],7,.13],['bulat',['#6f9a3c','#83ad4a'],6,.15],['panjang',['#e9c23a','#d9b02c','#a9b545'],16,[.055,.1,.055]],['bulat',['#f4f1e8','#ebe6d8'],22,.03]]};
function isiLapak(T,jenis,w,hargaDi){
  const y=.8,petak=(n,f)=>{for(let i=0;i<n;i++)for(const b of[0,1]){const X=-w/2+(i+.5)*w/n,Z=b?-.29:.29,Y=y+(b?.17:0);f(X,Y,Z,i+b*n);if(!b)hargaDi(X,Y+.03,.585)}};
  T('papan',P(kotak(w-.1,.17,.55),'#b98d5c',0,y+.085,-.3));
  if(ISI[jenis]){const L=ISI[jenis],n=4;petak(n,(X,Y,Z,i)=>{const [b,c,k,s]=L[i*5%L.length];
      if(jenis==='beras'){T('kainK',P(tabung(.27,.25,.2,12),pl(['#e9e0c8','#ddd2b4','#d9e2e6']),X,Y+.1,Z));gunung(T,'kainK',b,c,X,Y+.2,Z,.24,.13,k,s)}
      else{tampah(T,X,Y,Z,.28);gunung(T,jenis==='bunga'?'kainK':'licinK',b,c,X,Y+.06,Z,.2,.13,k,s,b==='kerucut'?1.6:1)}});
    if(jenis==='beras'||jenis==='bumbu')for(const s of[-1,1])karung(T,s*(w/2-.3),.9);
    if(jenis==='buah')for(let i=0;i<4;i++)T('kainK',P(kotak(.62,.3,.42),'#c99a68',-w/2+.5+i*1.1,.16,.86));
    if(jenis==='kelapa')for(const X of[-1.4,0,1.4]){for(let i=0;i<16;i++){const a=i*2.4,q=i/16;T('licinK',P(_g('panjang'),pl(['#e9c23a','#d9b02c','#8fae3e']),X+Math.cos(a)*.11,2.05-q*.5,.15+Math.sin(a)*.11,Math.sin(a)*.9,0,-Math.cos(a)*.9,.05,.075,.05))}T('cat',P(tabung(.014,.014,.75,5),'#6b5a35',X,2.1,.15))}
    if(jenis==='bunga')for(let i=0;i<6;i++){const X=-w/2+.45+i*.7,c=pl([['#d9263a'],['#ffffff'],['#f0b429'],['#e57ba6']]);T('licinK',P(tabung(.13,.1,.34,10),pl(['#3f6fa5','#c9ced1','#4c8f69']),X,.17,.9));for(let k=0;k<9;k++){const a=k*2.4,r=.03+k*.016;T('kainK',P(_g('kuntum'),c[0],X+Math.cos(a)*r,.62+ac(-.05,.06),.9+Math.sin(a)*r,0,a,0,.05),P(tabung(.006,.006,.35,3),'#3f7a30',X+Math.cos(a)*r*.7,.44,.9+Math.sin(a)*r*.7))}}
  }else if(jenis==='ikan'){petak(3,(X,Y,Z,i)=>{T('kainK',P(kotak(w/3-.12,.09,.5),'#f2f5f6',X,Y+.045,Z));T('licinK',P(kotak(w/3-.2,.03,.42),'#dcebf2',X,Y+.1,Z));const c=[['#9fb0bb','#8a9ca8'],['#d9705f','#e08a78'],['#5f7787','#6f8896'],['#c4cdd2','#b3bfc6'],['#4a6a7c','#5b7c8e'],['#d8c27a','#c9b268']][i];
      for(let k=0;k<7;k++){const xx=X-w/6+.24+k*(w/3-.48)/6,h=Y+.14+(k%2)*.03;T('licinK',P(_g('bulat'),pl(c),xx,h,Z,0,Math.PI/2+ac(-.15,.15),0,.19,.036,.058),P(_g('kerucut'),c[1],xx,h,Z-.2,Math.PI/2,0,0,.055,.09,.014),P(_g('bulat'),'#17181a',xx+.022,h+.018,Z+.14,0,0,0,.009))}});
  }else if(jenis==='ayam'){petak(4,(X,Y,Z,i)=>{T('baja',P(kotak(w/4-.1,.03,.5),'#c5cacc',X,Y+.015,Z));for(const s of[-.22,.22])if(i%2)for(let k=0;k<4;k++)T('licinK',P(_g('bulat'),pl(['#e9b99a','#e2a98a']),X+s*.8+ac(-.05,.05),Y+.07+k*.03,Z+ac(-.12,.12),0,ac(0,6),0,.09,.04,.06));
      else T('licinK',P(_g('bulat'),'#efcf9d',X+s,Y+.13,Z,0,0,0,.12,.1,.16),P(_g('panjang'),'#ecc790',X+s-.07,Y+.17,Z+.13,1.1,0,0,.06,.06,.06),P(_g('panjang'),'#ecc790',X+s+.07,Y+.17,Z+.13,1.1,0,0,.06,.06,.06))});
    T('cat',P(kotak(w-.3,.03,.03),'#4b5054',0,1.95,.1));for(let i=0;i<6;i++)T('licinK',P(_g('bulat'),'#eccb96',-w/2+.6+i*.62,1.68,.1,0,0,0,.11,.17,.1),P(tabung(.018,.018,.14,5),'#e0a94a',-w/2+.6+i*.62,1.87,.1));
  }else if(jenis==='tahu'){petak(4,(X,Y,Z,i)=>{T('papan',P(kotak(w/4-.1,.05,.52),'#c99a68',X,Y+.025,Z));const t=i%2;for(let a=0;a<4;a++)for(let b=0;b<3;b++)for(let c=0;c<(t?2:3-(a%2));c++)
      T('kainK',P(_g('kubus'),t?pl(['#e6dcb8','#ddd0a2','#5d8a3e']):i%4?pl(['#edc95a','#e8bf48']):pl(['#f7f3e6','#f1ecdc']),X-.33+a*.22,Y+.09+c*.075,Z-.16+b*.16,0,ac(-.06,.06),0,t?.2:.12,.07,t?.11:.12))});
  }else if(jenis==='kue'){petak(4,(X,Y,Z,i)=>{T('licinK',P(kotak(w/4-.1,.03,.52),'#3f7a34',X,Y+.015,Z));const [b,c,s]=[['bulat',['#6fae3c','#62a032'],.045],['kubus',['#e8829f','#f6f1e4','#7fbf5a'],[.1,.07,.08]],['bulat',['#c98a3c','#d49a4c'],.055],['kubus',['#8a4f24','#7a431d'],[.1,.06,.08]],['bulat',['#f6f1e6','#f0e6d2'],.05],['kubus',['#f0c23a','#e6b52c'],[.09,.07,.09]],['kerucut',['#3f8f34','#4f9f42'],[.05,.13,.05]],['bulat',['#e0633a','#d8552c'],.05]][i];
      for(let a=0;a<6;a++)for(let q=0;q<4;q++){const S=Array.isArray(s)?s:[s,s,s];T('licinK',P(_g(b),c[(a+q)%c.length],X-.36+a*.145,Y+.03+S[1]*(b==='bulat'?.9:.5),Z-.19+q*.125,0,ac(-.1,.1),0,...S))}});
  }else if(jenis==='baju'){const W=['#8a3b2a','#2f4a6a','#c9962f','#6a2f4a','#2f6a55','#d8d0c0','#b8453a','#3a3f4c'];petak(5,(X,Y,Z)=>{for(let k=0;k<5;k++)T('kainK',P(_g('kubus'),pl(W),X,Y+.03+k*.052,Z,0,ac(-.05,.05),0,.46,.046,.4))});
    T('baja',P(tabung(.018,.018,w,8),'#c9ced1',0,2.12,-.35,0,0,Math.PI/2));for(let i=0;i<13;i++){const X=-w/2+.28+i*(w-.56)/12,c=pl(W);T('terpal',P(new THREE.PlaneGeometry(.3,.72),c,X,1.7,-.35,0,1.05+ac(-.15,.15)),P(new THREE.PlaneGeometry(.5,.2),c,X,1.95,-.35,0,1.05));T('terpal',P(new THREE.PlaneGeometry(.28,.05),'#e9c86a',X+.004,1.42,-.345,0,1.05))}
  }else if(jenis==='perabot'){const W=['#d8402c','#2f7fc4','#3f9a55','#efb62e','#e57ba6'];petak(4,(X,Y,Z,i)=>{if(i%3===0)for(let k=0;k<4;k++)T('licinK',P(tabung(.2,.15,.2,14,true),W[(i+k)%5],X,Y+.1+k*.06,Z),P(cincin(.2,.012,14),W[(i+k)%5],X,Y+.2+k*.06,Z,Math.PI/2));
      else if(i%3===1)T('kainK',P(tabung(.24,.17,.09,16),'#5a5b5c',X,Y+.045,Z),P(tabung(.2,.12,.02,16),'#77797a',X,Y+.085,Z),P(_g('panjang'),'#6a6b6c',X+.08,Y+.14,Z,.4,0,1.1,.07,.09,.07));
      else for(const s of[-.18,.18])T('kainK',P(putar([[.001,0],[.08,0],[.15,.09],[.14,.18],[.08,.24],[.1,.28]],12),'#b0603a',X+s,Y,Z))});
    for(let i=0;i<5;i++)T('kainK',P(tabung(.013,.013,1.3,6),'#d9b36a',w/2+.12,.85,-.45+i*.2,0,0,-.08),P(tabung(.035,.13,.36,8),pl(['#2e2420','#b98a3c']),w/2+.05,.2,-.45+i*.2,0,0,-.08))}
}

/* ---------- lapak ---------- */
const uvSel=(g,k,b,K,B)=>{const a=g.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,(k+a.getX(i))/K,1-(b+1-a.getY(i))/B);return g};
function buatLapak(W,papan,harga,jenis,x,z,yaw,tenda){
  const w=4.4,M4=_t4(x,0,z,yaw),T=(k,...L)=>{for(const g of L)W.tambah(k,g,M4)},no=LAPAK.length,d=JENIS_LAPAK[jenis],kembar=LAPAK.filter(l=>l.jenis===jenis).length,si=Math.sin(yaw),co=Math.cos(yaw),dunia=(X,Z)=>({x:x+X*co+Z*si,z:z-X*si+Z*co});
  // meja kayu dengan kain penutup
  T('papan',P(kotak(w,.05,1.2),'#c79a68',0,.775,0));for(const a of[-1,1])for(const b of[-1,1])T('papan',P(kotak(.08,.76,.08),'#8f6a42',a*(w/2-.1),.38,b*.5));
  const kain=pl(['#b8453a','#2f6f8c','#d9a23a','#3f7d55','#7a4a7c']);for(let i=0;i<11;i++)T('terpal',P(new THREE.PlaneGeometry(w/11+.015,.46),kain,-w/2+(i+.5)*w/11,.55,.605+(i%2?.012:0),0,i%2?.12:-.12));
  isiLapak(T,jenis,w,(X,Y,Z)=>{harga.push(uvSel(P(new THREE.PlaneGeometry(.23,.13),'#fff',X,Y+.05,Z+.02,-.25),ac(0,4)|0,ac(0,4)|0,4,4).applyMatrix4(M4))});
  // timbangan
  T('licinK',P(kotak(.2,.13,.18),'#2f6f9c',w/2-.2,1.05,-.32),P(tabung(.075,.075,.02,14),'#f6f3ea',w/2-.2,1.06,-.225,Math.PI/2));T('baja',P(tabung(.15,.11,.035,16),'#d5dadc',w/2-.2,1.15,-.32));
  if(tenda){const c=tenda[1];
    if(tenda[0]==='payung'){T('cat',P(tabung(.025,.025,2.7,8),'#d5d8d8',0,1.35,-.75));for(let i=0;i<12;i++){const g=new THREE.ConeGeometry(2.35,.75,1,1,true,i*Math.PI/6,Math.PI/6);T('terpal',P(g,i%2?'#f6f1e4':c,0,2.75,-.2),P(new THREE.PlaneGeometry(1.2,.2),i%2?'#f6f1e4':c,Math.sin((i+.5)*Math.PI/6)*2.27,2.28,-.2+Math.cos((i+.5)*Math.PI/6)*2.27,0,(i+.5)*Math.PI/6))}}
    else{const g=new THREE.PlaneGeometry(w+.9,3.3,8,6);g.rotateX(-Math.PI/2);const a=g.attributes.position;for(let i=0;i<a.count;i++){const u=a.getX(i)/(w+.9)+.5,v=a.getZ(i)/3.3+.5;a.setY(i,2.95-v*.5-.2*Math.sin(u*Math.PI)*Math.sin(v*Math.PI))}g.computeVertexNormals();T('terpal',P(g,c,0,0,-.25));
      for(const s of[-1,1])T('papan',P(tabung(.035,.04,2.95,7),'#c4a062',s*(w/2+.35),1.47,-1.8),P(tabung(.035,.04,2.45,7),'#c4a062',s*(w/2+.35),1.22,1.3));for(const s of[-1,1]){const q=dunia(s*(w/2+.35),1.3);halang(q.x,q.z,.1,.1,3)}}}
  const [py,pz]=tenda?(tenda[0]==='payung'?[2.12,.55]:[2.2,1.32]):[2.62,.78];
  T('cat',P(kotak(2.7,.56,.04),'#2a2623',0,py,pz-.03));papan.push(uvSel(P(new THREE.PlaneGeometry(2.6,.48),'#fff',0,py,pz),no%2,no>>1,2,12).applyMatrix4(M4),uvSel(P(new THREE.PlaneGeometry(2.6,.48),'#fff',0,py,pz-.06,0,Math.PI),no%2,no>>1,2,12).applyMatrix4(M4));
  if(!tenda||tenda[0]==='payung')for(const s of[-1,1])T('cat',P(tabung(.012,.012,tenda?.45:1.3,5),'#1b1c1e',s*1.1,py+(tenda?.4:.85),pz-.04));
  T('nyala',P(bola(.05,8),'#fff',-.9,2.02,.1),P(bola(.05,8),'#fff',.9,2.02,.1));T('cat',P(tabung(.006,.006,.6,4),'#1b1c1e',-.9,2.35,.1),P(tabung(.006,.006,.6,4),'#1b1c1e',.9,2.35,.1));
  // meja dan tempat berdiri pedagang tidak bisa dilewati
  const h=dunia(0,-.45),tegak=Math.abs(si)>.5;halang(h.x,h.z,tegak?2.1:w,tegak?w:2.1,1.15);PETA.push([h.x-(tegak?1:w/2),h.z-(tegak?w/2:1),tegak?2:w,tegak?w:2]);
  const v=dunia(ac(-.8,.8),-1.05);LAPAK.push({n:d.n[kembar%2],jenis,teriak:d.teriak,x,z,yaw,vx:v.x,vz:v.z,titik:[-1.5,-.5,.5,1.5].map(X=>({...dunia(X+ac(-.12,.12),1.12+ac(0,.12)),isi:null}))})}

// Tinggi atap los di suatu titik, 0 kalau di luar los
function atapLos(x,z){const d=Math.abs(z-52.5);return Math.abs(x)>LOS.x||z<LOS.z0||z>LOS.z1?0:d<4.2?6.05+2.5*(4.2-d)/4.2:LOS.tepi+1.5*(8.3-d)/4.7}

/* ---------- becak ---------- */
function rodaBecak(T,X,Z){T('cat',P(cincin(.33,.025,20),'#1b1c1e',X,.35,Z,0,Math.PI/2));T('baja',P(cincin(.3,.01,20),'#c9ced1',X,.35,Z,0,Math.PI/2),P(tabung(.03,.03,.1,8),'#c9ced1',X,.35,Z,0,0,Math.PI/2));for(let i=0;i<6;i++)T('baja',P(tabung(.004,.004,.62,4),'#c9ced1',X,.35,Z,i*Math.PI/6))}
function badanBecak(T,warna,aks){ // penumpang di depan (+z), pengayuh di belakang
  T('cat',P(kotak(.95,.07,.75),warna,0,.45,.55),P(kotak(.95,.55,.06),warna,0,.8,.16,-.15),P(kotak(.95,.3,.05),warna,0,.45,1.05,.3),P(kotak(.06,.06,1.2),'#2a2c2e',0,.5,-.4),P(tabung(.022,.022,.55,6),'#2a2c2e',0,.72,-.8),P(kotak(.2,.07,.3),'#1b1c1e',0,.98,-.8),P(tabung(.02,.02,.8,6),'#c9ced1',0,1.12,-.12,0,0,Math.PI/2),P(tabung(.018,.018,.5,6),'#2a2c2e',0,.9,-.05));
  for(const s of[-1,1])T('cat',P(kotak(.05,.42,.7),warna,s*.47,.68,.5),P(kotak(.012,.1,.62),aks,s*.5,.8,.5),P(kotak(.012,.05,.62),'#f6f1e4',s*.5,.62,.5),P(new THREE.CircleGeometry(.1,12),'#f6f1e4',s*.503,.68,.5,0,s*Math.PI/2),P(tabung(.025,.025,.12,8),'#1b1c1e',s*.4,1.12,-.12,0,0,Math.PI/2),P(kotak(.1,.02,.2),aks,s*.48,.9,.5),P(kotak(.07,.03,.14),'#1b1c1e',s*.12,.33,-.42));
  T('baja',P(tabung(.016,.016,.95,6),'#d5dadc',0,.62,1.1,0,0,Math.PI/2),P(bola(.035,8),'#e2b53a',.22,1.16,-.12));T('cat',P(cincin(.1,.012,14),'#7d8386',.06,.35,-.42,0,Math.PI/2));
  T('terpal',P(kotak(.88,.12,.6),'#8a2a22',0,.55,.5),P(kotak(.86,.34,.07),'#8a2a22',0,.84,.23,-.15));// tudung lengkung bergaris, terbuka ke depan
  for(let i=0;i<6;i++){const a=.75+i*.41;T('terpal',P(new THREE.CylinderGeometry(.6,.6,1.04,3,1,true,a,.412),i%2?'#f2e7c8':warna,0,1.12,.45,0,0,Math.PI/2));T('baja',P(tabung(.009,.009,1.05,5),'#c9ced1',0,1.12+.6*Math.sin(a),.45+.6*Math.cos(a),0,0,Math.PI/2))}
  for(const s of[-1,1]){T('terpal',P(new THREE.CircleGeometry(.6,10,Math.PI*.5,Math.PI*.55),warna,s*.52,1.12,.45,0,-Math.PI/2));T('cat',P(tabung(.01,.01,.3,5),'#2a2c2e',s*.5,1,-.1))}}
function becak(W,x,z,yaw,warna,aks='#ffc928'){const M4=_t4(x,0,z,yaw),T=(k,...L)=>{for(const g of L)W.tambah(k,g,M4)};halang(x,z,1.5,1.7,1.4);badanBecak(T,warna,aks);for(const [X,Z] of[[-.55,.55],[.55,.55],[0,-.95]])rodaBecak(T,X,Z)}
// Becak yang narik penumpang di jalan; bentuknya disamakan dengan kendaraan lain
function buatBecak(warna,aks){const g=new THREE.Group(),b=new THREE.Group(),K={},T=(k,...L)=>(K[k]??=[]).push(...L);badanBecak(T,warna,aks);for(const k in K)b.add(mesh(K[k],MG[k],k==='cat'||k==='terpal'));g.add(b);
  const rd=[[-.55,.55],[.55,.55],[0,-.95]].map(([x,z])=>{const R={},r=new THREE.Group(),p=new THREE.Group();rodaBecak((k,...L)=>(R[k]??=[]).push(...L.map(q=>q.translate(-x,-.35,-z))),x,z);for(const k in R)p.add(mesh(R[k],MG[k],false));r.add(p);r.position.set(x,.35,z);r.userData.putar=p;b.add(r);return r});g.userData={badan:b,roda:rd,gaya:'kayuh'};return g}

/* ---------- mainan ---------- */
const WM=['#e5322a','#2f7fd4','#ffc928','#3fae5a','#ef6fa8','#f0822a','#7a4fc0'];
const bintang=(()=>{let g;return()=>{if(g)return g;const s=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2?.45:1,a=i*Math.PI/5;s[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}return g=new THREE.ExtrudeGeometry(s,{depth:.25,bevelSize:.12,bevelThickness:.12,bevelSegments:2})}})();
function mainan(T,j,x,y,z,ry=0){const c=pl(WM),d=pl(WM),A=(g,w,X,Y,Z,rx=0,rz=0,...s)=>T('licinK',P(g,w,X,Y,Z,rx,0,rz,...s).applyMatrix4(_t4(x,y,z,ry)));
  if(j===0){A(kotak(.11,.045,.24),c,0,.05,0);A(kotak(.095,.045,.12),'#dfeaf0',0,.093,-.015);for(const a of[-.055,.055])for(const b of[-.075,.075])A(tabung(.028,.028,.02,10),'#1b1c1e',a,.03,b,0,Math.PI/2)} // mobil
  else if(j===1){A(kotak(.12,.05,.3),d,0,.06,0);A(kotak(.12,.1,.08),c,0,.12,.1);A(kotak(.13,.09,.18),'#e0b26a',0,.12,-.05);for(const a of[-.06,.06])for(const b of[-.1,.1])A(tabung(.033,.033,.02,10),'#1b1c1e',a,.035,b,0,Math.PI/2)} // truk
  else if(j===2){A(bola(.09,12),c,0,.09,0);A(tabung(.0915,.0915,.035,14,true),'#f6f1e4',0,.09,0,.4)} // bola
  else if(j===3){const w=pl(['#b9824a','#f0c9a0','#ef9fc0','#f4efe4']);A(bola(.075,8),w,0,.08,0,0,0,1,1.1,.85);A(bola(.06,8),w,0,.2,0);for(const s of[-1,1]){A(bola(.022,6),w,s*.045,.25,0);A(bola(.03,6),w,s*.08,.1,.02);A(bola(.034,6),w,s*.045,.02,.05);A(bola(.008,5),'#17181a',s*.022,.21,.055)}A(bola(.022,6),'#fff6e6',0,.185,.052)} // boneka
  else if(j===4){A(kotak(.1,.11,.07),c,0,.15,0);A(kotak(.065,.06,.06),d,0,.24,0);for(const s of[-1,1]){A(kotak(.032,.09,.04),d,s*.03,.05,0);A(kotak(.03,.1,.035),d,s*.068,.15,0);A(bola(.009,5),'#fff',s*.016,.245,.032)}} // robot
  else{A(tabung(.08,.08,.09,14),c,0,.05,0);A(tabung(.083,.083,.012,14),'#f6f1e4',0,.097,0);A(tabung(.007,.007,.2,5),'#d9b36a',.02,.115,0,1.2,.5)}} // gendang

/* ---------- emperan: lesehan di pinggir trotoar ---------- */
const PELAKU=[]; // orang yang bukan penjaga lapak: {x,z,yaw,jenis,gaya,teriak,...}
Object.assign(JENIS_LAPAK,{mainan:{n:['Mainan Anak','Mainan Anak'],w:['#e5322a','#fff'],teriak:['Mainannya, buat oleh-oleh si kecil!','Mobil-mobilan sepuluh ribu dapat dua!']},sandal:{n:['Sandal','Sandal'],w:['#3a3f4c','#fff'],teriak:['Sandal jepit, awet, murah!','Boleh dicoba dulu ukurannya!']}});
function emperan(W,jenis,x,z,yaw){const M4=_t4(x,0,z,yaw),T=(k,...L)=>{for(const g of L)W.tambah(k,g,M4)},si=Math.sin(yaw),co=Math.cos(yaw),dunia=(X,Z)=>({x:x+X*co+Z*si,z:z-X*si+Z*co}),d=JENIS_LAPAK[jenis];
  // alas terpal atau tikar yang kusut
  const g=new THREE.PlaneGeometry(2.1,1.35,8,5);g.rotateX(-Math.PI/2);const a=g.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,.012+ac(0,.022));g.computeVertexNormals();T('terpal',P(g,pl(['#2c62b0','#c8742c','#b99b62','#3f7d55','#8f8a80']),0,0,0,0,ac(-.05,.05)));
  if(ISI[jenis]){const L=ISI[jenis],m=ac(0,L.length)|0;for(let i=0;i<6;i++){const X=-.68+(i%3)*.68+ac(-.04,.04),Z=i>2?-.33:.33,[b,c,k,s]=L[(i*5+m)%L.length],w=ac();
      if(w<.45)tampah(T,X,.03,Z,.29);else if(w<.75)T('kainK',P(kotak(.52,.12,.46),pl(['#e4e8ea','#c99a68']),X,.09,Z,0,ac(-.15,.15)));else T('licinK',P(tabung(.27,.21,.13,14),pl(['#d8402c','#2f7fc4','#3f9a55']),X,.095,Z));gunung(T,jenis==='bunga'?'kainK':'licinK',b,c,X,w<.45?.08:.16,Z,.2,.12,k,s,b==='kerucut'?1.6:1)}}
  else if(jenis==='mainan')for(let i=0;i<21;i++)mainan(T,i%6,-.85+(i%7)*.285,.03,-.42+(i/7|0)*.42,ac(-.5,.5));
  else if(jenis==='sandal')for(let i=0;i<18;i++){const X=-.84+(i%6)*.335,Z=-.42+(i/6|0)*.42,w=pl(WM.concat('#2b2320','#6b4527'));for(const s of[-.055,.055])T('kainK',P(kapsul(.045,.15,6),pl(['#f2efe8',w]),X+s,.045,Z,Math.PI/2,0,0,1,1,.3),P(cincin(.036,.008,8),w,X+s,.055,Z+.035,.3))}
  else for(let i=0;i<8;i++)for(let k=0;k<6;k++)T('kainK',P(_g('kubus'),pl(['#8a3b2a','#2f4a6a','#c9962f','#6a2f4a','#2f6a55','#d8d0c0','#3a3f4c']),-.75+(i%4)*.5,.05+k*.04,i>3?-.33:.33,0,ac(-.08,.08),0,.4,.036,.44));
  // dingklik, bakul, kantong kresek
  T('papan',P(kotak(.34,.05,.24),'#a87848',0,.27,-1.06),P(kotak(.04,.25,.22),'#8f6a42',-.13,.125,-1.06),P(kotak(.04,.25,.22),'#8f6a42',.13,.125,-1.06));
  T('kainK',P(putar([[.001,0],[.17,0],[.25,.28],[.235,.28],[.16,.03],[.001,.03]],12),'#b98a4c',.78,.01,-1));T('licinK',P(bola(.13,8),pl(['#f4f1ea','#d8402c','#2f2f33']),-.75,.1,-.95,0,0,0,1,.8,.8));
  const h=dunia(0,-.28),t=Math.abs(si)>.5;halang(h.x,h.z,t?1.9:2.1,t?2.1:1.9,.6);const v=dunia(0,-1.02);
  LAPAK.push({n:d.n[0],jenis,teriak:d.teriak,x,z,yaw,vx:v.x,vz:v.z,duduk:true,titik:[-.75,0,.75].map(X=>({...dunia(X+ac(-.1,.1),1.18+ac(0,.1)),isi:null}))})}

/* ---------- gerobak kaki lima ---------- */
const ASAP=[],KAKI=[],MANGKAL=[]; // KAKI = gerobak yang jajanannya bisa dibeli, MANGKAL = becak yang bisa disewa
const JAJANAN={bakso:{n:'bakso',h:12000,e:55},sate:{n:'sate',h:20000,e:85},es:{n:'es cendol',h:6000,e:28},nasgor:{n:'nasi goreng',h:15000,e:65}};
// hidangan yang dipegang pemain saat makan
function hidanganKaki(j){const L=[];
  if(j==='sate'){L.push(P(putar([[.001,0],[.1,0],[.125,.018],[.122,.022],[.001,.008]],18),'#f3efe5'),P(tabung(.085,.085,.004,16),'#5a2f14',0,.014,0));for(let i=0;i<6;i++){const X=-.06+i*.024;L.push(P(tabung(.002,.002,.21,4),'#d9b36a',X,.03,.03,Math.PI/2));for(let k=0;k<4;k++)L.push(P(kotak(.018,.016,.024),k%2?'#7a3b1a':'#94501f',X,.032,-.055+k*.028))}}
  else if(j==='es'){L.push(P(putar([[.001,0],[.03,0],[.042,.12],[.039,.12],[.027,.006]],14),'#d9ecec'),P(tabung(.037,.03,.1,14),'#e9dcc0',0,.056,0),P(tabung(.003,.003,.17,5),'#e5322a',.012,.12,0,0,0,-.15));for(let i=0;i<9;i++)L.push(P(kapsul(.005,.018,5),'#3f9a3a',Math.cos(i*2.4)*.022,.108,Math.sin(i*2.4)*.022,i,i,0))}
  else{L.push(P(putar([[.001,0],[.04,0],[.05,.012],[.085,.06],[.08,.06],[.045,.018],[.001,.014]],20),'#f6f3ea'),P(cincin(.083,.003,20),'#2f6fb5',0,.06,0,Math.PI/2),P(tabung(.074,.074,.003,18),'#c08a45',0,.048,0));for(let i=0;i<5;i++)L.push(P(bola(.02,9),'#8f6a50',Math.cos(i*1.26)*.04,.055,Math.sin(i*1.26)*.04));for(let i=0;i<10;i++)L.push(P(kotak(.007,.002,.007),'#4f9f42',Math.cos(i*2.4)*.05,.052,Math.sin(i*2.4)*.05,0,i,0))}
  const m=mesh(L,M.licin);m.visible=false;adegan.add(m);return m}
function gerobakKaki(W,x,z,yaw,nama,sub,bg,fg,jenis){const M4=_t4(x,0,z,yaw),T=(k,...L)=>{for(const g of L)W.tambah(k,g,M4)},t=Math.abs(Math.sin(yaw))>.5;halang(x,z,t?1:1.9,t?1.9:1,2.2);
  T('cat',P(kotak(1.7,.55,.75),bg,0,.62,0),P(kotak(1.74,.05,.8),'#f6f1e4',0,.92,0));for(let i=0;i<5;i++)T('cat',P(kotak(.3,.4,.02),i%2?fg:'#f6f1e4',-.66+i*.33,.62,.385));
  for(const a of[-.82,.82])for(const b of[-.34,.34])T('papan',P(kotak(.045,1.25,.045),'#8f6a42',a,1.55,b));T('seng',P(kotak(2,.03,1.15),'#dfe6e8',0,2.2,.08,.09));for(const g of terpal(1.95,2.14,.62,.3,.16,'#f6f1e4',bg,.24))T('terpal',g);
  for(const s of[-1,1]){T('cat',P(cincin(.3,.028,18),'#1b1c1e',s*.9,.33,-.1,0,Math.PI/2));for(let i=0;i<5;i++)T('baja',P(tabung(.006,.006,.58,4),'#c9ced1',s*.9,.33,-.1,i*Math.PI/5))}T('papan',P(kotak(.06,.36,.06),'#8f6a42',.6,.18,.3),P(kotak(.06,.36,.06),'#8f6a42',-.6,.18,.3),P(kotak(.05,.05,.5),'#8f6a42',.7,.85,-.6),P(kotak(.05,.05,.5),'#8f6a42',-.7,.85,-.6));
  T('kacaK',P(kotak(.95,.5,.01),'#fff',-.33,1.2,.34),P(kotak(.01,.5,.4),'#fff',-.8,1.2,.14));
  if(jenis==='sate'){T('cat',P(kotak(.75,.12,.22),'#2a2c2e',.38,1.02,.2),P(kotak(.7,.02,.16),'#ff5a1e',.38,1.075,.2));for(let i=0;i<9;i++){const X=.08+i*.075;T('kainK',P(tabung(.004,.004,.34,4),'#d9b36a',X,1.11,.25,Math.PI/2));for(let k=0;k<4;k++)T('licinK',P(kotak(.026,.022,.03),pl(['#7a3b1a','#94501f']),X,1.115,.13+k*.042))}for(let i=0;i<40;i++)T('kainK',P(kotak(.022,.02,.12),'#8a4a22',-.7+(i%10)*.075,.96+(i/10|0)*.03,.12))}
  else if(jenis==='es'){for(let i=0;i<4;i++)T('licinK',P(tabung(.1,.09,.3,14),['#e5322a','#7ec850','#f3f0e4','#ef6fa8'][i],-.65+i*.23,1.1,.12));T('baja',P(tabung(.2,.17,.32,18),'#c9ced1',.5,1.1,0));for(let i=0;i<5;i++)T('licinK',P(tabung(.032,.032,.24,8),pl(['#c4162a','#3f9a3a','#f0a02c']),-.1+i*.09,1.06,-.25))}
  else{T('baja',P(tabung(.24,.24,.32,20),'#d5dadc',.42,1.1,0),P(cincin(.24,.014,20),'#eef2f3',.42,1.26,0,Math.PI/2));T('licinK',P(tabung(.225,.225,.01,18),'#c99a5a',.42,1.24,0));for(let i=0;i<9;i++)T('licinK',P(bola(.045,8),'#9a7358',.42+Math.cos(i*2.4)*.05*Math.sqrt(i),1.25,Math.sin(i*2.4)*.05*Math.sqrt(i)));for(let i=0;i<20;i++)T('licinK',P(bola(.045,7),pl(['#a07a5e','#8f6a50']),-.7+(i%7)*.1,1+(i/7|0)*.07,.1+(i%2)*.08));for(let i=0;i<5;i++)T('licinK',P(tabung(.09,.05,.05,12,true),'#f3efe5',-.55,1.62+i*.025,-.1))}
  for(const s of[-1,1])T('licinK',P(tabung(.03,.035,.17,8),s<0?'#c22318':'#2c1510',s*.12+.0,1.03,-.28));
  // bangku plastik untuk pembeli
  for(const [X,Z] of[[-.6,1.25],[.6,1.3]])T('licinK',P(tabung(.14,.18,.42,8),pl(['#d8402c','#2f7fc4']),X,.21,Z));
  const q=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.4),matPapan(papanNama(nama,bg,fg,512,120,sub)));q.position.set(0,2.38,.6);const G=new THREE.Group();G.position.set(x,0,z);G.rotation.y=yaw;G.add(q);adegan.add(G);
  const co=Math.cos(yaw),si=Math.sin(yaw),X=.4;if(jenis!=='es')ASAP.push([x+X*co,z-X*si,jenis==='sate'?.34:.2]);const bangku=[[-.6,1.25],[.6,1.3]].map(([a,b])=>({x:x+a*co+b*si,z:z-a*si+b*co,yaw:yaw+Math.PI,isi:null}));KAKI.push({jenis,...JAJANAN[jenis],x:x+1.1*si,z:z+1.1*co,vx:x-.95*si,vz:z-.95*co,bangku});PELAKU.push({x:x-.95*si,z:z-.95*co,yaw,jenis:pl(['darto','rizal','bayu']),teriak:{sate:['Sate, sate! Sepuluh tusuk dua puluh ribu!','Satenya dibakar dadakan!'],es:['Es cendol, seger, Mas!','Haus? Es campur dulu!'],bakso:['Bakso, bakso urat!','Kuahnya masih ngebul!'],nasgor:['Nasi goreng, pedas sedang?','Tok tok tok! Nasi goreng!']}[jenis]})}

/* ---------- suasana: becek, sampah kecil, terpal sambungan, spanduk ---------- */
function suasanaPasar(Wi){
  const V=(x,k,...L)=>{for(const g of L)Wi(x).tambah(k,g)};
  // genangan air bekas cucian ikan dan hujan
  const gn=[];for(let i=0;i<26;i++){const x=ac(-30,30),z=i%2?pl([46.4,54.3,44.4])+ac(-.8,.8):ac(37.4,40),r=ac(.25,.85),s=new THREE.Shape();for(let k=0;k<12;k++){const a=k*Math.PI/6,q=r*ac(.65,1.1);s[k?'lineTo':'moveTo'](Math.cos(a)*q*1.5,Math.sin(a)*q)}gn.push(P(new THREE.ShapeGeometry(s),'#ffffff',x,.008,z,-Math.PI/2))}
  adegan.add(mesh(gn,B({color:'#14150f',transparent:true,opacity:.42,roughness:.04,metalness:.25,depthWrite:false}),false));
  // daun sayur, sobekan koran dan kardus, plastik
  const sp=[];for(let i=0;i<420;i++){const x=ac(-31,31),z=ac(35.4,61),j=ac(),w=j<.5?pl(['#4f7a34','#7a9a45','#a89a4a','#5f6f2f']):j<.75?pl(['#d8d2c2','#c9b48a','#b8925c']):pl(['#e9e9e6','#c83a30','#3a6fb0']);sp.push(P(new THREE.PlaneGeometry(ac(.04,.17),ac(.05,.13)),w,x,.014+ac(0,.008),z,-Math.PI/2+ac(-.14,.14),0,ac(0,6)))}
  for(let i=0;i<9;i++)sp.push(P(new THREE.PlaneGeometry(ac(.5,.9),ac(.4,.7)),pl(['#b8925c','#a8824e']),ac(-15,15),.011,pl([46.2,54,47])+ac(-.4,.4),-Math.PI/2,0,ac(0,3)));adegan.add(mesh(sp,MG.terpal,false));
  // terpal sambungan yang ditambal di atas lorong
  const kain=(x,z,w,d,y0,y1,c)=>{const g=new THREE.PlaneGeometry(w,d,10,6);g.rotateX(-Math.PI/2);const a=g.attributes.position;for(let i=0;i<a.count;i++){const u=a.getX(i)/w+.5,v=a.getZ(i)/d+.5;a.setY(i,campur(y0,y1,v)-.32*Math.sin(u*Math.PI)*Math.sin(v*Math.PI)+Math.sin(u*19+v*7)*.02)}g.computeVertexNormals();V(x,'terpal',P(g,c,x,0,z));for(let i=0;i<2;i++)V(x,'terpal',P(new THREE.PlaneGeometry(.6,.5),pl(['#c8a05a','#7f8f9a','#d8d2c2']),x+ac(-w/4,w/4),campur(y0,y1,.12)+.02,z-d*.4,-Math.PI/2+Math.atan2(y0-y1,d)))
    for(const s of[-1,1])for(const [Z,Y] of[[-d/2,y0],[d/2,y1]])V(x,'cat',P(tabung(.006,.006,.7,4),'#e8e4d8',x+s*(w/2+.2),Y+.12,z+Z,0,0,s*1.1))};
  kain(-12,44.2,6.4,3,2.95,3.85,'#2f62b4');kain(12.5,44.2,6,3,2.95,3.85,'#c9702c');kain(-20.4,51,4.6,6.5,3.35,3.3,'#c9702c');kain(20.4,54.5,4.6,6.5,3.35,3.3,'#2f62b4');kain(20,47.6,4.2,4,3.4,3.3,'#7f8f86');
  for(const [x,z] of[[-22.8,47.6],[-22.8,54.4],[22.8,51.2],[22.8,57.8]]){V(x,'papan',P(tabung(.04,.05,3.4,7),'#b9975a',x,1.7,z));halang(x,z,.12,.12,3)}
  // renteng saset dan kantong kresek yang digantung di tiang los
  for(const x of[-8.5,-3,3,8.5])for(const z of[49.6,56.2])for(let r=0;r<3;r++){const c=pl(WM),X=x+(r-1)*.34;for(let i=0;i<9;i++)V(x,'terpal',P(new THREE.PlaneGeometry(.15,.1),i%2?c:'#f6f1e4',X,2.75-i*.105,z+.18,ac(-.1,.1),ac(-.2,.2)))}
  for(const x of[-15.6,-8.5,8.5,15.6])for(let i=0;i<3;i++)V(x,'terpal',P(new THREE.ConeGeometry(.12,.5,7),pl(['#f4f1ea','#d8402c','#2f2f33','#3a6fb0']),x+(i-1)*.2,2,45));
  // peti buah, styrofoam, dan galon di sela lapak
  for(const [x,z] of[[-8.7,49.9],[8.7,49.9],[-8.7,58.4],[8.7,58.4],[-18,42],[18,42],[-12,42.2],[12,42.2],[-24,42],[24,42]]){for(let i=0;i<5;i++){const c=ac()<.5;V(x,c?'papan':'kainK',P(kotak(.52,.3,.4),c?pl(['#b98a58','#a07448','#c99a68']):'#eef1f1',x+(i%2?.3:-.3)+ac(-.05,.05),.16+(i>>1)*.31,z+ac(-.08,.08),0,ac(-.25,.25)))}halang(x,z,1.1,.6,1)}
  // spanduk kain
  for(const [t,s,bg,fg,x,y,z,w,r] of[['JAGALAH KEBERSIHAN PASAR KITA','Buang sampah pada tempatnya','#1b7a4b','#ffffff',-9.4,3.75,45,5.2,Math.PI],['AWAS COPET!','Jaga barang bawaan Anda','#ffd23c','#a11d12',9.4,3.75,45,4.2,Math.PI],['PARKIR MOTOR','Rp2.000, kunci ganda','#1b5fa8','#ffffff',-34.2,2.5,43.4,3,Math.PI],['PARKIR MOTOR','Rp2.000, kunci ganda','#1b5fa8','#ffffff',34.2,2.5,43.4,3,Math.PI]]){const g=new THREE.PlaneGeometry(w,.7,14,1),a=g.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,Math.sin(i%15*.9)*.05);g.computeVertexNormals();const m=matPapan(papanNama(t,bg,fg,768,112,s));m.side=THREE.DoubleSide;const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.rotation.y=r;adegan.add(q);if(y<3)for(const s of[-1,1])V(x,'papan',P(tabung(.03,.035,2.9,6),'#b9975a',x+s*w/2,1.45,z+.05))}
}
// kucing pasar
function kucing(W,x,z,yaw,c){const T=(...L)=>{for(const g of L)W.tambah('kainK',g,_t4(x,0,z,yaw))};T(P(bola(.1,8),c,0,.12,-.02,0,0,0,.85,1.15,1.1),P(bola(.065,8),c,0,.28,.07),P(tabung(.012,.02,.3,6),c,.09,.03,-.1,Math.PI/2,0,.8),P(bola(.03,6),'#f6f1e4',0,.255,.12));for(const s of[-1,1])T(P(new THREE.ConeGeometry(.022,.05,4),c,s*.035,.345,.07),P(tabung(.018,.02,.16,6),c,s*.04,.08,.08),P(bola(.008,5),'#2a3a1a',s*.024,.295,.128))}

/* ---------- bagian yang bergerak: dipanggil dari main.js ---------- */
function hidupkanPasar(){const ayun=[],kincir=[];
  // balon gas diikat jadi satu
  const balon=(x,z,no)=>{const g=new THREE.Group(),L=[],tl=[];for(let i=0;i<30;i++){const u=1-2*(i+.5)/30,a=i*2.4+no,r=Math.sqrt(1-u*u),R=.78,X=Math.cos(a)*r*R,Y=2+u*.8,Z=Math.sin(a)*r*R,c=WM[(i*3+no)%7];
      if(i%5===4)L.push(P(bintang(),c,X*1.1,Y,Z*1.1-.02,0,a,0,.17));else if(i%5===2){L.push(P(cincin(.13,.065,16),c,X*1.05,Y,Z*1.05,0,a),P(cincin(.13,.05,16),'#f9dfe8',X*1.05,Y+.012,Z*1.05+.02,0,a))}else L.push(P(bola(.18,14),c,X,Y,Z,-Z*.3,0,X*.3,1,1.18,1),P(new THREE.ConeGeometry(.025,.04,6),c,X*.97,Y-.22,Z*.97));
      const p=new THREE.Vector3(X*.95,Y-.22,Z*.95),l=p.length(),t=tabung(.0025,.0025,l,3);t.translate(0,l/2,0);t.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),p.normalize()));tl.push(P(t,'#f2efe6'))}
    g.add(mesh(L,new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.2,clearcoat:.8,clearcoatRoughness:.1,envMapIntensity:.6})),mesh(tl,M.kain,false));g.position.set(x,1.14,z);adegan.add(g);ayun.push(g)};
  for(const p of PELAKU)if(p.balon!==undefined)balon(p.x-Math.cos(p.yaw)*.28+Math.sin(p.yaw)*.38,p.z+Math.sin(p.yaw)*.28+Math.cos(p.yaw)*.38,p.balon);
  // kincir angin kertas di lapak mainan
  const kc=[];for(let i=0;i<4;i++)for(const s of[0,1]){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(s?[0,0,.01,.13,.0,.0,.07,.1,.02]:[0,0,.01,.07,.1,.02,0,.13,.0],3));g.computeVertexNormals();kc.push(P(g,s?'#ffffff':WM[i],0,0,0,0,0,i*Math.PI/2))}kc.push(P(bola(.014,6),'#ffc928',0,0,.02));
  const ki=new THREE.InstancedMesh(gabung(kc),MG.terpal,KINCIR.length);ki.frustumCulled=false;adegan.add(ki);
  // motor terparkir
  const c=[],h=[],l=[];c.push(selongsong([[0,.60,.02,.10,.07],[0,.62,-.34,.165,.115],[0,.68,-.58,.135,.09],[0,.78,-.93,.03,.02]],8,'#fff'),selongsong([[0,.40,.42,.17,.03,.25],[0,.68,.47,.215,.045,.2],[0,.95,.42,.11,.045,0]],8,'#fff'),selongsong([[0,1,.36,.12,.05],[0,1.02,.42,.15,.075],[0,.99,.565,.075,.045]],8,'#fff'));
  h.push(selongsong([[0,.76,.02,.06,.02],[0,.775,-.3,.14,.05],[0,.83,-.62,.115,.04],[0,.845,-.74,.06,.02]],8,'#17181a'),P(kotak(.3,.05,.42),'#2a2c2f',0,.335,.19),P(kotak(.18,.26,.34),'#2a2c2f',0,.42,-.32),P(kotak(.2,.1,.01),'#161616',0,.6,-.95,-.2),P(kotak(.1,.05,.02),'#c4180f',0,.735,-.93,-.4));
  for(const Z of[.72,-.62])h.push(P(cincin(.25,.045,16),'#17181a',0,.29,Z,0,Math.PI/2)),l.push(P(cincin(.2,.012,16),'#c9ced1',0,.29,Z,0,Math.PI/2),P(kotak(.02,.38,.03),'#c9ced1',0,.29,Z,.5),P(kotak(.02,.38,.03),'#c9ced1',0,.29,Z,1.55),P(kotak(.02,.38,.03),'#c9ced1',0,.29,Z,2.6));
  for(const s of[-1,1]){h.push(P(tabung(.02,.02,.14,6),'#17181a',s*.29,1.06,.36,0,0,Math.PI/2),P(bola(.06,8),'#17181a',s*.3,1.27,.36,0,0,0,1.1,.72,.35));l.push(P(tabung(.02,.02,.5,6),'#c9ced1',s*.085,.45,.68,-.3),P(tabung(.005,.005,.2,4),'#c9ced1',s*.275,1.17,.36))}l.push(P(tabung(.011,.011,.6,6),'#c9ced1',0,1.06,.36,0,0,Math.PI/2),P(tabung(.045,.05,.45,8),'#8d9497',.155,.35,-.55,-Math.PI/2+.12),P(bola(.07,8),'#eef2f3',0,1,.54,0,0,0,1.2,.7,.5));
  for(const [g,m,w] of[[c,M.catMotor,1],[h,M.licin],[l,M.velg]]){const q=gabung(g);for(const s of[-1,1]){const D=PARKIR.filter(p=>p[0]*s>0),im=new THREE.InstancedMesh(q,m,D.length);D.forEach((p,i)=>{im.setMatrixAt(i,_t4(p[0],0,p[1],p[2]).multiply(new THREE.Matrix4().makeRotationZ(.13)));if(w)im.setColorAt(i,_c.set(p[3]))});im.castShadow=!!w;im.receiveShadow=true;im.computeBoundingSphere();adegan.add(im)}}
  // asap sate dan uap bakso
  const ta=tekstur(kanvas(64,64,x=>{const g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'#fffc');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,64,64)})),as=[];for(const [x,z,o] of ASAP)for(let i=0;i<6;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:ta,transparent:true,opacity:0,depthWrite:false,color:'#dcd8d0'}));s.userData={x,z,o,f:i/6};adegan.add(s);as.push(s)}
  const o=new THREE.Object3D();
  return(t,dt)=>{ayun.forEach((g,i)=>{g.rotation.x=Math.sin(t*.9+i*2)*.05;g.rotation.z=Math.sin(t*.7+i)*.07;g.rotation.y=Math.sin(t*.3+i)*.25});
    KINCIR.forEach(([x,y,z,r,s],i)=>{o.position.set(x,y,z);o.rotation.set(0,r,t*(2.5+i%4)+Math.sin(t+i)*2,'YXZ');o.scale.setScalar(s);o.updateMatrix();ki.setMatrixAt(i,o.matrix)});ki.instanceMatrix.needsUpdate=true;
    for(const s of as){const u=s.userData;u.f=(u.f+dt*.32)%1;s.material.opacity=Math.sin(u.f*Math.PI)*u.o;s.position.set(u.x+u.f*.35+Math.sin(u.f*5+u.x)*.1,1.25+u.f*1.7,u.z+Math.cos(u.f*4)*.08);s.scale.setScalar(.2+u.f*.8)}}}
const KINCIR=[],PARKIR=[];
// caping bambu dan bakul gendong, dipasang ke tulang tokoh
let _cp,_bk;function pasangCaping(o){_cp??=gabung([P(new THREE.ConeGeometry(.27,.17,20,1,true),'#d3b06a'),P(new THREE.ConeGeometry(.272,.165,20,1,true),'#b98f4c',0,-.006,0,0,0,0,.995),P(cincin(.268,.008,20),'#a07a3e',0,-.085,0,Math.PI/2)]);const m=new THREE.Mesh(_cp,MG.terpal);m.position.set(0,.2,-.005);m.castShadow=true;o.userData.B.kepala.add(m)}
function pasangBakul(o){if(!_bk){const L=[P(putar([[.001,0],[.16,0],[.25,.3],[.235,.3],[.15,.03],[.001,.03]],14),'#b98a4c'),P(cincin(.245,.016,16),'#8f6632',0,.3,0,Math.PI/2)];for(let i=0;i<14;i++)L.push(P(_g(i%3?'kerucut':'bulat'),i%3?pl(['#3f9140','#57a548','#7cbc4a']):pl(['#d9392a','#ef8427']),Math.cos(i*2.4)*.13,.33,Math.sin(i*2.4)*.13,ac(-.5,.5),0,ac(-.5,.5),i%3?.05:.05,i%3?.22:.05,.05));L.push(P(cincin(.2,.03,20),'#8a4a63',0,.2,.22,1.1,0,0,1,.75,1));_bk=gabung(L)}const m=new THREE.Mesh(_bk,MG.terpal);m.position.set(0,-.2,-.3);m.castShadow=true;o.userData.B.dada.add(m)}

/* ---------- lampu penyeberangan ---------- */
// Satu putaran: pejalan boleh mulai menyeberang, zebra cross dikosongkan, lalu giliran kendaraan.
const SEBERANG={x:3.6,putaran:38,jalan:8,kosong:18,merah:34,t:0,mat:{}};
const bolehNyebrang=()=>SEBERANG.t<SEBERANG.jalan, bolehMelaju=()=>SEBERANG.t>=SEBERANG.kosong&&SEBERANG.t<SEBERANG.merah;
function aturSeberang(waktu){SEBERANG.t=waktu%SEBERANG.putaran;const m=SEBERANG.mat;m.pHijau.emissiveIntensity=bolehNyebrang()?2.2:.04;m.pMerah.emissiveIntensity=bolehNyebrang()?.04:2.2;m.kHijau.emissiveIntensity=bolehMelaju()?2.2:.04;m.kMerah.emissiveIntensity=bolehMelaju()?.04:2.2}
function tiangSeberang(){const tg=[],L={pHijau:[],pMerah:[],kHijau:[],kMerah:[]};
  for(const [x,z] of[[-4.7,JZ1-5],[4.7,JZ1+5]]){const a=Math.sign(JZ1-z),b=Math.sign(x);tg.push(P(tabung(.05,.06,3.1,8),'#d8b32c',x,1.55,z),P(kotak(.2,.52,.3),'#1d1f21',x+b*.06,2.85,z),P(kotak(.26,.46,.16),'#1d1f21',x,2.1,z+a*.1));halang(x,z,.2,.2,3);
    const c=new THREE.CircleGeometry(.09,14);L.kMerah.push(P(c,'#fff',x+b*.165,2.97,z,0,b*Math.PI/2));L.kHijau.push(P(c,'#fff',x+b*.165,2.73,z,0,b*Math.PI/2));const h=a>0?0:Math.PI;L.pMerah.push(P(c,'#fff',x,2.21,z+a*.185,0,h));L.pHijau.push(P(c,'#fff',x,1.99,z+a*.185,0,h))}
  adegan.add(mesh(tg,M.licin));for(const k in L){const w=/Hijau/.test(k)?'#22d060':'#ff3020',m=SEBERANG.mat[k]=new THREE.MeshStandardMaterial({color:'#111',emissive:w});adegan.add(mesh(L[k],m,false))}aturSeberang(0)}

/* ---------- seluruh pasar ---------- */
function bangunPasar(){
  const WL={},Wi=x=>WL[x<-17?0:x>17?2:1]??=new Wilayah(),papan=[],harga=[],W=Wi(0),T=(k,...L)=>{for(const g of L)W.tambah(k,g)};
  const kotor=(m,c)=>{const a=m.geometry.attributes.color,q=new THREE.Color(c);for(let i=0;i<4;i++)a.setXYZ(i,q.r,q.g,q.b)};kotor(lantai(0,53.5,68,18,M.paving,-.03),'#c9c0b4');kotor(lantai(0,52.5,32.4,15.6,MG.beton,-.004),'#8f887c');
  for(const s of[-1,1])kotor(lantai(s*37,51.6,6.4,16,M.aspal,-.02),'#c4beb4');
  // ---- gapura ----
  for(const s of[-1,1]){T('dinding',P(kotak(.7,4.3,.7),'#e9d2a0',s*4.7,2.15,38.8));T('batu',P(kotak(.86,.7,.86),'#7a3b26',s*4.7,.35,38.8),P(kotak(.86,.14,.86),'#7a3b26',s*4.7,3.6,38.8));T('dinding',P(kotak(2.6,1.5,.3),'#e9d2a0',s*6.35,.75,38.8));T('batu',P(kotak(2.7,.12,.4),'#7a3b26',s*6.35,1.55,38.8));halang(s*4.7,38.8,.8,.8,5);halang(s*6.35,38.8,2.6,.35,1.6)}
  T('papan',P(kotak(10.6,.22,.5),'#8a5a34',0,4.3,38.8),P(kotak(10.6,.16,.4),'#8a5a34',0,5.68,38.8));T('cat',P(kotak(9.7,1.2,.24),'#5a1f16',0,5,38.8));
  const atap=(x,z,m,y,dalam,naik,puncak)=>{ // dua sisi atap genteng yang bertemu di garis z
    const l=Math.hypot(dalam,naik),sd=Math.atan2(naik,dalam);for(const s of[1,-1]){const g=new THREE.BoxGeometry(m,.1,l);ulangUV(g,m/2.6,l/2.6);T('genteng',P(g,'#fff',x,y+naik/2,z+s*(puncak+dalam/2),s*sd))}};
  atap(0,38.8,11.6,5.75,1.15,1,0);T('genteng',P(tabung(.1,.1,11.6,8),'#c8a090',0,6.8,38.8,0,0,Math.PI/2));for(const s of[-1,1])T('papan',P(new THREE.ConeGeometry(.12,.7,6),'#8a5a34',s*5.75,7.05,38.8,0,0,-s*.35));
  const nm=matPapan(papanNama('PASAR RAKYAT NUSANTARA','#9c2f1f','#ffd86a',1024,128,'Segar tiap pagi, boleh ditawar'));for(const [z,r] of[[38.66,Math.PI],[38.94,0]]){const q=new THREE.Mesh(new THREE.PlaneGeometry(9.4,1.08),nm);q.position.set(0,5,z);q.rotation.y=r;adegan.add(q)}
  // ---- los beratap genteng dua susun ----
  const zt=52.5;atap(0,zt,33.2,LOS.tepi,4.7,1.5,3.6);atap(0,zt,33.2,6.05,4.2,2.5,0);T('genteng',P(tabung(.13,.13,33.4,8),'#c8a090',0,8.62,zt,0,0,Math.PI/2));
  const sg=new THREE.Shape();sg.moveTo(-3.9,0);sg.lineTo(3.9,0);sg.lineTo(0,2.3);sg.closePath();for(const x of[-16.2,16.1]){const e=new THREE.ExtrudeGeometry(sg,{depth:.1,bevelEnabled:false});e.rotateY(Math.PI/2);T('papan',P(e,'#a87848',x,6.05,zt))}
  for(const z of[45.2,49.85,56,59.8])for(const x of[3,8.5,15.6])for(const s of[-1,1]){if(z===56&&x<15)continue;const t=z===49.85||z===56?5.6:LOS.tepi+.25;T('papan',P(kotak(.22,t,.22),'#8a5f3a',s*x,t/2,z));T('batu',P(kotak(.38,.4,.38),'#8d867c',s*x,.2,z));halang(s*x,z,.3,.3,5);for(const q of[-1,1])T('papan',P(kotak(.9,.09,.09),'#8a5f3a',s*x+q*.35,t-.4,z,0,0,q*.8))}
  for(const [z,y] of[[45.2,4.28],[59.8,4.28],[49.2,5.6],[55.8,5.6]])T('papan',P(kotak(32.6,.2,.16),'#7d5533',0,y,z));for(let x=-15.6;x<=15.7;x+=5.2)T('papan',P(kotak(.14,.18,8),'#7d5533',x,5.7,zt));
  for(let x=-12;x<=12;x+=6)T('nyala',P(kotak(1.3,.05,.12),'#fff',x,4.3,54.2),P(kotak(1.3,.05,.12),'#fff',x,4.2,46.6));for(let x=-12;x<=12;x+=6)T('cat',P(tabung(.01,.01,1.3,4),'#1b1c1e',x,4.95,54.2));
  // ---- lapak dalam los, deret depan, dan sisi ----
  const J=Object.keys(JENIS_LAPAK),D=[];
  for(const [z,yaw] of[[48.6,Math.PI],[51.2,0],[57.6,Math.PI]])for(const x of[-11.8,-5.5,5.5,11.8])D.push([x,z,yaw]);
  const KT=['#2f6fc4','#e0752a','#2f6fc4','#3f9a6a','#d8402c'];[-27,-21,-15,-9,9,15,21,27].forEach((x,i)=>D.push([x,41.6,Math.PI,[i%2?'payung':'terpal',KT[i%5]]]));
  for(const s of[-1,1])for(const z of[49,56])D.push([s*24.5,z,-s*Math.PI/2,['terpal',KT[(z+s+5)%5]]]);
  const urut=['beras','bumbu','ayam','perabot','ikan','tahu','kelapa','baju','bumbu','ikan','beras','ayam','kelapa','bunga','buah','sayur','buah','kue','sayur','baju','perabot','tahu','bunga','kue'];
  D.forEach(([x,z,y,t],i)=>buatLapak(Wi(x),papan,harga,urut[i]||J[i%J.length],x,z,y,t));
  const kp=kanvas(1024,1536,x=>LAPAK.forEach((l,i)=>{const [a,b]=JENIS_LAPAK[l.jenis].w;x.drawImage(papanNama(l.n,a,b,512,128).image,i%2*512,(i>>1)*128)}));adegan.add(mesh(papan,matPapan(tekstur(kp)),false));
  const kh=kanvas(512,288,x=>{x.fillStyle='#f3e3b4';x.fillRect(0,0,512,288);x.textAlign='center';x.textBaseline='middle';['5.000','8.000','12.000','3.000','15.000','2.500','10.000','20.000','6.000','25.000','4.000','7.500','18.000','9.000','30.000','1.000'].forEach((h,i)=>{const X=i%4*128,Y=(i>>2)*72;x.strokeStyle='#8a6a30';x.lineWidth=3;x.strokeRect(X+3,Y+3,122,66);x.fillStyle='#a11d12';x.font='900 30px Figtree,Arial,sans-serif';x.fillText(h,X+64,Y+38)})});adegan.add(mesh(harga,B({map:tekstur(kh),vertexColors:true,roughness:.9}),false));
  // ---- karung, keranjang, becak, bendera ----
  for(const s of[-1,1]){const V=Wi(s*30);for(let i=0;i<12;i++)karung((k,...L)=>{for(const g of L)V.tambah(k,g)},s*30.2-.55+(i%3)*.55,57.3+(i/3|0)*.55);halang(s*30.2,58.1,1.8,2.1,1);
    for(let i=0;i<7;i++){const X=s*30+ac(-.8,.8),Z=47+i*.75,h=1+(i%3);for(let k=0;k<h;k++)V.tambah('papan',P(kotak(.6,.32,.45),pl(['#c99a68','#b98a58','#d8b48a']),X,.17+k*.33,Z,0,ac(-.15,.15)))}halang(s*30,49.3,2.3,5.2,1.1);
    becak(V,s*31.4,41.2,s*.3+Math.PI,s<0?'#2f6fc4':'#c4342a')}
  // ---- emperan di tepi trotoar dan di samping los ----
  const E=['sayur','sandal','buah','mainan','bumbu','baju','kelapa','bunga'];[-26.2,-21.6,-16.6,-12.2,12.2,16.6,21.6,25.2].forEach((x,i)=>emperan(Wi(x),E[i],x,36.1,0));
  [[-1,47.4,'buah'],[-1,51.6,'sayur'],[-1,56.6,'sandal'],[1,47.4,'bunga'],[1,51.6,'bumbu'],[1,56.6,'sayur']].forEach(([s,z,j])=>emperan(Wi(s*18),j,s*17.9,z,s*Math.PI/2));
  // ---- tukang becak mangkal, dekat zebra cross ----
  for(const [x,z,yaw,warna,aks,jenis,nama,teriak] of[[-8.3,36.2,Math.PI/2+.25,'#2a8a5a','#ffc928','darto','Pak Darto',['Becak, Bu? Diantar sampai tujuan!','Becak, becak! Murah saja, Mas.']],[-29.6,37.6,Math.PI-.4,'#7a2f8a','#ffd86a','rizal','Bang Togar',['Becaknya, Mas? Belanjaan banyak, naik saja!','Narik dari subuh, baru dapat dua.']]]){halang(x,z,1.5,1.7,1.4);MANGKAL.push({x,z,yaw,warna,aks,jenis,nama,teriak,pagar:HALANG[HALANG.length-1]})}
  // ---- penjual balon ----
  PELAKU.push({x:7.6,z:37.3,yaw:Math.PI,jenis:'bayu',gaya:'pegang',balon:0,teriak:['Balon, balon! Buat adiknya, Kak!','Balon karakter lima belas ribu!']},{x:-7.2,z:23.6,yaw:-.3,jenis:'rizal',gaya:'pegang',balon:3,teriak:['Balonnya, balon warna-warni!']});halang(7.6,37.3,.5,.5,1.9);halang(-7.2,23.6,.5,.5,1.9);
  // ---- rak mainan gantung ----
  {const x0=-6.4,z0=38.25,W2=Wi(0),Q=(k,...L)=>{for(const g of L)W2.tambah(k,g)};for(const s of[-1,1])Q('papan',P(tabung(.025,.03,2.3,7),'#c4a062',x0+s*1.15,1.15,z0));for(const y of[1.05,1.6,2.15])Q('papan',P(tabung(.018,.018,2.45,6),'#c4a062',x0,y,z0,0,0,Math.PI/2));
    for(let r=0;r<3;r++)for(let i=0;i<8;i++)mainan((k,g)=>W2.tambah(k,g),(i*2+r)%6,x0-1+i*.285,[.72,1.27,1.8][r],z0-.07,Math.PI+ac(-.3,.3));for(let i=0;i<8;i++)Q('kainK',P(tabung(.003,.003,.3,3),'#f2efe6',x0-1+i*.285,2.02,z0-.05),P(tabung(.003,.003,.3,3),'#f2efe6',x0-1+i*.285,1.48,z0-.05));
    for(let i=0;i<7;i++){const X=x0-1.05+i*.35;Q('papan',P(tabung(.006,.006,.5,4),'#e2c88a',X,2.35+(i%2)*.12,z0-.02));KINCIR.push([X,2.6+(i%2)*.12,z0-.06,Math.PI,1])}
    Q('terpal',P(new THREE.PlaneGeometry(2.3,.8),'#2c62b0',x0,.012,z0-.5,-Math.PI/2));for(let i=0;i<16;i++)mainan((k,g)=>W2.tambah(k,g),i%6,x0-.98+(i%8)*.28,.02,z0-.72+(i>>3)*.36,Math.PI+ac(-.5,.5));halang(x0,z0-.4,2.5,1,2.2);PELAKU.push({x:x0-1.65,z:z0-.25,yaw:Math.PI,jenis:'lia',teriak:JENIS_LAPAK.mainan.teriak})}
  // ---- gerobak kaki lima dan parkiran ----
  gerobakKaki(Wi(-28),-28.6,45.4,Math.PI/2,'BAKSO CAK MAN','Bakso urat, mie, pangsit','#1b7a4b','#ffe9a8','bakso');gerobakKaki(Wi(28),28.6,45.4,-Math.PI/2,'SATE MADURA','Ayam dan kambing','#b3231a','#ffe9a8','sate');gerobakKaki(Wi(0),5.6,42.6,-Math.PI/2,'ES CENDOL','Segar, dingin','#2f8f5a','#ffffff','es');
  for(const s of[-1,1]){for(let i=0;i<13;i++){if(ac()<.12)continue;PARKIR.push([s*37+ac(-.12,.12),45.2+i*.95,s*Math.PI/2+ac(-.08,.08),pl(['#c5281c','#17181a','#1f4fa0','#e6e6e2','#1d6a4a','#6d7276','#c98a1b'])])}halang(s*37,50.9,2,12.8,1.1);PELAKU.push({x:s*34.9,z:45,yaw:Math.PI,jenis:'rizal',rompi:1,teriak:['Terus, terus, kiri dikit, op!','Parkirnya dua ribu, Bos.']})}
  kucing(W,4.1,47.2,2.4,'#d98a3c');kucing(W,-9.6,54.6,.6,'#3a3633');kucing(Wi(20),19.6,45,-2,'#cfc8bc');
  suasanaPasar(Wi);
  const bd=[],tali=(x0,z0,x1,z1,y0,y1)=>{const n=16,p=t=>[campur(x0,x1,t),campur(y0,y1,t)-1.6*t*(1-t),campur(z0,z1,t)],a=Math.atan2(x1-x0,z1-z0)+Math.PI/2;bd.push(P(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0,.25,.5,.75,1].map(t=>new THREE.Vector3(...p(t)))),10,.008,3),'#f2efe6'));
    for(let i=0;i<n;i++){const [x,y,z]=p((i+.5)/n),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.15,0,0,0,-.34,0,.15,0,0],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,0,1,0,0,1,0,0,1],3));bd.push(P(g,['#d8201c','#ffffff'][i%2],x,y,z,0,a))}};
  for(const s of[-1,1]){tali(s*4.7,39.1,s*3,44.6,4.2,4.3);tali(s*4.7,39.1,s*15.5,44.6,4.2,4.3);tali(s*4.7,38.6,s*17,36,4.2,4.4)}adegan.add(mesh(bd,MG.terpal,false));
  for(const k in WL)WL[k].jadikan(['cat','baja','batu','nyala','licinK']);
  LAMPU.push([-8,53.5],[8,53.5],[0,42.5],[-22,44.5],[22,44.5]);
  tiangSeberang();
}
