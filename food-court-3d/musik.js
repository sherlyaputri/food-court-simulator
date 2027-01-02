/* Suara latar: musik siang dan malam, riuh orang, dan jalan raya. Berkas di musik/ dibuat oleh alat/buat_musik.py, tidak perlu internet.
   Dimuat bertahap setelah permainan dimulai. Dimuat sebelum main.js. */
const LATAR={}; // nama -> {mulai, panjang, d: MP3 base64}
const Latar=(()=>{
  const KERAS={siang:.3,malam:.32,riuh:.5,jalan:.3},G={},diminta=new Set();let A=null,utama=null;
  function muat(n){if(diminta.has(n))return;diminta.add(n);const s=document.createElement('script');s.src='musik/'+n+'.js';
    s.onload=async()=>{try{const {mulai,panjang,d}=LATAR[n],t=atob(d),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);delete LATAR[n];
      const o=A.createBufferSource(),g=A.createGain();o.buffer=await A.decodeAudioData(u.buffer);o.loop=true;o.loopStart=mulai;o.loopEnd=mulai+panjang;g.gain.value=0;o.connect(g).connect(utama);o.start(0,mulai);G[n]=g}catch{}};document.head.append(s)}
  const ke=(g,v,lama)=>g.gain.setTargetAtTime(v,A.currentTime,lama);
  return{
    siap(a){if(A)return;A=a;utama=A.createGain();utama.gain.value=0;utama.connect(A.destination)},
    /* dipanggil beberapa kali per detik. malam, ramai, lalin: 0..1. bicara = ada yang sedang bicara dengan pemain, musiknya dipelankan dulu. */
    atur({bisu,musik,malam,ramai,lalin,jeda,bicara}){if(!A)return;ke(utama,bisu?0:1,.15);if(bisu)return;
      const m=malam>.5,M=!musik?0:(bicara?.45:1)*(jeda?.6:1),V={siang:m?0:M,malam:m?M:0,riuh:jeda?0:ramai*(bicara?.6:1),jalan:jeda?0:lalin};
      for(const n in V){if(V[n]>0)muat(n);if(G[n])ke(G[n],V[n]*KERAS[n],n==='siang'||n==='malam'?(bicara||jeda?.3:1.2):.6)}},
    tingkat:()=>({utama:utama?.gain.value,...Object.fromEntries(Object.entries(G).map(([n,g])=>[n,+g.gain.value.toFixed(3)]))})}})();
