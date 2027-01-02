"""Membuat suara latar: dua lagu (siang, malam), riuh orang, dan jalan raya. Hasilnya musik/<nama>.js.
Semua nada disusun dan disintesis di sini, jadi tidak ada lagu orang lain yang dipakai. Riuh orang dirakit dari
rekaman tokoh di suara/. Jalankan: python alat/buat_musik.py  (perlu numpy, scipy, soundfile)"""
import base64, io, json, pathlib, re, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, lfilter, resample_poly, sosfilt
SR = 44100; AKAR = pathlib.Path(__file__).resolve().parent.parent; rng = np.random.default_rng(7)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def saring(x, tipe, f, orde=2): return sosfilt(butter(orde, f, tipe, fs=SR, output='sos'), x)

_simpan = {}
def petik(m, lama, terang=.5):
    """senar gitar/ukulele (Karplus-Strong)"""
    k = (m, lama, terang)
    if k not in _simpan:
        p = SR / hz(m); n = int(p) - 1; c = p - 1 - n; g = 10 ** (-3 / (hz(m) * (1.1 + 30 / m)))
        h = g * np.convolve([1 - c, c], [.25 * (1 - terang), 1 - .5 * (1 - terang), .25 * (1 - terang)])
        a = np.zeros(n + 5); a[0] = 1; a[n:n + 4] -= h
        x = np.zeros(int(lama * SR)); b = rng.uniform(-1, 1, int(p)); b = np.convolve(np.r_[b, b, b], np.ones(7) / 7, 'same')[len(b):2 * len(b)]; x[:len(b)] = b - b.mean()
        y = lfilter([1], a, x); y *= np.minimum(1, np.arange(len(y))[::-1] / (.06 * SR)); _simpan[k] = y / np.abs(y).max()
    return _simpan[k]
def kayu(m, lama=1.1):
    """marimba lembut"""
    t = np.arange(int(lama * SR)) / SR; f = hz(m)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t * 4.5) + .22 * np.sin(2 * np.pi * 3.93 * f * t) * np.exp(-t * 16) + .05 * np.sin(2 * np.pi * 9.2 * f * t) * np.exp(-t * 45)) * np.minimum(1, t / .003)
def bas(m, lama):
    t = np.arange(int(lama * SR)) / SR; f = hz(m)
    return (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t) + .1 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 1.6) * np.minimum(1, t / .008) * np.minimum(1, (lama - t) / .06)
def bantal(m, lama):
    t = np.arange(int(lama * SR)) / SR; f = hz(m)
    return sum(np.sin(2 * np.pi * f * (1 + d) * t + i) / (1 + i % 2) for i, d in enumerate([-.0018, .0018, .0006])) * np.minimum(1, t / 1.1) * np.minimum(1, (lama - t) / 1.1)
def kocok(lama=.07): x = saring(rng.normal(0, 1, int(lama * SR)), 'highpass', 6000); return x * np.hanning(len(x)) * .5
def tepuk():
    t = np.arange(int(.22 * SR)) / SR; return np.sin(2 * np.pi * (95 * t + 2.2 * (1 - np.exp(-t * 35)))) * np.exp(-t * 20) * np.minimum(1, t / .002)

class Pita:
    """kanvas suara melingkar: ekor nada di ujung menyambung ke awal, jadi ulangannya tidak terputus"""
    def __init__(s, detik): s.n = int(round(detik * SR)); s.x = np.zeros((2, s.n))
    def taruh(s, t, y, keras, pan=0):
        i = (int(t * SR) + np.arange(len(y))) % s.n; a = (pan + 1) * np.pi / 4
        np.add.at(s.x[0], i, y * keras * np.cos(a)); np.add.at(s.x[1], i, y * keras * np.sin(a))
    def gema(s, lama, kadar):
        t = np.arange(int(lama * SR)) / SR
        for k in (0, 1):
            h = saring(rng.normal(0, 1, len(t)) * 10 ** (-3 * t / lama), 'lowpass', 3800); h /= np.sqrt((h ** 2).sum())
            s.x[k] += kadar * np.fft.irfft(np.fft.rfft(s.x[k]) * np.fft.rfft(h, s.n), s.n)
    def simpan(s, nama, rms, kbps_mutu, mono=False):
        x = s.x.mean(0, keepdims=True) if mono else s.x; x = x * (10 ** (rms / 20) / np.sqrt((x ** 2).mean())); puncak = np.abs(x).max()
        if puncak > .9: x = np.tanh(x / puncak * 1.3) / np.tanh(1.3) * .9
        tepi = int(.25 * SR); y = np.concatenate([x[:, -tepi:], x, x[:, :tepi]], 1)   # MP3 menambah jeda di tepi; bagian lebih ini menutupinya
        b = io.BytesIO(); sf.write(b, y.T, SR, format='MP3', subtype='MPEG_LAYER_III', compression_level=kbps_mutu, bitrate_mode='CONSTANT')
        (AKAR / 'musik').mkdir(exist_ok=True); (AKAR / 'musik' / f'{nama}.js').write_text(f"LATAR.{nama}={json.dumps({'mulai': .25, 'panjang': s.n / SR, 'd': base64.b64encode(b.getvalue()).decode()}, separators=(',', ':'))};\n", encoding='utf-8')
        print(nama, f'{s.n / SR:.1f} dtk', f'{len(b.getvalue()) // 1024} KB', f'puncak {np.abs(x).max():.2f}')
        if len(sys.argv) > 1: sf.write(pathlib.Path(sys.argv[1]) / f'{nama}.wav', x.T, SR)

