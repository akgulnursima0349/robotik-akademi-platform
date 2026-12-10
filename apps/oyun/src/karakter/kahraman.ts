/* İnsan karakterleri: kahraman (kız ya da erkek), Selim Hoca, çoban. İskeletle kodda yapılan yürüme animasyonu,
   yüz ifadeleri ve takılan aksesuarlar. Modeller: araclar/modeller/uret.py → public/modeller/sra/. */
import * as THREE from "three";
import { boyaGetir, kopya } from "../varlik/varliklar";
import { Yuz } from "./yuz";

export type Cinsiyet = "kiz" | "erkek";
/** ara sahnelerde el kol hareketleri */
export type Hareket = "el-salla" | "kapi-cal" | "egil" | "uzan" | "tasi" | "ag" | "anlat" | "dinle";
export type KarakterModeli = "kahraman-kiz" | "kahraman-erkek" | "hoca" | "coban" | "bekci" | "usta" | "balikci" | "koylu-kadin-1" | "koylu-kadin-2" | "koylu-erkek-1" | "koylu-erkek-2" | "makasci" | "degirmenci" | "cini-ustasi" | "muze-gorevlisi" | "madenci" | "mihmandar" | "hakem" | "kaplici" | "muzeci";
const BOY: Record<KarakterModeli, number> = { "kahraman-kiz": 1.45, "kahraman-erkek": 1.48, hoca: 1.72, coban: 1.7, bekci: 1.68, usta: 1.72, balikci: 1.7, "koylu-kadin-1": 1.6, "koylu-kadin-2": 1.56, "koylu-erkek-1": 1.74, "koylu-erkek-2": 1.7, makasci: 1.74, degirmenci: 1.7, "cini-ustasi": 1.62, "muze-gorevlisi": 1.66, madenci: 1.73, mihmandar: 1.64, hakem: 1.66, kaplici: 1.72, muzeci: 1.62 };
const KEMIKLER = ["Hips", "Torso", "Chest", "Neck", "Head", "UpperArmL", "UpperArmR", "LowerArmL", "LowerArmR", "HandL", "HandR", "UpperLegL", "UpperLegR", "LowerLegL", "LowerLegR", "FootL", "FootR"] as const;
type Kemik = (typeof KEMIKLER)[number];

export class Karakter {
  readonly kok = new THREE.Group();
  private model!: THREE.Object3D;
  private kemik = new Map<Kemik, { b: THREE.Bone; q0: THREE.Quaternion; p0: THREE.Vector3 }>();
  private faz = 0;
  private tabanY = 0;
  hiz = 0;
  /** el kol hareketi (yürürken de oynar); ağırlığı yumuşakça açılıp kapanır */
  hareket: Hareket | null = null;
  private hareketAgirlik = 0;
  private hareketSon: Hareket | null = null;
  private hareketZaman = 0;
  /** konuşma jesti kalan süre (sn): bitince anlatma dinlemeye döner */
  private jestSure = 0;
  /** konuşma çeşitliliği: her karakter jestlerini biraz farklı yapar */
  private jestTohum = Math.random() * 10;
  gozluk?: THREE.Group;
  fener?: THREE.Group;
  feneriIsigi?: THREE.SpotLight;
  yuz!: Yuz;
  /** göz hizasındaki nokta: konuşma kamerası buraya bakar */
  gozNoktasi: THREE.Object3D | null = null;

