/* Pemutar suara orang bicara. Rekaman tiap profil ada di suara/<profil>.js (dibuat alat/rekam_suara.py), jadi tidak perlu internet.
   Dimuat bertahap setelah permainan dimulai. Kalimat yang belum ada rekamannya berbunyi gumaman. Dimuat sebelum main.js. */
const REKAMAN={}; // profil -> {kalimat: audio base64}
const Suara=(()=>{
  const HZ={pemain:135,bayu:145,rizal:112,darto:118,haji:125,sari:225,lia:250,ratna:200,nenek:205},jadi=new Map();let aktif=[],mulaiMuat=false;
  const potong=t=>t.split('|').map(s=>s.trim()).filter(Boolean),lama=t=>t.length*.07+.5;
  function siap(){if(mulaiMuat)return;mulaiMuat=true;const L=[...PROFIL],muat=()=>{const p=L.shift();if(!p)return;const s=document.createElement('script');s.src='suara/'+p+'.js';s.onload=s.onerror=()=>setTimeout(muat,150);document.head.append(s)};muat()}
  function buka(A,p,k){const id=p+'|'+k;let b=jadi.get(id);if(!b){const s=atob(REKAMAN[p][k]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);b=A.decodeAudioData(u.buffer);if(jadi.size>150)jadi.delete(jadi.keys().next().value)}else jadi.delete(id);jadi.set(id,b);return b}
  function saluran(A,keras,pan){const g=A.createGain(),p=A.createStereoPanner?.();g.gain.value=keras;if(p){p.pan.value=pan;g.connect(p).connect(A.destination)}else g.connect(A.destination);return{g,lepas(){g.disconnect();p?.disconnect()}}}
  // [formant 1, formant 2] tiap huruf hidup, untuk gumaman
  const VOKAL={a:[780,1300],i:[300,2250],u:[340,820],e:[480,1850],o:[520,950]};
  function gumam(A,t,j,k){
    const hz=HZ[j]||140,cewek=hz>180?1.15:1,suku=t.toLowerCase().match(/[aiueo]|[,.!?]/g)||['a'],o=A.createOscillator(),g=A.createGain(),q=[0,1].map(()=>A.createBiquadFilter());o.type='sawtooth';g.gain.value=0;
    q.forEach((f,i)=>{f.type='bandpass';f.Q.value=i?9:6;o.connect(f);f.connect(g)});g.connect(k.s.g);
    let w=A.currentTime+.03;const tanya=t.trim().endsWith('?');suku.forEach((s,i)=>{if(!VOKAL[s]){w+=.13;return}const d=.09+Math.random()*.05,akhir=i>suku.length-4;
      o.frequency.setTargetAtTime(hz*(1+(Math.random()-.5)*.22+(akhir?(tanya?.28:-.12):0)),w,.02);q.forEach((f,n)=>f.frequency.setTargetAtTime(VOKAL[s][n]*cewek,w,.015));
      g.gain.setTargetAtTime(.35,w,.012);g.gain.setTargetAtTime(.02,w+d*.65,.018);w+=d});
    g.gain.setTargetAtTime(0,w,.02);o.start();o.stop(w+.15);k.L.push(o);o.onended=()=>k.tutup();return w-A.currentTime}
  /* Hasil: {habis, sampai, cara, henti(), mulai} supaya percakapan bisa menunggu giliran. penting = bicara dengan pemain, yang lain dipelankan. */
  function ucapkan(A,t,{jenis='bayu',keras=1,pan=0,penting=false,nada=1}={}){
    const h={habis:false,sampai:performance.now()+lama(t)*1000,cara:'gumam',henti(){k.L.forEach(o=>{try{o.stop()}catch{}});k.batal=true;k.tutup()}},s=saluran(A,keras,pan),
      k={h,s,L:[],batal:false,penting,tutup(){if(h.habis)return;h.habis=true;aktif=aktif.filter(x=>x!==k);s.lepas()}};
    if(penting)for(const x of aktif)if(!x.penting)x.s.g.gain.setTargetAtTime(x.s.g.gain.value*.35,A.currentTime,.08);aktif.push(k);
    const P=potong(t).map(kunciTeks),R=REKAMAN[jenis];
    if(R&&P.every(x=>R[x])){h.cara='rekaman';h.sampai+=1500;
      Promise.all(P.map(x=>buka(A,jenis,x))).then(B=>{if(k.batal)return;let w=A.currentTime+.02;B.forEach((b,i)=>{const o=A.createBufferSource();o.buffer=b;o.playbackRate.value=nada;o.connect(s.g);o.start(w);w+=b.duration/nada+.05;k.L.push(o);if(i===B.length-1)o.onended=()=>k.tutup()});
        const d=w-A.currentTime;h.sampai=performance.now()+d*1000+400;h.mulai?.(d)}).catch(()=>k.tutup())}
    else h.sampai=performance.now()+gumam(A,t.replace(/\|/g,' '),jenis,k)*1000;
    return h}
  return{ucapkan,siap,lama,sibuk:()=>aktif.length>0,diam(){for(const k of [...aktif])k.h.henti()},jumlah:()=>PROFIL.filter(p=>REKAMAN[p]).length}})();
