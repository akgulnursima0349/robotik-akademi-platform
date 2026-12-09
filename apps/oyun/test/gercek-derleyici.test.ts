/* Gerçek Arduino derleyicisiyle denetim: laboratuvar çözümleri ve bloklardan üretilen kod Uno için derlenmeli.
   Yalnız ARDUINO_CLI ortam değişkeni verilince çalışır (CI'da arduino-cli kurulur). */
import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { bloklariTanimla } from "../src/lab/blok/bloklar";
import { jsondanKod } from "../src/lab/blok/uretici";
import { LABLAR } from "../src/veri/lablar";
import { BLOK_COZUMLERI } from "./cozumler";

const CLI = process.env.ARDUINO_CLI;
describe.skipIf(!CLI)("gerçek Arduino derleyicisi (arduino:avr:uno)", () => {
  bloklariTanimla();
  const taslaklar: [string, string][] = [
    ...Object.values(LABLAR).map((t) => [`cozum_${t.id}`, t.cozum] as [string, string]),
    ...Object.values(LABLAR).map((t) => [`baslangic_${t.id}`, t.baslangic.bloklar ? jsondanKod(t.baslangic.bloklar) : t.baslangic.kod] as [string, string]),
    ...Object.entries(BLOK_COZUMLERI).map(([ad, j]) => [`blok_${ad}`, jsondanKod(j)] as [string, string])
  ];
  const kok = mkdtempSync(join(tmpdir(), "taslak-"));
  for (const [ad, kod] of taslaklar) {
    it(ad, () => {
      const dizin = join(kok, ad); mkdirSync(dizin, { recursive: true });
      writeFileSync(join(dizin, `${ad}.ino`), kod);
      try { execFileSync(CLI!, ["compile", "--fqbn", "arduino:avr:uno", dizin], { stdio: "pipe", timeout: 180000 }); }
      catch (h) { const e = h as { stderr?: Buffer; stdout?: Buffer }; throw new Error(`${ad} derlenmedi:\n${e.stderr?.toString() ?? ""}${e.stdout?.toString() ?? ""}\n---\n${kod}`); }
      expect(true).toBe(true);
    }, 200000);
  }
});
