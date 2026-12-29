/* Semua kalimat yang diucapkan tokoh. Dipakai oleh permainan dan oleh alat/rekam_suara.py yang merekamnya.
   Tanda | memisahkan potongan rekaman: "Permisi, Pak,|tahu tempenya berapa?" diputar dari dua rekaman, jadi satu potongan bisa dipakai berulang.
   Kalau mengubah atau menambah kalimat di sini, rekam ulang (lihat alat/LISENSI-SUARA.md); yang belum direkam hanya tampil sebagai teks. */
const SAPAAN={sari:'Mbak',lia:'Kak',ratna:'Bu',nenek:'Nek',bayu:'Mas',rizal:'Bang',darto:'Pak',haji:'Mbah',pemain:'Mas'};
const ANGKA=['nol','satu','dua','tiga','empat','lima','enam','tujuh','delapan','sembilan','sepuluh','sebelas'];
const terbilang=n=>n<12?ANGKA[n]:n<20?ANGKA[n-10]+' belas':ANGKA[n/10|0]+' puluh'+(n%10?' '+ANGKA[n%10]:'');
// harga yang ada rekamannya, dalam ribuan
const HARGA=[...Array.from({length:20},(_,i)=>i+1),22,25,28,30,32,35,38,40,45,50,55,60];
const bulatHarga=v=>HARGA.reduce((a,b)=>Math.abs(b-v)<Math.abs(a-v)?b:a);
const sebutHarga=n=>terbilang(n)+' ribu.',tawarHarga=n=>terbilang(n)+' ribu, ya?';
/* Dagangan lapak pasar: b = sebutan saat ditanya, n = nama barang, h = harga buka (ribuan), lalu hasilnya kalau dibeli.
   Bahan gorengan di pasar lebih mahal daripada Toko Sembako kalau tidak ditawar, lebih murah kalau pintar menawar. */
const DAGANG={
  tahu:{b:'tahu tempenya',n:'Tahu dan tempe',h:9,stok:{tempe:5,tahu:3}},sayur:{b:'sayurnya',n:'Sayur bakwan',h:5,stok:{bakwan:5}},
  kelapa:{b:'pisangnya',n:'Pisang kepok',h:8,stok:{pisang:5}},beras:{b:'berasnya',n:'Beras bubur',h:25,stok:{bubur:5}},
  ayam:{b:'ayamnya',n:'Ayam kampung',h:20,stok:{bubur:4}},ikan:{b:'ikannya',n:'Ikan segar',h:22,stok:{bubur:4}},bumbu:{b:'cabainya',n:'Cabai dan bumbu',h:7,stok:{tahu:5}},
  buah:{b:'mangganya',n:'Mangga',h:15,energi:45},kue:{b:'kuenya',n:'Jajan pasar',h:10,energi:35},
  baju:{b:'bajunya',n:'Baju batik',h:40,rep:.15},perabot:{b:'cobeknya',n:'Cobek batu',h:35,rep:.12},bunga:{b:'bunganya',n:'Bunga hias gerobak',h:10,rep:.05},
  mainan:{b:'mainannya',n:'Mainan untuk anak pembeli',h:15,rep:.06},sandal:{b:'sandalnya',n:'Sandal baru',h:15,rep:.06}};
