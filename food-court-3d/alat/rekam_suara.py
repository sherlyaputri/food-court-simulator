"""Merekam semua kalimat tokoh jadi suara/<profil>.js memakai Supertonic 3 (lokal, CPU).

1. Buka permainan di browser, lalu di Console: copy(JSON.stringify(daftarRekaman()))  -> simpan sebagai rekaman.json
2. pip install supertonic scipy
3. python alat/rekam_suara.py rekaman.json suara folder_singgahan [profil ...]
Potongan yang sudah ada di folder singgahan tidak direkam ulang.
"""
import base64, hashlib, io, json, os, re, sys, time
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly

# suara, tempo, nada (pengali), usia 0..1 (getar, desah, redup)
PROFIL = {
    'pemain': ('M3', .97, 1.00, 0), 'bayu': ('M1', 1.0, 1.03, 0), 'rizal': ('M5', 1.08, 1.00, 0), 'darto': ('M4', 1.0, .97, 0),
    'haji': ('M2', .86, 1.06, 1), 'sari': ('F1', .92, 1.00, 0), 'lia': ('F2', .85, 1.03, 0), 'ratna': ('F3', 1.02, .97, 0), 'nenek': ('F5', .86, 1.02, 1)}
SR = 24000
# kata yang salah dibaca mesin suara: ditulis ulang hanya saat direkam ('sate' terbaca satu suku kata, 'set')
EJA = {r'\bsate\b': 'saté', r'\bSate\b': 'Saté', r'\bjjampong\b': 'jampong', r'\btopokki\b': 'topoki', r'\bkimchi\b': 'kimci', r'\bodeng\b': 'odéng'}
VERSI_USIA = 2  # naikkan kalau usiakan() diubah, supaya rekaman kakek dan nenek dibuat ulang


def usiakan(x, u, benih):
    """Suara sepuh: nada bergetar tipis dan frekuensi tinggi sedikit meredup. Jangan ditebalkan: getar yang kuat terdengar putus-putus."""
    if u < .5:
        return x
    r = np.random.default_rng(benih); n = len(x); t = np.arange(n) / SR
    goyang = np.interp(t, np.arange(0, t[-1] + .3, .12), r.normal(0, 1, len(np.arange(0, t[-1] + .3, .12))))
    fase = 2 * np.pi * np.cumsum(5.2 + .5 * goyang) / SR
    x = np.interp(np.arange(n) + (.009 / (2 * np.pi * 5.2)) * SR * np.sin(fase), np.arange(n), x)  # nada +-0,9%
    x = x * (1 - .06 * (.5 + .5 * np.sin(fase + 1.1)))
    amplop = sosfilt(butter(2, 18, output='sos', fs=SR), np.abs(x))
    desah = sosfilt(butter(2, [1200, 5200], 'band', output='sos', fs=SR), r.normal(0, 1, n)) * np.clip(amplop, 0, None) * .05
    redup = sosfilt(butter(1, 3600, output='sos', fs=SR), x)
    return .65 * x + .35 * redup + desah


def rapikan(x, sr, nada, usia, benih):
    x = np.asarray(x, np.float64).squeeze()
    # nada diubah lewat laju cuplik; temponya sudah dikompensasi saat sintesis
    x = resample_poly(x, *__import__('fractions').Fraction(SR / (sr * nada)).limit_denominator(400).as_integer_ratio())
    a = np.convolve(np.abs(x), np.ones(240) / 240, 'same'); k = np.flatnonzero(a > max(.012, a.max() * .04))
    if len(k) == 0:
        return None
    x = usiakan(x[max(0, k[0] - 480):k[-1] + 1200], usia, benih)
    kuat = np.abs(x) > np.abs(x).max() * .08; x = x * (.11 / np.sqrt((x[kuat] ** 2).mean()))
    x = np.tanh(x * 1.05) / 1.05; f = 200; x[:f] *= np.linspace(0, 1, f); x[-f * 3:] *= np.linspace(1, 0, f * 3)
    return x


def main():
    daftar = json.load(open(sys.argv[1], encoding='utf8')); keluar, singgah = sys.argv[2:4]; pilih = sys.argv[4:] or list(PROFIL)
    from supertonic import TTS
    tts = TTS(auto_download=True); sr = getattr(tts, 'sample_rate', 44100)
    os.makedirs(keluar, exist_ok=True); os.makedirs(singgah, exist_ok=True)
    for p in pilih:
        suara, tempo, nada, usia = PROFIL[p]; gaya = tts.get_voice_style(voice_name=suara); hasil = {}; detik = 0; baru = 0; t0 = time.time()
        for teks in daftar[p]:
            ucap = teks
            for a, b in EJA.items():
                ucap = re.sub(a, b, ucap)
            f = os.path.join(singgah, hashlib.md5(repr((p, PROFIL[p], ucap) + ((VERSI_USIA,) if PROFIL[p][3] >= .5 else ())).encode()).hexdigest() + '.ogg')
            if not os.path.exists(f):
                kata = ucap[0].upper() + ucap[1:]
                w, _ = tts.synthesize(kata, voice_style=gaya, lang='id', speed=tempo / nada)
                x = rapikan(w, sr, nada, usia, len(teks))
                if x is None:
                    print('KOSONG', p, teks); continue
                sf.write(f, x, SR, format='OGG', subtype='OPUS', compression_level=.92); baru += 1
            detik += sf.info(f).duration; hasil[teks.strip().lower()] = base64.b64encode(open(f, 'rb').read()).decode()
        with open(os.path.join(keluar, p + '.js'), 'w', encoding='utf8', newline='\n') as o:
            o.write('REKAMAN.' + p + '=' + json.dumps(hasil, ensure_ascii=False, separators=(',', ':')) + ';\n')
        print(f'{p}: {len(hasil)} kalimat, {detik:.0f} dtk audio, {baru} baru dalam {time.time() - t0:.0f} dtk, {os.path.getsize(os.path.join(keluar, p + ".js")) / 1e6:.2f} MB', flush=True)


if __name__ == '__main__':
    main()
