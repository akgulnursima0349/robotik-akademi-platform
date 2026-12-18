/* Ünite 3-4 programlarının C++ hâli (laboratuvarın üreticisi) ve blokların öğrencinin gördüğü yazısı. Blockly'yi yükler. */
import { BLOK_TANIMLARI, bloklariTanimla } from "../../lab/blok/bloklar";
import { jsondanKod } from "../../lab/blok/uretici";
import { blocklyJson, surekli, zincir, type B, type Prog } from "./dsl";

export function cpp(pr: Prog): string { bloklariTanimla(); return jsondanKod(blocklyJson(pr) as never); }

/* ---------- blokların öğrencinin gördüğü yazısı ---------- */
const TANIM = new Map((BLOK_TANIMLARI as unknown as { type: string; message0: string; args0?: { type: string; name: string; options?: [string, string][] }[] }[]).map((t) => [t.type, t]));
const AR_YAZI: Record<string, string> = { ADD: "+", MINUS: "−", MULTIPLY: "×", DIVIDE: "÷" };
const KARS_YAZI: Record<string, string> = { EQ: "=", NEQ: "≠", LT: "<", LTE: "≤", GT: ">", GTE: "≥" };
function deger_yazi(x: unknown): string {
  const o = x as { block?: B; shadow?: B } | undefined;
  const b = o?.block ?? o?.shadow;
  return b ? ifade(b) : "( )";
}
function ifade(b: B): string {
  const i = (ad: string) => deger_yazi(b.inputs?.[ad]);
  const f = (ad: string) => String(b.fields?.[ad]);
  switch (b.type) {
    case "math_number": return f("NUM");
    case "text": return `"${f("TEXT")}"`;
    case "variables_get": return `(${String((b.fields?.VAR as { id: string }).id).slice(2)})`;
    case "logic_compare": return `(${i("A")} ${KARS_YAZI[f("OP")]} ${i("B")})`;
    case "logic_operation": return `(${i("A")} ${f("OP") === "AND" ? "ve" : "veya"} ${i("B")})`;
    case "logic_negate": return `(${i("BOOL")} değil)`;
    case "math_arithmetic": return `(${i("A")} ${AR_YAZI[f("OP")]} ${i("B")})`;
  }
  return "(" + mesaj(b) + ")";
}
function mesaj(b: B): string {
  const t = TANIM.get(b.type);
  if (!t) return b.type;
  let n = 0;
  return t.message0.replace(/%(\d)/g, (_, k) => {
    const a = t.args0?.[Number(k) - 1]; n++;
    if (!a) return "";
    if (a.type === "field_dropdown") { const v = String(b.fields?.[a.name]); return a.options?.find((o) => o[1] === v)?.[0] ?? v; }
    if (a.type === "field_number") return String(b.fields?.[a.name] ?? 0);
    if (a.type === "input_value") return deger_yazi(b.inputs?.[a.name]);
    return "";
  }).replace(/%%/g, "%").replace(/\s+/g, " ").trim();
}
function satirlar(b: B | undefined, g: number, out: string[]) {
  const ic = "  ".repeat(g);
  for (let x = b; x; x = (x.next as { block?: B } | undefined)?.block) {
    const alt = (ad: string) => satirlar((x!.inputs?.[ad] as { block?: B } | undefined)?.block, g + 1, out);
    switch (x.type) {
      case "kontrol_surekli": out.push(ic + "sürekli tekrarla"); alt("GOVDE"); break;
      case "controls_repeat_ext": out.push(ic + `${deger_yazi(x.inputs?.TIMES)} kez tekrarla`); alt("DO"); break;
      case "controls_whileUntil": out.push(ic + `${deger_yazi(x.inputs?.BOOL)} olduğu sürece tekrarla`); alt("DO"); break;
      case "controls_if": {
        const e = (x.extraState ?? {}) as { elseIfCount?: number; hasElse?: boolean };
        for (let i = 0; i <= (e.elseIfCount ?? 0); i++) { out.push(ic + `${i ? "değilse eğer" : "eğer"} ${deger_yazi(x.inputs?.[`IF${i}`])} ise`); alt(`DO${i}`); }
        if (e.hasElse) { out.push(ic + "değilse"); alt("ELSE"); }
        break;
      }
      case "variables_set": out.push(ic + `${String((x.fields?.VAR as { id: string }).id).slice(2)} = ${deger_yazi(x.inputs?.VALUE)} yap`); break;
      case "math_change": out.push(ic + `${String((x.fields?.VAR as { id: string }).id).slice(2)} değerini ${deger_yazi(x.inputs?.DELTA)} artır`); break;
      default: out.push(ic + mesaj(x));
    }
  }
}
export function blokYazisi(pr: Prog): string {
  const out: string[] = [mesaj({ type: pr.bas })];
  satirlar(zincir([...pr.kurulum, ...(pr.dongu ? [surekli(pr.dongu)] : [])]), 1, out);
  return out.join("\n");
}