const MENU_KIOS=['soto ayam','ayam geprek','mie ayam','nasi rendang','es teh','kopi susu'];
const NASKAH={
  // tawar-menawar
  mahal:['Wah, mahal.','Boleh kurang?','Saya langganan, lho.'],bagus:['Masih bagus semua.','Baru datang, lho.','Silakan dipilih.'],
  belum:['Belum dapat.','Aduh, modalnya saja belum balik.','Tambah sedikit lagi, ya.'],nekat:['Waduh, jauh amat!','Yang benar saja!'],pas:['Itu sudah paling murah.','Sudah harga pas, ya.'],
  setuju:['Ya sudah, ambil!','Boleh, deh. Buat pelanggan baru.','Oke, penglaris!'],bungkus:['Oke, bungkus, ya.','Ya sudah, saya ambil.'],laku:['Siap! Makasih, ya.','Beres, saya pilihkan yang bagus!'],
  pergi:['Saya keliling dulu, ya.','Lain kali saja, ya.'],panggil:['Eh, jangan pergi dulu!'],balik:['Monggo, nanti balik lagi, ya.'],lihat:['Monggo, dipilih-pilih dulu.'],
  // kios dan gerobak
  tanya:['Pedas atau tidak?','Makan di sini?','Mau tambah apa?'],jawab:['Itu saja dulu.','Sedang saja, makan di sini.','Iya, seperti biasa.'],tunggu:['Oke, ditunggu, ya!','Siap, sebentar!'],
  selamat:['Selamat makan!','Silakan, masih panas.','Makasih, laris manis!'],puas:['Makasih, Mas!','Mantap!','Wah, masih hangat.','Besok saya ke sini lagi.'],
lama:['Kelamaan, ah.'],marah:['Woi, hati-hati!','Astaga, pelan-pelan!','Ini tempat orang jalan!'],
  kaki:{bakso:['Ini baksonya, sambalnya di situ.','Awas, kuahnya panas!'],sate:['Sepuluh tusuk, bumbu kacangnya banyak!','Monggo, masih panas dari arang.'],nasgor:['Nasi gorengnya, telurnya setengah matang.','Pakai kerupuk, ya!'],es:['Es cendolnya, seger!','Gula arennya asli, lho.']},
  // karyawan dan kurir pemain
  staf:{mulai:['Siap, Bos! Saya mulai kerja hari ini.'],habis:['Bahannya habis, Bos.'],antar:['Siap, saya antar sekarang!'],sampai:['Beres, pesanannya sudah sampai.'],belanja:['Saya belanja bahan dulu, ya.'],isi:['Bahannya sudah saya isi, Bos.'],kurang:['Uangnya kurang buat belanja, Bos.']},
  // kendaraan
  angkotNaik:['Ayo, masih kosong satu!','Geser dikit ya, tiga lima!','Lebak Bulus, Lebak Bulus! Langsung berangkat.'],angkotTurun:['Makasih! Hati-hati turunnya.','Pas ya, ongkosnya. Hati-hati!'],
  becakNaik:['Siap, pegangan ya!','Berangkat!','Santai saja, saya hafal jalannya.'],becakSampai:['Sampai! Saya tunggu sebentar, ya.','Nah, sampai. Hati-hati di jalan!'],becakTurun:['Lho, turun di sini? Ya sudah.'],
  stop:['Angkot!'],kiri:['Kiri, Bang!','Kiri depan ya, Bang!'],
  obrol:['Food court ini makin ramai, ya.','Gorengannya masih hangat, Mas?','Bubur itu enaknya nggak diaduk.','Tim bubur diaduk, garis keras!','Cuaca lagi enak buat jalan.','Saya nunggu teman, telat terus.','Kerupuknya jangan pelit, ya.','Katanya lampu gerobak bikin pembeli makin banyak.','Hati-hati kalau naik motor di sini.','Tahu isi sama cabai rawit, mantap.','Habis dari pasar, mampir makan dulu.','Di pasar seberang sayurnya segar-segar.','Tadi nawar cabai dapat murah, lumayan!','Tunggu lampunya hijau dulu baru nyebrang, ya.'],
  sepuh:['Pelan-pelan saja, lutut saya sudah tua.','Dulu di sini masih sawah semua, lho.','Cucu saya paling suka gorengan.','Jangan lupa makan, ya, Nak.'], // khusus kakek dan nenek
  meja:[[[0,'Sudah lama tidak ketemu, ya!'],[1,'Iya, sibuk terus. Apa kabar?'],[0,'Baik. Cuma jalannya macet terus.'],[1,'Namanya juga Jakarta.']],[[0,'Enak, ya, makanannya.'],[1,'Iya, sambalnya mantap.'],[0,'Besok ke sini lagi, yuk.'],[1,'Boleh, tapi traktir, ya!']],[[0,'Tim bubur diaduk atau tidak?'],[1,'Tidak diaduk, dong.'],[0,'Wah, kita tidak bisa berteman.'],[1,'Hahaha, ada-ada saja!']],[[0,'Harga cabai naik lagi, lho.'],[1,'Masa? Kemarin masih murah.'],[0,'Harus pintar nawar kalau di pasar.'],[1,'Betul, jangan malu-malu.']],[[0,'Habis ini mau ke mana?'],[1,'Pulang saja, naik angkot.'],[0,'Bareng, ya. Searah, kok.']]]};
// sapaan selalu satu frasa utuh: satu suku kata seperti "Pak" yang direkam sendirian terdengar terpotong
const permisi=s=>`Permisi, ${s},`,halo=s=>pilih([`Halo, ${s}!`,`Apa kabar, ${s}?`,permisi(s)]);
const TOPPING_SEBUT=[...new Set(Object.values(DAGANGAN).flatMap(d=>Object.values(d.top)))].map(t=>t.toLowerCase()),GORENG_SEBUT=Object.values(DAGANGAN.gorengan.item).map(g=>g.n.toLowerCase()),LAIN_SEBUT=Object.values(DAGANGAN).slice(1);
/* Pesanan pembeli: p.g = item dan jumlahnya, p.b = mangkok, p.d = jenis dagangan */
function kataPesanan(p){const d=DAGANGAN[p.d||'gorengan'],it=Object.entries(p.g).map(([k,q])=>`${d.item[k].n.toLowerCase()} ${ANGKA[q]},`),b=p.b?[d.pesan[p.b.aduk?1:0]]:[];
  return d.id==='gorengan'?[...it,...b].join('|sama '):[...b,...it.map(t=>'tambah '+t)].join('|')}

