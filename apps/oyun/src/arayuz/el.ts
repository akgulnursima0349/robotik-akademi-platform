/* Küçük DOM yardımcıları */
export function el<K extends keyof HTMLElementTagNameMap>(etiket: K, sinif = "", oz: Record<string, string> = {}, ...cocuk: (Node | string | null | false | undefined)[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(etiket); if (sinif) e.className = sinif;
  for (const [k, v] of Object.entries(oz)) e.setAttribute(k, v);
  for (const c of cocuk) if (c !== null && c !== false && c !== undefined) e.append(c);
  return e;
}
export function dugme(sinif: string, icerik: (Node | string)[], tikla: () => void, oz: Record<string, string> = {}): HTMLButtonElement {
  const b = el("button", sinif, { type: "button", ...oz }, ...icerik);
  b.addEventListener("click", tikla);
  return b;
}

let ses = 1;
export function sesDuzeyi(d: number) { ses = d; }
/** yazıyı tarayıcının Türkçe sesiyle okur (efekt ses düzeyiyle) */
export function seslendir(metin: string) {
  if (!("speechSynthesis" in window) || ses <= 0) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(metin); u.lang = "tr-TR"; u.rate = 0.98; u.volume = ses;
  const v = speechSynthesis.getVoices().find((x) => x.lang.startsWith("tr")); if (v) u.voice = v;
  speechSynthesis.speak(u);
}

/** Klavye odağını bir panelin içinde tutar; Esc ile kapatma çağrısı yapar. Geri dönüşte dinleyiciyi kaldırır. */
export function odakTuzagi(panel: HTMLElement, kapat?: () => void): () => void {
  const onceki = document.activeElement as HTMLElement | null;
  const tus = (e: KeyboardEvent) => {
    if (e.key === "Escape" && kapat) { e.preventDefault(); e.stopPropagation(); kapat(); return; }
    if (e.key !== "Tab") return;
    const odaklar = [...panel.querySelectorAll<HTMLElement>("button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex='-1'])")].filter((x) => x.offsetParent !== null);
    if (!odaklar.length) return;
    const ilk = odaklar[0], son = odaklar[odaklar.length - 1];
    if (e.shiftKey && document.activeElement === ilk) { e.preventDefault(); son.focus(); }
    else if (!e.shiftKey && document.activeElement === son) { e.preventDefault(); ilk.focus(); }
  };
  panel.addEventListener("keydown", tus);
  return () => { panel.removeEventListener("keydown", tus); onceki?.focus?.(); };
}
