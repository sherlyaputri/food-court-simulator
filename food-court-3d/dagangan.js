/* Semua jenis dagangan yang bisa dimiliki pemain. Menambah dagangan baru cukup menambah satu entri di sini,
   bentuk makanannya di makanan.js, ikonnya (hapus ikon.js untuk memotret ulang), lalu merekam kalimatnya.
   item = yang dimasak (m modal, j jual, t detik sampai matang), dasar = isi mangkok atau piring, top = pelengkap,
   beda = pilihan ya/tidak di kartu pesanan, dulu = dagangan yang karyawannya harus sudah ada sebelum ini bisa dibeli. */
const DAGANGAN={
  gorengan:{nama:'Gorengan dan bubur',sebut:'gorengan',merk:'JURAGAN GORENGAN',slogan:'Hangat, renyah, setiap hari',papan:['GORENGAN & BUBUR','Hangat, renyah, setiap hari'],warna:['#cf2f22','#ffc928'],badan:'#0e8a90',peta:'#cf2f22',
    h:{lapak:250000,karyawan:100000,karyawan2:200000},lapak:[20.2,-8.9,-1],g:[0,9.5,0],alat:'wajan',wadah:'Wajan',campur:.5,
    item:{tempe:{n:'Tempe',m:800,j:2000,t:8},bakwan:{n:'Bakwan',m:700,j:2000,t:10},tahu:{n:'Tahu isi',m:1000,j:2500,t:11},pisang:{n:'Pisang',m:1200,j:3000,t:12}},
    dasar:{k:'bubur',n:'Bubur',m:4000,j:10000,panci:'Panci bubur',tuang:'Tuang bubur',rawat:'Aduk panci',gosong:'Bubur gosong di dasar panci, porsinya berkurang!'},
    top:{ayam:'Ayam',cakwe:'Cakwe',kacang:'Kacang',kerupuk:'Kerupuk',seledri:'Seledri',sambal:'Sambal'},
    beda:{tombol:'Aduk',ya:'Diaduk',tidak:'Jangan diaduk'},protes:['Tolong diaduk, ya.','Yah, kok diaduk?'],
    pesan:['bubur satu, jangan diaduk, ya.','bubur satu, diaduk, ya.'],staf:[['lia','Putri'],['bayu','Dimas']]},
  bakso:{nama:'Bakso',sebut:'bakso',dulu:'gorengan',merk:'BAKSO JURAGAN',slogan:'Urat, telur, kuah ngebul',papan:['BAKSO JURAGAN','Kuahnya masih ngebul'],warna:['#1f6f43','#ffe9a8'],badan:'#e8e2d2',peta:'#1f8a4f',
    h:{gerobak:300000,lapak:400000,karyawan:150000,karyawan2:250000},lapak:[-20.2,-8.9,1],g:[-7,9.8,0],alat:'panci',wadah:'Panci rebus',campur:.92,kuah:'#b98a52',mentah:[1.35,.98,.95],
    item:{halus:{n:'Bakso halus',m:1000,j:2500,t:8},urat:{n:'Bakso urat',m:1800,j:4000,t:11},telurb:{n:'Bakso telur',m:2500,j:5500,t:13},tahub:{n:'Tahu bakso',m:1200,j:3000,t:9}},
    dasar:{k:'kuahb',n:'Mi dan kuah bakso',m:2500,j:7000,panci:'Kuah bakso',tuang:'Isi mangkok',rawat:'Aduk kuah',gosong:'Kuahnya kelamaan mendidih, porsinya berkurang!'},
    top:{bihun:'Bihun',sawi:'Sawi',bawang:'Bawang goreng',kecap:'Kecap',seledri:'Seledri',sambal:'Sambal'},
    beda:{tombol:'Pisah kuah',ya:'Kuah dipisah',tidak:'Kuah dicampur'},protes:['Kuahnya tolong dipisah, ya.','Yah, kuahnya kok dipisah?'],
    pesan:['bakso satu, kuahnya dicampur, ya.','bakso satu, kuahnya dipisah, ya.'],staf:[['darto','Pak Slamet'],['sari','Mbak Wati']]},
  // ganda = satu kuah untuk dua menu: tombol pertama mengisi menu biasa, tombol kedua menu lainnya (aduk:true pada pesanan). Kunci 'mie' dipertahankan supaya simpanan lama tetap terbaca.
  mie:{nama:'Jjampong dan sundubu',sebut:'jjampong',dulu:'bakso',merk:'KEDAI KOREA JURAGAN',slogan:'Jjampong dan sundubu, pedas mengepul',papan:['JJAMPONG & SUNDUBU','Kuah merah, pedas mengepul'],warna:['#1d3f8f','#ffffff'],badan:'#b3281f',peta:'#2f5fd0',
    h:{gerobak:500000,lapak:600000,karyawan:200000,karyawan2:300000},lapak:[20.2,9.7,-1],g:[7,9.8,0],alat:'panci',wadah:'Panci rebus',campur:.94,kuah:'#a82407',mentah:[1.25,1.15,1.1],ganda:'sundubu',
    item:{mandu:{n:'Mandu',m:1500,j:4000,t:9},odeng:{n:'Odeng',m:1700,j:4500,t:8},topoki:{n:'Topokki',m:2000,j:5000,t:11},udang:{n:'Udang',m:2600,j:6000,t:12}},
    dasar:{k:'kuahk',n:'Kuah pedas dan isinya',m:5500,j:15000,panci:'Kuah pedas',tuang:'Isi jjampong',rawat:'Aduk kuah',gosong:'Kuahnya kelamaan mendidih, porsinya berkurang!'},
    top:{kimchi:'Kimchi',cumi:'Cumi',kerang:'Kerang',telurk:'Telur',daunb:'Daun bawang',nori:'Nori'},
    beda:{tombol:'Isi sundubu',ya:'Sundubu',tidak:'Jjampong'},protes:['Saya pesan sundubu, lho.','Yah, saya pesan jjampong.'],
    pesan:['jjampong satu, ya.','sundubu satu, ya.'],staf:[['rizal','Bang Ujang'],['lia','Kak Rini']]},
  sate:{nama:'Sate',sebut:'sate',dulu:'mie',merk:'SATE JURAGAN',slogan:'Dibakar dadakan di atas arang',papan:['SATE JURAGAN','Dibakar dadakan'],warna:['#5a1f16','#ffd86a'],badan:'#8a5a34',peta:'#7a3b1a',
    h:{gerobak:750000,lapak:850000,karyawan:250000,karyawan2:400000},lapak:[-20.2,9.7,1],g:[12.6,9.6,0],alat:'arang',wadah:'Panggangan',campur:.85,kuah:'#6a3a1a',mentah:[1.5,1.15,1.15],
    item:{sayam:{n:'Sate ayam',m:1500,j:3500,t:9},skambing:{n:'Sate kambing',m:2800,j:6000,t:13},skulit:{n:'Sate kulit',m:1100,j:3000,t:10},stelur:{n:'Sate telur puyuh',m:1500,j:3500,t:8}},
    dasar:{k:'lontong',n:'Lontong',m:3000,j:8000,panci:'Lontong',tuang:'Isi piring',rawat:'Kipas arang',gosong:'Baranya sempat padam, sebagian lontong jadi dingin dan terbuang!'},
    top:{saus:'Bumbu kacang',jeruk:'Jeruk limau',bawang:'Bawang goreng',kerupuk:'Kerupuk',acar:'Acar',sambal:'Sambal'},
    beda:{tombol:'Pisah bumbu',ya:'Bumbu dipisah',tidak:'Bumbu disiram'},protes:['Bumbunya tolong dipisah, ya.','Yah, bumbunya kok dipisah?'],
    pesan:['lontong satu, bumbunya disiram, ya.','lontong satu, bumbunya dipisah, ya.'],staf:[['bayu','Cak Mamat'],['ratna','Bu Imas']]}};
/* Tempat tiap lapak. ke(X,Z) mengubah posisi di lapak (X ke samping, Z ke arah pembeli) menjadi posisi dunia. */
for(const k in DAGANGAN){const d=DAGANGAN[k],[x,z,s]=d.lapak;d.lp={x,z,yaw:s*Math.PI/2,ke:(X,Z)=>[x+s*Z,z-s*X]};
  d.lp.kotak=(X0,X1,Z0,Z1,h=9)=>{const [a,b]=d.lp.ke(X0,Z0),[c,e]=d.lp.ke(X1,Z1);return{x0:Math.min(a,c),x1:Math.max(a,c),z0:Math.min(b,e),z1:Math.max(b,e),h}}}
