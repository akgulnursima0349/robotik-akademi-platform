"""Oyunun müziği ve sesleri: hepsi bu betikte sentezlenir (kayıt kullanılmaz), lisansı projenin kendisi.
Kullanım: python3 apps/oyun/araclar/ses/uret.py [ad ...]   (numpy, scipy, ffmpeg)
Çıktı: apps/oyun/public/ses/*.mp3 (MP3: bütün tarayıcılar çözer)

Çalgılar:
- bağlama: çift telli Karplus–Strong teli (iki tel birkaç sent farkla), açık tellerde dem
- kaval: nefesli ton (temel + zayıf harmonikler), ağır vibrato, nefes gürültüsü
- bendir: alçak gümbürtü ve deri şaplağı
Makamlar Türk müziği aralıklarıyla (koma = 1200/53 sent): Hüseyni (keşif) ve Uşşak (laboratuvar). Ezgiler özgün.
"""
import os
import subprocess
import sys
import tempfile

import numpy as np
from scipy.signal import butter, lfilter, sosfilt

SR = 44100
BURA = os.path.dirname(os.path.abspath(__file__))
CIKTI = os.path.normpath(os.path.join(BURA, "../../public/ses"))
r = np.random.default_rng(1071)


# ------------------------------------------------------------ temel
def sure(s):
    return int(s * SR)


def gurultu(n):
    return r.standard_normal(n)


def bant(x, alt, ust, derece=2):
    sos = butter(derece, [alt, ust], btype="band", fs=SR, output="sos")
    return sosfilt(sos, x)


def alcak(x, f, derece=2):
    return sosfilt(butter(derece, f, btype="low", fs=SR, output="sos"), x)


def yuksek(x, f, derece=2):
    return sosfilt(butter(derece, f, btype="high", fs=SR, output="sos"), x)


def zarf(n, a=0.005, d=0.1, s=0.0, b=0.0):
    """saldırı, düşüş (üstel), sürme düzeyi"""
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4))
    e = e * (s + (1 - s) * np.exp(-np.maximum(0, t - a) / max(d, 1e-4)))
    if b:
        k = sure(b)
        e[-k:] *= np.linspace(1, 0, k)
    return e


def yavas_rastgele(n, hiz_hz, tohum=None):
    """yumuşak rastgele eğri (0–1)"""
    g = np.random.default_rng(tohum) if tohum is not None else r
    k = max(2, int(n / SR * hiz_hz) + 2)
    noktalar = g.random(k)
    return np.interp(np.linspace(0, k - 1, n), np.arange(k), noktalar)


def dongu_yap(x, gecis=1.0):
    """sonu başına yumuşakça bağlanan döngü"""
    k = sure(gecis)
    bas, son = x[:k], x[-k:]
    w = np.linspace(0, 1, k)
    y = x[k:].copy()
    y[-k:] = son * (1 - w) + bas * w
    return y


def normalle(x, tepe=0.85):
    m = np.max(np.abs(x)) or 1
    return x / m * tepe


def kaydet(ad, x, stereo=False, kbps=96):
    os.makedirs(CIKTI, exist_ok=True)
    x = np.clip(x, -1, 1)
    if stereo and x.ndim == 1:
        x = np.stack([x, x], 1)
    with tempfile.NamedTemporaryFile(suffix=".raw", delete=False) as f:
        f.write((x * 32767).astype("<i2").tobytes())
        ham = f.name
    kanal = 2 if (x.ndim == 2) else 1
    yol = os.path.join(CIKTI, ad + ".mp3")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(SR), "-ac", str(kanal), "-i", ham,
                    "-c:a", "libmp3lame", "-b:a", f"{kbps}k", "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:a", "+bitexact", yol], check=True)
    os.unlink(ham)
    print(f"{ad}.mp3  {os.path.getsize(yol) // 1024} KB  {len(x) / SR:.1f} sn")


# ------------------------------------------------------------ makamlar
KOMA = 1200 / 53
# perde adları (dügah = La): koma cinsinden La'dan uzaklık
PERDE = {"yegah": -22, "huseyniasiran": -13, "acemasiran": -9, "rast": -9 + 0, "dugah": 0, "segah": 8, "kurdi": 4, "cargah": 13, "neva": 22,
         "huseyni": 31, "acem": 35, "evic": 39, "gerdaniye": 44, "muhayyer": 53, "tiz_segah": 61, "tiz_cargah": 66}
DUGAH = 220.0


def frekans(perde, oktav=0):
    return DUGAH * 2 ** ((PERDE[perde] * KOMA + 1200 * oktav) / 1200)