goyang = lambda s=.008: rng.normal(0, s)
AKOR = {'C6': (36, [60, 64, 67, 69]), 'Am7': (45, [60, 64, 67, 69]), 'Dm7': (38, [60, 62, 65, 69]), 'G7': (43, [59, 62, 65, 67]), 'F6': (41, [60, 62, 65, 69]), 'Em7': (40, [59, 62, 64, 67]),
        'D7': (38, [60, 62, 66, 69]), 'E7': (40, [59, 62, 64, 68]), 'CM7': (36, [59, 64, 67, 71]), 'FM7': (41, [60, 64, 65, 69]), 'FM9': (41, [60, 64, 67, 69])}

def siang():
    q = 60 / 104; B = 4 * q   # santai dan riang: cak-cuk ukulele, bas, marimba
    A = ['C6', 'Am7', 'Dm7', 'G7', 'C6', 'E7', 'Am7', 'G7']; A2 = ['C6', 'Am7', 'Dm7', 'G7', 'F6', 'G7', 'C6', 'C6']; T = ['F6', 'Em7', 'Dm7', 'C6', 'F6', 'Em7', 'D7', 'G7']
    bar = A + A2 + T; p = Pita(len(bar) * B)
    # (ketukan, nada) per ruas
    m1 = [[(0, 76), (1, 79), (1.5, 81), (2.5, 79)], [(0, 76), (1, 72), (2, 74), (2.5, 76)], [(.5, 77), (1, 76), (2, 74), (3, 69)], [(0, 71), (1.5, 74), (2.5, 79)],
          [(0, 76), (1, 79), (1.5, 81), (2.5, 84)], [(0, 83), (1, 80), (2, 76)], [(.5, 81), (1, 79), (2, 76), (3, 72)], [(0, 74), (1.5, 71), (2.5, 67)]]
    m2 = m1[:4] + [[(0, 81), (1, 77), (1.5, 81), (2.5, 84)], [(0, 83), (1, 79), (2, 74), (3, 77)], [(0, 76), (1.5, 74), (2, 72)], []]
    m3 = [[(0, 81), (.5, 84), (1.5, 81), (3, 77)], [(0, 79), (1.5, 76), (2.5, 71)], [(0, 77), (.5, 81), (1.5, 77), (3, 74)], [(0, 76), (1.5, 72), (2.5, 67)],
          [(0, 81), (.5, 84), (1.5, 81), (3, 84)], [(0, 83), (1.5, 79), (2.5, 76)], [(0, 78), (1, 81), (2, 84), (3, 81)], [(0, 79), (1, 77), (2, 74), (3, 71)]]
    for i, (a, m) in enumerate(zip(bar, m1 + m2 + m3)):
        t = i * B; d, N = AKOR[a]
        for k, n in ((0, d), (1.5, d + 7), (2, d + 7 if d < 43 else d - 5), (3.5, d)): p.taruh(t + k * q, bas(n, q * 1.3), .15 if k in (0, 2) else .08)
        for k, v in ((.5, .8), (1, .45), (1.5, .9), (2.5, .8), (3, .4), (3.5, .9)):
            for j, n in enumerate(N if k % 1 else N[::-1]): p.taruh(t + k * q + j * .011 + goyang(.004), petik(n + 12, .55, .55), .085 * v, .35)
        for j, k in enumerate((0, 1, 2, 3)): p.taruh(t + k * q + goyang(.004), petik(N[(j * 2 + i) % 4], 1.6, .35), .13, -.4)
        for k, n in m: p.taruh(t + k * q + goyang(), kayu(n), .2 * rng.uniform(.85, 1.05), .08)
        for k in range(8): p.taruh(t + k * q / 2 + goyang(.003), kocok(), .05 if k % 2 else .028, -.25)
        for k in (0, 2.5): p.taruh(t + k * q, tepuk(), .1)
    p.gema(1.1, .16); p.simpan('siang', -20, .72)