/* 0 = pembeli, 1 = penjual */
function dialogTawar(jenis,sp){const d=DAGANG[jenis]||DAGANG.sayur,t=bulatHarga(d.h*.6),j=bulatHarga(d.h*.8),N=NASKAH,a=pilih([0,0,1,2]);
  return[[0,`${permisi(sp)}|${d.b} berapa?`],[1,`${sebutHarga(d.h)}|${pilih(N.bagus)}`],[0,`${pilih(N.mahal)}|${tawarHarga(t)}`],
    ...(a===0?[[1,`${pilih(N.belum)}|${sebutHarga(j)}|${pilih(N.pas)}`],[0,pilih(N.bungkus)],[1,pilih(N.laku)]]:a===1?[[1,pilih(N.setuju)],[0,pilih(N.bungkus)],[1,pilih(N.laku)]]:[[1,`${pilih(N.belum)}|${sebutHarga(j)}`],[0,pilih(N.pergi)],[1,Math.random()<.5?`${N.panggil[0]}|${pilih(N.setuju)}`:N.balik[0]]])]}
const dialogPesan=(menu,sp)=>[[0,`${permisi(sp)}|${menu} satu, ya.`],[1,pilih(NASKAH.tanya)],[0,pilih(NASKAH.jawab)],[1,pilih(NASKAH.tunggu)]];

const TUGAS_STAF={lia:['mulai','habis'],bayu:['mulai','habis'],sari:['mulai','habis'],ratna:['mulai','habis'],rizal:['mulai','habis','antar','sampai'],darto:['mulai','habis','belanja','isi','kurang']};
const PROFIL=['pemain','bayu','rizal','darto','haji','sari','lia','ratna','nenek'],PRIA=['bayu','rizal','darto','haji'],kunciTeks=t=>t.trim().toLowerCase();
/* Daftar rekaman tiap profil suara. LAPAK dkk. berasal dari pasar.js. */
function daftarRekaman(){const N=NASKAH,H={},beli=[...Object.values(DAGANG).map(d=>d.b+' berapa?'),...HARGA.map(tawarHarga),...N.mahal,...N.bungkus,...N.pergi,...MENU_KIOS.map(m=>m+' satu, ya.')],sebut=[...new Set(Object.values(SAPAAN))],panggil=sebut.map(permisi);
  for(const p of PROFIL){const L=[...panggil,...beli];
    if(p==='pemain')L.push(...sebut.flatMap(s=>[`Halo, ${s}!`,`Apa kabar, ${s}?`]),...N.stop,...N.kiri);
    else{for(const k of['bagus','belum','nekat','pas','setuju','laku','panggil','balik','lihat','tanya','jawab','tunggu','selamat','puas','lama','marah','obrol'])L.push(...N[k]);L.push(...HARGA.map(sebutHarga),...N.meja.flat().map(b=>b[1]));
      for(const g of GORENG_SEBUT)for(const q of[1,2,3])L.push(`${g} ${ANGKA[q]},`,`sama ${g} ${ANGKA[q]},`);for(const a of['','sama '])L.push(...DAGANGAN.gorengan.pesan.map(t=>a+t));
      for(const d of LAIN_SEBUT){L.push(...d.pesan);for(const k in d.item)for(const q of[1,2,3])L.push(`tambah ${d.item[k].n.toLowerCase()} ${ANGKA[q]},`)}for(const k in DAGANGAN)L.push(...DAGANGAN[k].protes);for(const t of TOPPING_SEBUT)L.push('Kurang '+t+'.','Saya tidak pesan '+t+'.');
      for(const j in JENIS_LAPAK)L.push(...JENIS_LAPAK[j].teriak);for(const q of[...PELAKU,...MANGKAL])if(q.jenis===p||(q.jenis==='ratna'&&p==='nenek'))L.push(...q.teriak);
      if(PRIA.includes(p)&&p!=='haji')L.push(...Object.values(N.kaki).flat(),...N.angkotNaik,...N.angkotTurun,...N.becakNaik,...N.becakSampai,...N.becakTurun);
      if(p==='haji'||p==='nenek')L.push(...N.sepuh);for(const k of TUGAS_STAF[p]||[])L.push(...N.staf[k])}
    H[p]=[...new Map(L.map(t=>[kunciTeks(t),t])).values()]}
  return H}