  /** her kemik için: dinlenme dönüşü ve karakterin yan ekseninin (x) kemiğin kendi eksenindeki karşılığı */
  private eksen = new Map<Kemik, { x: THREE.Vector3; z: THREE.Vector3; isaret: number }>();
  /** kahraman: cinsiyet; ötekiler: model adı */
  static async yukle(c: Cinsiyet | KarakterModeli): Promise<Karakter> {
    const k = new Karakter();
    const ad: KarakterModeli = c === "kiz" ? "kahraman-kiz" : c === "erkek" ? "kahraman-erkek" : c;
    const { kok } = await kopya("sra/" + ad);
    boyaGetir(kok, BOY[ad]);
    k.model = kok; k.tabanY = kok.position.y; k.kok.add(kok);
    kok.traverse((o) => { const b = o as THREE.Bone; if (b.isBone && (KEMIKLER as readonly string[]).includes(b.name)) k.kemik.set(b.name as Kemik, { b, q0: b.quaternion.clone(), p0: b.position.clone() }); });
    k.gozNoktasi = kok.getObjectByName("goz_noktasi") ?? null;
    k.yuz = new Yuz(kok);
    k.iskeletHazirla();
    if (ad.startsWith("kahraman")) { k.gozlukKur(); k.kislikKur(); k.fenerKur(); }
    return k;
  }
  /** adlı noktanın dünya konumu (yoksa kemiğin konumu ve verilen pay) */
  private nokta(ad: string, yedek: Kemik, pay: THREE.Vector3): THREE.Vector3 {
    const n = this.model.getObjectByName(ad), v = new THREE.Vector3();
    if (n) return n.getWorldPosition(v);
    return this.kemikYeri(yedek).add(pay);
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
    this.yuz?.guncelle(dt, t);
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
    this.hareketUygula(dt);
  }
  /** konuşmada: konuşan süre boyunca el kol hareketiyle anlatır, sonra dinler */
  konusmaJesti(sure: number) { if (this.hareket && this.hareket !== "anlat" && this.hareket !== "dinle") return; this.hareket = "anlat"; this.jestSure = sure; }
  /** konuşmada dinleyen: arada başını sallar */
  dinle() { if (this.hareket && this.hareket !== "anlat" && this.hareket !== "dinle") return; if (this.hareket !== "anlat" || this.jestSure <= 0) this.hareket = "dinle"; }
  /** konuşma bitti: jestler yumuşakça söner (ara sahne hareketine dokunmaz) */
  jestBitir() { if (this.hareket === "anlat" || this.hareket === "dinle") this.hareket = null; this.jestSure = 0; }
  /** ara sahne hareketi: yürüme duruşunun üstüne, ağırlıkla karışarak */
  private hareketUygula(dt: number) {
    if (this.hareket === "anlat") { this.jestSure -= dt; if (this.jestSure <= 0) this.hareket = "dinle"; }
    if (this.hareket) { if (this.hareket !== this.hareketSon) this.hareketZaman = 0; this.hareketSon = this.hareket; }
    this.hareketAgirlik += ((this.hareket ? 1 : 0) - this.hareketAgirlik) * (1 - Math.exp(-dt * 7));
    if (this.hareketAgirlik < 0.01 || !this.hareketSon) return;
    this.hareketZaman += dt;
    const w = this.hareketAgirlik, t = this.hareketZaman;
    /* kemiğin şimdiki dönüşünü hareketin dönüşüne doğru w kadar karıştır */
    const karis = (ad: Kemik, ileri: number, yana = 0) => {
      const k = this.kemik.get(ad), e = this.eksen.get(ad); if (!k || !e) return;
      const simdi = k.b.quaternion.clone();
      this.don(ad, ileri, yana);
      k.b.quaternion.copy(simdi.slerp(k.b.quaternion.clone(), w));
    };
    switch (this.hareketSon) {
      case "el-salla": {
        karis("UpperArmR", 2.75, 0); karis("LowerArmR", 0.35 + Math.sin(t * 9) * 0.45);
        karis("Head", -0.05); break;
      }
      case "kapi-cal": {
        const vur = Math.max(0, Math.sin(t * 11));
        karis("UpperArmR", 1.45 + vur * 0.12); karis("LowerArmR", 1.1 - vur * 0.55); karis("Chest", 0.08); break;
      }
      case "egil": {
        karis("Chest", 0.45); karis("Head", 0.25); karis("UpperArmL", 0.8); karis("UpperArmR", 0.8);
        karis("LowerArmL", 0.3); karis("LowerArmR", 0.3); karis("UpperLegL", 0.55); karis("UpperLegR", 0.55);
        karis("LowerLegL", -1.0); karis("LowerLegR", -1.0);
        this.model.position.y -= 0.16 * w; break;
      }
      case "uzan": {
        karis("UpperArmL", 2.6); karis("UpperArmR", 2.75); karis("LowerArmL", 0.25); karis("LowerArmR", 0.2); karis("Chest", -0.12); karis("Head", -0.25); break;
      }
      case "tasi": {
        karis("UpperArmL", 0.75); karis("UpperArmR", 0.75); karis("LowerArmL", 1.15); karis("LowerArmR", 1.15); break;
      }
      case "anlat": {
        /* konuşurken eller önde, iki farklı ritimde; baş ve gövde hafifçe eşlik eder */
        const u = t + this.jestTohum, vurgu = Math.max(0, Math.sin(u * 1.9)) ** 2;
        karis("UpperArmR", 0.5 + 0.22 * Math.sin(u * 2.3) + vurgu * 0.18, -0.12 * Math.sin(u * 1.4));
        karis("LowerArmR", 1.05 + 0.35 * Math.sin(u * 3.1 + 1));
        karis("UpperArmL", 0.3 + 0.16 * Math.sin(u * 1.7 + 2), 0.08 * Math.sin(u * 1.1));
        karis("LowerArmL", 0.75 + 0.25 * Math.sin(u * 2.6));
        karis("Head", 0.05 * Math.sin(u * 2.9) - vurgu * 0.05, 0.06 * Math.sin(u * 0.9));
        karis("Chest", 0.03 * Math.sin(u * 1.3) + vurgu * 0.03);
        break;
      }
      case "dinle": {
        /* dinleyen: birkaç saniyede bir iki kez başını sallar */
        const u = (t + this.jestTohum) % 3.6, sal = u < 1.1 ? Math.sin(u * Math.PI * 2 / 0.55) * 0.09 * Math.sin(u / 1.1 * Math.PI) : 0;
        karis("Head", 0.04 + Math.max(0, sal) * 1.2);
        break;
      }
      case "ag": {
        const c = Math.sin(t * 3);
        karis("Chest", 0.35 + c * 0.12); karis("UpperArmL", 1.0 + c * 0.45); karis("UpperArmR", 1.0 - c * 0.45);
        karis("LowerArmL", 0.6); karis("LowerArmR", 0.6); break;
      }
    }
  }
  /** elin dünyadaki yeri (taşınan nesne için) */
  elYeri(sag = true): THREE.Vector3 {
    const v = new THREE.Vector3(); (this.kemik.get(sag ? "HandR" : "HandL")?.b ?? this.kok).getWorldPosition(v); return v;
  }
  private kemikYeri(ad: Kemik) { const k = this.kemik.get(ad)!; const p = new THREE.Vector3(); k.b.getWorldPosition(p); return p; }
  /** kışlık: kırmızı-beyaz bere ve atkı (2. bölümde bilim insanından) */
  kislik: THREE.Group[] = [];
  private kislikKur() {
    this.kok.updateMatrixWorld(true);
    const bas = this.kemik.get("Head"), gogus = this.kemik.get("Chest") ?? this.kemik.get("Neck"); if (!bas || !gogus) return;
    const kirmizi = new THREE.MeshStandardMaterial({ color: 0xc8283a, roughness: 0.9 }), beyaz = new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.95 });
    const bere = new THREE.Group();
    const kubbe = new THREE.Mesh(new THREE.SphereGeometry(0.128, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), kirmizi); kubbe.scale.set(1, 0.95, 1.05); bere.add(kubbe);
    const kenar = new THREE.Mesh(new THREE.TorusGeometry(0.124, 0.026, 10, 28), beyaz); kenar.rotation.x = Math.PI / 2; kenar.scale.set(1, 1.08, 1); bere.add(kenar);
    for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.TorusGeometry(0.118 - i * 0.022, 0.008, 6, 24), beyaz); s.rotation.x = Math.PI / 2; s.position.y = 0.035 + i * 0.03; bere.add(s); }
    const ponpon = new THREE.Mesh(new THREE.IcosahedronGeometry(0.045, 1), beyaz); ponpon.position.y = 0.135; bere.add(ponpon);
    /* berenin kenarı başın tepesinden biraz aşağıda */
    bere.position.copy(this.nokta("bas_tepesi", "Head", new THREE.Vector3(0, 0.26, 0))).add(new THREE.Vector3(0, -0.075, 0.005));
    const atki = new THREE.Group();
    const boyun = this.nokta("boyun_noktasi", "Neck", new THREE.Vector3());
    const halka = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.034, 10, 24), kirmizi); halka.rotation.x = Math.PI / 2 - 0.15; atki.add(halka);
    for (const [y, m] of [[-0.06, beyaz], [-0.12, kirmizi], [-0.18, beyaz], [-0.24, kirmizi]] as const) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 0.02), m); p.position.set(0.045, y, 0.085); p.rotation.z = 0.06; atki.add(p); }
    atki.position.copy(boyun).add(new THREE.Vector3(0, 0.02, 0.01));
    /* şampiyonluk madalyası: kırmızı-beyaz kurdele, altın disk göğüste */
    const madalya = new THREE.Group(), altin = new THREE.MeshStandardMaterial({ color: 0xe6b422, roughness: 0.3, metalness: 0.8 });
    const kurdele = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.012, 6, 28, Math.PI * 1.2), kirmizi); kurdele.rotation.set(Math.PI / 2 - 0.5, 0, Math.PI * 0.4 + Math.PI); kurdele.position.set(0, -0.02, 0.03); madalya.add(kurdele);
    const disk = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.012, 20), altin); disk.rotation.x = Math.PI / 2; disk.position.set(0, -0.14, 0.11); madalya.add(disk);
    const yildiz = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.016, 5), beyaz); yildiz.rotation.x = Math.PI / 2; yildiz.position.set(0, -0.14, 0.115); madalya.add(yildiz);
    madalya.position.copy(boyun);
    for (const [g, kemik] of [[bere, bas], [atki, gogus], [madalya, gogus]] as const) { g.traverse((o) => { o.castShadow = true; }); this.kok.add(g); kemik.b.attach(g); g.visible = false; this.kislik.push(g); }
  }
  /** kislik[2]: turnuvanın madalyası */
  madalyaTak(v: boolean) { if (this.kislik[2]) this.kislik[2].visible = v; }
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
    /* gözlük göz hizasında, yüzün hemen önünde */
    g.position.copy(this.nokta("goz_noktasi", "Head", new THREE.Vector3(0, 0.12, 0.11))).add(new THREE.Vector3(0, 0, 0.012));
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
    /* ışık gizlenen gövdenin dışında ve hep sahnede: yakıp söndürmek ışık sayısını değiştirmez, gölgelendiriciler yeniden derlenmez (takılma olmaz) */
    isik.position.set(-0.28, 1.0, 0.38); isik.target.position.set(-0.28, 0.45, 8.28);
    this.kok.add(isik, isik.target);
    f.position.set(-0.28, 1.0, 0.28); this.kok.add(f);
    f.visible = false; this.fener = f; this.feneriIsigi = isik;
  }
  feneriYak(acik: boolean) { if (this.fener && this.feneriIsigi) { this.fener.visible = acik; this.feneriIsigi.intensity = acik ? 90 : 0; } }
}

