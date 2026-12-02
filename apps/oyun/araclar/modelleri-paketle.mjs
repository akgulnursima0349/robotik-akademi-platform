// public/modeller/**/*.glb → gomulu/modeller-js/**/*.js (base64 modül): .glb sunmayan önizleme ortamları için gömülü derleme.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync, statSync } from "node:fs";
import { join, dirname, relative } from "node:path";
const kok = new URL("../public/", import.meta.url).pathname;
const kaynak = join(kok, "modeller"), hedef = new URL("../gomulu/modeller-js", import.meta.url).pathname;
rmSync(hedef, { recursive: true, force: true });
const gez = (d) => readdirSync(d).flatMap((a) => { const y = join(d, a); return statSync(y).isDirectory() ? gez(y) : [y]; });
let n = 0;
for (const dosya of gez(kaynak).filter((f) => f.endsWith(".glb"))) {
  const cikti = join(hedef, relative(kaynak, dosya).replace(/\.glb$/, ".js"));
  mkdirSync(dirname(cikti), { recursive: true });
  writeFileSync(cikti, `export default "${readFileSync(dosya).toString("base64")}";\n`);
  n++;
}
console.log(n, "model paketlendi");
