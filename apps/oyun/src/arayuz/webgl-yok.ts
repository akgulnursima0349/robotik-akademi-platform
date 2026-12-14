/* Tarayıcıda 3B çizim (WebGL) kapalıysa boş ekran yerine açıklayıcı bir kart gösterilir. */

/** Bu tarayıcı WebGL bağlamı açabiliyor mu? */
export function webglVarMi(): boolean {
  try {
    const tuval = document.createElement("canvas");
    return !!(tuval.getContext("webgl2") || tuval.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Oyun kurulamadığında gösterilen kart. Atölyeler ve C++ dersleri 3B çizim istemez. */
export function webglYokEkrani(kok: HTMLElement): void {
  kok.replaceChildren();
  const kart = document.createElement("section");
  kart.className = "webgl-yok";
  kart.setAttribute("role", "alert");
  const baslik = document.createElement("h1");
  baslik.textContent = "Oyun bu tarayıcıda açılamadı";
  const aciklama = document.createElement("p");
  aciklama.textContent =
    "Kızılırmak Macerası 3B çizim (WebGL) ister; bu tarayıcıda kapalı ya da desteklenmiyor. " +
    "Chrome, Edge ya da Firefox'un güncel sürümüyle deneyin. Tarayıcı ayarlarında donanım hızlandırmanın açık olduğundan emin olun.";
  const geri = document.createElement("a");
  geri.href = "../";
  geri.className = "webgl-yok__geri";
  geri.textContent = "Platforma dön";
  kart.append(baslik, aciklama, geri);
  kok.append(kart);
  document.body.classList.add("webgl-yok-govde");
}