def malam():
    q = 60 / 76; B = 4 * q   # tenang: petikan gitar, bantalan lembut, melodi jarang
    bar = ['FM7', 'Em7', 'Dm7', 'CM7', 'FM7', 'G7', 'Am7', 'Am7', 'FM9', 'Em7', 'Dm7', 'CM7', 'Dm7', 'G7', 'CM7', 'CM7']; p = Pita(len(bar) * B)
    m = [[(0, 76), (2.5, 72)], [(0, 74), (3, 71)], [(.5, 72), (1.5, 69)], [(0, 67)], [(.5, 69), (1.5, 72), (3, 76)], [(0, 74), (2, 79)], [(0, 76)], [(2, 72), (3, 74)],
         [(0, 76), (1.5, 79), (3, 76)], [(0, 74), (2.5, 71)], [(.5, 72), (1.5, 77), (3, 76)], [(0, 74), (1, 71)], [(.5, 69), (1.5, 74), (3, 72)], [(0, 71), (2, 67)], [(0, 67)], []]
    for i, (a, L) in enumerate(zip(bar, m)):
        t = i * B; d, N = AKOR[a]; p.taruh(t, bas(d, q * 2.6), .12); p.taruh(t + 2.5 * q, bas(d + 7 if d < 43 else d, q * 1.4), .07)
        for k, j in enumerate((0, 1, 2, 3, 2, 1, 2, 3)): p.taruh(t + k * q / 2 + goyang(), petik(N[j], 2.2, .3), .15 if k % 4 == 0 else .11, -.3)
        for j, n in enumerate(N): p.taruh(t, bantal(n, B + 1), .018, (-.6, .6, -.3, .3)[j])
        for k, n in L: p.taruh(t + k * q + goyang(.012), kayu(n, 1.5), .17, .25)
        for k in (1, 3): p.taruh(t + k * q, kocok(.14), .035, .2)
    p.gema(1.9, .3); p.simpan('malam', -20, .72)

def riuh():
    p = Pita(24); n = 0
    for f in sorted((AKAR / 'suara').glob('*.js')):
        L = list(json.loads(re.search(r'=(\{.*\});', f.read_text(encoding='utf-8'), re.S)[1]).values())
        for i in rng.choice(len(L), 16, replace=False):
            x, sr = sf.read(io.BytesIO(base64.b64decode(L[i]))); x = x if x.ndim == 1 else x.mean(1); x = resample_poly(x, 147, 160) if sr == 48000 else resample_poly(x, SR, sr)
            p.taruh(rng.uniform(0, 24), saring(saring(x, 'lowpass', 1300), 'highpass', 180), rng.uniform(.25, 1), rng.uniform(-.9, .9)); n += 1
    d = np.sqrt((p.x ** 2).mean())
    for _ in range(26):   # denting sendok dan piring
        t = np.arange(int(.35 * SR)) / SR; f = rng.uniform(2300, 4200); y = sum(np.sin(2 * np.pi * f * r * t) * np.exp(-t * g) for r, g in ((1, 22), (1.51, 30), (2.37, 45))); p.taruh(rng.uniform(0, 24), y, d * rng.uniform(.15, .5), rng.uniform(-.8, .8))
    p.gema(1.4, .9); print(n, 'suara ditumpuk'); p.simpan('riuh', -24, .8)

def jalan():
    p = Pita(20); f = np.fft.rfftfreq(p.n, 1 / SR); f[0] = 1
    for k in (0, 1): z = np.exp(2j * np.pi * rng.random(len(f))) * f ** -.9 * (f > 45) / (1 + (f / 900) ** 2); z = np.fft.irfft(z, p.n); p.x[k] = z / z.std() * .5
    for a, pan in ((2, -.6), (6.5, .5), (11, -.2), (15.5, .7)):   # mobil lewat
        n = int(5 * SR); y = saring(saring(rng.normal(0, 1, n), 'lowpass', 1100), 'highpass', 90) * np.hanning(n) ** 2; p.taruh(a, y / y.std(), rng.uniform(.3, .55), pan)
    p.simpan('jalan', -24, .8, mono=True)
siang(); malam(); riuh(); jalan()
