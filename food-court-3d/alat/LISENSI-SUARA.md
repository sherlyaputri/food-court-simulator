# Suara tokoh

Semua rekaman di folder `suara/` dibuat dengan AI (text-to-speech), bukan suara orang sungguhan.

- Model: Supertonic 3 oleh Supertone Inc., https://huggingface.co/Supertone/supertonic-3
- Lisensi model: BigScience Open RAIL-M (ada batasan penggunaan, lihat berkas LICENSE di halaman model)
- Diolah oleh `alat/rekam_suara.py`: nada dan tempo per tokoh, serta efek usia untuk kakek dan nenek

Kalimatnya ada di `naskah.js`. Setelah mengubahnya, rekam ulang dengan langkah di awal `alat/rekam_suara.py`.
