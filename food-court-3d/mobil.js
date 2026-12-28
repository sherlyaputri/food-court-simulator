/* Kendaraan detail. Bodi mobil: kubus rapat yang dibentuk mengikuti garis samping, lebar, dan lengkung atap,
   lalu dicat lewat atlas (RGB = warna, A = 1 cat, .5 kaca/lampu, 0 plastik kasar). Semua menghadap +z. */
const halusS=(a,b,x)=>{x=jepit((x-a)/(b-a),0,1);return x*x*(3-2*x)};
function lengkung(T){return z=>{if(z<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(z<=T[i][0]){const [a,p]=T[i-1],[b,q]=T[i],t=(z-a)/(b-a),m=i>1?(q-T[i-2][1])/(b-T[i-2][0]):(q-p)/(b-a),n=i<T.length-1?(T[i+1][1]-p)/(T[i+1][0]-a):(q-p)/(b-a),h=b-a;return p*(2*t**3-3*t*t+1)+m*h*(t**3-2*t*t+t)+q*(-2*t**3+3*t*t)+n*h*(t**3-t*t)}return T[T.length-1][1]}}
const TIPE={
  mpv:{L:2.12,W:.84,H:lengkung([[-2.12,1.5],[-1.9,1.63],[-1.2,1.7],[-.3,1.715],[.22,1.62],[.62,1.35],[1.0,1.07],[1.3,1.0],[1.75,.91],[2.12,.76]]),hb:.25,belt:1.0,tum:.17,roda:[1.29,-1.3],R:.325,atap:[.2,.98],hidung:.10,
    jendela:[[.92,1.02],[.36,1.47],[.12,1.55],[-1.55,1.54],[-1.86,1.42],[-1.93,1.06]],pilar:[[.30,.06],[-.28,.09],[-1.16,.09]],pintu:[.74,-.26,-1.13]},
  hatch:{L:1.93,W:.83,H:lengkung([[-1.93,1.12],[-1.75,1.36],[-1.35,1.47],[-.5,1.52],[.05,1.46],[.5,1.2],[.86,1.0],[1.2,.94],[1.6,.85],[1.93,.7]]),hb:.22,belt:.95,tum:.2,roda:[1.2,-1.2],R:.31,atap:[.03,.84],hidung:.12,
    jendela:[[.76,.96],[.2,1.3],[-.05,1.39],[-1.1,1.36],[-1.5,1.16],[-1.52,1.02]],pilar:[[-.32,.09],[-1.08,.1]],pintu:[.62,-.34,-1.05]},
  angkot:{L:2.0,W:.8,H:lengkung([[-2.0,1.8],[-1.8,1.87],[-.8,1.9],[.4,1.89],[.82,1.78],[1.2,1.42],[1.52,1.1],[1.78,1.0],[2.0,.82]]),hb:.27,belt:1.07,tum:.1,roda:[1.28,-1.18],R:.3,atap:[.8,1.5],hidung:.06,
    jendela:[[1.42,1.09],[.95,1.55],[.78,1.66],[-1.78,1.66],[-1.86,1.56],[-1.86,1.1]],pilar:[[.62,.08],[-.2,.07],[-1.02,.07]],pintu:[1.12,.58,-.24]}};
const AT=1536,SK=340; // atlas: samping di atas, atap (separuh) di tengah, depan dan belakang di bawah
const pSamp=(z,y)=>[(z+2.2)*SK,(2-y)*SK], pAtap=(z,x)=>[(z+2.2)*SK,690+Math.abs(x)*SK], pMuka=(x,y,b)=>[(b?1.9+.05:0)*380/1+(x+.95)*380,1015+(1.98-y)*265];
function lukisMobil(t){const c=TIPE[t],warna=kanvas(AT,AT,x=>{x.fillStyle='#fff';x.fillRect(0,0,AT,AT)}),alfa=kanvas(AT,AT,x=>{x.fillStyle='#fff';x.fillRect(0,0,AT,AT)}),w=warna.getContext('2d'),a=alfa.getContext('2d');
  const isi=(P2,fw,al,tepi=0)=>{for(const [k,f] of[[w,fw],[a,`rgb(${al},${al},${al})`]]){k.beginPath();P2.forEach((p,i)=>i?k.lineTo(...p):k.moveTo(...p));k.closePath();k.fillStyle=f;k.fill();if(tepi){k.lineJoin='round';k.lineWidth=tepi;k.strokeStyle=k===w?'#0b0c0d':'rgb(118,118,118)';k.stroke()}}},
    garis=(P2,l=2.4,f='#101113')=>{w.beginPath();P2.forEach((p,i)=>i?w.lineTo(...p):w.moveTo(...p));w.lineJoin='round';w.lineWidth=l;w.strokeStyle=f;w.stroke();w.save();w.translate(1.6,1.6);w.lineWidth=1;w.strokeStyle='#ffffff';w.stroke();w.restore()},
    G=(ctx,p,q,...s)=>{const g=ctx.createLinearGradient(...p,...q);s.forEach((c,i)=>g.addColorStop(i/(s.length-1),c));return g},elips=(p,rx,ry,f,al)=>{for(const [k,q] of[[w,f],[a,`rgb(${al},${al},${al})`]]){k.beginPath();k.ellipse(...p,rx,ry,0,0,7);k.fillStyle=q;k.fill()}};
  // ---- samping
  const S=pSamp;isi([S(-2.2,.4),S(2.2,.4),S(2.2,0),S(-2.2,0)],'#17181a',0);
  const kc=G(w,S(0,1.6),S(0,1),'#1d262c','#0b0f12');isi(c.jendela.map(p=>S(...p)),kc,118,9);
  for(const [z,l] of c.pilar)isi([S(z-l/2,1.95),S(z+l/2,1.95),S(z+l/2+.02,c.belt+.03),S(z-l/2+.02,c.belt+.03)].map((p,i)=>i<2?[p[0],Math.max(p[1],S(0,c.jendela[2][1]+.012)[1])]:p),'#0a0b0c',i=>118);
  for(const [z,l] of c.pilar)isi([S(z-l/2,c.jendela[2][1]-.02),S(z+l/2,c.jendela[2][1]-.02),S(z+l/2+.02,c.belt+.03),S(z-l/2+.02,c.belt+.03)],'#090a0b',110);
  const [d0,d1,d2]=c.pintu,yb=.42,ya=c.belt;garis([S(d0+.07,ya+.03),S(d0,ya-.12),S(d0-.02,yb),S(d1,yb),S(d1+.01,ya+.02)]);if(t!=='angkot')garis([S(d1,yb),S(d2+.12,yb),S(d2-.03,yb+.3),S(d2-.05,ya+.02)]);else{garis([S(d2-.75,ya),S(d2-.75,yb),S(d1,yb)]);isi([S(-1.9,.93),S(d2-.8,.93),S(d2-.8,.9),S(-1.9,.9)],'#222',40)}
  garis([S(-2.1,.56),S(-1.7,.5)]);garis([S(1.72,.5),S(2.1,.55)]);garis([S(-1.62,.82),S(-1.45,.82),S(-1.45,.98),S(-1.62,.98),S(-1.62,.82)],2);
  // lampu melebar ke samping
  const yl=t==='angkot'?.84:.76;isi([S(1.72,yl+.02),S(2.2,yl+.07),S(2.2,yl-.13),S(1.86,yl-.1)],G(w,S(1.7,.8),S(2.1,.8),'#8d979c','#eef4f6'),118,4);isi([S(1.74,yl+.005),S(1.84,yl+.015),S(1.88,yl-.08),S(1.84,yl-.08)],'#e88a1c',118);
  isi([S(-2.2,1.2),S(-1.92,1.17),S(-1.86,1.0),S(-1.94,.86),S(-2.2,.84)],G(w,S(0,1.2),S(0,.85),'#d5201a','#7a0d0b','#c41c16'),118,4);
  if(t==='angkot'){isi([S(-2.2,.8),S(1.7,.8),S(2.2,.74),S(2.2,.68),S(1.7,.74),S(-2.2,.74)],'#ffd23c',100);w.fillStyle='#ffffff';w.font='700 40px Figtree,Arial';w.textAlign='center';w.fillStyle='#ffd23c';a.fillStyle='rgb(200,200,200)';for(const k of[w,a]){k.font='700 40px Figtree,Arial';k.textAlign='center'}}
  // ---- atap, kap, kaca depan (separuh, dicerminkan)
  const T2=pAtap,[zb,za]=[c.atap[1],c.atap[0]];isi([T2(za,-0),T2(za,.62),T2(zb-.02,.72),T2(zb,0)],G(w,T2(za,0),T2(zb,0),'#0c1114','#1a242a','#0a0c0e'),118,10);
  garis([T2(zb+.05,0),T2(zb+.06,.66),T2(zb+.35,.72),T2(c.L-.12,.62),T2(c.L-.05,0)]);garis([T2(zb+.16,.4),T2(c.L-.16,.33)],1.4,'#0003');
  isi([T2(zb+.045,0),T2(zb+.055,.72),T2(zb-.03,.74),T2(zb-.03,0)],'#121315',30);for(const X of[.18,.36,.54])garis([T2(za-.18,X),T2(-c.L+.35,X)],1.6,'#0002');
  // ---- muka dan buntut
  for(const b of[0,1]){const F=(x,y)=>pMuka(x,y,b),K=(x0,y0,x1,y1,f,al,te)=>isi([F(x0,y0),F(x1,y0),F(x1,y1),F(x0,y1)],f,al,te);
    K(-.95,.42,.95,0,'#17181a',0);
    if(!b){const y=yl;K(-.52,y-.02,.52,y-.13,'#0c0d0e',90,5);for(let i=0;i<3;i++)K(-.5,y-.035-i*.032,.5,y-.043-i*.032,'#aab1b4',118);elips(F(0,y-.075),20,14,'#e4e9eb',118);elips(F(0,y-.075),13,8,'#3a4044',118);
      for(const s of[-1,1]){isi([F(s*.55,y+.015),F(s*.95,y+.06),F(s*.95,y-.13),F(s*.6,y-.12)],G(w,F(s*.55,y),F(s*.95,y),'#59646a','#cfd8dc'),118,5);elips(F(s*.68,y-.05),19,14,'#f7fbff',118);elips(F(s*.68,y-.05),11,8,'#aebbc2',118);elips(F(s*.8,y-.045),13,11,'#eef6fa',118);K(s*.86,y+.02,s*.92,y-.1,'#e88a1c',118);K(s*.6,.5,s*.8,.38,'#0c0d0e',60);elips(F(s*.7,.44),12,8,'#e8eef0',118)}
      K(-.5,.5,.5,.33,'#0b0c0d',40);for(let i=0;i<4;i++)K(-.48,.485-i*.04,.48,.476-i*.04,'#2b2e31',40)}
    else{const yt=t==='angkot'?1.62:t==='hatch'?1.36:1.52;isi([F(-.62,yt),F(.62,yt),F(.7,1.08),F(-.7,1.08)],G(w,F(0,yt),F(0,1),'#1d262c','#0b0f12'),118,9);garis([F(-.76,yt+.1),F(-.78,.55),F(.78,.55),F(.76,yt+.1)]);K(-.3,.99,.3,.965,'#c9d0d3',118);
      for(const s of[-1,1]){isi([F(s*.72,1.18),F(s*.95,1.2),F(s*.95,.84),F(s*.66,.86)],G(w,F(0,1.2),F(0,.84),'#e0231c','#8a0f0c','#d81f18'),118,5);K(s*.72,1.0,s*.93,.95,'#f3efe8',118);K(s*.6,.5,s*.84,.46,'#b3140f',118)}}
    const yp=b?.76:.5;K(-.235,yp+.06,.235,yp-.06,'#f3f3f0',60,2);for(const k of[w])
      {const [px,py]=F(0,yp);k.fillStyle='#111';k.font='700 25px Arial,sans-serif';k.textAlign='center';k.textBaseline='middle';k.save();if(!b){k.fillText('B 1735 JGR',px,py)}else{k.translate(px,py);k.fillText('B 1735 JGR',0,0)}k.restore()}}
  const p=w.getImageData(0,0,AT,AT),q=a.getImageData(0,0,AT,AT).data,o=new Uint8Array(p.data.buffer);for(let i=0;i<o.length;i+=4)o[i+3]=q[i];
  const T3=new THREE.DataTexture(o,AT,AT,THREE.RGBAFormat);T3.colorSpace=THREE.SRGBColorSpace;T3.generateMipmaps=true;T3.minFilter=THREE.LinearMipmapLinearFilter;T3.magFilter=THREE.LinearFilter;T3.anisotropy=8;T3.needsUpdate=true;return T3}
function bodiMobil(t,rapat=1){const c=TIPE[t],P3=[],U3=[],I3=[],nx=Math.round(22*rapat),ny=Math.round(26*rapat),nz=Math.round(84*rapat),Ra=c.R+.055;
  const bentuk=(u,v,s)=>{ // u,v,s dalam -1..1 di kulit kubus
    const bul=(a,b,ra,rb)=>{const ea=(Math.abs(a)-(1-ra))/ra,eb=(Math.abs(b)-(1-rb))/rb;if(ea<=0||eb<=0)return[a,b];const l=Math.hypot(ea,eb),m=Math.max(ea,eb)/l;return[Math.sign(a)*(1-ra+ea*m*ra),Math.sign(b)*(1-rb+eb*m*rb)]};
    [u,s]=bul(u,s,.2,.085);if(v>0)[u,v]=bul(u,v,.13,.16);if(v>0)[s,v]=bul(s,v,.05,.16);
    let z=s*c.L;const H=c.H(z);let y=c.hb+(H-c.hb)*(v+1)/2;
    const naik=Math.max(0,y-c.belt),W=c.W*(1-.05*Math.abs(z/c.L)**5)*(1-.075*halusS(.52,.2,y))*(1-c.tum*(naik/.68)**1.15)+.013*Math.exp(-(((y-c.belt+.12)/.035)**2))-.012*Math.exp(-(((y-.66)/.09)**2))+.012*Math.exp(-(((y-.46)/.04)**2));
    let fl=0;for(const zr of c.roda){const d=Math.hypot(z-zr,y-c.R);fl=Math.max(fl,halusS(Ra+.16,Ra+.02,d))}
    const x=u*(W+.022*fl),t8=Math.abs(s)**14;
    // atap dan kap sedikit cembung, muka dan buntut melengkung
    if(v>.6)y+=.035*(1-u*u)*halusS(.6,1,v);
    const bemper=.055*halusS(.3,.42,y)*halusS(.66,.52,y);z+=Math.sign(s)*t8*(bemper-.13*u*u-(s>0?c.hidung*Math.max(0,(y-.6)/.3)**1.5:.30*Math.max(0,(y-1.02)/.6)**1.25*(t==='angkot'?.35:1))-.05*halusS(.42,.24,y));
    return[x,y,z]};
  const muka=(nu,nv,f,uv,balik,samping)=>{const o=P3.length/3,dlm=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const p=bentuk(...f(i/nu*2-1,j/nv*2-1));let di=0;if(samping)for(const zr of c.roda){const dz=p[2]-zr,dy=p[1]-c.R,d=Math.hypot(dz,dy);if(d<Ra){di=1;const k=Ra/Math.max(d,1e-4);p[2]=zr+dz*k;p[1]=Math.max(c.R+dy*k,c.hb)}}dlm.push(di);P3.push(...p);const q=uv(p);U3.push(q[0]/AT,q[1]/AT)}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,d=a+nu+1,e=d+1;for(const T of[[a,b,e],[a,e,d]]){if(T.every(k=>dlm[k]))continue;I3.push(...(balik?[T[0],T[2],T[1]]:T).map(k=>k+o))}}};
  muka(nz,ny,(a,b)=>[1,b,a],p=>pSamp(p[2],p[1]),true,1);muka(nz,ny,(a,b)=>[-1,b,a],p=>pSamp(p[2],p[1]),false,1);
  muka(nz,nx,(a,b)=>[b,1,a],p=>pAtap(p[2],p[0]),false,0);muka(nx,ny,(a,b)=>[a,b,1],p=>pMuka(p[0],p[1],0),false,0);muka(nx,ny,(a,b)=>[a,b,-1],p=>pMuka(-p[0],p[1],1),true,0);
  // normal halus lintas sambungan
  const n=P3.length/3,id=new Map(),peta=new Uint32Array(n),N=new Float32Array(n*3),S2=[];for(let i=0;i<n;i++){const k=[0,1,2].map(j=>Math.round(P3[i*3+j]*2000)).join();if(!id.has(k)){id.set(k,S2.length/3);S2.push(0,0,0)}peta[i]=id.get(k)}
  const v=(i,j)=>P3[i*3+j];for(let i=0;i<I3.length;i+=3){const [a,b,d]=[I3[i],I3[i+1],I3[i+2]],e=[0,1,2].map(j=>v(b,j)-v(a,j)),f=[0,1,2].map(j=>v(d,j)-v(a,j)),m=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];for(const q of[a,b,d])for(let j=0;j<3;j++)S2[peta[q]*3+j]+=m[j]}
  for(let i=0;i<n;i++){const q=peta[i]*3,l=Math.hypot(S2[q],S2[q+1],S2[q+2])||1;for(let j=0;j<3;j++)N[i*3+j]=S2[q+j]/l}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P3,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U3,2));g.setIndex(I3);return g}
