/* Pemutar suara orang bicara. Rekaman tiap profil ada di suara/<profil>.js (dibuat alat/rekam_suara.py), jadi tidak perlu internet.
   Dimuat bertahap setelah permainan dimulai. Kalimat yang belum ada rekamannya hanya tampil sebagai teks. Dimuat sebelum main.js. */
const REKAMAN={}; // profil -> {kalimat: audio base64}
const Suara=(()=>{
  const jadi=new Map();let aktif=[],mulaiMuat=false;
  const potong=t=>t.split('|').map(s=>s.trim()).filter(Boolean),lama=t=>t.length*.07+.5;
  function siap(){if(mulaiMuat)return;mulaiMuat=true;const L=[...PROFIL],muat=()=>{const p=L.shift();if(!p)return;const s=document.createElement('script');s.src='suara/'+p+'.js';s.onload=s.onerror=()=>setTimeout(muat,150);document.head.append(s)};muat()}
  function buka(A,p,k){const id=p+'|'+k;let b=jadi.get(id);if(!b){const s=atob(REKAMAN[p][k]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);b=A.decodeAudioData(u.buffer);if(jadi.size>150)jadi.delete(jadi.keys().next().value)}else jadi.delete(id);jadi.set(id,b);return b}
  function saluran(A,keras,pan){const g=A.createGain(),p=A.createStereoPanner?.();g.gain.value=keras;if(p){p.pan.value=pan;g.connect(p).connect(A.destination)}else g.connect(A.destination);return{g,lepas(){g.disconnect();p?.disconnect()}}}
  // kalau rekaman tokohnya belum termuat, pinjam tokoh lain yang jenis kelaminnya sama; kalau tidak ada, cukup balon teks
  const SERUPA={nenek:['ratna','sari','lia'],ratna:['sari','nenek','lia'],sari:['lia','ratna'],lia:['sari','ratna'],haji:['darto','rizal','bayu'],darto:['rizal','bayu','haji'],rizal:['darto','bayu'],bayu:['rizal','darto'],pemain:['bayu']};
  /* Hasil: {habis, sampai, cara, henti(), mulai} supaya percakapan bisa menunggu giliran. penting = bicara dengan pemain, yang lain dipelankan. */
  function ucapkan(A,t,{jenis='bayu',keras=1,pan=0,penting=false,nada=1}={}){
    const h={habis:false,sampai:performance.now()+lama(t)*1000,cara:'teks',henti(){k.L.forEach(o=>{try{o.stop()}catch{}});k.batal=true;k.tutup()}},s=saluran(A,keras,pan),
      k={h,s,L:[],batal:false,penting,tutup(){if(h.habis)return;h.habis=true;aktif=aktif.filter(x=>x!==k);s.lepas()}};
    if(penting)for(const x of aktif)if(!x.penting)x.s.g.gain.setTargetAtTime(x.s.g.gain.value*.35,A.currentTime,.08);aktif.push(k);
    const P=potong(t).map(kunciTeks),j=[jenis,...SERUPA[jenis]||[]].find(q=>REKAMAN[q]&&P.every(x=>REKAMAN[q][x]));
    if(j){h.cara='rekaman';h.sampai+=1500;
      Promise.all(P.map(x=>buka(A,j,x))).then(B=>{if(k.batal)return;let w=A.currentTime+.02;B.forEach((b,i)=>{const o=A.createBufferSource();o.buffer=b;o.playbackRate.value=nada;o.connect(s.g);o.start(w);w+=b.duration/nada+.05;k.L.push(o);if(i===B.length-1)o.onended=()=>k.tutup()});
        const d=w-A.currentTime;h.sampai=performance.now()+d*1000+400;h.mulai?.(d)}).catch(()=>k.tutup())}
    else setTimeout(()=>k.tutup(),lama(t)*1000);
    return h}
  return{ucapkan,siap,lama,sibuk:()=>aktif.length>0,penting:()=>aktif.some(k=>k.penting),diam(){for(const k of [...aktif])k.h.henti()},jumlah:()=>PROFIL.filter(p=>REKAMAN[p]).length}})();
