/* Etkin bölgenin zemin yüksekliği: kamera ve Karabaş kullanır; bölge değişince oyun ayarlar. */
let zemin: (x: number, z: number) => number = () => 0;
export function zeminAyarla(f: (x: number, z: number) => number) { zemin = f; }
export function zeminYuksekligi(x: number, z: number) { return zemin(x, z); }