const CATMOBIL=[],_mb={};
function bahanCat(t,w){const k=t+w;if(_mb[k])return _mb[k];const m=new THREE.MeshPhysicalMaterial({color:w,map:_mb['T'+t]??=lukisMobil(t),clearcoat:1,clearcoatRoughness:.04,roughness:.4,metalness:0});CATMOBIL.push(m);
  m.onBeforeCompile=s=>{s.uniforms.uMalam=uMalam;s.fragmentShader='uniform float uMalam;float cat_,kc_;\n'+s.fragmentShader.replace('#include <map_fragment>','vec4 tx=texture2D(map,vMapUv);cat_=smoothstep(.50,.53,tx.a);kc_=smoothstep(.2,.42,tx.a)*(1.-cat_);diffuseColor.rgb=mix(tx.rgb,tx.rgb*diffuse,cat_);')
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(.8,.08,kc_),.38,cat_);').replace('#include <metalnessmap_fragment>','float metalnessFactor=.25*cat_;')
    .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=tx.rgb*kc_*smoothstep(.42,.45,tx.a)*smoothstep(.12,.5,max(tx.r,tx.g))*(.03+uMalam*1.6);').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat*=max(cat_,kc_*.8);')};
  m.customProgramCacheKey=()=>'mobil';return _mb[k]=m}

