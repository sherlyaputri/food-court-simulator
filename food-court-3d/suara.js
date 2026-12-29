/* Suara orang bicara dan isi percakapan.
   Suara utama: pembaca teks bahasa Indonesia bawaan browser (mis. "Google Bahasa Indonesia" di Chrome, perlu internet).
   Cadangan: gumaman yang disusun dari huruf hidup kalimatnya, dipakai kalau suara Indonesia tidak ada
   atau kalau ada orang lain yang sedang bicara. Dimuat sebelum main.js. */
const PEREMPUAN=['sari','lia','ratna'];
// nada dan kecepatan untuk pembaca teks, hz untuk gumaman
const LOGAT={pemain:[.8,1.08,135],bayu:[.88,1.12,145],rizal:[.62,1.06,112],darto:[.7,.95,118],haji:[.5,.88,98],sari:[1.22,1.08,225],lia:[1.4,1.14,250],ratna:[1.02,.98,200]};
const SAPAAN={sari:'Mbak',lia:'Kak',ratna:'Bu',bayu:'Mas',rizal:'Bang',darto:'Pak',haji:'Pak Haji',pemain:'Mas'};
const Suara=(()=>{
  const TTS=window.speechSynthesis;let suaraId=null,kini=null,gagal=0,libur=0,gumam=[];
  const cari=()=>{const L=TTS.getVoices().filter(v=>/^(id|in)([-_]|$)/i.test(v.lang));suaraId=L.find(v=>v.localService)||L[0]||null};
  if(TTS){cari();TTS.addEventListener?.('voiceschanged',cari)}
  const lisan=t=>t.replace(/Rp\s?([\d.]+)/g,(_,n)=>n.replace(/\./g,'')+' rupiah');
  const lama=t=>t.length*.1+.6;
  // [formant 1, formant 2] tiap huruf hidup
  const VOKAL={a:[780,1300],i:[300,2250],u:[340,820],e:[480,1850],o:[520,950]};
  function gumamkan(A,t,j,keras,pan,h){
    const hz=(LOGAT[j]||LOGAT.bayu)[2],cewek=PEREMPUAN.includes(j)?1.15:1,suku=t.toLowerCase().match(/[aiueo]|[,.!?]/g)||['a'];
    const o=A.createOscillator(),g=A.createGain(),m=A.createGain(),q=[0,1].map(()=>A.createBiquadFilter()),p=A.createStereoPanner?.();o.type='sawtooth';g.gain.value=0;m.gain.value=.5*keras;
    q.forEach((f,i)=>{f.type='bandpass';f.Q.value=i?9:6;o.connect(f);f.connect(g)});g.connect(m);if(p){p.pan.value=pan;m.connect(p).connect(A.destination)}else m.connect(A.destination);
    let w=A.currentTime+.03;const tanya=t.trim().endsWith('?');suku.forEach((s,i)=>{if(!VOKAL[s]){w+=.13;return}const d=.09+Math.random()*.05,akhir=i>suku.length-4;
      o.frequency.setTargetAtTime(hz*(1+(Math.random()-.5)*.22+(akhir?(tanya?.28:-.12):0)),w,.02);q.forEach((f,k)=>f.frequency.setTargetAtTime(VOKAL[s][k]*cewek,w,.015));
      g.gain.setTargetAtTime(1,w,.012);g.gain.setTargetAtTime(.05,w+d*.65,.018);w+=d});
    g.gain.setTargetAtTime(0,w,.02);o.start();o.stop(w+.15);gumam.push(o);h.sampai=performance.now()+(w-A.currentTime)*1000;
    o.onended=()=>{m.disconnect();p?.disconnect();gumam=gumam.filter(x=>x!==o);h.habis=true}}
  /* penting = percakapan dengan pemain: memotong suara lain. Hasilnya {habis} untuk menunggu giliran bicara. */
  function ucapkan(A,t,{jenis='bayu',keras=1,pan=0,penting=false}={}){
    const h={habis:false,sampai:performance.now()+lama(t)*1000,cara:'gumam'};
    if(!TTS||!suaraId||performance.now()<libur||(kini&&!penting)){gumamkan(A,t,jenis,keras*.7,pan,h);return h}
    if(kini){kini.batal=true;kini.h.habis=true;kini=null;TTS.cancel()}
    const [nada,laju]=LOGAT[jenis]||LOGAT.bayu,u=new SpeechSynthesisUtterance(lisan(t)),k={h,u,batal:false};h.cara='bicara';kini=k; // k memegang u supaya tidak dibuang browser sebelum selesai
    u.voice=suaraId;u.lang=suaraId.lang;u.pitch=nada;u.rate=laju;u.volume=keras;
    const tutup=()=>{clearTimeout(k.jaga);if(kini===k)kini=null},pindah=()=>{if(k.batal)return;k.batal=true;tutup();TTS.cancel();if(++gagal>1){libur=performance.now()+60000;gagal=0}h.cara='gumam';gumamkan(A,t,jenis,keras*.7,pan,h)};
    k.jaga=setTimeout(pindah,3500); // internet mati atau lambat
    u.onstart=()=>{if(k.batal)return;gagal=0;h.mulai?.();clearTimeout(k.jaga);h.sampai=performance.now()+lama(t)*1000;k.jaga=setTimeout(()=>{if(!k.batal){k.batal=true;h.habis=true;tutup();TTS.cancel()}},lama(t)*2500+3000)};
    u.onend=()=>{if(k.batal)return;h.habis=true;tutup()};u.onerror=pindah;
    TTS.speak(u);return h}
  // ucapan tanpa bunyi saat permainan dimulai, supaya kalimat pertama tidak terlambat
  function siap(){if(!TTS)return;cari();if(!suaraId||kini)return;const u=new SpeechSynthesisUtterance('ya');u.voice=suaraId;u.lang=suaraId.lang;u.volume=0;TTS.speak(u)}
  function diam(){if(kini){kini.batal=true;kini.h.habis=true;clearTimeout(kini.jaga);kini=null}TTS?.cancel();for(const o of gumam)try{o.stop()}catch{}}
  return{sibuk:()=>!!kini,ucapkan,diam,siap,lama,punya:()=>suaraId?.name||null}})();