# ------------------------------------------------------------ çalgılar
def tel(f, sure_s, parlaklik=0.55, sonum=0.996):
    """Karplus–Strong teli"""
    n, p = sure(sure_s), max(2, int(round(SR / f)))
    tampon = alcak(gurultu(p) * 0.9, min(SR * 0.45, f * (2 + 18 * parlaklik)))
    cik = np.zeros(n)
    tampon = tampon.copy()
    # kesirli gecikme yerine iki tel ile ince ayar: basit ve sıcak tını
    for i in range(n):
        j = i % p
        v = tampon[j]
        cik[i] = v
        tampon[j] = sonum * 0.5 * (v + tampon[(j + 1) % p])
    return cik


def baglama(f, sure_s, guc=1.0):
    """çift tel, birkaç sent farkla; mızrap vuruşu"""
    a = tel(f * 2 ** (3 / 1200), sure_s, 0.6, 0.9965)
    b = tel(f * 2 ** (-3 / 1200), sure_s, 0.5, 0.9962)
    x = (a + b) * 0.5
    x = yuksek(x, 90)
    # gövde tınısı
    x = x + 0.25 * bant(x, 250, 900)
    return x * guc * zarf(len(x), 0.002, sure_s * 0.6, 0.15, 0.02)


def kaval(f, sure_s, guc=1.0, vibrato=0.006, sus=0.85):
    n = sure(sure_s)
    t = np.arange(n) / SR
    vib = 1 + vibrato * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / 0.35)
    faz = 2 * np.pi * np.cumsum(f * vib) / SR
    ton = np.sin(faz) + 0.32 * np.sin(2 * faz + 0.4) + 0.12 * np.sin(3 * faz) + 0.05 * np.sin(4 * faz)
    nefes = bant(gurultu(n), f * 0.8, min(SR * 0.45, f * 3.5)) * 0.18
    e = np.minimum(1, t / 0.08) * np.minimum(1, (sure_s - t) / 0.12)
    e *= sus + (1 - sus) * np.exp(-t / 0.5)
    return (ton * 0.8 + nefes) * e * guc


def bendir(sure_s=0.6, guc=1.0, sapla=False):
    n = sure(sure_s)
    t = np.arange(n) / SR
    f = 55 + 45 * np.exp(-t / 0.05)
    gum = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.18)
    sap = bant(gurultu(n), 900, 4000) * np.exp(-t / (0.03 if sapla else 0.012)) * (0.7 if sapla else 0.25)
    return (gum * (0.4 if sapla else 1.0) + sap) * guc


def karistir(uzunluk_s, olaylar):
    """olaylar: (zaman, ses) listesi"""
    x = np.zeros(sure(uzunluk_s) + SR * 4)
    for z, s in olaylar:
        i = sure(z)
        x[i:i + len(s)] += s[: len(x) - i]
    return x


def yanki(x, gecikme=0.21, geri=0.28, islak=0.22):
    """basit oda yankısı: birkaç gecikme hattı"""
    y = x.copy()
    for k, g in ((gecikme, geri), (gecikme * 1.37, geri * 0.8), (gecikme * 1.93, geri * 0.6), (gecikme * 2.71, geri * 0.45)):
        d = sure(k)
        b = np.zeros_like(x)
        b[d:] = x[:-d] * g
        y += alcak(b, 3500) * islak / 0.3
    return y


# ------------------------------------------------------------ müzik
def ezgi_cal(notalar, tempo, calgi, oktav=0, baslangic=0.0):
    """notalar: [(perde ya da None, vuruş)]"""
    vurus = 60 / tempo
    t = baslangic
    olaylar = []
    for p, v in notalar:
        d = v * vurus
        if p:
            olaylar.append((t, calgi(frekans(p, oktav), d)))
        t += d
    return olaylar, t