/* ---------- roda ---------- */
const _rd={};
function roda(r,t,gaya='mobil',jauh=false){const k=r+gaya+jauh,nn=jauh?20:36;if(!_rd[k]){const V=a=>new THREE.LatheGeometry(a.map(p=>new THREE.Vector2(...p)),nn),L=[],K=[];
  if(gaya==='motor'){const w=t;K.push(P(cincin(r-w*.8,w*.8,34),'#17181a',0,0,0,0,Math.PI/2));if(!jauh)for(let i=0;i<34;i++)K.push(P(kotak(w*.9,.005,.01),'#0d0e0f',0,Math.cos(i*.1848)*r,Math.sin(i*.1848)*r,i*.1848,0,i%2?.4:-.4));
      L.push(P(cincin(r-w*1.75,w*.32,34),'#c6cbce',0,0,0,0,Math.PI/2),P(tabung(.045,.045,.1,16),'#8d9497',0,0,0,0,0,Math.PI/2),P(tabung(.085,.085,.006,22),'#aab0b3',.045,0,0,0,0,Math.PI/2));for(let i=0;i<5;i++)for(const s of[-.13,.13]){const a=i*Math.PI*2/5+s;L.push(P(kotak(.022,r-w*1.9,.02),'#c6cbce',0,Math.cos(a)*(r-w*1.9)/2,Math.sin(a)*(r-w*1.9)/2,a))}}
  else{const h=t*1.12,ri=r*.67;K.push(P(V([[ri,-h*.82],[ri+.015,-h],[r*.86,-h*1.06],[r*.965,-h*.9],[r,-h*.62],[r,h*.62],[r*.965,h*.9],[r*.86,h*1.06],[ri+.015,h],[ri,h*.82]]),'#161718',0,0,0,0,0,Math.PI/2));
      if(!jauh)for(let i=0;i<40;i++){const a=i*Math.PI/20;K.push(P(kotak(h*1.15,.006,.013),'#0b0b0c',0,Math.cos(a)*r,Math.sin(a)*r,a,i%2?.35:-.35))}K.push(P(tabung(ri*.98,ri*.98,h*.5,24),'#0d0e0f',0,0,0,0,0,Math.PI/2));
      for(const s of[-1,1]){L.push(P(V([[ri*.93,h*.55],[ri,h*.8],[ri*1.03,h*.93],[ri*1.005,h*.96],[ri*.95,h*.82],[ri*.9,h*.6]]),'#c9ced1',0,0,0,0,0,-s*Math.PI/2),P(tabung(ri*.6,ri*.6,.012,24),'#7d8386',s*h*.42,0,0,0,0,Math.PI/2),P(tabung(.05,.058,.05,16),'#c9ced1',s*h*.72,0,0,0,0,-s*Math.PI/2),P(tabung(.026,.026,.01,12),'#33373a',s*(h*.72+.028),0,0,0,0,Math.PI/2));
        for(let i=0;i<5;i++)for(const q of[-.17,.17]){const a=i*Math.PI*2/5+q,l=ri*.86;L.push(P(kotak(.03,l,.034),'#d3d8da',s*h*.7,Math.cos(a+q*.2)*l*.56,Math.sin(a+q*.2)*l*.56,a*1))}if(!jauh)for(let i=0;i<5;i++){const a=i*Math.PI*2/5+.63;L.push(P(tabung(.008,.008,.02,6),'#6d7376',s*h*.76,Math.cos(a)*.038,Math.sin(a)*.038,0,0,Math.PI/2))}}}
  _rd[k]=[gabung(K),gabung(L)]}
  const g=new THREE.Group(),m=new THREE.Group();m.add(mesh(_rd[k][0],M.kain),mesh(_rd[k][1],M.velg));g.add(m);g.userData.putar=m;return g}