/* ---------- isi percakapan ---------- */
// barang, harga buka, tawaran pembeli, harga jadi
const DAGANG={sayur:['kangkungnya','lima ribu','tiga ribu','empat ribu'],buah:['mangganya','dua puluh lima ribu','delapan belas ribu','dua puluh ribu'],bumbu:['cabainya','empat puluh ribu','tiga puluh ribu','tiga puluh lima ribu'],ikan:['ikan kembungnya','tiga puluh delapan ribu','tiga puluh ribu','tiga puluh empat ribu'],ayam:['ayamnya','empat puluh ribu','tiga puluh dua ribu','tiga puluh lima ribu'],tahu:['tempenya','enam ribu','empat ribu','lima ribu'],beras:['berasnya','dua belas ribu','sepuluh ribu','sebelas ribu'],kue:['kuenya sepuluh','dua belas ribu','delapan ribu','sepuluh ribu'],baju:['dasternya','enam puluh ribu','empat puluh ribu','lima puluh ribu'],perabot:['cobeknya','lima puluh ribu','tiga puluh lima ribu','empat puluh ribu'],kelapa:['kelapanya','dua belas ribu','sembilan ribu','sepuluh ribu'],bunga:['mawarnya','sepuluh ribu','tujuh ribu','delapan ribu'],mainan:['mainannya','dua puluh ribu','dua belas ribu','lima belas ribu']};
// 0 = pembeli, 1 = penjual
function dialogTawar(jenis,sp,sb){const [b,h,t,j]=DAGANG[jenis]||['ini','dua puluh ribu','lima belas ribu','tujuh belas ribu'],a=pilih([0,1,2]);
  return[[0,pilih([`${sp}, ${b} berapa?`,`Berapa ${b}, ${sp}?`])],[1,pilih([`${h} saja, ${sb}.`,`${h}, ${sb}. Masih bagus semua.`])],[0,pilih([`Wah, mahal. ${t}, ya?`,`Boleh kurang? ${t}, deh.`,`${t} saja, saya langganan, lho.`])],
    ...(a===0?[[1,`Belum dapat, ${sb}. ${j}, pas.`],[0,'Ya sudah, bungkus satu.'],[1,'Siap! Makasih, ya.']]:a===1?[[1,`Aduh, modalnya saja belum balik. ${j}, deh.`],[0,`Oke, ${j}. Tapi pilihkan yang bagus.`],[1,'Beres, saya pilihkan!']]:[[1,`Belum bisa, ${sb}. Paling ${j}.`],[0,'Saya keliling dulu, ya.'],[1,pilih([`Eh, ${sb}! Ya sudah, ambil!`,'Monggo, nanti balik lagi, ya.'])]])]}
const dialogPesan=(menu,sp,sb)=>[[0,pilih([`${sp}, ${menu} satu, ya.`,`Pesan ${menu} satu, ${sp}.`])],[1,pilih([`Pedas atau tidak, ${sb}?`,`Makan di sini, ${sb}?`,`Siap, ${sb}. Mau tambah apa?`])],[0,pilih(['Itu saja dulu.','Sedang saja, makan di sini.','Iya, seperti biasa.'])],[1,pilih(['Oke, ditunggu, ya!','Siap, sebentar!'])]];
const OBROLAN_MEJA=[[[0,'Sudah lama tidak ketemu, ya!'],[1,'Iya, sibuk terus. Kamu apa kabar?'],[0,'Baik. Cuma jalannya macet terus.'],[1,'Namanya juga Jakarta.']],[[0,'Enak, ya, makanannya.'],[1,'Iya, sambalnya mantap.'],[0,'Besok ke sini lagi, yuk.'],[1,'Boleh, tapi kamu yang traktir!']],[[0,'Kamu tim bubur diaduk atau tidak?'],[1,'Tidak diaduk, dong.'],[0,'Wah, kita tidak bisa berteman.'],[1,'Hahaha, lebay!']],[[0,'Harga cabai naik lagi, lho.'],[1,'Masa? Kemarin saya beli masih murah.'],[0,'Harus pintar nawar kalau di pasar.'],[1,'Betul, jangan malu-malu.']],[[0,'Habis ini mau ke mana?'],[1,'Pulang saja, naik angkot.'],[0,'Bareng, ya. Searah, kok.']]];
