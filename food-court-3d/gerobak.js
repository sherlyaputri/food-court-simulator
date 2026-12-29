/* Gerobak dorong, menghadap +z. */
/* ---------- gerobak ---------- */
/* d = entri DAGANGAN. Kompornya wajan (gorengan), panci rebus (bakso, jjampong), atau panggangan arang (sate). */
function buatGerobak(d=DAGANGAN.gorengan){
  const asli=d.alat==='wajan',kuahM=c=>new THREE.MeshPhysicalMaterial(d.ganda?{color:c,roughness:.42,specularIntensity:.35,clearcoat:.12,clearcoatRoughness:.15}:{color:c,roughness:.16,clearcoat:.6,clearcoatRoughness:.08});
  const g=new THREE.Group(),kayu=[],cat=[],lgm=[],kain=[];
  cat.push(P(kotak(1.96,.52,.86),d.badan,0,.6,0));
  for(let i=0;i<3;i++)cat.push(P(kotak(.58,.36,.02),i%2?'#f4efe0':d.warna[1],-.64+i*.64,.6,-.435));
  kayu.push(P(kotak(2.1,.06,1),'#fff',0,.89,0),P(kotak(2.02,.05,.92),'#d9b48a',0,.33,0),P(kotak(.06,.06,.7),'#fff',-.8,.8,-.75),P(kotak(.06,.06,.7),'#fff',.8,.8,-.75),P(kotak(1.7,.05,.05),'#fff',0,.8,-1.08));
  for(const x of[-.98,.98])for(const z of[-.02,.44])kayu.push(P(kotak(.05,1.420,.05),'#d9b48a',x,1.620,z));
  for(const s of[-1,1]){const x=s*1.04;lgm.push(P(cincin(.3,.018,30),'#c9ced1',x,.33,.05,0,Math.PI/2),P(tabung(.03,.03,.08,10),'#8d9499',x,.33,.05,0,0,Math.PI/2));kain.push(P(cincin(.32,.025,30),'#1d1d1f',x,.33,.05,0,Math.PI/2));for(let i=0;i<8;i++)lgm.push(P(tabung(.004,.004,.58,4),'#c9ced1',x,.33,.05,i*Math.PI/8))}
  for(const s of[-.8,.8])kayu.push(P(kotak(.05,.4,.05),'#a07a50',s,.2,-.36));
  for(let i=0;i<11;i++){const x=-1.05+i*.21;kain.push(P(kotak(.21,.02,.86),i%2?'#f6f1e4':d.warna[0],x,2.360,.24,.14),P(kotak(.21,.17,.015),i%2?'#f6f1e4':d.warna[0],x,2.220,.680))}
  // kompor, wajan, panci
  lgm.push(P(kotak(.74,.08,.56),'#aeb6b9',.5,.96,-.16),...(d.alat==='arang'?[]:[P(tabung(.16,.16,.04,16),'#333',.5,1.01,-.16)]));
  if(d.alat==='panci')lgm.push(P(new THREE.LatheGeometry([[.001,0],[.28,0],[.3,.02],[.3,.13],[.314,.136],[.31,.142],[.29,.134],[.288,.02],[.001,.012]].map(p=>new THREE.Vector2(...p)),36),'#c9ced1',.5,1.01,-.16),P(cincin(.045,.01,14),'#aeb6b9',.83,1.1,-.16,Math.PI/2),P(cincin(.045,.01,14),'#aeb6b9',.17,1.1,-.16,Math.PI/2));
  if(d.alat==='arang'){lgm.push(P(kotak(.76,.1,.03),'#33363a',.5,1.05,-.28),P(kotak(.76,.1,.03),'#33363a',.5,1.05,-.04),P(kotak(.03,.1,.26),'#33363a',.13,1.05,-.16),P(kotak(.03,.1,.26),'#33363a',.87,1.05,-.16));for(let i=0;i<46;i++)lgm.push(P(bola(.02,5),i%3?'#1c1a19':'#4a2a1c',.17+(i*37%67)/100,1.03,-.25+(i*13%19)/100))}
  const wajan=new THREE.LatheGeometry([[.001,0],[.14,.012],[.24,.05],[.3,.11],[.318,.115],[.31,.125],[.29,.118],[.23,.065],[.13,.03],[.001,.022]].map(p=>new THREE.Vector2(...p)),36);
  if(asli)lgm.push(P(wajan,'#3b3d40',.5,1.02,-.16),P(cincin(.05,.011,14),'#3b3d40',.85,1.130,-.16,Math.PI/2),P(cincin(.05,.011,14),'#3b3d40',.15,1.130,-.16,Math.PI/2));
  lgm.push(P(tabung(.2,.19,.28,30,true),'#d9dfe1',-.16,1.06,-.16),P(cincin(.2,.01,30),'#eef2f3',-.16,1.200,-.16,Math.PI/2),P(cincin(.04,.009,12),'#b9c1c4',.05,1.130,-.16,0,0,0),P(tabung(.009,.009,.42,8),'#dfe4e6',-.24,1.290,-.13,.3,0,.35));
  lgm.push(P(kotak(1.8,.02,.3),'#c5ccce',0,1.0,.3));
  // stoples topping
  const tw=['#d49a58','#c67a2b','#e2b464','#ff8f4a','#4fa83d','#cf2316'];tw.forEach((w,i)=>{const x=-.44-(i%3)*.17,z=.09-(i/3|0)*.0-(i>2?-.0:.0);cat.push(P(tabung(.06,.055,.1,28),'#f6f3ec',x,.97,i>2?.1:-.04));const [tg,tm,tp]=MK.topping[Object.keys(d.top)[i]],q=new THREE.Mesh(tg,tm);q.scale.set(1.900,1.500,1.900);q.position.set(x-tp[0]*1.900,1.004,(i>2?.1:-.04)-tp[1]*1.900);q.castShadow=true;g.add(q)});
  g.add(mesh(kayu,M.kayu),mesh(cat,M.licin),mesh(lgm,M.logam),mesh(kain,M.kain));
  const kc=mesh([P(kotak(1.9,.44,.012),'#fff',0,1.150,.46),P(kotak(.012,.44,.4),'#fff',-.95,1.150,.26),P(kotak(.012,.44,.4),'#fff',.95,1.150,.26),P(kotak(1.9,.012,.4),'#fff',0,1.370,.26)],M.kaca,false);g.add(kc);
  const s1=new THREE.Mesh(new THREE.PlaneGeometry(1.84,.46),matPapan(papanNama(d.papan[0],...d.warna,640,160,d.papan[1])));s1.position.set(0,.6,.437);g.add(s1);
  const minyak=d.alat==='arang'?new THREE.Mesh(new THREE.PlaneGeometry(.7,.22),new THREE.MeshStandardMaterial({color:'#2a0d05',emissive:'#ff4a12',emissiveIntensity:1.1})):new THREE.Mesh(new THREE.CircleGeometry(asli?.262:.288,48),asli?MK.matMinyak:kuahM(d.kuah));minyak.rotation.x=-Math.PI/2;minyak.position.set(.5,d.alat==='arang'?1.035:1.108,-.16);g.add(minyak);
  const isi=new THREE.Mesh(MK.kubah(.192,.004,64,.007),asli?MK.buburPanci:kuahM(d.id==='sate'?'#4f7a30':d.kuah));isi.position.set(-.16,1.160,-.16);g.add(isi);
  const {g:mk,isi:bubur,top}=MK.buatMangkok();mk.position.set(-.62,.921,-.29);mk.scale.setScalar(1.2);g.add(mk);let pisah=null,ganda=null;
  if(!asli){bubur.material=kuahM(d.id==='sate'?'#4f7a30':d.kuah);const m=new THREE.Mesh(MK.dasar[d.id],MK.matHidang);m.receiveShadow=true;bubur.add(m);if(d.id==='sate'){const p=m.clone();p.scale.setScalar(1.5);p.position.set(-.16,1.165,-.16);g.add(p)}
    if(d.ganda){const n=new THREE.Mesh(MK.dasar[d.ganda],MK.matHidang),b=new THREE.Mesh(MK.batu,MK.matHidang);n.receiveShadow=b.castShadow=true;n.visible=b.visible=false;bubur.add(n);mk.add(b);ganda=[m,n,b]}
    else{pisah=mesh([P(putar([[.001,.004],[.03,.004],[.05,.04],[.047,.04],[.028,.012],[.001,.01]],20),'#f6f3ea',-.85,.921,-.3),P(tabung(.043,.043,.004,20),d.kuah,-.85,.953,-.3)],M.licin);pisah.visible=false;g.add(pisah)}}
  const lp=new THREE.PointLight('#ffd9a0',3,5,1.500);lp.position.set(0,2.1,.1);if(!RINGAN&&asli)g.add(lp);
  const bl=new THREE.Mesh(bola(.045,12),M.lampu);bl.position.set(0,2.180,.1);g.add(bl);
  const hias=new THREE.InstancedMesh(bola(.022,8),M.lampu,16);for(let i=0;i<16;i++)hias.setMatrixAt(i,new THREE.Matrix4().makeTranslation(-1.05+i*.14,2.12-Math.abs(Math.sin(i*1.05))*.05,.7));hias.visible=false;g.add(hias);
  g.userData={minyak,isi,mangkok:mk,bubur,top,lampu:lp,hias,pisah,ganda};return g;
}
