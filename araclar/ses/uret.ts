/* Okul öncesi seslendirmesi: Google Cloud Text-to-Speech ile her cümle için ses/<kimlik>.mp3 üretir.
   Anahtar depoda değil, GOOGLE_TTS_KEY ortam değişkenindedir (Actions'ta repo secret'ı).
   Kullanım: npx -y tsx@4 araclar/ses/uret.ts sesler   → Türkçe sesleri listeler (ses üretmez)
             npx -y tsx@4 araclar/ses/uret.ts uret [ses-adi]  → değişen ya da eksik cümleleri seslendirir */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { sesListesi } from "../../apps/oyun-bahcesi/src/ses-listesi";

const KOK = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const SES = join(KOK, "apps/oyun-bahcesi/public/ses");
const KAYIT = join(KOK, "araclar/ses/uretilen.json");
const anahtar = process.env.GOOGLE_TTS_KEY;
if (!anahtar) { console.error("GOOGLE_TTS_KEY yok"); process.exit(1); }
const API = "https://texttospeech.googleapis.com/v1";

async function sesler(): Promise<{ name: string; ssmlGender: string }[]> {
  const r = await fetch(`${API}/voices?languageCode=tr-TR&key=${anahtar}`);
  if (!r.ok) throw new Error(`sesler: ${r.status} ${await r.text()}`);
  return ((await r.json()).voices ?? []).filter((v: { languageCodes: string[] }) => v.languageCodes.includes("tr-TR"));
}

const mod = process.argv[2] ?? "sesler";
const liste = await sesler();
if (mod === "sesler") {
  for (const v of liste) console.log(v.name, v.ssmlGender);
  process.exit(0);
}
/* ses seçimi: verilen ad, yoksa kadın Chirp 3 HD, yoksa kadın WaveNet */
const istenen = process.argv[3];
const ses = istenen ? liste.find((v) => v.name === istenen)
  : liste.find((v) => v.name.includes("Chirp3-HD") && v.ssmlGender === "FEMALE") ?? liste.find((v) => v.name.includes("Wavenet") && v.ssmlGender === "FEMALE");
if (!ses) { console.error("uygun Türkçe ses bulunamadı:", istenen ?? "(otomatik)"); process.exit(1); }
console.log("ses:", ses.name);

mkdirSync(SES, { recursive: true });
const onceki: Record<string, string> = existsSync(KAYIT) ? JSON.parse(readFileSync(KAYIT, "utf8")) : {};
const yeni: Record<string, string> = {};
let uretilen = 0, karakter = 0;
for (const { kimlik, metin } of sesListesi()) {
  const imza = `${ses.name}|${metin}`;
  yeni[kimlik] = imza;
  if (onceki[kimlik] === imza && existsSync(join(SES, `${kimlik}.mp3`))) continue;
  const r = await fetch(`${API}/text:synthesize?key=${anahtar}`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ input: { text: metin }, voice: { languageCode: "tr-TR", name: ses.name }, audioConfig: { audioEncoding: "MP3", speakingRate: ses.name.includes("Chirp3") ? undefined : 0.95 } })
  });
  if (!r.ok) { console.error(kimlik, r.status, await r.text()); process.exit(1); }
  writeFileSync(join(SES, `${kimlik}.mp3`), Buffer.from((await r.json()).audioContent, "base64"));
  uretilen++; karakter += metin.length;
}
writeFileSync(join(SES, "dosyalar.json"), JSON.stringify(Object.keys(yeni).sort(), null, 1) + "\n");
writeFileSync(KAYIT, JSON.stringify(yeni, null, 1) + "\n");
console.log(`${uretilen} dosya üretildi, ${karakter} karakter; toplam ${Object.keys(yeni).length} cümle`);
