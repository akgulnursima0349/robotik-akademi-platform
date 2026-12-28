Robi'nin okul öncesi seslendirmesi bu klasördedir: her cümle `<kimlik>.mp3` (ör. `b1-4-yonerge.mp3`,
`b2-hikaye.mp3`) ve kimlikler `dosyalar.json` listesinde. Listede olmayan ya da açılamayan cümleyi tarayıcının
Türkçe sesi okur; o da yoksa Robi sessizce konuşur (ağzı oynar).

Sesler [Piper](https://github.com/OHF-Voice/piper1-gpl) ile `tr_TR-dfki-medium` sesiyle üretildi
(`.github/workflows/ses.yml`, `araclar/ses/piper_uret.py`). Cümleler `apps/oyun-bahcesi/src/ses-listesi.ts`
dosyasından gelir; bir cümle değişince iş akışı yeniden çalıştırılır.

Ses modeli, DFKI'nin [dfki-ot-data](https://github.com/marytts/dfki-ot-data/) Türkçe ses kayıtlarıyla eğitilmiştir
ve [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) lisanslıdır: ticari olmayan kullanım,
kaynak gösterme ve aynı lisansla paylaşma koşuluyla. Bu klasördeki ses dosyaları da aynı lisansla paylaşılır.