def kesif():
    """Hüseyni makamında özgün keşif teması: bağlamada dem ve mızrap, kavalda ezgi. Yaklaşık 64 sn, döngülü."""
    tempo = 84
    v = 60 / tempo
    olaylar = []
    # bağlama: açık tellerde dem (La–Mi) ve hafif ritim, 9/8 değil sakin 4/4
    ritim = [(0, 1.0), (1, 0.45), (1.5, 0.55), (2, 0.8), (3, 0.45), (3.5, 0.5)]
    olcu = 4
    olcu_say = 22
    for o in range(olcu_say):
        kok = "dugah" if (o // 4) % 2 == 0 or o >= 20 else ("neva" if o % 4 < 2 else "dugah")
        for z, g in ritim:
            olaylar.append(((o * olcu + z) * v, baglama(frekans(kok, -1), 1.2, 0.33 * g)))
            olaylar.append(((o * olcu + z) * v + 0.012, baglama(frekans("huseyni", -1), 1.0, 0.2 * g)))
    # kaval ezgisi (Hüseyni seyri: hüseyni perdesinden dügaha iniş, segah ve eviç renkleri)
    A = [("huseyni", 1.5), ("evic", 0.5), ("huseyni", 1), ("neva", 1), ("cargah", 1.5), ("neva", 0.5), ("huseyni", 2), (None, 2),
         ("neva", 1), ("huseyni", 0.5), ("neva", 0.5), ("cargah", 1), ("segah", 1), ("dugah", 3), (None, 1)]
    B = [("gerdaniye", 1.5), ("muhayyer", 0.5), ("gerdaniye", 1), ("evic", 1), ("huseyni", 2), ("neva", 1), ("huseyni", 1),
         ("evic", 1), ("gerdaniye", 1), ("huseyni", 1), ("neva", 1), ("cargah", 2), (None, 2)]
    C = [("neva", 1), ("cargah", 0.5), ("segah", 0.5), ("cargah", 1), ("neva", 1), ("huseyni", 1.5), ("neva", 0.5), ("cargah", 1), ("segah", 1),
         ("dugah", 1), ("segah", 0.5), ("cargah", 0.5), ("segah", 1), ("dugah", 3), (None, 1)]
    t = 8 * v
    for ezgi in (A, B, C, A):
        o, t = ezgi_cal(ezgi, tempo, lambda f, d: kaval(f, d * 1.05, 0.42), 0, t)
        olaylar += o
    # bağlama karşılıkları (kavalın susduğu yerlerde kısa cevaplar)
    cevap = [("huseyni", 0.5), ("neva", 0.5), ("cargah", 0.5), ("segah", 0.5), ("dugah", 2)]
    for bas in (22 * v, 44 * v):
        o, _ = ezgi_cal(cevap, tempo, lambda f, d: baglama(f, max(d, 0.6), 0.5), 0, bas)
        olaylar += o
    uz = olcu_say * olcu * v
    x = karistir(uz, olaylar)[: sure(uz) + sure(1.5)]
    x = yanki(x, 0.23, 0.3, 0.25)
    x = dongu_yap(x, 1.5)
    sol = x + 0.12 * np.roll(x, 300)
    sag = x + 0.12 * np.roll(x, -300)
    kaydet("muzik-kesif", normalle(np.stack([sol, sag], 1), 0.7), stereo=True, kbps=112)


def laboratuvar():
    """Uşşak makamında sakin çalışma ezgisi: bağlamada döngü, bendir; ön planda kalmasın diye seyrek."""
    tempo = 96
    v = 60 / tempo
    olaylar = []
    dongu = [("dugah", 0.5), ("segah", 0.5), ("cargah", 0.5), ("neva", 0.5), ("cargah", 0.5), ("segah", 0.5), ("dugah", 1),
             ("neva", 0.5), ("huseyni", 0.5), ("acem", 0.5), ("huseyni", 0.5), ("neva", 0.5), ("cargah", 0.5), ("segah", 1)]
    t = 0
    for tekrar in range(6):
        o, t = ezgi_cal(dongu, tempo, lambda f, d: baglama(f, max(d * 1.6, 0.5), 0.42), 0 if tekrar % 3 != 2 else 1, t)
        olaylar += o
    for b in range(int(t / v)):
        olaylar.append((b * v, bendir(0.5, 0.35 if b % 4 == 0 else 0.15, sapla=b % 2 == 1)))
    for k in range(0, int(t / v), 16):
        olaylar.append(((k + 8) * v, kaval(frekans("neva"), 3 * v, 0.18)))
        olaylar.append(((k + 11) * v, kaval(frekans("cargah"), 1 * v, 0.16)))
        olaylar.append(((k + 12) * v, kaval(frekans("segah"), 3.5 * v, 0.16)))
    x = karistir(t, olaylar)[: sure(t) + sure(1.0)]
    x = yanki(x, 0.18, 0.25, 0.18)
    x = dongu_yap(x, 1.0)
    kaydet("muzik-lab", normalle(x, 0.55), stereo=True, kbps=96)


# ------------------------------------------------------------ ortam
def nehir():
    n = sure(13)
    akis = bant(gurultu(n), 180, 1400, 2) * 0.6
    cagla = np.zeros(n)
    for _ in range(170):  # su şıpırtıları
        i = r.integers(0, n - SR)
        f = r.uniform(500, 1800)
        k = sure(r.uniform(0.02, 0.07))
        t = np.arange(k) / SR
        cagla[i:i + k] += np.sin(2 * np.pi * (f + 900 * t / t[-1]) * t) * np.exp(-t / 0.015) * r.uniform(0.2, 0.6)
    x = akis * (0.7 + 0.3 * yavas_rastgele(n, 0.8, 3)) + cagla * 0.35
    kaydet("ortam-nehir", normalle(dongu_yap(x, 2), 0.6))


def ruzgar():
    n = sure(16)
    x = alcak(gurultu(n), 500, 2) * (0.35 + 0.65 * yavas_rastgele(n, 0.35, 4))
    x += bant(gurultu(n), 900, 2200) * 0.08 * yavas_rastgele(n, 0.5, 5)
    kaydet("ortam-ruzgar", normalle(dongu_yap(x, 3), 0.55))


def cirk():
    """cırcır böceği: 4,4 kHz taşıyıcı, 3–4'lü vuruş öbekleri; iki böcek"""
    n = sure(8)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for f, kayma, hiz in ((4400, 0, 0.9), (4750, 0.37, 1.1)):
        darbe = (np.sin(2 * np.pi * 38 * t) > 0.2).astype(float)
        obek = (np.sin(2 * np.pi * hiz * t + kayma * 6) > 0.35).astype(float)
        x += np.sin(2 * np.pi * f * t) * alcak(darbe * obek, 300) * 0.5
    kaydet("ortam-cirk", normalle(dongu_yap(x, 1), 0.35))


def ates():
    n = sure(9)
    gum = alcak(gurultu(n), 160, 2) * 1.2 * (0.7 + 0.3 * yavas_rastgele(n, 1, 6))
    cit = np.zeros(n)
    for _ in range(260):
        i = r.integers(0, n - 2000)
        k = r.integers(40, 400)
        cit[i:i + k] += gurultu(k) * np.exp(-np.arange(k) / (k / 4)) * r.uniform(0.2, 1)
    x = gum + bant(cit, 1500, 7000) * 0.9
    kaydet("ortam-ates", normalle(dongu_yap(x, 1), 0.5))


def kuslar():
    for k in range(3):
        parca = []
        for _ in range(r.integers(3, 7)):
            d = r.uniform(0.06, 0.16)
            n = sure(d)
            t = np.arange(n) / SR
            f0, f1 = r.uniform(2800, 4200), r.uniform(2400, 5200)
            f = f0 + (f1 - f0) * (t / d) + 300 * np.sin(2 * np.pi * r.uniform(20, 45) * t)
            parca.append(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 2)
            parca.append(np.zeros(sure(r.uniform(0.03, 0.12))))
        kaydet(f"kus-{k + 1}", normalle(np.concatenate(parca), 0.5))


# ------------------------------------------------------------ efektler
def adimlar():
    turler = {"cimen": (600, 4000, 0.06, 0.5), "toprak": (200, 1800, 0.05, 0.8), "tas": (700, 5000, 0.025, 0.9), "kar": (300, 3500, 0.09, 0.6)}
    for ad, (alt, ust, d, g) in turler.items():
        for k in range(3):
            n = sure(0.25)
            x = bant(gurultu(n), alt * r.uniform(0.85, 1.15), ust, 2) * zarf(n, 0.004, d * r.uniform(0.8, 1.2))
            if ad == "kar":  # gıcırtı
                t = np.arange(n) / SR
                x += np.sin(2 * np.pi * 900 * t * (1 + 0.3 * gurultu(n).cumsum() / SR)) * zarf(n, 0.01, 0.05) * 0.15
            if ad in ("toprak", "tas"):
                x += alcak(gurultu(n), 160) * zarf(n, 0.002, 0.03) * 1.5
            kaydet(f"adim-{ad}-{k + 1}", normalle(x, g * 0.6))


def havla():
    """yavru Kangal havlaması: harmonik kaynak, ağız formantları, ani başlangıç"""
    for k, (f0, f1, d) in enumerate(((520, 330, 0.16), (600, 360, 0.13), (470, 300, 0.2))):
        n = sure(d + 0.1)
        t = np.arange(n) / SR
        f = f1 + (f0 - f1) * np.exp(-t / (d * 0.45))
        faz = 2 * np.pi * np.cumsum(f) / SR
        kaynak = sum(np.sin(h * faz) / h ** 0.7 for h in range(1, 14)) + gurultu(n) * 0.5
        x = bant(kaynak, 550, 950) * 1.2 + bant(kaynak, 1100, 1700) * 0.8 + bant(kaynak, 2300, 3200) * 0.35
        x *= zarf(n, 0.006, d * 0.55, 0.0, 0.03)
        kaydet(f"havla-{k + 1}", normalle(yanki(x, 0.05, 0.15, 0.1), 0.85))


def koyun():
    for k, f0 in enumerate((210, 250)):
        d = 0.75
        n = sure(d)
        t = np.arange(n) / SR
        f = f0 * (1 + 0.04 * np.sin(2 * np.pi * 7 * t)) * (1 - 0.08 * t)
        faz = 2 * np.pi * np.cumsum(f) / SR
        kaynak = sum(np.sin(h * faz) / h for h in range(1, 18))
        x = bant(kaynak, 500, 900) + bant(kaynak, 1200, 1900) * 0.7 + bant(kaynak, 2500, 3300) * 0.3
        x *= (0.75 + 0.25 * np.sin(2 * np.pi * 7 * t)) * zarf(n, 0.05, 0.6, 0.6, 0.15)
        kaydet(f"koyun-{k + 1}", normalle(x, 0.7))


def arayuz_ve_olaylar():
    # sandık: gıcırtı ve kapak
    n = sure(0.9)
    t = np.arange(n) / SR
    gic = np.sin(2 * np.pi * np.cumsum(420 + 260 * np.sin(2 * np.pi * 3.5 * t) + 60 * gurultu(n) * 0.1) / SR) * zarf(n, 0.05, 0.4, 0.3, 0.2) * 0.25
    tak = alcak(gurultu(n), 300) * np.exp(-np.maximum(0, t - 0.55) / 0.05) * (t > 0.55) * 1.5
    kaydet("sandik", normalle(bant(gic, 300, 3000) + tak, 0.8))
    # parça: zil (uyumsuz kısmi tonlu)
    n = sure(1.2)
    t = np.arange(n) / SR
    x = sum(a * np.sin(2 * np.pi * 1320 * m * t) * np.exp(-t / (0.5 / m)) for m, a in ((1, 1), (2.76, 0.5), (5.4, 0.25)))
    x2 = sum(a * np.sin(2 * np.pi * 1760 * m * t) * np.exp(-t / (0.5 / m)) for m, a in ((1, 1), (2.76, 0.5), (5.4, 0.25)))
    x = x + np.concatenate([np.zeros(sure(0.09)), x2[: n - sure(0.09)]])
    kaydet("parca", normalle(x, 0.6))
    # görev tamam: bağlamada Hüseyni çıkıcı dizi ve zil
    olaylar = []
    for i, p in enumerate(["dugah", "segah", "cargah", "neva", "huseyni"]):
        olaylar.append((i * 0.11, baglama(frekans(p), 1.4, 0.7)))
    olaylar.append((0.55, baglama(frekans("dugah", 1), 2.0, 0.8)))
    olaylar.append((0.56, baglama(frekans("huseyni"), 2.0, 0.5)))
    kaydet("gorev", normalle(yanki(karistir(2.6, olaylar)[: sure(2.8)], 0.2, 0.25, 0.2), 0.75))
    # taş kapı: gümbürtü
    n = sure(2.2)
    t = np.arange(n) / SR
    x = alcak(gurultu(n), 120, 2) * zarf(n, 0.3, 1.2, 0, 0.4) * 2 + bant(gurultu(n), 200, 900) * zarf(n, 0.4, 0.8, 0, 0.4) * 0.4
    kaydet("kapi", normalle(x, 0.8))
    # arayüz tıkı
    n = sure(0.06)
    t = np.arange(n) / SR
    kaydet("tik", normalle(np.sin(2 * np.pi * 1400 * t) * np.exp(-t / 0.012) + bant(gurultu(n), 2000, 6000) * np.exp(-t / 0.004) * 0.3, 0.4))


HEPSI = {"muzik-kesif": kesif, "muzik-lab": laboratuvar, "nehir": nehir, "ruzgar": ruzgar, "cirk": cirk, "ates": ates, "kuslar": kuslar,
         "adimlar": adimlar, "havla": havla, "koyun": koyun, "olaylar": arayuz_ve_olaylar}

if __name__ == "__main__":
    for ad in sys.argv[1:] or HEPSI:
        HEPSI[ad]()
