/* Okul öncesi görsel listesi: dosyalar.json'daki her ad için public/gorsel altında .webp dosyası var. */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const kok = join(__dirname, "../public/gorsel");

describe("okul öncesi görsel listesi", () => {
  it("listedeki her görselin dosyası var", () => {
    const liste: string[] = JSON.parse(readFileSync(join(kok, "dosyalar.json"), "utf8"));
    expect(liste.filter((ad) => !existsSync(join(kok, `${ad}.webp`)))).toEqual([]);
  });
});
