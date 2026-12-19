/* Sürükle-bırak: dokunmatik ve fare aynı çalışır. Kısa dokunuş "tıklama" sayılır (tıklama olayı ayrıca işlenir).
   Bırakma alanı [data-birak] öğesidir; hedef, öğenin 1,5 katı genişliğinde tolerans tanır. */
export function surukle(kaynak: HTMLElement, birak: (hedef: HTMLElement) => void) {
  kaynak.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    const bx = e.clientX, by = e.clientY;
    let hayalet: HTMLElement | null = null;
    const hareket = (m: PointerEvent) => {
      if (!hayalet && Math.hypot(m.clientX - bx, m.clientY - by) < 10) return;
      if (!hayalet) {
        const r = kaynak.getBoundingClientRect();
        hayalet = kaynak.cloneNode(true) as HTMLElement;
        hayalet.classList.add("ob-suruklenen");
        Object.assign(hayalet.style, { width: r.width + "px", height: r.height + "px" });
        document.body.append(hayalet);
        kaynak.classList.add("ob-kaynak-bos");
      }
      hayalet.style.transform = `translate(${m.clientX - hayalet.offsetWidth / 2}px, ${m.clientY - hayalet.offsetHeight / 2}px)`;
    };
    const bitir = (u: PointerEvent) => {
      removeEventListener("pointermove", hareket);
      removeEventListener("pointerup", bitir);
      removeEventListener("pointercancel", bitir);
      if (!hayalet) return;
      hayalet.remove();
      kaynak.classList.remove("ob-kaynak-bos");
      /* sürükleme sonrası gelen tıklamayı yut */
      const yut = (c: Event) => { c.stopPropagation(); c.preventDefault(); };
      kaynak.addEventListener("click", yut, { capture: true, once: true });
      setTimeout(() => kaynak.removeEventListener("click", yut, { capture: true }), 50);
      const h = hedefBul(u.clientX, u.clientY);
      if (h) birak(h);
    };
    addEventListener("pointermove", hareket);
    addEventListener("pointerup", bitir);
    addEventListener("pointercancel", bitir);
  });
}

function hedefBul(x: number, y: number): HTMLElement | null {
  let en: HTMLElement | null = null, enUzak = Infinity;
  for (const h of document.querySelectorAll<HTMLElement>("[data-birak]")) {
    const r = h.getBoundingClientRect();
    const tx = r.width * 0.25, ty = r.height * 0.25;
    if (x < r.left - tx || x > r.right + tx || y < r.top - ty || y > r.bottom + ty) continue;
    const d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
    /* iç içe hedeflerde (şerit içindeki tekrar halkası) en içteki ve en yakını */
    if (d < enUzak || (en && en.contains(h))) { en = h; enUzak = d; }
  }
  return en;
}
