"""Okul öncesi seslendirmesi, Piper (açık kaynak, çevrimdışı metinden konuşmaya) ile.

  dene  : bütün Türkçe Piper seslerinde birkaç örnek cümle üretir, Whisper ile geri yazıya çevirip
          karakter hata oranını ölçer (hangi ses daha anlaşılır) ve sonucu karsilastirma.json'a yazar.
  uret  : seçilen sesle bütün cümleleri <kimlik>.mp3 olarak üretir ve dosyalar.json'u yazar.

Kullanım: python araclar/ses/piper_uret.py dene|uret cumleler.json cikti/ [ses-adi] [hiz]
"""
import json, subprocess, sys, unicodedata, urllib.request
from pathlib import Path

HF = "https://huggingface.co/rhasspy/piper-voices/resolve/main/"
mod, liste_yolu, cikti = sys.argv[1], Path(sys.argv[2]), Path(sys.argv[3])
istenen = sys.argv[4] if len(sys.argv) > 4 and sys.argv[4] else None
hiz = float(sys.argv[5]) if len(sys.argv) > 5 and sys.argv[5] else 1.1  # >1 daha yavaş; çocuklar için biraz yavaş
cumleler = json.loads(liste_yolu.read_text())
cikti.mkdir(parents=True, exist_ok=True)
modeller = Path("/tmp/piper-sesler"); modeller.mkdir(exist_ok=True)

katalog = json.load(urllib.request.urlopen(HF + "voices.json"))
turkce = {k: v for k, v in katalog.items() if k.startswith("tr_")}
print("Türkçe sesler:", ", ".join(turkce))

def indir(ad):
    """Modeli ve yapılandırmasını indirir; ses kartının metnini döndürür."""
    kart = ""
    for yol in turkce[ad]["files"]:
        if yol.endswith("MODEL_CARD"):
            kart = urllib.request.urlopen(HF + yol).read().decode("utf-8", "replace")
            continue
        hedef = modeller / Path(yol).name
        if not hedef.exists():
            urllib.request.urlretrieve(HF + yol, hedef)
    return modeller / f"{ad}.onnx", kart

# Ekranda yazıldığı gibi kalan ama sesli okunurken farklı yazılması gereken sözcükler
SOYLEYIS = {"Hmm,": "Hımm,"}

def soyle(model, metin, mp3):
    for yazi, okunus in SOYLEYIS.items():
        metin = metin.replace(yazi, okunus)
    wav = mp3.with_suffix(".wav")
    subprocess.run(["piper", "-m", str(model), "-f", str(wav), "--length-scale", str(hiz), "--sentence-silence", "0.25"],
                   input=metin.encode(), check=True, capture_output=True)
    kirp = "silenceremove=start_periods=1:start_threshold=-50dB"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-af",
                    f"{kirp},areverse,{kirp},areverse,loudnorm=I=-18",
                    "-ac", "1", "-ar", "22050", "-b:a", "48k", str(mp3)], check=True)
    wav.unlink()

def sade(s):
    s = unicodedata.normalize("NFC", s).replace("İ", "i").replace("I", "ı").lower()
    return " ".join("".join(c if c.isalnum() else " " for c in s).split())

def cer(a, b):
    a, b = sade(a), sade(b)
    d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        p, d[0] = d[0], i
        for j, y in enumerate(b, 1):
            p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (x != y))
    return d[-1] / max(1, len(a))

if mod == "dene":
    import numpy as np
    from faster_whisper import WhisperModel
    asr = WhisperModel("small", device="cpu", compute_type="int8")
    ornek = [c for c in cumleler if c["kimlik"].endswith("-hikaye")][:6] + \
            [c for c in cumleler if c["kimlik"].endswith("-yonerge")][::25] + cumleler[:4]
    sonuc = {}
    for ad in turkce:
        model, kart = indir(ad)
        hatalar = []
        for c in ornek:
            mp3 = cikti / ad / f"{c['kimlik']}.mp3"; mp3.parent.mkdir(exist_ok=True)
            soyle(model, c["metin"], mp3)
            pcm = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(mp3), "-f", "f32le", "-ac", "1", "-ar", "16000", "-"],
                                 capture_output=True, check=True).stdout
            yazi = " ".join(s.text for s in asr.transcribe(np.frombuffer(pcm, np.float32), language="tr")[0]).strip()
            hatalar.append({"kimlik": c["kimlik"], "metin": c["metin"], "duyulan": yazi, "hata": round(cer(c["metin"], yazi), 3)})
        sonuc[ad] = {"ortalama_hata": round(sum(h["hata"] for h in hatalar) / len(hatalar), 3),
                     "ses_sayisi": turkce[ad].get("num_speakers"), "kart": kart[:2000], "ornekler": hatalar}
        print(ad, sonuc[ad]["ortalama_hata"])
    (cikti / "karsilastirma.json").write_text(json.dumps(sonuc, ensure_ascii=False, indent=1))
else:
    ad = istenen or min(turkce)
    model, _ = indir(ad)
    for c in cumleler:
        soyle(model, c["metin"], cikti / f"{c['kimlik']}.mp3")
    (cikti / "dosyalar.json").write_text(json.dumps(sorted(c["kimlik"] for c in cumleler), indent=1) + "\n")
    (cikti / "OKU-SES.txt").write_text(f"Ses: {ad} (Piper, rhasspy/piper-voices), hız {hiz}\n")
    print(len(cumleler), "dosya üretildi:", ad)
