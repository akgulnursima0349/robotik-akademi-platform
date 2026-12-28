/* Seslendirme: her cümlenin mp3'ü var ve dosyalar.json'da. */
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { sesListesi } from "../src/ses-listesi";

const kok = join(__dirname, "../public/ses");
describe("ses dosyaları", () => {
  const liste: string[] = JSON.parse(readFileSync(join(kok, "dosyalar.json"), "utf8"));
  it("listedeki her kimliğin dolu bir mp3'ü var", () => {
    for (const k of liste) {
      const yol = join(kok, `${k}.mp3`);
      expect(existsSync(yol), k).toBe(true);
      expect(statSync(yol).size, k).toBeGreaterThan(1000);
    }
  });
  it("Robi'nin söylediği her cümle seslendirilmiş", () => {
    const var_ = new Set(liste);
    expect(sesListesi().filter((s) => !var_.has(s.kimlik)).map((s) => s.kimlik)).toEqual([]);
  });
});