/* ---------- mobil ---------- */
const GMOBIL={};
function buatMobil(w,t='mpv',rapat=.62){const c=TIPE[t],k=t+rapat;if(!GMOBIL[k]){const hit=[],krm=[],W=c.W;
    for(const z of c.roda)for(const s of[-1,1])hit.push(P(new THREE.CylinderGeometry(c.R+.056,c.R+.056,.3,16,1,true,0,Math.PI),'#0a0a0b',s*(W-.17),c.R,z,0,0,Math.PI/2),P(new THREE.CircleGeometry(c.R+.056,16,0,Math.PI),'#060607',s*(W-.32),c.R,z,0,s*Math.PI/2));
    hit.push(P(kotak(W*1.6,.12,c.L*1.86),'#101112',0,c.hb+.03,0));for(const s of[-1,1])hit.push(P(new THREE.PlaneGeometry(1,1),'#0a0a0b',0,c.hb,0,Math.PI/2,0,0,.001));
    const zm=c.atap[1]-.17,ym=c.belt+.09;for(const s of[-1,1]){hit.push(P(kapsul(.03,.09,8),'#141517',s*(W+.02),ym-.03,zm,0,0,s*1.2),P(kotak(.012,.075,.115),'#8fa0aa',s*(W+.115),ym+.02,zm-.05,0,Math.PI/2,0,1));
      const y=c.belt-.1;for(const z of[c.pintu[1]+.17,...(t==='angkot'?[]:[c.pintu[2]+.17])])krm.push(P(kapsul(.012,.13,8),'#cfd4d7',s*(W+.028),y,z,Math.PI/2,0,0,.9,1,1.3))}
    for(const s of[-.38,.22])hit.push(P(kotak(.52,.012,.018),'#0c0c0d',s,c.H(c.atap[1]-.06)+.05,c.atap[1]-.06,.6,.09,0),P(kotak(.014,.012,.3),'#0c0c0d',s+.2,c.H(c.atap[1]-.02)+.05,c.atap[1]-.02,.6,0,0));
    krm.push(P(tabung(.028,.028,.16,12),'#9aa0a2',-.45,.28,-c.L-.0,Math.PI/2),P(tabung(.004,.004,.42,5),'#33363a',.0,c.H(-.9)+.22,-1.1,-.5));
    if(t==='mpv')for(const s of[-1,1])krm.push(P(kapsul(.014,1.55,8),'#b9bfc2',s*.6,1.745,-.72,Math.PI/2,0,0));
    const sp=[P(new THREE.SphereGeometry(.09,16,10),'#fff',W+.12,ym+.02,zm,0,0,0,.95,.72,.62),P(new THREE.SphereGeometry(.09,16,10),'#fff',-W-.12,ym+.02,zm,0,0,0,.95,.72,.62)];
    if(t==='angkot')sp.push(P(kotak(1.05,.2,.34),'#fff',0,1.97,.35));
    for(const g of sp)g.attributes.uv.array.fill(.95*690/AT+.0);for(const g of sp)for(let i=0;i<g.attributes.uv.count;i++)g.attributes.uv.setXY(i,pAtap(-.9,.08)[0]/AT,pAtap(-.9,.08)[1]/AT);
    GMOBIL[k]={bodi:bodiMobil(t,rapat),hit:gabung(hit),krm:gabung(krm),sp:gabung(sp)}}
  const q=GMOBIL[k],g=new THREE.Group(),b=new THREE.Group(),m=bahanCat(t,w);g.add(b);b.add(mesh(q.bodi,m),mesh(q.sp,m),mesh(q.hit,M.terpalM),mesh(q.krm,M.velg));
  if(t==='angkot'){const pl2=new THREE.Mesh(new THREE.PlaneGeometry(1.02,.18),matPapan(_mb.papan??=papanNama('07  PASAR - TERMINAL','#1b1b1b','#ffc928',512,92)));pl2.position.set(0,1.97,.524);b.add(pl2)}
  const rd=[];for(const z of c.roda)for(const s of[-1,1]){const r=roda(c.R,.092,'mobil',rapat<1);r.position.set(s*(c.W-.105),c.R,z);g.add(r);rd.push(r)}
  g.userData={badan:b,roda:rd};return g}

