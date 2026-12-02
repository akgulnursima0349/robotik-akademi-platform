/* Kahraman: kız ya da erkek; iskeletle elde yapılan yürüme animasyonu ve takılan aksesuarlar. */
import * as THREE from "three";
import { boyaGetir, kopya } from "../varlik/varliklar";

export type Cinsiyet = "kiz" | "erkek";
const KEMIKLER = ["Hips", "Torso", "Chest", "Neck", "Head", "UpperArmL", "UpperArmR", "LowerArmL", "LowerArmR", "HandL", "HandR", "UpperLegL", "UpperLegR", "LowerLegL", "LowerLegR", "FootL", "FootR"] as const;
type Kemik = (typeof KEMIKLER)[number];

export class Karakter {
  readonly kok = new THREE.Group();
  private model!: THREE.Object3D;
  private kemik = new Map<Kemik, { b: THREE.Bone; q0: THREE.Quaternion; p0: THREE.Vector3 }>();
  private faz = 0;
  private tabanY = 0;
  hiz = 0;
  gozluk?: THREE.Group;
  fener?: THREE.Group;
  feneriIsigi?: THREE.SpotLight;

  /** her kemik için: dinlenme dönüşü ve karakterin yan ekseninin (x) kemiğin kendi eksenindeki karşılığı */
  private eksen = new Map<Kemik, { x: THREE.Vector3; z: THREE.Vector3; isaret: number }>();
  static async yukle(c: Cinsiyet): Promise<Karakter> {
    const k = new Karakter();
    const { kok } = await kopya(c === "kiz" ? "modular_women/Casual" : "modular_men/Casual");
    boyaGetir(kok, c === "kiz" ? 1.52 : 1.56);
    k.model = kok; k.tabanY = kok.position.y; k.kok.add(kok);
    kok.traverse((o) => { const b = o as THREE.Bone; if (b.isBone && (KEMIKLER as readonly string[]).includes(b.name)) k.kemik.set(b.name as Kemik, { b, q0: b.quaternion.clone(), p0: b.position.clone() }); });
    k.iskeletHazirla();
    k.gozlukKur(); k.kislikKur(); k.fenerKur();
    return k;
  }
  private dunyaEksenleri(ad: Kemik) {
    const k = this.kemik.get(ad)!; const wq = new THREE.Quaternion(); k.b.getWorldQuaternion(wq); const ters = wq.invert();
    return { x: new THREE.Vector3(1, 0, 0).applyQuaternion(ters), z: new THREE.Vector3(0, 0, 1).applyQuaternion(ters) };
  }
  /** Kollar T duruşundan aşağı indirilir; her kemik için "ileri salınım" yönü denenerek bulunur. */
  private iskeletHazirla() {
    this.kok.updateMatrixWorld(true);
    const yer = (ad: Kemik) => { const v = new THREE.Vector3(); this.kemik.get(ad)?.b.getWorldPosition(v); return v; };
    const dene = (ad: Kemik, eksen: THREE.Vector3, aci: number, olc: () => number) => {
      const k = this.kemik.get(ad)!; const q = k.b.quaternion.clone();
      k.b.quaternion.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(eksen, aci)); this.kok.updateMatrixWorld(true);
      const a = olc(); k.b.quaternion.copy(q); this.kok.updateMatrixWorld(true); return a;
    };
    /* kolları indir: dünyada ileri (z) ekseni etrafında; eli daha aşağı götüren yön */
    for (const [ust, alt] of [["UpperArmL", "HandL"], ["UpperArmR", "HandR"]] as const) {
      const k = this.kemik.get(ust); if (!k) continue;
      const { z } = this.dunyaEksenleri(ust);
      const handY = () => { const v = new THREE.Vector3(); k.b.getObjectByName(alt)?.getWorldPosition(v); return v.y; };
      const s = dene(ust, z, 1.2, handY) < dene(ust, z, -1.2, handY) ? 1 : -1;
      k.b.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(z, s * 1.2));
      k.q0.copy(k.b.quaternion);
      this.kok.updateMatrixWorld(true);
    }
    /* salınım yönleri: pozitif açı uzvu ileri (+z) götürsün */
    const uc: Partial<Record<Kemik, string>> = { "UpperLegL": "FootL", "UpperLegR": "FootR", "UpperArmL": "HandL", "UpperArmR": "HandR", "LowerLegL": "FootL", "LowerLegR": "FootR", "LowerArmL": "HandL", "LowerArmR": "HandR", "FootL": "FootL", "FootR": "FootR", "Chest": "Head", "Head": "Head" };
    for (const ad of KEMIKLER) {
      if (!this.kemik.has(ad)) continue;
      const e = this.dunyaEksenleri(ad);
      const hedef = uc[ad];
      let isaret = 1;
      if (hedef) {
        const z = () => { const v = new THREE.Vector3(); (this.kok.getObjectByName(hedef) ?? this.kemik.get(ad)!.b).getWorldPosition(v); return v.z; };
        isaret = dene(ad, e.x, 0.4, z) > dene(ad, e.x, -0.4, z) ? 1 : -1;
      }
      this.eksen.set(ad, { ...e, isaret });
    }
    void yer;
  }
  /** kemiği dinlenme duruşundan, karakterin yan ekseni etrafında döndür (pozitif: ileri) */
  private don(ad: Kemik, ileri: number, yana = 0) {
    const k = this.kemik.get(ad), e = this.eksen.get(ad); if (!k || !e) return;
    k.b.quaternion.copy(k.q0).multiply(new THREE.Quaternion().setFromAxisAngle(e.x, ileri * e.isaret));
    if (yana) k.b.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(e.z, yana));
  }
  /** hız (m/sn) ile yürüme–koşma; 0'da nefes alan bekleme duruşu */
  animasyon(dt: number, t: number, etkilesim = 0) {
    const v = this.hiz, kosu = Math.min(1, Math.max(0, (v - 3.5) / 2.5)), adim = Math.min(1, v / 2.4);
    this.faz += dt * (v > 0.05 ? 3 + v * 1.15 : 0);
    const s = Math.sin(this.faz), c = Math.cos(this.faz);
    const bacak = (0.5 + kosu * 0.35) * adim, kol = (0.38 + kosu * 0.45) * adim;
    this.don("UpperLegL", s * bacak); this.don("UpperLegR", -s * bacak);
    /* diz: bacak geriye giderken bükülür (ayak geri) */
    this.don("LowerLegL", -(Math.max(0, -s) * 0.9 + 0.1) * bacak * 1.3); this.don("LowerLegR", -(Math.max(0, s) * 0.9 + 0.1) * bacak * 1.3);
    const nefes = Math.sin(t * 2) * 0.025 * (1 - adim);
    this.don("UpperArmL", -s * kol + nefes); this.don("UpperArmR", s * kol + nefes + etkilesim * 1.2);
    this.don("LowerArmL", (0.25 + kosu * 0.6) * adim + 0.12); this.don("LowerArmR", (0.25 + kosu * 0.6) * adim + 0.12 + etkilesim * 0.5);
    this.don("Chest", kosu * 0.12 + nefes * 0.5);
    this.don("Head", -kosu * 0.08);
    /* adımda gövde hafifçe iner kalkar */
    this.model.position.y = this.tabanY + (Math.abs(c) * 0.05 - 0.025) * adim;
  }
  private kemikYeri(ad: Kemik) { const k = this.kemik.get(ad)!; const p = new THREE.Vector3(); k.b.getWorldPosition(p); return p; }
  /** kışlık: kırmızı-beyaz bere ve atkı (2. bölümde bilim insanından) */
  kislik: THREE.Group[] = [];
  private kislikKur() {
    this.kok.updateMatrixWorld(true);
    const bas = this.kemik.get("Head"), gogus = this.kemik.get("Chest") ?? this.kemik.get("Neck"); if (!bas || !gogus) return;
    const kirmizi = new THREE.MeshStandardMaterial({ color: 0xc8283a, roughness: 0.9 }), beyaz = new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.95 });
    const kafa = this.kemikYeri("Head");
    const bere = new THREE.Group();
    const kubbe = new THREE.Mesh(new THREE.SphereGeometry(0.128, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), kirmizi); kubbe.scale.set(1, 0.95, 1.05); bere.add(kubbe);
    const kenar = new THREE.Mesh(new THREE.TorusGeometry(0.124, 0.026, 10, 28), beyaz); kenar.rotation.x = Math.PI / 2; kenar.scale.set(1, 1.08, 1); bere.add(kenar);
    for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.TorusGeometry(0.118 - i * 0.022, 0.008, 6, 24), beyaz); s.rotation.x = Math.PI / 2; s.position.y = 0.035 + i * 0.03; bere.add(s); }
    const ponpon = new THREE.Mesh(new THREE.IcosahedronGeometry(0.045, 1), beyaz); ponpon.position.y = 0.135; bere.add(ponpon);
    bere.position.copy(kafa).add(new THREE.Vector3(0, 0.19, 0.005));
    const atki = new THREE.Group();
    const boyun = this.kemikYeri("Neck");
    const halka = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.034, 10, 24), kirmizi); halka.rotation.x = Math.PI / 2 - 0.15; atki.add(halka);
    for (const [y, m] of [[-0.06, beyaz], [-0.12, kirmizi], [-0.18, beyaz], [-0.24, kirmizi]] as const) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 0.02), m); p.position.set(0.045, y, 0.085); p.rotation.z = 0.06; atki.add(p); }
    atki.position.copy(boyun).add(new THREE.Vector3(0, 0.02, 0.01));
    for (const [g, kemik] of [[bere, bas], [atki, gogus]] as const) { g.traverse((o) => { o.castShadow = true; }); this.kok.add(g); kemik.b.attach(g); g.visible = false; this.kislik.push(g); }
  }
  /** kislik[0]: bere, kislik[1]: atkı */
  kislikGiy(bere: boolean, atki = bere) { if (this.kislik[0]) this.kislik[0].visible = bere; if (this.kislik[1]) this.kislik[1].visible = atki; }
  /** gözlük: kafa kemiğine bağlı iki çember ve köprü */
  private gozlukKur() {
    const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0x1d1b29, roughness: 0.3, metalness: 0.4 }), cam = new THREE.MeshStandardMaterial({ color: 0x9fd2ff, roughness: 0.05, transparent: true, opacity: 0.35 });
    for (const x of [-0.045, 0.045]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.006, 8, 20), m); r.position.x = x; g.add(r); const c = new THREE.Mesh(new THREE.CircleGeometry(0.03, 20), cam); c.position.x = x; g.add(c); }
    const kopru = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.006, 0.006), m); g.add(kopru);
    for (const x of [-0.078, 0.078]) { const sap = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.006, 0.1), m); sap.position.set(x, 0, -0.05); g.add(sap); }
    this.kok.updateMatrixWorld(true);
    const bas = this.kemik.get("Head"); if (!bas) return;
    const kafa = this.kemikYeri("Head");
    /* kafanın ön yüzü +z: gözler kafa kemiğinin biraz üstünde ve önünde */
    g.position.copy(kafa).add(new THREE.Vector3(0, 0.12, 0.11));
    this.kok.add(g); bas.b.attach(g);
    g.visible = false; this.gozluk = g;
  }
  /** el feneri: sağ elde, ışığı ileri */
  private fenerKur() {
    const f = new THREE.Group();
    const govde = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.2, 16), new THREE.MeshStandardMaterial({ color: 0x2b2f3a, roughness: 0.4, metalness: 0.5 }));
    govde.rotation.x = Math.PI / 2; f.add(govde);
    const lamba = new THREE.Mesh(new THREE.CircleGeometry(0.028, 16), new THREE.MeshStandardMaterial({ color: 0xfff4d0, emissive: 0xfff0c0, emissiveIntensity: 3 })); lamba.position.z = 0.101; f.add(lamba);
    const isik = new THREE.SpotLight(0xfff1cf, 0, 30, 0.42, 0.55, 1.1); isik.position.set(0, 0, 0.1); isik.target.position.set(0, -0.55, 8); isik.castShadow = true; isik.shadow.mapSize.set(1024, 1024);
    f.add(isik, isik.target);
    f.position.set(-0.28, 1.0, 0.28); this.kok.add(f);
    f.visible = false; this.fener = f; this.feneriIsigi = isik;
  }
  feneriYak(acik: boolean) { if (this.fener && this.feneriIsigi) { this.fener.visible = acik; this.feneriIsigi.intensity = acik ? 90 : 0; } }
}