/* ---------- motor bebek matik ---------- */
let _mt;
function selongsong(T,n=14,warna){ // badan dari penampang: [x,y,z, lebar, tinggi, miring]
  const p=[],ix=[];T.forEach(([x,y,z,w,h,m=0])=>{for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a),e=.72,cx=Math.sign(c)*Math.abs(c)**e*w,cy=Math.sign(s)*Math.abs(s)**e*h;p.push(x+cx,y+cy*Math.cos(m),z+cy*Math.sin(m))}});
  for(let j=0;j<T.length-1;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;ix.push(a,b,c,b,d,c)}for(const [j,f] of[[0,1],[T.length-1,0]]){const o=j*(n+1);for(let i=1;i<n-1;i++)ix.push(...(f?[o,o+i+1,o+i]:[o,o+i,o+i+1]))}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(p.length/3*2,2));g.setIndex(ix);g.computeVertexNormals();
  const N=g.attributes.normal;for(let j=0;j<T.length;j++){const a=j*(n+1),b=a+n,v=[N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)],l=Math.hypot(...v)||1;for(const i of[a,b])N.setXYZ(i,v[0]/l,v[1]/l,v[2]/l)}return P(g,warna)}
function buatMotor(){if(!_mt){const r='#c5281c',h='#17181a',k='#2a2c2f',z='#c9ced1',cat=[],hit=[],lgm=[];
    // ekor, bodi samping, tameng depan, sepatbor, kepala setang
    cat.push(selongsong([[0,.60,.02,.10,.07],[0,.60,-.12,.145,.11],[0,.62,-.34,.165,.115],[0,.68,-.58,.135,.09],[0,.755,-.84,.07,.045],[0,.78,-.93,.03,.02]],20,r));
    cat.push(selongsong([[0,.40,.42,.17,.03,.25],[0,.52,.455,.20,.035,.25],[0,.68,.47,.215,.045,.2],[0,.84,.445,.175,.05,.1],[0,.95,.42,.11,.045,0]],20,r));
    cat.push(selongsong([[0,1.0,.36,.12,.05],[0,1.02,.42,.15,.075],[0,1.01,.50,.12,.075],[0,.99,.565,.075,.045]],18,r));
    for(let i=0;i<9;i++){const a=-.9+i*.21;cat.push(P(kotak(.135,.014,.085),r,0,.29+Math.cos(a)*.325,.72+Math.sin(a)*.325,a))}for(const s of[-1,1])cat.push(P(kotak(.012,.14,.2),r,s*.066,.52,.7,.2));
    hit.push(selongsong([[0,.76,.02,.06,.02],[0,.765,-.1,.115,.04],[0,.775,-.3,.14,.05],[0,.80,-.42,.145,.055],[0,.83,-.62,.115,.04],[0,.845,-.74,.06,.02]],18,h));
    hit.push(P(kotak(.34,.05,.42),k,0,.335,.19),P(kotak(.30,.012,.38),'#0f1011',0,.366,.19),selongsong([[0,.42,.36,.15,.03,.2],[0,.62,.40,.17,.03,.2],[0,.82,.385,.13,.03,.1]],14,k),P(kotak(.2,.26,.34),k,0,.42,-.32),P(kotak(.11,.02,.34),h,0,.60,-.72,-.35));
    for(const s of[-1,1])hit.push(P(tabung(.019,.019,.125,12),h,s*.29,1.06,.36,0,0,Math.PI/2),P(tabung(.024,.024,.012,12),h,s*.225,1.06,.36,0,0,Math.PI/2),P(kapsul(.022,.09,8),h,s*.16,1.06,.37,0,0,Math.PI/2),P(new THREE.SphereGeometry(.062,14,10),h,s*.3,1.27,.36,0,0,0,1.1,.72,.35),P(kotak(.05,.02,.09),h,s*.2,.3,-.2));
    hit.push(P(kotak(.44,.35,.4),'#e8a617',0,1.02,-.74),P(kotak(.455,.05,.415),h,0,1.2,-.74),P(kotak(.46,.02,.42),h,0,.85,-.74),P(kotak(.3,.015,.36),h,0,.835,-.72),P(kotak(.12,.04,.01),'#f6f1e4',0,1.05,-.945),P(kotak(.2,.09,.008),'#f3f3f0',0,.62,-.965,-.2),P(kotak(.2,.1,.008),'#161616',0,.62,-.961,-.2));
    hit.push(P(kotak(.14,.05,.02),'#c4180f',0,.735,-.93,-.4));for(const s of[-1,1])hit.push(P(bola(.024,10),'#e88a1c',s*.13,.9,.52),P(bola(.02,10),'#e88a1c',s*.1,.72,-.92));
    lgm.push(P(tabung(.011,.011,.62,10),z,0,1.06,.36,0,0,Math.PI/2),P(tabung(.018,.018,.55,10),'#4a4e51',0,.8,.44,-.3));
    for(const s of[-1,1])lgm.push(P(tabung(.021,.021,.36,12),z,s*.085,.47,.655,-.3),P(tabung(.028,.028,.22,12),'#6c7275',s*.085,.33,.7,-.3),P(tabung(.0045,.0045,.2,6),z,s*.275,1.17,.36,0,0,-s*.16),P(tabung(.004,.004,.1,6),z,s*.24,1.055,.42,0,s*.3,Math.PI/2),P(tabung(.012,.012,.26,8),'#8f1d14',s*.1,.47,-.62,.35),P(cincin(.021,.004,12),z,s*.1,.45,-.62,Math.PI/2+.35));
    lgm.push(P(putar([[.001,0],[.034,.01],[.05,.09],[.052,.4],[.036,.46],[.018,.47],[.001,.465]],18),'#4d5254',.155,.33,-.32,-Math.PI/2+.12),P(tabung(.054,.054,.2,16,true),'#c9ced1',.155,.36,-.56,-Math.PI/2+.12),P(tabung(.014,.014,.34,8),'#8d9497',.12,.3,-.18,Math.PI/2),P(tabung(.12,.12,.09,20),'#7d8386',-.07,.33,-.48,0,0,Math.PI/2),P(tabung(.075,.075,.1,16),'#a9afb2',-.075,.33,-.25,0,0,Math.PI/2),P(tabung(.01,.01,.26,6),'#5a5f62',-.13,.17,-.1,0,0,-.4));
    for(const s of[-1,1])lgm.push(P(tabung(.009,.009,.42,8),z,s*.14,.86,-.7,Math.PI/2-.1));
    for(const s of[-1,1])lgm.push(P(new THREE.CircleGeometry(.054,14),'#c5d3da',s*.3,1.27,.337,0,Math.PI,0,1.1,.72,1));
    _mt=[gabung(cat),gabung(hit),gabung(lgm)]}
  const g=new THREE.Group(),b=new THREE.Group();g.add(b);b.add(mesh(_mt[0],M.catMotor),mesh(_mt[1],M.licin),mesh(_mt[2],M.velg));
  const l=new THREE.Mesh(new THREE.SphereGeometry(.075,18,12),M.lampu);l.position.set(0,1.0,.545);l.scale.set(1.25,.72,.6);b.add(l);
  const rd=[.72,-.62].map(z=>{const w=roda(.29,.05,'motor');w.position.set(0,.29,z);b.add(w);return w});g.userData={badan:b,roda:rd};return g}
