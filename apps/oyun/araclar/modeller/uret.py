"""Oyunun karakter ve hayvan modellerini üretir (Blender'ın Python modülü, bpy).
Kullanım: python3 apps/oyun/araclar/modeller/uret.py   (pip install bpy)
Çıktı: apps/oyun/public/modeller/sra/*.glb  — modeller bu betikle yeniden üretilebilir, lisansı projenin kendisi.

Biçim: az çokgenli, düz gölgeli parçalar; her parça tek bir kemiğe bağlı (katı deri).
İnsanlar T duruşunda; kemik adları oyundaki yürüme animasyonunun beklediği gibi (Hips, Chest, Head, UpperArmL…).
Yüz ifadeleri şekil anahtarlarıyla: agiz_acik, goz_kapali, gulumse, saskin, dusunceli, uzgun.
Karabaş ve koyunun animasyonları kare kare: Bekle, Yuru, Kos, Otur, Havla, KuyrukSalla, Kokla (koyun: Bekle, Otla, Yuru).
Blender ekseni: Z yukarı, karakter −Y'ye bakar (glTF'te +Z'ye döner); karakterin solu +X.
"""
import math
import os
import sys

import bpy  # bmesh ve mathutils bpy yüklendikten sonra gelir
import bmesh
from mathutils import Euler, Matrix, Vector

BURA = os.path.dirname(os.path.abspath(__file__))
CIKTI = os.path.normpath(os.path.join(BURA, "../../public/modeller/sra"))


# ---------------------------------------------------------------- yardımcılar
def temizle():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def srgb(h):
    """#rrggbb → doğrusal renk"""
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c] + [1.0]


_malzemeler = {}


def malzeme(ad, renk, puruz=0.85, parlak=0.0):
    anahtar = (ad, renk)
    if anahtar in _malzemeler:
        return _malzemeler[anahtar]
    m = bpy.data.materials.new(ad)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = srgb(renk)
    b.inputs["Roughness"].default_value = puruz
    b.inputs["Metallic"].default_value = parlak
    _malzemeler[anahtar] = m
    return m


class Parca:
    """bmesh ile kurulan, tek kemiğe bağlı bir parça"""

    def __init__(self, ad, kemik, mat, gruplar=()):
        self.ad, self.kemik, self.mat, self.gruplar = ad, kemik, mat, list(gruplar)
        self.bm = bmesh.new()

    def kure(self, r, merkez, olcek=(1, 1, 1), u=10, v=7, don=(0, 0, 0)):
        g = bmesh.ops.create_uvsphere(self.bm, u_segments=u, v_segments=v, radius=r)
        self._yerlestir(g["verts"], merkez, olcek, don)
        return self

    def ikosa(self, r, merkez, olcek=(1, 1, 1), bol=1, don=(0, 0, 0)):
        g = bmesh.ops.create_icosphere(self.bm, subdivisions=bol, radius=r)
        self._yerlestir(g["verts"], merkez, olcek, don)
        return self

    def kutu(self, boyut, merkez, don=(0, 0, 0)):
        g = bmesh.ops.create_cube(self.bm, size=1.0)
        self._yerlestir(g["verts"], merkez, boyut, don)
        return self

    def silindir(self, r1, r2, boy, merkez, eksen="z", kenar=8, don=(0, 0, 0), kapak=True):
        g = bmesh.ops.create_cone(self.bm, cap_ends=kapak, cap_tris=False, segments=kenar, radius1=r1, radius2=r2, depth=boy)
        d = {"z": (0, 0, 0), "x": (0, math.pi / 2, 0), "y": (math.pi / 2, 0, 0)}[eksen]
        d = tuple(a + b for a, b in zip(d, don))
        self._yerlestir(g["verts"], merkez, (1, 1, 1), d)
        return self

    def halka(self, R, r, merkez, don=(0, 0, 0), u=14, v=5):
        """simit (gözlük çerçevesi): XZ düzleminde, −Y'ye bakar"""
        vs = []
        for i in range(u):
            a = 2 * math.pi * i / u
            for j in range(v):
                b = 2 * math.pi * j / v
                vs.append(self.bm.verts.new(((R + r * math.cos(b)) * math.cos(a), r * math.sin(b), (R + r * math.cos(b)) * math.sin(a))))
        for i in range(u):
            for j in range(v):
                a, b, c, d = vs[i * v + j], vs[((i + 1) % u) * v + j], vs[((i + 1) % u) * v + (j + 1) % v], vs[i * v + (j + 1) % v]
                self.bm.faces.new((a, b, c, d))
        self._yerlestir(vs, merkez, (1, 1, 1), don)
        return self

    def _yerlestir(self, verts, merkez, olcek, don):
        m = Matrix.Translation(Vector(merkez)) @ Euler(don).to_matrix().to_4x4() @ Matrix.Diagonal((*olcek, 1))
        bmesh.ops.transform(self.bm, matrix=m, verts=verts)

    def nesne(self):
        me = bpy.data.meshes.new(self.ad)
        self.bm.to_mesh(me)
        self.bm.free()
        o = bpy.data.objects.new(self.ad, me)
        bpy.context.scene.collection.objects.link(o)
        me.materials.append(self.mat)
        # köşeler paylaşılır (dosya küçük kalır); düz gölgeleme oyunda malzemeyle yapılır (flatShading)
        for p in me.polygons:
            p.use_smooth = True
        for g in [self.kemik] + self.gruplar:
            vg = o.vertex_groups.new(name=g)
            vg.add(list(range(len(me.vertices))), 1.0, "REPLACE")
        return o


def iskelet(ad, kemikler):
    """kemikler: [(ad, bas, uc, ebeveyn)]"""
    arm = bpy.data.armatures.new(ad + "_iskelet")
    o = bpy.data.objects.new(ad, arm)
    bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.mode_set(mode="EDIT")
    for k, bas, uc, ebeveyn in kemikler:
        e = arm.edit_bones.new(k)
        e.head, e.tail = Vector(bas), Vector(uc)
        e.roll = 0
        if ebeveyn:
            e.parent = arm.edit_bones[ebeveyn]
    bpy.ops.object.mode_set(mode="OBJECT")
    return o


def birlestir(ad, parcalar, arm):
    nesneler = [p.nesne() for p in parcalar]
    bpy.ops.object.select_all(action="DESELECT")
    for n in nesneler:
        n.select_set(True)
    bpy.context.view_layer.objects.active = nesneler[0]
    bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    o.name = ad
    o.data.name = ad
    o.parent = arm
    mod = o.modifiers.new("iskelet", "ARMATURE")
    mod.object = arm
    return o


def sekil_anahtari(o, ad, degistir):
    """degistir(grup_adlari, konum) → yeni konum ya da None"""
    if not o.data.shape_keys:
        o.shape_key_add(name="Basis")
    k = o.shape_key_add(name=ad)
    gad = {g.index: g.name for g in o.vertex_groups}
    for v in o.data.vertices:
        adlar = {gad[g.group] for g in v.groups if g.weight > 0.5}
        yeni = degistir(adlar, Vector(v.co))
        if yeni is not None:
            k.data[v.index].co = yeni
    k.value = 0.0  # başlangıçta etkisiz (glTF'te ağırlık 0)


def merkezi(o, grup):
    gi = o.vertex_groups[grup].index
    vs = [v.co for v in o.data.vertices if any(g.group == gi for g in v.groups)]
    return sum(vs, Vector()) / len(vs) if vs else Vector()


def bos_nokta(ad, arm, kemik, konum):
    """kemiğe bağlı adlı boş düğüm (oyun gözlük, bere, el feneri ve kamera için kullanır)"""
    e = bpy.data.objects.new(ad, None)
    bpy.context.scene.collection.objects.link(e)
    e.parent = arm
    e.parent_type = "BONE"
    e.parent_bone = kemik
    bpy.context.view_layer.update()
    e.matrix_world = Matrix.Translation(Vector(konum))
    return e


def disari(ad):
    os.makedirs(CIKTI, exist_ok=True)
    yol = os.path.join(CIKTI, ad + ".glb")
    bpy.ops.export_scene.gltf(filepath=yol, export_format="GLB", export_animations=True, export_animation_mode="ACTIONS", export_morph=True,
                              export_morph_normal=False, export_try_sparse_sk=True, export_try_omit_sparse_sk=True, export_morph_animation=False, export_skins=True, export_def_bones=False, export_yup=True, export_apply=False,
                              export_force_sampling=True, export_frame_range=False, export_materials="EXPORT", export_extras=False)
    print(f"{ad}.glb  {os.path.getsize(yol) // 1024} KB")


# ---------------------------------------------------------------- insan
def insan(ad, boy, ten, sac, ust, alt, ayakkabi, sac_bicimi, ekler=(), oran=None):
    """Çocuk ya da yetişkin. boy: metre. oran: baş büyüklüğü (çocukta büyük)."""
    temizle()
    _malzemeler.clear()
    o = oran or {}
    bas_r = o.get("bas", 0.135) * boy / 1.45
    s = boy / 1.45  # 1,45 m çocuğa göre ölçek
    b_ust = boy - 0.0  # baş tepesi
    bas_m = boy - bas_r * 1.05  # baş merkezi
    boyun_ust = bas_m - bas_r * 0.92
    omuz = boyun_ust - 0.06 * s
    kalca = o.get("kalca", 0.66) * s
    diz = kalca * 0.53
    bilek = 0.07 * s
    omuz_x = o.get("omuz", 0.145) * s
    kol = o.get("kol", 0.52) * s
    bacak_x = 0.075 * s
    kemikler = [
        ("Hips", (0, 0, kalca), (0, 0, kalca + 0.09 * s), None),
        ("Torso", (0, 0, kalca + 0.09 * s), (0, 0, kalca + 0.22 * s), "Hips"),
        ("Chest", (0, 0, kalca + 0.22 * s), (0, 0, boyun_ust - 0.02 * s), "Torso"),
        ("Neck", (0, 0, boyun_ust - 0.02 * s), (0, 0, boyun_ust + 0.03 * s), "Chest"),
        ("Head", (0, 0, boyun_ust + 0.03 * s), (0, 0, b_ust), "Neck"),
    ]
    for yan, i in (("L", 1), ("R", -1)):
        kemikler += [
            (f"UpperArm{yan}", (i * omuz_x, 0, omuz), (i * (omuz_x + kol * 0.42), 0, omuz), "Chest"),
            (f"LowerArm{yan}", (i * (omuz_x + kol * 0.42), 0, omuz), (i * (omuz_x + kol * 0.82), 0, omuz), f"UpperArm{yan}"),
            (f"Hand{yan}", (i * (omuz_x + kol * 0.82), 0, omuz), (i * (omuz_x + kol), 0, omuz), f"LowerArm{yan}"),
            (f"UpperLeg{yan}", (i * bacak_x, 0, kalca), (i * bacak_x, 0, diz), "Hips"),
            (f"LowerLeg{yan}", (i * bacak_x, 0, diz), (i * bacak_x, 0, bilek), f"UpperLeg{yan}"),
            (f"Foot{yan}", (i * bacak_x, 0, bilek), (i * bacak_x, -0.12 * s, 0.02), f"LowerLeg{yan}"),
        ]
    arm = iskelet(ad, kemikler)
    M = {k: malzeme(k, v) for k, v in {"ten": ten, "sac": sac, "ust": ust, "alt": alt, "ayakkabi": ayakkabi,
                                       "goz_ak": "#fbf8f2", "goz": "#2a1d17", "agiz": "#7a2e2e", "kas": sac if sac_bicimi != "kel" else "#8a8580",
                                       "yanak": "#f2a593"}.items()}
    P = []
    # baş ve yüz
    br = bas_r
    P.append(Parca("bas", "Head", M["ten"]).kure(br, (0, 0, bas_m), (1.0, 0.95, 1.08), u=12, v=9))
    P.append(Parca("burun", "Head", M["ten"]).ikosa(br * 0.13, (0, -br * 0.97, bas_m - br * 0.12), (1, 0.8, 0.9), bol=1))
    P.append(Parca("kulakL", "Head", M["ten"]).kure(br * 0.2, (br * 0.98, 0, bas_m - br * 0.05), (0.5, 0.8, 1), u=6, v=5))
    P.append(Parca("kulakR", "Head", M["ten"]).kure(br * 0.2, (-br * 0.98, 0, bas_m - br * 0.05), (0.5, 0.8, 1), u=6, v=5))
    for yan, i in (("L", 1), ("R", -1)):
        gx, gz, gy = i * br * 0.36, bas_m + br * 0.08, -br * 0.86
        P.append(Parca(f"gozak{yan}", "Head", M["goz_ak"], [f"f_goz{yan}"]).kure(br * 0.2, (gx, gy, gz), (1, 0.55, 1.15), u=10, v=7))
        P.append(Parca(f"gozbebek{yan}", "Head", M["goz"], [f"f_goz{yan}"]).kure(br * 0.125, (gx, gy - br * 0.1, gz - br * 0.01), (1, 0.5, 1.15), u=8, v=6))
        P.append(Parca(f"kas{yan}", "Head", M["kas"], [f"f_kas{yan}"]).kutu((br * 0.3, br * 0.06, br * 0.06), (gx, gy - br * 0.02, gz + br * 0.3), don=(0, i * 0.12, 0)))
        P.append(Parca(f"yanak{yan}", "Head", M["yanak"]).kure(br * 0.12, (i * br * 0.55, -br * 0.8, bas_m - br * 0.22), (1, 0.3, 0.7), u=8, v=5))
    # ağız: ince yatay şerit; uçları gülümsemede yukarı kalkar
    P.append(Parca("agiz", "Head", M["agiz"], ["f_agiz"]).kure(br * 0.2, (0, -br * 0.94, bas_m - br * 0.42), (1, 0.35, 0.18), u=12, v=6))
    # saç
    sp = Parca("sac", "Head", M["sac"])
    if sac_bicimi == "kiz":
        sp.kure(br * 1.06, (0, br * 0.2, bas_m + br * 0.22), (1.0, 0.95, 0.9), u=12, v=8)
        sp.kure(br * 0.6, (br * 0.66, br * 0.25, bas_m - br * 0.3), (0.55, 0.85, 1.2), u=8, v=6)
        sp.kure(br * 0.6, (-br * 0.66, br * 0.25, bas_m - br * 0.3), (0.55, 0.85, 1.2), u=8, v=6)
        sp.kure(br * 0.32, (0, br * 1.05, bas_m + br * 0.05), u=8, v=6)  # topuz bağı
        sp.kure(br * 0.45, (0, br * 1.25, bas_m - br * 0.55), (0.8, 0.8, 1.6), u=8, v=6)  # at kuyruğu
        sp.kure(br * 0.5, (0, -br * 0.62, bas_m + br * 0.8), (1.45, 0.55, 0.33), u=10, v=6)  # perçem: kaşların üstünde
    elif sac_bicimi == "erkek":
        sp.kure(br * 1.06, (0, br * 0.2, bas_m + br * 0.24), (1.0, 0.95, 0.9), u=12, v=8)
        sp.ikosa(br * 0.4, (br * 0.2, -br * 0.6, bas_m + br * 0.8), (1.4, 0.6, 0.42), bol=1)
        sp.ikosa(br * 0.34, (-br * 0.3, -br * 0.56, bas_m + br * 0.78), (1.2, 0.6, 0.42), bol=1)
    elif sac_bicimi == "kel":
        sp.kure(br * 1.03, (0, br * 0.3, bas_m - br * 0.05), (1.0, 0.75, 0.75), u=12, v=8)
    else:  # kasket altında kısa saç
        sp.kure(br * 1.04, (0, br * 0.12, bas_m + br * 0.05), (1.0, 0.96, 0.9), u=12, v=8)
    P.append(sp)
    # boyun ve gövde
    P.append(Parca("boyun", "Neck", M["ten"]).silindir(br * 0.32, br * 0.3, 0.1 * s, (0, 0, boyun_ust - 0.01 * s), kenar=8))
    govde_alt, govde_ust = kalca - 0.03 * s, omuz + 0.03 * s
    P.append(Parca("gogus", "Chest", M["ust"]).silindir(0.13 * s, 0.155 * s, govde_ust - (kalca + 0.2 * s), (0, 0, (govde_ust + kalca + 0.2 * s) / 2), kenar=10, don=(0, 0, 0)))
    P.append(Parca("omuzlar", "Chest", M["ust"]).kure(0.16 * s, (0, 0, omuz - 0.01 * s), (1.12, 0.62, 0.42), u=10, v=6))
    P.append(Parca("karin", "Torso", M["ust"]).silindir(0.125 * s, 0.13 * s, 0.24 * s, (0, 0, kalca + 0.1 * s), kenar=10))
    P.append(Parca("kalca", "Hips", M["alt"]).silindir(0.12 * s, 0.125 * s, 0.1 * s, (0, 0, kalca - 0.005 * s), kenar=10))
    for yan, i in (("L", 1), ("R", -1)):
        x0 = i * omuz_x
        P.append(Parca(f"pazi{yan}", f"UpperArm{yan}", M["ust"]).silindir(0.045 * s, 0.04 * s, kol * 0.44, (x0 + i * kol * 0.21, 0, omuz), eksen="x", kenar=7))
        P.append(Parca(f"omuzyuv{yan}", f"UpperArm{yan}", M["ust"]).kure(0.05 * s, (x0, 0, omuz), u=8, v=6))
        P.append(Parca(f"onkol{yan}", f"LowerArm{yan}", M["ust"]).silindir(0.038 * s, 0.033 * s, kol * 0.42, (x0 + i * kol * 0.62, 0, omuz), eksen="x", kenar=7))
        P.append(Parca(f"el{yan}", f"Hand{yan}", M["ten"]).kure(0.04 * s, (x0 + i * kol * 0.9, 0, omuz), (1.25, 0.7, 1), u=8, v=6))
        P.append(Parca(f"uyluk{yan}", f"UpperLeg{yan}", M["alt"]).silindir(0.062 * s, 0.05 * s, kalca - diz + 0.03, (i * bacak_x, 0, (kalca + diz) / 2), kenar=8))
        P.append(Parca(f"baldir{yan}", f"LowerLeg{yan}", M["alt"]).silindir(0.048 * s, 0.04 * s, diz - bilek, (i * bacak_x, 0, (diz + bilek) / 2 + 0.01), kenar=8))
        P.append(Parca(f"ayakkabi{yan}", f"Foot{yan}", M["ayakkabi"]).kure(0.06 * s, (i * bacak_x, -0.035 * s, 0.045 * s), (0.85, 1.6, 0.7), u=8, v=6))
    for e in ekler:
        e(P, M, dict(s=s, br=br, bas_m=bas_m, omuz=omuz, omuz_x=omuz_x, kol=kol, kalca=kalca, boyun_ust=boyun_ust))
    govde = birlestir(ad + "_govde", P, arm)
    # yüz ifadeleri
    goz = {y: merkezi(govde, f"f_goz{y}") for y in "LR"}
    agiz_m = merkezi(govde, "f_agiz")
    kas = {y: merkezi(govde, f"f_kas{y}") for y in "LR"}

    def ifade(adlar, c, agiz_acik=0, gulumse=0, goz_kapali=0, kas_yukari=0, kas_catik=0, uzgun=0):
        for y in "LR":
            if f"f_goz{y}" in adlar and goz_kapali:
                m = goz[y]
                return Vector((c.x, c.y, m.z + (c.z - m.z) * (1 - goz_kapali)))
            if f"f_kas{y}" in adlar:
                ic = 1 if (c.x - kas[y].x) * (1 if y == "L" else -1) < 0 else 0  # kaşın iç ucu
                return c + Vector((0, 0, br * (0.12 * kas_yukari - 0.08 * kas_catik * ic + 0.06 * kas_catik * (1 - ic) - 0.04 * uzgun * (1 - ic) + 0.06 * uzgun * ic)))
        if "f_agiz" in adlar:
            d = c - agiz_m
            uc = min(1, abs(d.x) / (br * 0.2))
            z = d.z * (1 + agiz_acik * 4.5) + br * (0.1 * gulumse * uc * uc - 0.08 * uzgun * uc * uc)
            return Vector((agiz_m.x + d.x * (1 - 0.25 * agiz_acik), c.y, agiz_m.z + z))
        return None

    sekil_anahtari(govde, "agiz_acik", lambda a, c: ifade(a, c, agiz_acik=1))
    sekil_anahtari(govde, "goz_kapali", lambda a, c: ifade(a, c, goz_kapali=0.92))
    sekil_anahtari(govde, "gulumse", lambda a, c: ifade(a, c, gulumse=1))
    sekil_anahtari(govde, "saskin", lambda a, c: ifade(a, c, kas_yukari=1, agiz_acik=0.35))
    sekil_anahtari(govde, "dusunceli", lambda a, c: ifade(a, c, kas_catik=1))
    sekil_anahtari(govde, "uzgun", lambda a, c: ifade(a, c, uzgun=1))
    # yüz grupları yalnız şekil anahtarları içindi: dışa aktarımda kemik ağırlığı sanılmasın
    for g in [g for g in govde.vertex_groups if g.name.startswith("f_")]:
        govde.vertex_groups.remove(g)
    # adlı noktalar: göz hizası (kamera, gözlük), baş tepesi (bere), boyun (atkı), sağ el (fener)
    bos_nokta("goz_noktasi", arm, "Head", (0, -br * 0.98, bas_m + br * 0.08))
    bos_nokta("bas_tepesi", arm, "Head", (0, br * 0.05, bas_m + br * 0.98))
    bos_nokta("boyun_noktasi", arm, "Neck", (0, 0, boyun_ust - 0.01 * s))
    bos_nokta("el_noktasi", arm, "HandR", (-(omuz_x + kol * 0.9), -0.02 * s, omuz))
    disari(ad)


# ---------------------------------------------------------------- insanların ekleri
def sirt_cantasi(P, M, d):
    s = d["s"]
    m = malzeme("canta", "#d98b2b")
    P.append(Parca("canta", "Chest", m).kutu((0.2 * s, 0.1 * s, 0.24 * s), (0, 0.15 * s, d["omuz"] - 0.16 * s)))
    P.append(Parca("canta_cep", "Chest", malzeme("canta_cep", "#b86f1f")).kutu((0.14 * s, 0.04 * s, 0.09 * s), (0, 0.215 * s, d["omuz"] - 0.21 * s)))
    for i in (1, -1):
        P.append(Parca(f"askı{i}", "Chest", malzeme("aski", "#7a4b1b")).kutu((0.03 * s, 0.26 * s, 0.03 * s), (i * 0.08 * s, 0.0, d["omuz"] - 0.02 * s)))


def ceket_yakasi(renk):
    def ek(P, M, d):
        s = d["s"]
        P.append(Parca("yaka", "Chest", malzeme("yaka", renk)).silindir(0.08 * s, 0.1 * s, 0.05 * s, (0, 0, d["omuz"] + 0.03 * s), kenar=10))
        P.append(Parca("fermuar", "Chest", malzeme("fermuar", "#e9e2d0")).kutu((0.012 * s, 0.01 * s, 0.3 * s), (0, -0.152 * s, d["omuz"] - 0.17 * s)))
    return ek


def gozluk_kalici(P, M, d):
    br, bm = d["br"], d["bas_m"]
    m = malzeme("cerceve", "#2a2a33", 0.4, 0.3)
    for i in (1, -1):
        # çerçeve: kapaksız halka (camın arkasındaki göz görünür)
        P.append(Parca(f"gcer{i}", "Head", m).halka(br * 0.22, br * 0.03, (i * br * 0.36, -br * 1.0, bm + br * 0.07)))
    P.append(Parca("gkopru", "Head", m).kutu((br * 0.25, br * 0.03, br * 0.03), (0, -br * 0.99, bm + br * 0.1)))


def sakal(renk):
    def ek(P, M, d):
        br, bm = d["br"], d["bas_m"]
        m = malzeme("sakal", renk)
        P.append(Parca("sakal", "Head", m).ikosa(br * 0.55, (0, -br * 0.62, bm - br * 0.62), (1.25, 0.8, 0.9), bol=1))
        P.append(Parca("biyik", "Head", m).kure(br * 0.22, (0, -br * 0.95, bm - br * 0.3), (1.8, 0.5, 0.45), u=8, v=5))
    return ek


def biyik(renk):
    def ek(P, M, d):
        br, bm = d["br"], d["bas_m"]
        P.append(Parca("biyik", "Head", malzeme("biyik", renk)).kure(br * 0.24, (0, -br * 0.95, bm - br * 0.3), (2.0, 0.55, 0.5), u=8, v=5))
    return ek


def yelek(renk):
    def ek(P, M, d):
        s = d["s"]
        m = malzeme("yelek", renk)
        P.append(Parca("yelek", "Chest", m).silindir(0.142 * s, 0.168 * s, 0.3 * s, (0, 0, d["omuz"] - 0.15 * s), kenar=10))
        P.append(Parca("yelek_alt", "Torso", m).silindir(0.137 * s, 0.142 * s, 0.16 * s, (0, 0, d["kalca"] + 0.15 * s), kenar=10))
    return ek


def kasket(renk):
    def ek(P, M, d):
        br, bm = d["br"], d["bas_m"]
        m = malzeme("kasket", renk)
        P.append(Parca("kasket", "Head", m).kure(br * 1.1, (0, br * 0.05, bm + br * 0.35), (1.0, 1.05, 0.55), u=12, v=7))
        P.append(Parca("siper", "Head", m).kure(br * 0.6, (0, -br * 0.95, bm + br * 0.4), (1.2, 0.8, 0.12), u=10, v=5))
    return ek


def baret(renk):
    """madenci bareti ve önünde kafa lambası"""
    def ek(P, M, d):
        br, bm = d["br"], d["bas_m"]
        m = malzeme("baret", renk, 0.5)
        P.append(Parca("baret", "Head", m).kure(br * 1.16, (0, br * 0.02, bm + br * 0.3), (1.0, 1.08, 0.72), u=12, v=7))
        P.append(Parca("baret_siper", "Head", m).kure(br * 1.3, (0, 0, bm + br * 0.18), (1.0, 1.1, 0.06), u=12, v=4))
        P.append(Parca("lamba", "Head", malzeme("lamba", "#fff2b0", 0.3)).silindir(br * 0.2, br * 0.22, br * 0.25, (0, -br * 1.05, bm + br * 0.5), eksen="y", kenar=10))
    return ek


def yemeni(renk, desen="#f2efe6"):
    """köylü kadının başörtüsü: başı ve ensesi örter, omuza iner; alında desenli kenar"""
    def ek(P, M, d):
        br, bm, s = d["br"], d["bas_m"], d["s"]
        m, k = malzeme("yemeni", renk), malzeme("yemeni_kenar", desen)
        P.append(Parca("yemeni", "Head", m).kure(br * 1.13, (0, br * 0.1, bm + br * 0.12), (1.0, 1.0, 1.0), u=12, v=8))
        P.append(Parca("yemeni_kenar", "Head", k).halka(br * 0.98, br * 0.07, (0, -br * 0.22, bm + br * 0.18), don=(1.25, 0, 0)))
        P.append(Parca("yemeni_ense", "Neck", m).silindir(br * 0.8, br * 1.05, 0.16 * s, (0, br * 0.25, d["boyun_ust"] - 0.02 * s), kenar=10))
    return ek


def etek(renk):
    """uzun etek: kalçadan bileğe (konuşmasız, yerinde duran köylüler için)"""
    def ek(P, M, d):
        s = d["s"]
        P.append(Parca("etek", "Hips", malzeme("etek", renk)).silindir(0.15 * s, 0.24 * s, d["kalca"] - 0.1 * s, (0, 0, (d["kalca"] + 0.1 * s) / 2), kenar=12))
    return ek


def onluk(renk):
    def ek(P, M, d):
        s = d["s"]
        P.append(Parca("onluk", "Hips", malzeme("onluk", renk)).kutu((0.24 * s, 0.03 * s, d["kalca"] * 0.62), (0, -0.2 * s, d["kalca"] * 0.62), don=(0.08, 0, 0)))
    return ek


def kepenek(P, M, d):
    """çoban kepeneği: omuzlardan sarkan keçe pelerin"""
    s = d["s"]
    m = malzeme("kepenek", "#c9b28a", 0.98)
    P.append(Parca("kepenek_omuz", "Chest", m).kure(0.2 * s, (0, 0.01 * s, d["omuz"] + 0.01 * s), (1.15, 0.85, 0.5), u=12, v=6))
    P.append(Parca("kepenek", "Chest", m).silindir(0.25 * s, 0.2 * s, 0.56 * s, (0, 0.03 * s, d["omuz"] - 0.27 * s), kenar=12))


def degnek(P, M, d):
    s = d["s"]
    x = -(d["omuz_x"] + d["kol"] * 0.9)
    P.append(Parca("degnek", "HandR", malzeme("degnek", "#7b5a3a")).silindir(0.016 * s, 0.016 * s, 1.5 * s, (x, -0.02 * s, d["omuz"] - 0.2 * s), kenar=6))
    P.append(Parca("degnek_uc", "HandR", malzeme("degnek", "#7b5a3a")).kure(0.03 * s, (x, -0.02 * s, d["omuz"] + 0.55 * s), u=6, v=5))


# köylüler: konuşmasız; giysileriyle ayrışır (yemeni, etek, önlük, kasket, yelek)
KOYLULER = {
    "koylu-kadin-1": lambda: insan("koylu-kadin-1", 1.6, "#e0b08a", "#3a2a20", "#7a3b4a", "#3d4a6b", "#2a1e16", "kasket",
                                   [yemeni("#f4f1e8", "#c0392b"), etek("#3d4a6b"), onluk("#d9a441")], oran={"bas": 0.115, "kalca": 0.6, "omuz": 0.15, "kol": 0.5}),
    "koylu-kadin-2": lambda: insan("koylu-kadin-2", 1.56, "#d39b78", "#2a201a", "#4f6b3a", "#6b3a3a", "#2a1e16", "kasket",
                                   [yemeni("#2f5f8a", "#f2d16b"), etek("#6b3a3a")], oran={"bas": 0.115, "kalca": 0.6, "omuz": 0.15, "kol": 0.5}),
    "koylu-erkek-1": lambda: insan("koylu-erkek-1", 1.74, "#c98f6a", "#3a2e26", "#d8d0c0", "#4a4a52", "#2a1e16", "kasket",
                                   [kasket("#4a4038"), yelek("#3a3a42"), biyik("#3a2e26")], oran={"bas": 0.11, "kalca": 0.64, "omuz": 0.165, "kol": 0.5}),
    "koylu-erkek-2": lambda: insan("koylu-erkek-2", 1.7, "#d9a682", "#b8b2a8", "#6b5a44", "#3e3a36", "#2a1e16", "kasket",
                                   [kasket("#2c3036"), ceket_yakasi("#5a4a36"), biyik("#c8c2b8")], oran={"bas": 0.11, "kalca": 0.63, "omuz": 0.16, "kol": 0.5}),
}


# ---------------------------------------------------------------- dört ayaklılar
def poz(arm, ad, kemik, kare, don):
    """don: (x, y, z) dönme ya da (x, y, z, dx, dy, dz) dönme ve kemiğin kendi eksenlerinde kayma"""
    pb = arm.pose.bones[kemik]
    pb.rotation_mode = "XYZ"
    pb.rotation_euler = Euler(don[:3])
    pb.location = Vector(don[3:6]) if len(don) > 3 else Vector()
    pb.keyframe_insert("rotation_euler", frame=kare)
    pb.keyframe_insert("location", frame=kare)


def eylem(arm, ad, kareler, dongu=True):
    """kareler: {kare: {kemik: (x, y, z)}}; bütün kemikler her karede yazılır"""
    a = bpy.data.actions.new(ad)
    a.use_fake_user = True
    arm.animation_data_create()
    arm.animation_data.action = a
    kemikler = [b.name for b in arm.pose.bones]
    for k, d in sorted(kareler.items()):
        for b in kemikler:
            poz(arm, ad, b, k, d.get(b, (0, 0, 0)))
    if dongu:
        # döngü: ilk kare sonda tekrar
        son = max(kareler) + (max(kareler) - min(kareler)) / (len(kareler) - 1 if len(kareler) > 1 else 1)
        for b in kemikler:
            poz(arm, ad, b, int(son), kareler[min(kareler)].get(b, (0, 0, 0)))
    # konum anahtarları: kök kemik inip kalkabilir
    arm.animation_data.action = None
    return a


def kangal():
    """Karabaş: Kangal yavrusu. Uzun bacaklı iri gövde, kalın boyun, geniş baş, kısa kalın ağız, kıvrık kuyruk;
    kum rengi post, siyah maske ve kulaklar. Kök kemik kalçada: oturunca gövde kalçanın çevresinde kalkar."""
    temizle()
    _malzemeler.clear()
    post, acik, siyah, burun = malzeme("post", "#cfae76"), malzeme("post_acik", "#e6d3ab"), malzeme("maske", "#2b241c"), malzeme("burun", "#141110")
    goz_m, dil = malzeme("goz", "#1a1410", 0.3), malzeme("dil", "#c9566a")
    H = 0.68  # omuz yüksekliği (büyüyen yavru; Kangal uzun bacaklıdır)
    G = H * 0.8  # gövde ekseni
    kemikler = [
        ("Govde", (0, 0.29, G), (0, 0.0, G + 0.01), None),
        ("Gogus", (0, 0.0, G + 0.01), (0, -0.24, G + 0.03), "Govde"),
        ("Boyun", (0, -0.22, G + 0.06), (0, -0.3, G + 0.2), "Gogus"),
        ("Bas", (0, -0.3, G + 0.2), (0, -0.5, G + 0.2), "Boyun"),
        ("Cene", (0, -0.4, G + 0.13), (0, -0.56, G + 0.11), "Bas"),
        ("KulakL", (0.075, -0.35, G + 0.3), (0.12, -0.35, G + 0.22), "Bas"),
        ("KulakR", (-0.075, -0.35, G + 0.3), (-0.12, -0.35, G + 0.22), "Bas"),
        ("Kuyruk1", (0, 0.33, G + 0.05), (0, 0.42, G + 0.23), "Govde"),
        ("Kuyruk2", (0, 0.42, G + 0.23), (0, 0.34, G + 0.37), "Kuyruk1"),
    ]
    for yan, i in (("L", 1), ("R", -1)):
        for on, y, eb in (("On", -0.18, "Gogus"), ("Arka", 0.25, "Govde")):
            kemikler += [(f"{on}Ust{yan}", (i * 0.105, y, G - 0.02), (i * 0.105, y + (0.03 if on == "Arka" else 0.0), H * 0.42), eb),
                         (f"{on}Alt{yan}", (i * 0.105, y + (0.03 if on == "Arka" else 0.0), H * 0.42), (i * 0.105, y, 0.04), f"{on}Ust{yan}")]
    arm = iskelet("Karabas", kemikler)
    P = []
    P.append(Parca("govde", "Govde", post).kure(0.21, (0, 0.13, G + 0.01), (0.78, 1.5, 0.78), u=12, v=8))
    P.append(Parca("gogus", "Gogus", post).kure(0.215, (0, -0.1, G + 0.03), (0.84, 1.05, 0.98), u=12, v=8))
    P.append(Parca("gogus_acik", "Gogus", acik).kure(0.12, (0, -0.25, G - 0.06), (0.85, 0.55, 1.15), u=8, v=6))
    P.append(Parca("boyun", "Boyun", post).kure(0.125, (0, -0.27, G + 0.14), (1.0, 1.05, 1.15), u=10, v=7))
    P.append(Parca("kafa", "Bas", post).kure(0.118, (0, -0.37, G + 0.255), (1.0, 1.12, 0.88), u=12, v=8))
    P.append(Parca("maske", "Bas", siyah).kure(0.085, (0, -0.445, G + 0.232), (0.82, 0.95, 0.78), u=10, v=7))
    P.append(Parca("agiz_ust", "Bas", siyah).kure(0.066, (0, -0.505, G + 0.205), (0.82, 1.3, 0.72), u=10, v=7))
    P.append(Parca("burun", "Bas", burun).kure(0.026, (0, -0.585, G + 0.225), (1.2, 0.8, 0.8), u=8, v=5))
    P.append(Parca("cene", "Cene", siyah).kure(0.05, (0, -0.5, G + 0.145), (0.8, 1.3, 0.5), u=8, v=6))
    P.append(Parca("dil", "Cene", dil).kure(0.026, (0, -0.51, G + 0.145), (0.8, 1.2, 0.3), u=6, v=4))
    for yan, i in (("L", 1), ("R", -1)):
        P.append(Parca(f"goz{yan}", "Bas", goz_m).kure(0.017, (i * 0.05, -0.47, G + 0.28), (1, 0.6, 1), u=8, v=5))
        P.append(Parca(f"kas{yan}", "Bas", acik).kure(0.013, (i * 0.052, -0.465, G + 0.305), (1.2, 0.6, 0.6), u=6, v=4))
        P.append(Parca(f"kulak{yan}", f"Kulak{yan}", siyah).kure(0.058, (i * 0.11, -0.36, G + 0.23), (0.4, 0.8, 1.2), u=8, v=6, don=(0, i * 0.35, 0)))
        for on, y in (("On", -0.18), ("Arka", 0.25)):
            P.append(Parca(f"{on}ust{yan}", f"{on}Ust{yan}", post).kure(0.076 if on == "Arka" else 0.064, (i * 0.105, y + 0.01, (G + H * 0.42) / 2), (0.78, 1.0 if on == "On" else 1.2, 1.8), u=8, v=6))
            P.append(Parca(f"{on}alt{yan}", f"{on}Alt{yan}", post).silindir(0.047, 0.04, H * 0.4, (i * 0.105, y + 0.01, H * 0.23), kenar=7))
            P.append(Parca(f"{on}pati{yan}", f"{on}Alt{yan}", acik).kure(0.047, (i * 0.105, y - 0.02, 0.03), (0.9, 1.3, 0.6), u=8, v=5))
    P.append(Parca("kuyruk1", "Kuyruk1", post).silindir(0.048, 0.042, 0.22, (0, 0.375, G + 0.14), kenar=7, don=(-0.45, 0, 0)))
    P.append(Parca("kuyruk2", "Kuyruk2", post).silindir(0.042, 0.03, 0.18, (0, 0.38, G + 0.3), kenar=7, don=(0.55, 0, 0)))
    P.append(Parca("kuyruk_uc", "Kuyruk2", acik).kure(0.035, (0, 0.33, G + 0.38), u=7, v=5))
    birlestir("Karabas_govde", P, arm)
    bos_nokta("goz_noktasi", arm, "Bas", (0, -0.55, G + 0.27))
    yur = {}
    for k in range(4):
        f = k / 4 * 2 * math.pi
        s = math.sin(f)
        yur[k * 6 + 1] = {"OnUstL": (s * 0.42, 0, 0), "OnUstR": (-s * 0.42, 0, 0), "ArkaUstL": (-s * 0.38, 0, 0), "ArkaUstR": (s * 0.38, 0, 0),
                          "OnAltL": (min(0, s) * 0.5, 0, 0), "OnAltR": (min(0, -s) * 0.5, 0, 0), "ArkaAltL": (max(0, s) * 0.45, 0, 0), "ArkaAltR": (max(0, -s) * 0.45, 0, 0),
                          "Bas": (math.cos(f * 2) * 0.04, 0, 0), "Kuyruk1": (0, math.sin(f) * 0.22, 0), "Kuyruk2": (0, math.sin(f) * 0.25, 0)}
    eylem(arm, "Yuru", yur)
    kos = {}
    for k in range(4):
        f = k / 4 * 2 * math.pi
        s, c = math.sin(f), math.cos(f)
        kos[k * 3 + 1] = {"OnUstL": (s * 0.7, 0, 0), "OnUstR": (math.sin(f - 0.5) * 0.7, 0, 0), "ArkaUstL": (-s * 0.7, 0, 0), "ArkaUstR": (-math.sin(f - 0.5) * 0.7, 0, 0),
                          "OnAltL": (min(0, c) * 0.6, 0, 0), "OnAltR": (min(0, math.cos(f - 0.5)) * 0.6, 0, 0), "ArkaAltL": (max(0, -c) * 0.6, 0, 0), "ArkaAltR": (max(0, -math.cos(f - 0.5)) * 0.6, 0, 0),
                          "Govde": (c * 0.07, 0, 0), "Gogus": (-c * 0.06, 0, 0), "Bas": (c * 0.08, 0, 0), "KulakL": (0.35, 0, 0), "KulakR": (0.35, 0, 0),
                          "Kuyruk1": (-0.25, 0, 0), "Kuyruk2": (-0.2, 0, 0)}
    eylem(arm, "Kos", kos)
    bek = {1: {"Bas": (0.0, 0, 0), "Kuyruk1": (0, 0.1, 0)}, 25: {"Bas": (0.05, 0, 0.08), "Kuyruk1": (0, -0.1, 0), "Gogus": (0.02, 0, 0)}}
    eylem(arm, "Bekle", bek)
    sal = {}
    for k in range(4):
        y = 1 if k % 2 else -1
        sal[k * 3 + 1] = {"Kuyruk1": (0, y * 0.5, 0), "Kuyruk2": (0, y * 0.4, 0), "Govde": (0, 0, -y * 0.04), "Bas": (0, 0, y * 0.05)}
    eylem(arm, "KuyrukSalla", sal)
    hav = {1: {}, 4: {"Bas": (-0.25, 0, 0), "Cene": (0.5, 0, 0), "Gogus": (-0.07, 0, 0), "KulakL": (0.3, 0, 0), "KulakR": (0.3, 0, 0)},
           8: {"Bas": (0.05, 0, 0), "Cene": (0.0, 0, 0)}, 11: {"Bas": (-0.25, 0, 0), "Cene": (0.5, 0, 0), "Gogus": (-0.07, 0, 0)}, 16: {}}
    eylem(arm, "Havla", hav)
    kok = {1: {}, 8: {"Boyun": (0.75, 0, 0), "Bas": (0.35, 0, 0), "Gogus": (0.12, 0, 0), "Kuyruk1": (0, 0.3, 0)},
           16: {"Boyun": (0.8, 0, 0.15), "Bas": (0.35, 0, 0), "Gogus": (0.12, 0, 0), "Kuyruk1": (0, -0.3, 0)}, 24: {"Boyun": (0.75, 0, -0.15), "Bas": (0.35, 0, 0), "Gogus": (0.12, 0, 0)}}
    eylem(arm, "Kokla", kok)
    # oturma: gövde kalçanın çevresinde 34° kalkar, kalça yere iner, arka bacaklar katlanır, ön bacaklar dik kalır
    otur_poz = {"Govde": (-0.6, 0, 0, 0, 0, 0.2), "ArkaUstL": (-1.3, 0, 0), "ArkaUstR": (-1.3, 0, 0), "ArkaAltL": (1.7, 0, 0), "ArkaAltR": (1.7, 0, 0),
                "OnUstL": (0.6, 0, 0), "OnUstR": (0.6, 0, 0), "Boyun": (0.35, 0, 0), "Bas": (-0.1, 0, 0), "Kuyruk1": (0.6, 0, 0)}
    eylem(arm, "Otur", {1: otur_poz, 30: {**otur_poz, "Boyun": (0.35, 0, 0.12), "Kuyruk1": (0.6, 0.2, 0)}})
    # yatma: gövde yere iner, bacaklar katlanır, baş ön patilere konur, kuyruk gövdeye kıvrılır (ocak başında kıvrılma)
    yat_poz = {"Govde": (0, 0, 0.35, 0, 0, 0.3), "ArkaUstL": (-1.4, 0, 0.2), "ArkaUstR": (-1.4, 0, -0.2), "ArkaAltL": (2.2, 0, 0), "ArkaAltR": (2.2, 0, 0),
               "OnUstL": (-1.35, 0, 0), "OnUstR": (-1.35, 0, 0), "OnAltL": (0.25, 0, 0), "OnAltR": (0.25, 0, 0), "Gogus": (0, 0, 0.25),
               "Boyun": (0.55, 0, 0.5), "Bas": (0.2, 0, 0.2), "Kuyruk1": (0.9, 0.9, 0), "Kuyruk2": (0.4, 0.8, 0), "KulakL": (0.3, 0, 0), "KulakR": (0.3, 0, 0)}
    eylem(arm, "Yat", {1: yat_poz, 40: {**yat_poz, "Govde": (0, 0, 0.35, 0, 0, 0.29), "Kuyruk2": (0.4, 0.6, 0)}})
    disari("karabas")


def koyun():
    """Akkaraman koyunu: beyaz yün, koyu yüz ve bacaklar"""
    temizle()
    _malzemeler.clear()
    yun, yuz, goz_m = malzeme("yun", "#ece6d8", 0.98), malzeme("yuz", "#3a2f28"), malzeme("goz", "#120e0b", 0.3)
    H = 0.62
    kemikler = [("Govde", (0, 0.25, H), (0, -0.2, H), None), ("Boyun", (0, -0.2, H), (0, -0.32, H * 1.12), "Govde"), ("Bas", (0, -0.32, H * 1.12), (0, -0.45, H * 1.05), "Boyun")]
    for yan, i in (("L", 1), ("R", -1)):
        for on, y in (("On", -0.14), ("Arka", 0.18)):
            kemikler.append((f"{on}{yan}", (i * 0.09, y, H * 0.78), (i * 0.09, y, 0.03), "Govde"))
    arm = iskelet("Koyun", kemikler)
    P = [Parca("govde", "Govde", yun).ikosa(0.26, (0, 0.03, H), (0.95, 1.35, 0.85), bol=2)]
    for i, (x, y, z) in enumerate([(0.12, -0.1, 0.12), (-0.12, 0.12, 0.1), (0.1, 0.2, 0.08), (-0.08, -0.15, 0.14), (0, 0.05, 0.18)]):
        P.append(Parca(f"yumak{i}", "Govde", yun).ikosa(0.12, (x, y, H + z), bol=1))
    P.append(Parca("kuyruk", "Govde", yun).ikosa(0.1, (0, 0.37, H * 0.85), (1.2, 0.8, 1.1), bol=1))  # karaman kuyruğu
    P.append(Parca("bas", "Bas", yuz).kure(0.08, (0, -0.4, H * 1.1), (0.75, 1.3, 0.85), u=10, v=7))
    P.append(Parca("bas_yun", "Bas", yun).ikosa(0.07, (0, -0.35, H * 1.2), (1, 1, 0.7), bol=1))
    for yan, i in (("L", 1), ("R", -1)):
        P.append(Parca(f"kulak{yan}", "Bas", yuz).kure(0.04, (i * 0.08, -0.36, H * 1.14), (1.5, 0.6, 0.4), u=6, v=4))
        P.append(Parca(f"goz{yan}", "Bas", goz_m).kure(0.012, (i * 0.045, -0.47, H * 1.16), u=6, v=4))
        for on, y in (("On", -0.14), ("Arka", 0.18)):
            P.append(Parca(f"bacak{on}{yan}", f"{on}{yan}", yuz).silindir(0.03, 0.025, H * 0.72, (i * 0.09, y, H * 0.38), kenar=6))
    birlestir("Koyun_govde", P, arm)
    eylem(arm, "Bekle", {1: {}, 30: {"Bas": (0.05, 0, 0.05)}})
    eylem(arm, "Otla", {1: {"Boyun": (0.9, 0, 0), "Bas": (0.3, 0, 0)}, 10: {"Boyun": (0.95, 0, 0.05), "Bas": (0.4, 0, 0)}, 20: {"Boyun": (0.9, 0, -0.05), "Bas": (0.3, 0, 0)}})
    yur = {}
    for k in range(4):
        s = math.sin(k / 4 * 2 * math.pi)
        yur[k * 5 + 1] = {"OnL": (s * 0.4, 0, 0), "OnR": (-s * 0.4, 0, 0), "ArkaL": (-s * 0.4, 0, 0), "ArkaR": (s * 0.4, 0, 0)}
    eylem(arm, "Yuru", yur)
    disari("koyun")


# ---------------------------------------------------------------- yapılar (iskeletsiz)
def yapi(ad, parcalar, ayri=(), noktalar=()):
    """parcalar tek ağda birleşir; ayri: (ad, Parca, mentese) ayrı düğüm kalır (kapı kanadı gibi); noktalar: (ad, konum)"""
    nes = [p.nesne() for p in parcalar]
    bpy.ops.object.select_all(action="DESELECT")
    for n in nes:
        n.select_set(True)
    bpy.context.view_layer.objects.active = nes[0]
    bpy.ops.object.join()
    govde = bpy.context.view_layer.objects.active
    govde.name = ad
    for g in list(govde.vertex_groups):
        govde.vertex_groups.remove(g)
    for nad, parca, mentese in ayri:
        o = parca.nesne()
        for g in list(o.vertex_groups):
            o.vertex_groups.remove(g)
        # menteşe noktası düğümün kökü olsun: kapı bu noktanın çevresinde döner
        o.data.transform(Matrix.Translation(-Vector(mentese)))
        o.location = Vector(mentese)
        o.name = nad
    for nad, konum in noktalar:
        e = bpy.data.objects.new(nad, None)
        bpy.context.scene.collection.objects.link(e)
        e.location = Vector(konum)


def koy_evi(ad, en=6.0, derin=5.0, yuk=2.8, sivali=True, tohum=1):
    """İç Anadolu köy evi: taş temel, sıvalı kerpiç duvar, düz toprak dam, dışarı taşan hatıl uçları, küçük pencereler, loğ taşı. Önü −Y."""
    temizle()
    _malzemeler.clear()
    tas, duvar, toprak, ahsap, koyu = malzeme("tas", "#9c8f7e"), malzeme("duvar", "#d9c3a0" if sivali else "#b89b74"), malzeme("dam", "#8a7356"), malzeme("ahsap", "#6e4f33"), malzeme("koyu", "#2b2420")
    cam = malzeme("pencere", "#3d4d58", 0.3)
    P = []
    P.append(Parca("temel", "x", tas).kutu((en + 0.2, derin + 0.2, 0.6), (0, 0, 0.3)))
    P.append(Parca("duvar", "x", duvar).kutu((en, derin, yuk - 0.6), (0, 0, 0.6 + (yuk - 0.6) / 2)))
    P.append(Parca("dam", "x", toprak).kutu((en + 0.7, derin + 0.7, 0.32), (0, 0, yuk + 0.16)))
    P.append(Parca("dam_kenar", "x", toprak).kutu((en + 0.5, derin + 0.5, 0.18), (0, 0, yuk + 0.41)))
    # hatıl uçları (dam kirişleri)
    for i in range(int(en / 0.7)):
        x = -en / 2 + 0.35 + i * 0.7
        P.append(Parca(f"hatil{i}", "x", ahsap).kutu((0.14, derin + 1.0, 0.14), (x, 0, yuk - 0.05)))
    # kapı ve pencereler (önde)
    P.append(Parca("kapi", "x", ahsap).kutu((1.0, 0.12, 1.9), (-en * 0.18, -derin / 2 - 0.03, 0.6 + 0.95)))
    P.append(Parca("esik", "x", tas).kutu((1.3, 0.4, 0.15), (-en * 0.18, -derin / 2 - 0.2, 0.62)))
    for px in (en * 0.18, en * 0.36):
        P.append(Parca(f"pen{px}", "x", ahsap).kutu((0.8, 0.14, 0.75), (px, -derin / 2 - 0.02, 1.75)))
        P.append(Parca(f"cam{px}", "x", cam).kutu((0.62, 0.16, 0.58), (px, -derin / 2 - 0.03, 1.75)))
    P.append(Parca("yan_pen", "x", ahsap).kutu((0.14, 0.7, 0.6), (en / 2 + 0.02, 0, 1.75)))
    # baca ve loğ taşı
    P.append(Parca("baca", "x", tas).kutu((0.5, 0.5, 0.8), (en * 0.3, derin * 0.2, yuk + 0.75)))
    P.append(Parca("log", "x", tas).silindir(0.22, 0.22, 0.8, (-en * 0.25, derin * 0.15, yuk + 0.72), eksen="x", kenar=10))
    yapi(ad, P)
    disari(ad)


def ahir():
    temizle()
    _malzemeler.clear()
    tas, toprak, ahsap = malzeme("tas", "#a09382"), malzeme("dam", "#8a7356"), malzeme("ahsap", "#6e4f33")
    en, derin, yuk = 9.0, 5.5, 2.4
    P = [Parca("duvar", "x", tas).kutu((en, derin, yuk), (0, 0, yuk / 2)),
         Parca("dam", "x", toprak).kutu((en + 0.6, derin + 0.6, 0.35), (0, 0, yuk + 0.17)),
         Parca("kapi", "x", ahsap).kutu((2.0, 0.14, 1.9), (-1.5, -derin / 2 - 0.03, 0.95))]
    for i in range(int(en / 0.75)):
        P.append(Parca(f"hatil{i}", "x", ahsap).kutu((0.14, derin + 0.9, 0.14), (-en / 2 + 0.38 + i * 0.75, 0, yuk - 0.05)))
    for px in (1.5, 3.2):
        P.append(Parca(f"del{px}", "x", malzeme("koyu", "#2b2420")).kutu((0.5, 0.15, 0.35), (px, -derin / 2 - 0.02, 1.8)))
    yapi("ahir", P)
    disari("ahir")


def tandir():
    temizle()
    _malzemeler.clear()
    kil, koyu = malzeme("kil", "#b9895c"), malzeme("koyu", "#2b2420")
    P = [Parca("govde", "x", kil).silindir(0.75, 0.6, 0.8, (0, 0, 0.4), kenar=12),
         Parca("agiz", "x", koyu).silindir(0.32, 0.32, 0.05, (0, 0, 0.81), kenar=12),
         Parca("kenar", "x", kil).halka(0.4, 0.08, (0, 0, 0.81), don=(math.pi / 2, 0, 0))]
    yapi("tandir", P)
    disari("tandir")


def cesme():
    """taş köy çeşmesi: kemerli ayna taşı, lüle, yalak"""
    temizle()
    _malzemeler.clear()
    tas, acik, su_m = malzeme("tas", "#b3a690"), malzeme("tas_acik", "#cfc3ad"), malzeme("su", "#5c8fa6", 0.15)
    P = [Parca("ayna", "x", tas).kutu((1.8, 0.6, 2.2), (0, 0.3, 1.1)),
         Parca("kemer", "x", acik).halka(0.55, 0.09, (0, -0.02, 1.55), don=(0, 0, 0)),
         Parca("ust", "x", acik).kutu((2.0, 0.75, 0.25), (0, 0.3, 2.3)),
         Parca("yalak", "x", tas).kutu((1.6, 0.7, 0.5), (0, -0.4, 0.25)),
         Parca("su", "x", su_m).kutu((1.4, 0.5, 0.05), (0, -0.4, 0.48)),
         Parca("lule", "x", malzeme("maden", "#6f6a63", 0.4, 0.5)).silindir(0.03, 0.03, 0.25, (0, -0.12, 1.0), eksen="y", kenar=6)]
    yapi("cesme", P)
    disari("cesme")


def fener_diregi():
    """çobanın feneri: ahşap direk, kolda asılı fener; 'lamba' düğümü ışığın yeri"""
    temizle()
    _malzemeler.clear()
    ahsap, maden, cam = malzeme("ahsap", "#6e4f33"), malzeme("maden", "#3a3530", 0.5, 0.4), malzeme("fener_cam", "#f3e6c0", 0.2)
    P = [Parca("direk", "x", ahsap).silindir(0.07, 0.09, 3.2, (0, 0, 1.6), kenar=7),
         Parca("kol", "x", ahsap).kutu((0.9, 0.08, 0.08), (0.4, 0, 3.0)),
         Parca("fener_ust", "x", maden).silindir(0.02, 0.16, 0.12, (0.8, 0, 2.7), kenar=8),
         Parca("fener_cam", "x", cam).silindir(0.11, 0.11, 0.28, (0.8, 0, 2.5), kenar=8),
         Parca("fener_alt", "x", maden).silindir(0.13, 0.13, 0.05, (0.8, 0, 2.34), kenar=8),
         Parca("ip", "x", maden).silindir(0.01, 0.01, 0.2, (0.8, 0, 2.87), kenar=4)]
    yapi("fener-diregi", P, noktalar=[("lamba", (0.8, 0, 2.5))])
    disari("fener-diregi")


def kulube():
    """Selim Hoca'nın kulübesi: taş duvar, ahşap çatı; kapı kanadı ayrı (menteşeden açılır); içeride ocak, kilim, masa, raf.
    Ön yüz −Y. Düğümler: kapi_kanadi, ocak_isik, ic_bakis (kamera içeriye bakarken), dis_bakis (kamera kapıya bakarken), esik, kapi_ici, ocak_onu."""
    temizle()
    _malzemeler.clear()
    tas, ahsap, catik, koyu = malzeme("tas", "#9e917f"), malzeme("ahsap", "#6e4f33"), malzeme("cati", "#7a4a32"), malzeme("koyu", "#2b2420")
    zemin, kilim1, kilim2, ates = malzeme("zemin", "#8a6a48"), malzeme("kilim", "#a3342b"), malzeme("kilim2", "#2f4f6f"), malzeme("ates", "#ffb24a", 0.9)
    kitap = [malzeme(f"kitap{i}", c) for i, c in enumerate(("#8a2d2d", "#2d5a8a", "#3d7a3d", "#c99a3a"))]
    en, derin, yuk, kal = 6.0, 5.0, 2.7, 0.35
    P = []
    # duvarlar: önde kapı boşluğu bırakılır (iki parça + üst)
    kx = -0.6  # kapının ortası
    P.append(Parca("arka", "x", tas).kutu((en, kal, yuk), (0, derin / 2 - kal / 2, yuk / 2)))
    P.append(Parca("sol", "x", tas).kutu((kal, derin, yuk), (-en / 2 + kal / 2, 0, yuk / 2)))
    P.append(Parca("sag", "x", tas).kutu((kal, derin, yuk), (en / 2 - kal / 2, 0, yuk / 2)))
    P.append(Parca("on_sol", "x", tas).kutu((kx - 0.55 + en / 2, kal, yuk), ((-en / 2 + kx - 0.55) / 2, -derin / 2 + kal / 2, yuk / 2)))
    P.append(Parca("on_sag", "x", tas).kutu((en / 2 - (kx + 0.55), kal, yuk), ((en / 2 + kx + 0.55) / 2, -derin / 2 + kal / 2, yuk / 2)))
    P.append(Parca("on_ust", "x", tas).kutu((1.1, kal, yuk - 2.0), (kx, -derin / 2 + kal / 2, 2.0 + (yuk - 2.0) / 2)))
    P.append(Parca("kapi_cerceve", "x", ahsap).kutu((1.3, kal + 0.06, 0.14), (kx, -derin / 2 + kal / 2, 2.05)))
    # çatı: iki eğik yüz
    for yan in (-1, 1):
        P.append(Parca(f"cati{yan}", "x", catik).kutu((en + 0.8, derin / 2 + 0.6, 0.18), (0, yan * (derin / 4 + 0.1), yuk + 0.75), don=(-yan * 0.55, 0, 0)))
    P.append(Parca("alin_on", "x", ahsap).kutu((en + 0.1, 0.12, 0.12), (0, -derin / 2 - 0.05, yuk + 0.05)))
    # üçgen alınlıklar
    for y0 in (-derin / 2 + kal / 2, derin / 2 - kal / 2):
        al = Parca(f"alin{y0}", "x", ahsap)
        v = [al.bm.verts.new(c) for c in ((-en / 2, y0, yuk), (en / 2, y0, yuk), (0, y0, yuk + 1.45))]
        al.bm.faces.new(v)
        al.bm.faces.new(list(reversed([al.bm.verts.new(c.co) for c in v])))
        P.append(al)
    # pencere (yanda, ışık sızar)
    P.append(Parca("pencere", "x", malzeme("pencere_isik", "#f5c879", 0.6)).kutu((0.06, 0.8, 0.7), (en / 2 + 0.01, -0.6, 1.6)))
    # iç: zemin, ocak, kilim, masa, raf
    P.append(Parca("zemin", "x", zemin).kutu((en - 2 * kal, derin - 2 * kal, 0.06), (0, 0, 0.03)))
    P.append(Parca("ocak", "x", tas).kutu((1.6, 0.7, 1.8), (1.2, derin / 2 - kal - 0.35, 0.9)))
    P.append(Parca("ocak_agiz", "x", koyu).kutu((0.9, 0.2, 0.75), (1.2, derin / 2 - kal - 0.72, 0.55)))
    P.append(Parca("ates", "x", ates).ikosa(0.22, (1.2, derin / 2 - kal - 0.75, 0.35), (1.3, 0.8, 1.2), bol=1))
    P.append(Parca("kilim", "x", kilim1).kutu((2.2, 1.4, 0.02), (0.9, 0.4, 0.07)))
    P.append(Parca("kilim_ic", "x", kilim2).kutu((1.6, 0.9, 0.025), (0.9, 0.4, 0.075)))
    P.append(Parca("masa", "x", ahsap).kutu((1.4, 0.8, 0.08), (-1.6, 1.2, 0.8)))
    for dx in (-0.6, 0.6):
        for dy in (-0.32, 0.32):
            P.append(Parca(f"ayak{dx}{dy}", "x", ahsap).kutu((0.07, 0.07, 0.78), (-1.6 + dx, 1.2 + dy, 0.39)))
    P.append(Parca("raf", "x", ahsap).kutu((0.35, 1.8, 1.6), (-en / 2 + kal + 0.2, -0.4, 0.8)))
    for i in range(10):
        P.append(Parca(f"kitap{i}", "x", kitap[i % 4]).kutu((0.25, 0.12, 0.3), (-en / 2 + kal + 0.2, -1.2 + i * 0.17, 1.15 + (i % 2) * 0.45)))
    kanat = Parca("kapi_kanadi", "x", ahsap).kutu((1.0, 0.08, 1.95), (kx, -derin / 2 + 0.06, 0.98))
    kanat.kutu((0.08, 0.1, 0.08), (kx + 0.38, -derin / 2 - 0.02, 1.0))  # tokmak
    yapi("kulube", P, ayri=[("kapi_kanadi", kanat, (kx - 0.5, -derin / 2 + 0.06, 0))],
         noktalar=[("ocak_isik", (1.2, derin / 2 - kal - 1.0, 0.6)), ("ic_bakis", (-1.5, -1.5, 1.6)), ("esik", (kx, -derin / 2 - 0.8, 0)),
                   ("ocak_onu", (1.0, derin / 2 - kal - 1.35, 0)), ("kapi_ici", (kx, -derin / 2 + 0.75, 0)), ("dis_bakis", (kx - 3.4, -derin / 2 - 3.1, 1.7)),
                   ("kapi_onu", (kx + 1.0, -derin / 2 - 2.2, 0))])
    disari("kulube")


def bekci_kulubesi():
    """köprü bekçisinin küçük taş kulübesi: düz dam, kapı, pencere"""
    temizle()
    _malzemeler.clear()
    tas, toprak, ahsap, cam = malzeme("tas", "#b0a28c"), malzeme("dam", "#8a7356"), malzeme("ahsap", "#6e4f33"), malzeme("pencere", "#f0c67a", 0.5)
    P = [Parca("duvar", "x", tas).kutu((3.0, 2.6, 2.4), (0, 0, 1.2)),
         Parca("dam", "x", toprak).kutu((3.5, 3.1, 0.3), (0, 0, 2.55)),
         Parca("kapi", "x", ahsap).kutu((0.9, 0.1, 1.8), (-0.6, -1.32, 0.9)),
         Parca("pencere", "x", cam).kutu((0.7, 0.1, 0.6), (0.7, -1.32, 1.5)),
         Parca("baca", "x", tas).kutu((0.35, 0.35, 0.6), (0.9, 0.6, 2.95))]
    yapi("bekci-kulubesi", P)
    disari("bekci-kulubesi")


def masa():
    temizle()
    _malzemeler.clear()
    ahsap, koyu = malzeme("ahsap", "#7a5a3a"), malzeme("koyu", "#3a3028")
    P = [Parca("ust", "x", ahsap).kutu((1.4, 0.8, 0.07), (0, 0, 0.78))]
    for dx in (-0.62, 0.62):
        for dy in (-0.34, 0.34):
            P.append(Parca(f"ayak{dx}{dy}", "x", koyu).kutu((0.06, 0.06, 0.76), (dx, dy, 0.38)))
    P.append(Parca("kutu", "x", malzeme("arduino", "#1f6fa0")).kutu((0.25, 0.18, 0.04), (-0.2, 0, 0.83)))
    P.append(Parca("tahta", "x", malzeme("breadboard", "#f2efe6")).kutu((0.3, 0.12, 0.03), (0.25, 0.05, 0.83)))
    yapi("masa", P)
    disari("masa")


def iskele():
    """köprünün ortasındaki onarım iskelesi: ahşap direkler, kalas ve taş yığını; geçişi kapatır"""
    temizle()
    _malzemeler.clear()
    ahsap, tas, ip = malzeme("ahsap", "#8a6a44"), malzeme("tas", "#c9b496"), malzeme("serit", "#d94a3a")
    P = []
    for x in (-1.2, 1.2):
        for y in (-1.0, 1.0):
            P.append(Parca(f"direk{x}{y}", "x", ahsap).silindir(0.06, 0.06, 2.4, (x, y, 1.2), kenar=6))
    for z in (0.9, 1.9):
        for y in (-1.0, 1.0):
            P.append(Parca(f"kalas{z}{y}", "x", ahsap).kutu((2.6, 0.08, 0.2), (0, y, z)))
    P.append(Parca("serit", "x", ip).kutu((0.06, 2.2, 0.12), (-1.25, 0, 1.1)))
    for i, (x, y, r) in enumerate(((0.3, 0.2, 0.32), (-0.3, -0.3, 0.28), (0.5, -0.4, 0.24), (-0.4, 0.4, 0.26))):
        P.append(Parca(f"tas{i}", "x", tas).ikosa(r, (x, y, r * 0.8), bol=0))
    yapi("iskele", P)
    disari("iskele")


def tabela():
    temizle()
    _malzemeler.clear()
    ahsap, levha = malzeme("ahsap", "#6e4f33"), malzeme("levha", "#2f6f8f")
    P = [Parca("direk", "x", ahsap).silindir(0.05, 0.05, 2.0, (0, 0, 1.0), kenar=6),
         Parca("levha", "x", levha).kutu((0.9, 0.06, 0.45), (0, -0.05, 1.8)),
         Parca("cerceve", "x", malzeme("beyaz", "#f2efe6")).kutu((0.94, 0.04, 0.5), (0, -0.01, 1.8))]
    yapi("tabela", P)
    disari("tabela")


def ahsap_iskele():
    """göl iskelesi: kazıklar üstünde tahta döşeme, korkuluk, uçta bağlama babası; +Y göle doğru (ön yüz −Y kıyı)"""
    temizle()
    _malzemeler.clear()
    tahta, kazik, koyu = malzeme("tahta", "#9a7650"), malzeme("kazik", "#5e4630"), malzeme("koyu", "#3a3028")
    uzun, en = 14.0, 2.2
    P = []
    for i in range(int(uzun / 0.5)):
        P.append(Parca(f"tahta{i}", "x", tahta).kutu((en, 0.42, 0.06), (0, i * 0.5 + 0.25, 0.6), don=(0, 0, 0.01 * ((i * 7) % 3 - 1))))
    for i in range(5):
        y = i * uzun / 4
        for x in (-en / 2 + 0.1, en / 2 - 0.1):
            P.append(Parca(f"kazik{i}{x}", "x", kazik).silindir(0.1, 0.11, 2.4, (x, min(y, uzun - 0.2), -0.55), kenar=6))
    for x in (-en / 2 + 0.05, en / 2 - 0.05):
        P.append(Parca(f"korkuluk{x}", "x", tahta).kutu((0.07, uzun * 0.7, 0.07), (x, uzun * 0.65, 1.45)))
        for i in range(4):
            P.append(Parca(f"dikme{x}{i}", "x", kazik).kutu((0.07, 0.07, 0.85), (x, uzun * 0.3 + i * uzun * 0.7 / 3, 1.05)))
    P.append(Parca("baba", "x", koyu).silindir(0.12, 0.14, 0.4, (0, uzun - 0.4, 0.83), kenar=8))
    yapi("ahsap-iskele", P, noktalar=[("uc", (0, uzun - 1.0, 0.63)), ("bas", (0, 0.4, 0.63))])
    disari("ahsap-iskele")


def kayik():
    temizle()
    _malzemeler.clear()
    govde, ic, kurek = malzeme("kayik", "#2f6f8f"), malzeme("kayik_ic", "#c9a77c"), malzeme("kurek", "#7a5a3a")
    P = [Parca("govde", "x", govde).kure(1.0, (0, 0, 0.25), (0.75, 2.1, 0.42), u=14, v=6),
         Parca("ic", "x", ic).kure(0.92, (0, 0, 0.33), (0.66, 1.95, 0.32), u=14, v=6),
         Parca("oturak", "x", kurek).kutu((1.2, 0.3, 0.06), (0, 0.2, 0.45)),
         Parca("kurek", "x", kurek).silindir(0.03, 0.03, 2.2, (0.45, -0.2, 0.55), eksen="y", kenar=5)]
    yapi("kayik", P)
    disari("kayik")


def durbun():
    """kıyıdaki manzara dürbünü: ayak, gövde, iki mercek"""
    temizle()
    _malzemeler.clear()
    maden, koyu, cam = malzeme("maden", "#4a6a7a", 0.5, 0.5), malzeme("koyu", "#2a2a30"), malzeme("cam", "#9fd0e8", 0.2)
    P = [Parca("ayak", "x", maden).silindir(0.06, 0.08, 1.1, (0, 0, 0.55), kenar=8),
         Parca("taban", "x", koyu).silindir(0.25, 0.28, 0.08, (0, 0, 0.04), kenar=10),
         Parca("govde", "x", maden).kutu((0.42, 0.34, 0.3), (0, 0, 1.25)),
         Parca("mercekL", "x", koyu).silindir(0.07, 0.07, 0.36, (0.1, 0.3, 1.3), eksen="y", kenar=10),
         Parca("mercekR", "x", koyu).silindir(0.07, 0.07, 0.36, (-0.1, 0.3, 1.3), eksen="y", kenar=10),
         Parca("camL", "x", cam).silindir(0.05, 0.05, 0.02, (0.1, 0.49, 1.3), eksen="y", kenar=10),
         Parca("camR", "x", cam).silindir(0.05, 0.05, 0.02, (-0.1, 0.49, 1.3), eksen="y", kenar=10)]
    yapi("durbun", P)
    disari("durbun")


def minibus():
    """köy minibüsü (dolmuş): ön yüz −Y. Ayrı düğümler: kapi (sağda, geriye kayar), teker_* (x ekseninde döner).
    Noktalar: kapi_onu (binilen yer), ic (oturulan yer), far."""
    temizle()
    _malzemeler.clear()
    govde, serit, cam, koyu = malzeme("govde", "#f1ede2"), malzeme("serit", "#2f6f8f"), malzeme("cam", "#2a3a48", 0.3), malzeme("koyu", "#26262b")
    lastik, jant, far, stop = malzeme("lastik", "#1d1d20"), malzeme("jant", "#b8bcc2", 0.4, 0.6), malzeme("far", "#fff3c8"), malzeme("stop", "#c0392b")
    U, G, Y, T = 5.2, 2.0, 2.25, 0.42   # uzunluk, genişlik, yükseklik, taban
    P = [Parca("govde", "x", govde).kutu((G, U, Y - T - 0.2), (0, 0, T + (Y - T - 0.2) / 2)),
         Parca("tavan", "x", govde).kutu((G - 0.12, U - 0.3, 0.2), (0, 0.05, Y - 0.1)),
         Parca("serit", "x", serit).kutu((G + 0.02, U + 0.02, 0.18), (0, 0, T + 0.55)),
         Parca("tampon_on", "x", koyu).kutu((G + 0.04, 0.16, 0.22), (0, -U / 2 - 0.04, T + 0.12)),
         Parca("tampon_arka", "x", koyu).kutu((G + 0.04, 0.16, 0.22), (0, U / 2 + 0.04, T + 0.12)),
         Parca("on_cam", "x", cam).kutu((G - 0.2, 0.06, 0.8), (0, -U / 2 - 0.01, T + 1.25), don=(-0.18, 0, 0)),
         Parca("arka_cam", "x", cam).kutu((G - 0.3, 0.06, 0.6), (0, U / 2 + 0.01, T + 1.3)),
         Parca("izgara", "x", koyu).kutu((0.9, 0.05, 0.3), (0, -U / 2 - 0.02, T + 0.45)),
         Parca("plaka", "x", malzeme("plaka", "#f4f4f4")).kutu((0.5, 0.03, 0.12), (0, -U / 2 - 0.13, T + 0.18))]
    for x in (-0.7, 0.7):
        P.append(Parca(f"far{x}", "x", far).silindir(0.12, 0.12, 0.05, (x, -U / 2 - 0.02, T + 0.5), eksen="y", kenar=12))
        P.append(Parca(f"stop{x}", "x", stop).kutu((0.18, 0.04, 0.3), (x * 1.18, U / 2 + 0.02, T + 0.55)))
    # yan camlar: sol yanda dört, sağda kapının arkasında üç
    for i in range(4):
        P.append(Parca(f"camL{i}", "x", cam).kutu((0.05, 0.95, 0.62), (G / 2 + 0.005, -1.55 + i * 1.12, T + 1.3)))
    for i in range(3):
        P.append(Parca(f"camR{i}", "x", cam).kutu((0.05, 0.95, 0.62), (-G / 2 - 0.005, -0.45 + i * 1.12, T + 1.3)))
    P.append(Parca("sofor_cam", "x", cam).kutu((0.05, 0.8, 0.62), (-G / 2 - 0.005, -2.05, T + 1.3)))
    P.append(Parca("ayna", "x", koyu).kutu((0.08, 0.1, 0.2), (-G / 2 - 0.15, -U / 2 + 0.3, T + 1.25)))
    P.append(Parca("ayna2", "x", koyu).kutu((0.08, 0.1, 0.2), (G / 2 + 0.15, -U / 2 + 0.3, T + 1.25)))
    # iç: koltuk sırası (açık kapıdan görünür)
    for i in range(3):
        P.append(Parca(f"koltuk{i}", "x", malzeme("koltuk", "#6b2f3a")).kutu((G - 0.3, 0.5, 0.45), (0, -0.4 + i * 1.0, T + 0.45)))
    ayri = []
    # sürgülü kapı: sağ yanda, gövdenin hemen dışında; kapalıyken boşluğu örter, açılırken +Y (geriye) kayar
    kapi = Parca("kapi", "x", govde).kutu((0.06, 1.05, Y - T - 0.35), (-G / 2 - 0.04, -1.2, T + (Y - T - 0.35) / 2 + 0.05))
    kapi_cam = Parca("kapi_cam", "x", cam).kutu((0.02, 0.8, 0.55), (-G / 2 - 0.08, -1.2, T + 1.3))
    kapi_serit = Parca("kapi_serit", "x", serit).kutu((0.02, 1.05, 0.18), (-G / 2 - 0.08, -1.2, T + 0.55))
    ayri.append(("kapi", kapi, (-G / 2 - 0.04, -1.2, T + 0.9)))
    ayri.append(("kapi_cam", kapi_cam, (-G / 2 - 0.04, -1.2, T + 0.9)))
    ayri.append(("kapi_serit", kapi_serit, (-G / 2 - 0.04, -1.2, T + 0.9)))
    # kapı boşluğu: gövdede koyu iç
    P.append(Parca("kapi_ici", "x", koyu).kutu((0.02, 1.0, Y - T - 0.4), (-G / 2 - 0.005, -1.2, T + (Y - T - 0.4) / 2 + 0.05)))
    for ad, (x, y) in {"teker_on_sag": (-G / 2 + 0.12, -U / 2 + 0.95), "teker_on_sol": (G / 2 - 0.12, -U / 2 + 0.95),
                       "teker_arka_sag": (-G / 2 + 0.12, U / 2 - 0.95), "teker_arka_sol": (G / 2 - 0.12, U / 2 - 0.95)}.items():
        t = Parca(ad, "x", lastik).silindir(0.36, 0.36, 0.26, (x, y, 0.36), eksen="x", kenar=14)
        ayri.append((ad, t, (x, y, 0.36)))
        P.append(Parca(ad + "_jant", "x", jant).silindir(0.18, 0.18, 0.27, (x, y, 0.36), eksen="x", kenar=10))
    yapi("minibus", P, ayri=ayri, noktalar=[("kapi_onu", (-G / 2 - 0.9, -1.2, 0)), ("ic", (0, -0.4, T)), ("far", (0, -U / 2 - 0.2, T + 0.5)),
                                                 ("kam_yan", (-G / 2 - 4.6, -3.4, 1.7)), ("kam_arka", (0, U / 2 + 8, 2.6))])
    disari("minibus")


def gol_evi():
    """Pılır Höyük canlandırması: kazıklar üstünde ahşap döşeme, dal örgü duvar, sazdan konik dam (saydam gösterilir)"""
    temizle()
    _malzemeler.clear()
    kazik, tahta, duvar, saz = malzeme("kazik", "#6e5236"), malzeme("tahta", "#9a7650"), malzeme("orgu", "#b08a5a"), malzeme("saz", "#c9b27a")
    P = []
    for i in range(10):
        a = i / 10 * 6.283
        P.append(Parca(f"kazik{i}", "x", kazik).silindir(0.12, 0.14, 2.6, (2.2 * __import__("math").cos(a), 2.2 * __import__("math").sin(a), 0.3), kenar=6))
    P.append(Parca("doseme", "x", tahta).silindir(2.6, 2.6, 0.2, (0, 0, 1.6), kenar=14))
    P.append(Parca("duvar", "x", duvar).silindir(2.1, 2.0, 1.8, (0, 0, 2.6), kenar=14, kapak=False))
    P.append(Parca("dam", "x", saz).silindir(2.6, 0.05, 1.9, (0, 0, 4.45), kenar=14))
    P.append(Parca("kapi", "x", malzeme("koyu", "#2b2420")).kutu((0.8, 0.1, 1.3), (0, -2.05, 2.35)))
    yapi("gol-evi", P)
    disari("gol-evi")


# ---------------------------------------------------------------- 2. perde: Sivas şehri
def gar_binasi():
    """Sivas Garı (1934): dikdörtgen planlı, bodrum + zemin + üst kat; kesme taş cephe, kemerli zemin kat pencereleri,
    ortada saatli giriş bölümü, kırma çatı. Ön yüz −Y (peron tarafı +Y). Gerçekte ~25×19 m."""
    temizle()
    _malzemeler.clear()
    tas, acik, cati, cam, ahsap, koyu = malzeme("tas", "#c9b896"), malzeme("tas_acik", "#e3d6b8"), malzeme("cati", "#8e3b2c"), malzeme("cam", "#33434f", 0.3), malzeme("ahsap", "#5b3f2a"), malzeme("koyu", "#2b2622")
    G, D, K = 24.0, 12.0, 3.6   # genişlik, derinlik, kat yüksekliği
    P = [Parca("bodrum", "x", acik).kutu((G + 0.4, D + 0.4, 1.0), (0, 0, 0.5)),
         Parca("govde", "x", tas).kutu((G, D, 2 * K), (0, 0, 1.0 + K)),
         Parca("kat_silme", "x", acik).kutu((G + 0.3, D + 0.3, 0.3), (0, 0, 1.0 + K)),
         Parca("sacak", "x", acik).kutu((G + 0.8, D + 0.8, 0.35), (0, 0, 1.0 + 2 * K + 0.17)),
         Parca("cati", "x", cati).kutu((G + 0.6, D + 0.6, 0.5), (0, 0, 1.0 + 2 * K + 0.6)),
         Parca("cati_ust", "x", cati).kutu((G - 3.0, D - 3.0, 1.2), (0, 0, 1.0 + 2 * K + 1.3)),
         # orta giriş bölümü: öne çıkıntılı, bir kat yüksek, saatli
         Parca("orta", "x", acik).kutu((7.0, 1.2, 2 * K + 2.4), (0, -D / 2 - 0.5, 1.0 + K + 1.2)),
         Parca("orta_cati", "x", cati).kutu((7.6, 2.0, 0.5), (0, -D / 2 - 0.3, 1.0 + 2 * K + 2.6)),
         Parca("saat", "x", malzeme("saat", "#f4efe2")).silindir(0.9, 0.9, 0.12, (0, -D / 2 - 1.16, 1.0 + 2 * K + 1.1), eksen="y", kenar=18),
         Parca("akrep", "x", koyu).kutu((0.08, 0.04, 0.6), (0, -D / 2 - 1.24, 1.0 + 2 * K + 1.3)),
         Parca("yelkovan", "x", koyu).kutu((0.6, 0.04, 0.07), (0.25, -D / 2 - 1.24, 1.0 + 2 * K + 1.1)),
         Parca("tabela", "x", malzeme("tabela", "#1e3a5f")).kutu((4.6, 0.1, 0.7), (0, -D / 2 - 1.15, 1.0 + K + 0.55)),
         Parca("giris", "x", ahsap).kutu((2.4, 0.15, 3.0), (0, -D / 2 - 1.12, 1.0 + 1.5)),
         Parca("merdiven", "x", acik).kutu((5.0, 1.6, 0.5), (0, -D / 2 - 1.8, 0.25)),
         # peron saçağı (+Y)
         Parca("peron_sacak", "x", malzeme("sacak", "#6f7a80", 0.5, 0.3)).kutu((G + 6, 4.0, 0.2), (0, D / 2 + 2.0, 1.0 + K - 0.2))]
    for x in (-G / 2 + 2, G / 2 - 2):
        P.append(Parca(f"direk{x}", "x", koyu).silindir(0.1, 0.1, K - 0.2, (x, D / 2 + 3.6, 1.0 + (K - 0.2) / 2), kenar=8))
    for yuz in (-1, 1):
        y = yuz * (D / 2 + 0.02)
        for i in range(8):
            x = -G / 2 + 1.6 + i * (G - 3.2) / 7
            if yuz < 0 and abs(x) < 4.2:
                continue
            # zemin kat: kemerli (üstü yarım daire) pencere
            P.append(Parca(f"pz{yuz}{i}", "x", cam).kutu((1.1, 0.12, 1.8), (x, y, 1.0 + 1.6)))
            P.append(Parca(f"pk{yuz}{i}", "x", cam).silindir(0.55, 0.55, 0.12, (x, y, 1.0 + 2.5), eksen="y", kenar=10))
            P.append(Parca(f"pu{yuz}{i}", "x", cam).kutu((1.0, 0.12, 1.6), (x, y, 1.0 + K + 1.6)))
            P.append(Parca(f"ps{yuz}{i}", "x", acik).kutu((1.4, 0.2, 0.15), (x, y, 1.0 + K + 0.72)))
    for i in range(2):
        for x in (-2.2, 2.2):
            P.append(Parca(f"op{i}{x}", "x", cam).kutu((0.9, 0.12, 1.5), (x, -D / 2 - 1.12, 1.0 + K + 1.4 + i * 0.0)))
    yapi("gar-binasi", P, noktalar=[("giris_onu", (0, -D / 2 - 3.5, 0)), ("peron", (0, D / 2 + 3, 0))])
    disari("gar-binasi")


def bariyer():
    """hemzemin geçit bariyeri: beton ayak, menteşede dönen kırmızı-beyaz kol ('kol' düğümü, x ekseninde; 0 = yatay kapalı, kol +X'e uzanır)"""
    temizle()
    _malzemeler.clear()
    beton, kirmizi, beyaz, koyu = malzeme("beton", "#a9a59c"), malzeme("kirmizi", "#c62828"), malzeme("beyaz", "#f4f4f0"), malzeme("koyu", "#2b2b30")
    P = [Parca("ayak", "x", beton).kutu((0.6, 0.6, 1.0), (0, 0, 0.5)),
         Parca("kutu", "x", malzeme("sari", "#e0b020")).kutu((0.45, 0.45, 0.5), (0, 0, 1.25)),
         Parca("karsi", "x", koyu).kutu((0.3, 0.2, 0.3), (-0.45, 0, 1.25))]
    L = 7.0
    kol = Parca("kol", "x", beyaz).kutu((L, 0.12, 0.14), (L / 2 + 0.1, 0, 1.25))
    for i in range(7):
        kol.kutu((0.5, 0.13, 0.15), (0.6 + i * 1.0, 0, 1.25))
    # kırmızı bantlar ayrı parça: kola bağlı kalsın diye aynı ayrı düğüme eklenir
    bant = Parca("kol_bant", "x", kirmizi)
    for i in range(7):
        bant.kutu((0.5, 0.14, 0.16), (0.6 + i * 1.0, 0, 1.25))
    yapi("bariyer", P, ayri=[("kol", kol, (0.1, 0, 1.25)), ("kol_bant", bant, (0.1, 0, 1.25))])
    disari("bariyer")


def gecit_lambasi():
    """hemzemin geçit işareti: direk, çapraz (X) levha, iki kırmızı lamba ('lamba1', 'lamba2' noktaları); ön yüz −Y"""
    temizle()
    _malzemeler.clear()
    koyu, beyaz, kirmizi, siyah = malzeme("koyu", "#2b2b30", 0.5, 0.4), malzeme("beyaz", "#f4f4f0"), malzeme("lamba_cam", "#7a1a14", 0.25), malzeme("siyah", "#141416")
    P = [Parca("direk", "x", koyu).silindir(0.07, 0.08, 3.4, (0, 0, 1.7), kenar=8),
         Parca("x1", "x", beyaz).kutu((1.6, 0.05, 0.22), (0, -0.1, 3.1), don=(0, 0.6, 0)),
         Parca("x2", "x", beyaz).kutu((1.6, 0.05, 0.22), (0, -0.1, 3.1), don=(0, -0.6, 0)),
         Parca("kol", "x", koyu).kutu((1.3, 0.08, 0.08), (0, -0.05, 2.2)),
         Parca("siyah_levha", "x", siyah).kutu((1.5, 0.04, 0.5), (0, -0.08, 2.2))]
    for i, x in enumerate((-0.45, 0.45)):
        P.append(Parca(f"cam{i}", "x", kirmizi).silindir(0.16, 0.16, 0.08, (x, -0.13, 2.2), eksen="y", kenar=14))
        P.append(Parca(f"siper{i}", "x", siyah).silindir(0.2, 0.2, 0.18, (x, -0.2, 2.32), eksen="y", kenar=14))
    yapi("gecit-lambasi", P, noktalar=[("lamba1", (-0.45, -0.25, 2.2)), ("lamba2", (0.45, -0.25, 2.2))])
    disari("gecit-lambasi")


def tren():
    """yolcu treni: dizel lokomotif ve iki vagon; ön yüz −Y, +Y'ye doğru dizilir. Toplam ~40 m."""
    temizle()
    _malzemeler.clear()
    kirmizi, beyaz, gri, cam, koyu, teker = malzeme("kirmizi", "#b5302a"), malzeme("beyaz", "#ece8de"), malzeme("gri", "#7c8287", 0.5, 0.3), malzeme("cam", "#2a3a48", 0.3), malzeme("koyu", "#26262b"), malzeme("teker", "#2e2e33", 0.5, 0.5)
    P = []
    # lokomotif: 16 m
    L0 = 16.0
    P += [Parca("lok", "x", kirmizi).kutu((3.0, L0, 3.0), (0, L0 / 2, 1.2 + 1.5)),
          Parca("lok_serit", "x", beyaz).kutu((3.02, L0, 0.35), (0, L0 / 2, 2.0)),
          Parca("lok_kabin", "x", kirmizi).kutu((3.0, 2.4, 0.9), (0, 1.4, 4.65)),
          Parca("lok_cam", "x", cam).kutu((2.6, 0.08, 0.9), (0, -0.02, 3.4)),
          Parca("lok_tavan", "x", gri).kutu((2.4, L0 - 3, 0.3), (0, L0 / 2 + 1, 4.35)),
          Parca("lok_far", "x", malzeme("far", "#fff3c8")).silindir(0.18, 0.18, 0.05, (0, -0.02, 2.4), eksen="y", kenar=12)]
    for y in (3.0, L0 - 3.0):
        P.append(Parca(f"bogi{y}", "x", koyu).kutu((2.6, 3.4, 0.9), (0, y, 0.75)))
    y0 = L0 + 0.8
    for v in range(2):
        L = 12.0
        c = y0 + L / 2
        P += [Parca(f"vagon{v}", "x", beyaz).kutu((2.9, L, 2.8), (0, c, 1.2 + 1.4)),
              Parca(f"vserit{v}", "x", kirmizi).kutu((2.92, L, 0.35), (0, c, 1.6)),
              Parca(f"vtavan{v}", "x", gri).kutu((2.7, L, 0.25), (0, c, 4.1))]
        for i in range(6):
            for x in (-1.46, 1.46):
                P.append(Parca(f"vc{v}{i}{x}", "x", cam).kutu((0.05, 1.3, 0.8), (x, y0 + 1.2 + i * 1.9, 3.0)))
        for y in (y0 + 2.2, y0 + L - 2.2):
            P.append(Parca(f"vbogi{v}{y}", "x", koyu).kutu((2.5, 2.6, 0.8), (0, y, 0.7)))
        y0 += L + 0.8
    for i in range(int(y0 // 2)):
        for x in (-0.75, 0.75):
            P.append(Parca(f"tk{i}{x}", "x", teker).silindir(0.42, 0.42, 0.12, (x, 1.0 + i * 2.0, 0.42), eksen="x", kenar=10))
    yapi("tren", P, noktalar=[("on", (0, 0, 2)), ("arka", (0, y0, 2))])
    disari("tren")


def degirmen():
    """su değirmeni: taş değirmen evi, yanında dönen ahşap çark ('cark' düğümü, x ekseninde döner), çarka su getiren
    ahşap ark ve ark üstünde sürgülü kanal kapağı ('kapak' düğümü, z'de yukarı kalkar). Ön yüz −Y; ark +X'ten gelir."""
    temizle()
    _malzemeler.clear()
    tas, dam, ahsap, koyu, su_m = malzeme("tas", "#a8987e"), malzeme("dam", "#7d4a32"), malzeme("ahsap", "#6e4f33"), malzeme("koyu", "#2b2420"), malzeme("su", "#5c8fa6", 0.15)
    G, D, Y = 6.0, 5.0, 3.2
    P = [Parca("duvar", "x", tas).kutu((G, D, Y), (0, 0, Y / 2)),
         Parca("dam", "x", dam).kutu((G + 0.8, D + 0.8, 0.35), (0, 0, Y + 0.17)),
         Parca("dam_ust", "x", dam).kutu((G - 0.6, D - 0.8, 0.8), (0, 0, Y + 0.7)),
         Parca("kapi", "x", ahsap).kutu((1.1, 0.12, 2.0), (-1.2, -D / 2 - 0.03, 1.0)),
         Parca("pencere", "x", malzeme("pencere", "#3d4d58", 0.3)).kutu((0.7, 0.12, 0.6), (1.2, -D / 2 - 0.03, 2.0)),
         Parca("baca", "x", tas).kutu((0.5, 0.5, 0.9), (-1.8, 1.2, Y + 1.1)),
         # ark: +X'ten çarkın üstüne gelen ahşap oluk, ayaklar üstünde
         Parca("ark", "x", ahsap).kutu((7.0, 0.9, 0.45), (G / 2 + 4.2, -0.2, 3.6)),
         Parca("ark_su", "x", su_m).kutu((7.0, 0.6, 0.05), (G / 2 + 4.2, -0.2, 3.8)),
         Parca("kapak_cerceve", "x", ahsap).kutu((0.15, 1.2, 1.6), (G / 2 + 2.6, -0.2, 4.3))]
    for x in (G / 2 + 2.0, G / 2 + 4.5, G / 2 + 7.0):
        P.append(Parca(f"ark_ayak{x}", "x", ahsap).kutu((0.2, 0.2, 3.6), (x, -0.2, 1.8)))
    # un çuvalları kapının önünde
    for i, (x, y) in enumerate(((-2.4, -3.0), (-1.9, -3.4), (-2.6, -3.6))):
        P.append(Parca(f"cuval{i}", "x", malzeme("cuval", "#e8dcc0")).kure(0.4, (x, y, 0.35), (1.0, 0.8, 1.0), u=8, v=6))
    cark = Parca("cark", "x", ahsap).halka(1.7, 0.12, (G / 2 + 0.6, -0.2, 2.0), don=(0, 0, math.pi / 2))
    cark.silindir(0.25, 0.25, 0.9, (G / 2 + 0.6, -0.2, 2.0), eksen="x", kenar=10)
    for i in range(10):
        a = i * math.pi / 5
        cark.kutu((0.5, 0.08, 3.4), (G / 2 + 0.6, -0.2, 2.0), don=(a, 0, 0))
        cark.kutu((0.6, 0.5, 0.08), (G / 2 + 0.6, -0.2 + math.sin(a) * 1.75, 2.0 + math.cos(a) * 1.75), don=(a, 0, 0))
    kapak = Parca("kapak", "x", malzeme("kapak", "#8a6a44")).kutu((0.12, 0.85, 0.7), (G / 2 + 2.6, -0.2, 3.95))
    yapi("degirmen", P, ayri=[("cark", cark, (G / 2 + 0.6, -0.2, 2.0)), ("kapak", kapak, (G / 2 + 2.6, -0.2, 3.95))],
         noktalar=[("kapi_onu", (-1.2, -D / 2 - 1.2, 0)), ("ark_bas", (G / 2 + 7.7, -0.2, 3.8)), ("cark_alti", (G / 2 + 0.6, -0.2, 0.3))])
    disari("degirmen")


def gok_medrese():
    """Gök Medrese (1271): batıya bakan cephe; ortada yüksek taç kapı (mukarnaslı niş), iki yanında yivli tuğla minareler
    (firuze sırlı bantlar), cephe boyunca kesme taş duvar ve köşe kuleleri. Ön yüz −Y. Gerçekte cephe ~31 m, minareler ~25 m."""
    temizle()
    _malzemeler.clear()
    tas, acik, tugla, firuze, lacivert, koyu = malzeme("tas", "#cbb894"), malzeme("tas_acik", "#e2d4b4"), malzeme("tugla", "#a9573a"), malzeme("firuze", "#2bb5b0", 0.35), malzeme("lacivert", "#1f3f7a", 0.35), malzeme("koyu", "#2a2420")
    G, D, Y = 31.0, 26.0, 9.0
    P = [Parca("duvar", "x", tas).kutu((G, D, Y), (0, D / 2, Y / 2)),
         Parca("sacak", "x", acik).kutu((G + 0.4, D + 0.4, 0.4), (0, D / 2, Y + 0.2)),
         Parca("kubbe", "x", malzeme("kursun", "#8a9196", 0.4, 0.4)).kure(3.0, (G / 2 - 5, D - 6, Y + 0.3), (1, 1, 0.6), u=12, v=6)]
    # köşe kuleleri
    for x in (-G / 2, G / 2):
        P.append(Parca(f"kule{x}", "x", tas).silindir(1.4, 1.4, Y + 0.6, (x, 0.2, (Y + 0.6) / 2), kenar=10))
    # taç kapı: cepheden öne ve yukarı taşan çerçeve, ortada sivri kemerli niş
    TK, TY = 9.0, 14.0
    P += [Parca("tac", "x", acik).kutu((TK, 1.6, TY), (0, -0.6, TY / 2)),
          Parca("tac_bordur", "x", tas).kutu((TK - 1.0, 1.65, TY - 1.0), (0, -0.62, (TY - 1.0) / 2)),
          Parca("nis", "x", koyu).kutu((4.0, 0.6, 7.5), (0, -1.15, 3.75)),
          Parca("nis_kemer", "x", koyu).silindir(2.0, 2.0, 0.6, (0, -1.15, 7.5), eksen="y", kenar=14),
          Parca("kapi", "x", malzeme("ahsap", "#5b3f2a")).kutu((2.6, 0.2, 4.0), (0, -1.5, 2.0))]
    # mukarnas: nişin tepesinde kademeli küçük bloklar
    for k in range(4):
        for i in range(5 - k):
            P.append(Parca(f"muk{k}{i}", "x", acik).kutu((0.7, 0.5, 0.45), (-1.4 + k * 0.35 + i * 0.7, -1.3 + k * 0.08, 8.2 + k * 0.45)))
    # firuze ve lacivert çini kuşak taç kapının üstünde
    P.append(Parca("cini_kusak", "x", firuze).kutu((TK - 1.2, 1.7, 0.5), (0, -0.62, TY - 1.4)))
    P.append(Parca("cini_kusak2", "x", lacivert).kutu((TK - 1.2, 1.7, 0.25), (0, -0.62, TY - 1.9)))
    # ikiz minareler: taç kapının iki yanında, yivli tuğla gövde, firuze sırlı bantlar, şerefe ve külah
    for x in (-TK / 2 + 0.9, TK / 2 - 0.9):
        P.append(Parca(f"kaide{x}", "x", acik).kutu((2.0, 2.0, 1.0), (x, -0.6, TY + 0.5)))
        P.append(Parca(f"minare{x}", "x", tugla).silindir(0.85, 0.75, 10.0, (x, -0.6, TY + 6.0), kenar=12))
        for k in range(12):
            a = k * math.pi / 6
            P.append(Parca(f"yiv{x}{k}", "x", firuze).kutu((0.09, 0.09, 9.6), (x + math.cos(a) * 0.8, -0.6 + math.sin(a) * 0.8, TY + 6.0)))
        for z in (TY + 3.0, TY + 6.5, TY + 9.5):
            P.append(Parca(f"bant{x}{z}", "x", firuze).silindir(0.9, 0.9, 0.35, (x, -0.6, z), kenar=12))
        P.append(Parca(f"serefe{x}", "x", acik).silindir(1.1, 1.0, 0.4, (x, -0.6, TY + 11.1), kenar=12))
        P.append(Parca(f"kulah{x}", "x", malzeme("kursun", "#8a9196", 0.4, 0.4)).silindir(0.02, 0.8, 1.8, (x, -0.6, TY + 12.2), kenar=12))
    # cephedeki pencereler ve çini lunetler
    for x in (-11, -7, 7, 11):
        P.append(Parca(f"pen{x}", "x", koyu).kutu((1.4, 0.15, 2.0), (x, -0.02, 3.0)))
        P.append(Parca(f"lunet{x}", "x", firuze).kutu((1.4, 0.15, 0.5), (x, -0.03, 4.3)))
    yapi("gok-medrese", P, noktalar=[("kapi_onu", (0, -4.0, 0)), ("minare_ust", (TK / 2 - 0.9, -0.6, TY + 12.0)), ("avlu", (0, 10, 0))])
    disari("gok-medrese")


def cini_panosu():
    """çini atölyesindeki pano: ahşap çerçevede sekiz köşeli yıldız desenli çiniler; üç eksik çini ayrı düğüm ('eksik_1..3'),
    rengi oyuncunun karıştırdığı ışıkla değişir. Ön yüz −Y."""
    temizle()
    _malzemeler.clear()
    ahsap, firuze, lacivert, beyaz, koyu = malzeme("ahsap", "#6e4f33"), malzeme("firuze", "#2bb5b0", 0.35), malzeme("lacivert", "#1f3f7a", 0.35), malzeme("beyaz", "#efeae0", 0.4), malzeme("koyu", "#2b2622")
    P = [Parca("cerceve", "x", ahsap).kutu((2.6, 0.15, 2.0), (0, 0.05, 1.6)),
         Parca("ayak1", "x", ahsap).kutu((0.12, 0.6, 0.7), (-1.1, 0.2, 0.35)),
         Parca("ayak2", "x", ahsap).kutu((0.12, 0.6, 0.7), (1.1, 0.2, 0.35))]
    renkler = [firuze, lacivert, beyaz]
    eksik = {(1, 1): 1, (3, 2): 2, (4, 0): 3}
    ayri = []
    for i in range(5):
        for j in range(4):
            x, z = -1.0 + i * 0.5, 0.85 + j * 0.42
            if (i, j) in eksik:
                n = eksik[(i, j)]
                ayri.append((f"eksik_{n}", Parca(f"eksik_{n}", "x", malzeme(f"eksik_{n}", "#3a3430", 0.4)).kutu((0.44, 0.06, 0.38), (x, -0.06, z)), (x, -0.06, z)))
                continue
            P.append(Parca(f"c{i}{j}", "x", renkler[(i + j) % 3]).kutu((0.44, 0.06, 0.38), (x, -0.06, z)))
            P.append(Parca(f"y{i}{j}", "x", koyu).kutu((0.16, 0.07, 0.16), (x, -0.07, z), don=(0, math.pi / 4, 0)))
    yapi("cini-panosu", P, ayri=ayri)
    disari("cini-panosu")


def kongre_binasi():
    """Kongre Binası (1892, idadi): iki katlı kesme taş bina; ortada öne çıkıntılı giriş bölümü ve alınlık,
    simetrik dizili pencereler, kırma çatı, bayrak direği. Ön yüz −Y."""
    temizle()
    _malzemeler.clear()
    tas, acik, cati, cam, ahsap, koyu = malzeme("tas", "#d1c3a4"), malzeme("tas_acik", "#e9dfc8"), malzeme("cati", "#7a3d2e"), malzeme("cam", "#33434f", 0.3), malzeme("ahsap", "#5b3f2a"), malzeme("koyu", "#2b2622")
    G, D, K = 40.0, 14.0, 4.2
    P = [Parca("bodrum", "x", acik).kutu((G + 0.4, D + 0.4, 1.0), (0, 0, 0.5)),
         Parca("govde", "x", tas).kutu((G, D, 2 * K), (0, 0, 1.0 + K)),
         Parca("silme", "x", acik).kutu((G + 0.3, D + 0.3, 0.35), (0, 0, 1.0 + K)),
         Parca("sacak", "x", acik).kutu((G + 0.8, D + 0.8, 0.4), (0, 0, 1.0 + 2 * K + 0.2)),
         Parca("cati", "x", cati).kutu((G + 0.4, D + 0.4, 0.6), (0, 0, 1.0 + 2 * K + 0.7)),
         Parca("cati_ust", "x", cati).kutu((G - 4.0, D - 4.0, 1.4), (0, 0, 1.0 + 2 * K + 1.6)),
         Parca("orta", "x", acik).kutu((9.0, 1.4, 2 * K + 0.8), (0, -D / 2 - 0.6, 1.0 + K + 0.4)),
         Parca("alinlik", "x", acik).kutu((9.6, 1.6, 1.2), (0, -D / 2 - 0.6, 1.0 + 2 * K + 1.0)),
         Parca("alinlik_ust", "x", acik).kutu((5.0, 1.6, 0.9), (0, -D / 2 - 0.6, 1.0 + 2 * K + 2.0)),
         Parca("giris", "x", ahsap).kutu((2.6, 0.2, 3.2), (0, -D / 2 - 1.32, 1.0 + 1.6)),
         Parca("giris_kemer", "x", ahsap).silindir(1.3, 1.3, 0.2, (0, -D / 2 - 1.32, 1.0 + 3.2), eksen="y", kenar=12),
         Parca("merdiven", "x", acik).kutu((6.0, 2.0, 1.0), (0, -D / 2 - 2.2, 0.5)),
         Parca("direk", "x", malzeme("maden", "#c9ced4", 0.4, 0.6)).silindir(0.06, 0.06, 4.0, (0, -D / 2 - 0.6, 1.0 + 2 * K + 4.4), kenar=8),
         Parca("bayrak", "x", malzeme("bayrak", "#d0202a")).kutu((0.04, 1.6, 1.05), (0, -D / 2 - 1.45, 1.0 + 2 * K + 5.8)),
         Parca("ay", "x", malzeme("bayrak_beyaz", "#f6f6f6")).silindir(0.3, 0.3, 0.05, (0, -D / 2 - 1.1, 1.0 + 2 * K + 5.8), eksen="x", kenar=12)]
    for k in range(2):
        z = 1.0 + 1.9 + k * K
        for i in range(12):
            x = -G / 2 + 2 + i * (G - 4) / 11
            if abs(x) < 5.0:
                continue
            P.append(Parca(f"p{k}{i}", "x", cam).kutu((1.1, 0.14, 2.0), (x, -D / 2 - 0.02, z)))
            P.append(Parca(f"pk{k}{i}", "x", cam).silindir(0.55, 0.55, 0.14, (x, -D / 2 - 0.02, z + 1.0), eksen="y", kenar=10))
            P.append(Parca(f"ps{k}{i}", "x", acik).kutu((1.5, 0.25, 0.15), (x, -D / 2 - 0.05, z - 1.1)))
        for x in (-2.6, 2.6):
            P.append(Parca(f"op{k}{x}", "x", cam).kutu((1.2, 0.14, 2.2), (x, -D / 2 - 1.32, z + 0.1)))
    yapi("kongre-binasi", P, noktalar=[("giris_onu", (0, -D / 2 - 4.0, 0))])
    disari("kongre-binasi")


def _tac_kapi(P, ad, mat, oyma, koyu, x, y, z0, gen, yuk, cikinti, yon, mukarnas):
    """taç kapı: cepheden taşan, iç içe üç kademeli çerçeve; çerçevelerde sık bitkisel kabartmalar (iri gül ve yaprak
    düğümleri), geometrik örgülü kuşak, nişin iki yanında burmalı sütunceler, kitabe levhası, sivri kemerli derin niş ve
    nişin tepesinde kademeli mukarnas. yon: cephenin dışa baktığı eksen ("-y", "-x" ya da "+x")."""
    isaret = 1 if yon == "+x" else -1
    def yer(u, d, z):
        # u: cephe boyunca, d: dışarı doğru (cepheden), z: yukarı
        return (x + u, y - d, z) if yon == "-y" else (x + isaret * d, y + u, z)
    def kutu(n, m, bu, bd, bz, u, d, z):
        P.append(Parca(n, "x", m).kutu((bu, bd, bz) if yon == "-y" else (bd, bu, bz), yer(u, d, z)))
    def basik(r):
        return (1.0, 0.5, 1.0) if yon == "-y" else (0.5, 1.0, 1.0)
    ekse = "y" if yon == "-y" else "x"
    # iç içe üç çerçeve: her biri bir öncekinden daha az taşar
    kutu(f"{ad}_cerceve", mat, gen, cikinti, yuk, 0, cikinti / 2, z0 + yuk / 2)
    kutu(f"{ad}_cerceve2", oyma, gen - 1.0, cikinti + 0.12, yuk - 0.6, 0, cikinti / 2 + 0.06, z0 + (yuk - 0.6) / 2)
    kutu(f"{ad}_cerceve3", mat, gen - 2.2, cikinti + 0.2, yuk - 1.6, 0, cikinti / 2 + 0.1, z0 + (yuk - 1.6) / 2)
    nis_g, nis_y = gen * 0.4, yuk * 0.6
    # dış kuşak: iri kabartma gülleri (çerçevenin iki yanı ve üstü)
    k = 0
    adim = 0.62
    zz = z0 + 0.45
    while zz < z0 + yuk - 0.4:
        for uu in (-gen / 2 + 0.3, gen / 2 - 0.3):
            P.append(Parca(f"{ad}_g{k}", "x", oyma).ikosa(0.26, yer(uu, cikinti + 0.08, zz), basik(0), bol=1))
            k += 1
        zz += adim
    uu = -gen / 2 + 0.9
    while uu < gen / 2 - 0.8:
        P.append(Parca(f"{ad}_gu{k}", "x", oyma).ikosa(0.26, yer(uu, cikinti + 0.08, z0 + yuk - 0.3), basik(0), bol=1))
        k += 1
        uu += adim
    # orta kuşak: geometrik örgü (çapraz çubuklar)
    zz = z0 + 0.8
    while zz < z0 + yuk - 1.2:
        for uu in (-gen / 2 + 0.8, gen / 2 - 0.8):
            P.append(Parca(f"{ad}_x{k}", "x", mat).kutu((0.5, 0.1, 0.1) if yon == "-y" else (0.1, 0.5, 0.1), yer(uu, cikinti + 0.18, zz), don=(0, 0.785, 0) if yon == "-y" else (0.785, 0, 0)))
            P.append(Parca(f"{ad}_y{k}", "x", mat).kutu((0.5, 0.1, 0.1) if yon == "-y" else (0.1, 0.5, 0.1), yer(uu, cikinti + 0.18, zz), don=(0, -0.785, 0) if yon == "-y" else (-0.785, 0, 0)))
            k += 1
        zz += 0.5
    # iç alan: nişin çevresinde yoğun yaprak düğümleri (iri, farklı boyda)
    zz = z0 + 0.6
    while zz < z0 + yuk - 1.8:
        uu = -gen / 2 + 1.5
        while uu < gen / 2 - 1.4:
            ic = abs(uu) < nis_g / 2 + 0.55 and zz < z0 + nis_y + 1.0
            if not ic:
                r = 0.22 + 0.1 * ((k * 7) % 3)
                P.append(Parca(f"{ad}_o{k}", "x", oyma).ikosa(r, yer(uu, cikinti + 0.24, zz), basik(0), bol=1 if k % 2 else 0))
            k += 1
            uu += 0.48
        zz += 0.48
    # kitabe levhası nişin üstünde
    kutu(f"{ad}_kitabe", koyu, nis_g + 0.6, 0.06, 0.5, 0, cikinti + 0.24, z0 + nis_y + 2.4 if mukarnas else z0 + nis_y + 0.9)
    # niş: koyu derin boşluk ve sivri kemer; iki yanında burmalı sütunceler
    # niş çerçevelerin önüne taşan koyu bir yüzeyle gösterilir (oyulmuş derinlik gibi okunur)
    kutu(f"{ad}_nis", koyu, nis_g, 0.3, nis_y, 0, cikinti + 0.12, z0 + nis_y / 2)
    P.append(Parca(f"{ad}_nis_kemer", "x", koyu).silindir(nis_g / 2, nis_g / 2, 0.3, yer(0, cikinti + 0.12, z0 + nis_y), eksen=ekse, kenar=14))
    kutu(f"{ad}_nis_cerceve", mat, nis_g + 0.3, 0.26, 0.25, 0, cikinti + 0.14, z0 + nis_y + nis_g / 2 + 0.05)
    for s_ in (-1, 1):
        P.append(Parca(f"{ad}_sut{s_}", "x", mat).silindir(0.16, 0.16, nis_y, yer(s_ * (nis_g / 2 + 0.2), cikinti + 0.05, z0 + nis_y / 2), kenar=8))
        for i in range(int(nis_y / 0.4)):
            P.append(Parca(f"{ad}_burma{s_}{i}", "x", oyma).ikosa(0.17, yer(s_ * (nis_g / 2 + 0.2), cikinti + 0.08, z0 + 0.2 + i * 0.4), (1, 1, 0.55), bol=0))
    P.append(Parca(f"{ad}_kapi", "x", malzeme("ahsap_kapi", "#4a3020")).kutu((nis_g * 0.6, 0.15, nis_y * 0.55) if yon == "-y" else (0.15, nis_g * 0.6, nis_y * 0.55), yer(0, cikinti + 0.3, z0 + nis_y * 0.275)))
    if mukarnas:
        for kk in range(6):
            n = 7 - kk
            for i in range(n):
                kutu(f"{ad}_m{kk}{i}", oyma if (i + kk) % 2 else mat, nis_g / 7.5, 0.3, 0.3, -nis_g / 2 + nis_g / 15 + kk * nis_g / 15 + i * nis_g / 7.5, cikinti + 0.32 - kk * 0.04, z0 + nis_y + 0.25 + kk * 0.3)


def ulu_camii():
    """Divriği Ulu Camii ve Darüşşifası (1228–1229, mimar Ahlatlı Hürrem Şah). Kesme taş, dikdörtgen tek kütle:
    kuzeyde cami (ön yüz −Y kuzey cephesi, kuzey taç kapısı), güneyde darüşşifa. Batı cephesinde üç kapı:
    caminin batı taç kapısı (ikindi gölgesi burada belirir), Şah Mahfili kapısı ve darüşşifa taç kapısı.
    Damda mihrap önü kubbesinin sekizgen kasnağı ve piramit külahı; kuzeydoğuda sekizgen minare. Gerçekte ~64 × 32 m.
    Ön yüz −Y kuzeye bakınca batı cephesi +X'tedir."""
    temizle()
    _malzemeler.clear()
    tas, acik, oyma, koyu, kursun = malzeme("tas", "#b9a184"), malzeme("tas_acik", "#cdb898"), malzeme("oyma", "#d8c6a6", 0.9), malzeme("koyu", "#2b2520"), malzeme("kursun", "#7d8489", 0.45, 0.3)
    G, D = 32.0, 64.0
    YC, YD = 11.0, 12.5  # cami ve darüşşifa duvar yüksekliği
    P = [Parca("cami", "x", tas).kutu((G, 40.0, YC), (0, 20.0, YC / 2)),
         Parca("darussifa", "x", tas).kutu((G - 4.0, D - 40.0, YD), (0.0, 40.0 + (D - 40.0) / 2, YD / 2)),
         Parca("cami_dam", "x", acik).kutu((G + 0.3, 40.3, 0.5), (0, 20.0, YC + 0.25)),
         Parca("dar_dam", "x", acik).kutu((G - 3.7, D - 39.7, 0.5), (0, 40.0 + (D - 40.0) / 2, YD + 0.25)),
         Parca("kaide", "x", acik).kutu((G + 0.6, D + 0.6, 0.6), (0, D / 2, 0.3))]
    # kesme taş sıraları: duvarlarda hafif taşan yatay kuşaklar; köşelerde ve aralıklarla payandalar
    for z in (2.0, 4.4, 6.8, 9.2):
        P.append(Parca(f"kusak_c{z}", "x", acik).kutu((G + 0.12, 40.12, 0.14), (0, 20.0, z)))
        P.append(Parca(f"kusak_d{z}", "x", acik).kutu((G - 3.88, D - 39.88, 0.14), (0, 40.0 + (D - 40.0) / 2, z)))
    for yy in (0.6, 10, 20, 30, 39.4):
        for xx in (-G / 2 - 0.3, G / 2 + 0.3):
            if xx > 0 and 8 < yy < 32:
                continue
            P.append(Parca(f"payanda{xx}{yy}", "x", tas).kutu((0.8, 1.2, YC - 0.5), (xx, yy, (YC - 0.5) / 2)))
    # damın kenarında mazgallı korkuluk
    for i in range(32):
        yy = 0.6 + i * 1.25
        for xx in (-G / 2 + 0.25, G / 2 - 0.25):
            P.append(Parca(f"mazgal{xx}{i}", "x", acik).kutu((0.5, 0.7, 0.6), (xx, yy, YC + 0.8)))
    # mihrap önü kubbesi: sekizgen kasnak ve piramit külah (caminin güney ucunda)
    P += [Parca("kasnak", "x", tas).silindir(4.2, 4.2, 3.2, (0, 33.0, YC + 1.6), kenar=8),
          Parca("kulah", "x", kursun).silindir(4.6, 0.2, 5.5, (0, 33.0, YC + 3.2 + 2.75), kenar=8)]
    # darüşşifanın ortasında aydınlık feneri
    P += [Parca("fener", "x", tas).silindir(2.4, 2.4, 2.0, (0, 52.0, YD + 1.0), kenar=8),
          Parca("fener_kulah", "x", kursun).silindir(2.7, 0.15, 3.0, (0, 52.0, YD + 3.5), kenar=8)]
    # minare: kuzeydoğu köşesinde (−X doğu) sekizgen gövde
    P += [Parca("minare_kaide", "x", acik).kutu((3.2, 3.2, 3.0), (-G / 2 + 2.2, 2.2, YC + 1.5)),
          Parca("minare", "x", tas).silindir(1.2, 1.1, 9.0, (-G / 2 + 2.2, 2.2, YC + 7.5), kenar=8),
          Parca("serefe", "x", acik).silindir(1.6, 1.4, 0.5, (-G / 2 + 2.2, 2.2, YC + 10.5), kenar=8),
          Parca("minare_kulah", "x", kursun).silindir(1.2, 0.1, 2.6, (-G / 2 + 2.2, 2.2, YC + 13.3), kenar=8)]
    # doğu duvarında dar pencereler
    for yy in (6, 14, 30, 46, 58):
        P.append(Parca(f"pd{yy}", "x", koyu).kutu((0.2, 1.0, 2.2), (-G / 2 - 0.02, yy, YC * 0.55)))
    for xx in (-12, -6, 6, 12):
        P.append(Parca(f"pk{xx}", "x", koyu).kutu((1.0, 0.2, 2.2), (xx, -0.02, YC * 0.6)))
    # taç kapılar
    _tac_kapi(P, "kuzey", acik, oyma, koyu, 3.0, 0.0, 0.0, 11.0, 15.0, 2.4, "-y", True)
    # batı cephesi +X'tedir: ön yüz (−Y) kuzeye bakınca +X batıya düşer
    _tac_kapi(P, "bati", acik, oyma, koyu, G / 2, 13.0, 0.0, 9.0, 13.5, 2.0, "+x", True)
    _tac_kapi(P, "sah", acik, oyma, koyu, G / 2, 27.0, 0.0, 4.5, 7.5, 1.0, "+x", False)
    _tac_kapi(P, "dar", acik, oyma, koyu, G / 2 - 2.0, 52.0, 0.0, 10.0, 14.5, 2.0, "+x", True)
    yapi("ulu-camii", P, noktalar=[("bati_kapi_onu", (G / 2 + 6.0, 13.0, 0)), ("kuzey_kapi_onu", (3.0, -6.0, 0)), ("bati_kapi", (G / 2 + 2.0, 13.0, 0))])
    disari("ulu-camii")


def maden_agzi():
    """Divriği madeninin eski galeri ağzı: kızıl demir cevherli kaya yamaç, ahşap destekli dikdörtgen ağız (karanlık),
    ağızdan çıkan raylar. Ön yüz −Y; ağız (0, 0)'da."""
    temizle()
    _malzemeler.clear()
    kaya, demir, ahsap, koyu, ray = malzeme("kaya", "#8a7867"), malzeme("demir", "#7b3a26"), malzeme("ahsap", "#5a3a22"), malzeme("karanlik", "#050403"), malzeme("ray", "#5d5f63", 0.4, 0.7)
    P = []
    tohum = [7]
    def r():
        tohum[0] = (tohum[0] * 16807) % 2147483647
        return tohum[0] / 2147483647
    # yamaç: üst üste kayalar (arka ve yanlar)
    for i in range(22):
        a = -1.5 + (i / 21) * 3.0
        d = 6 + r() * 3
        s = 2.8 + r() * 3.2
        P.append(Parca(f"k{i}", "x", demir if i % 4 == 1 else kaya).ikosa(s, (math.sin(a) * d * 1.2, 2.5 + math.cos(a) * d * 0.5, s * 0.5), (1.0, 1.0, 0.8), bol=0, don=(r() * 3, r() * 3, r() * 3)))
    P.append(Parca("sirt", "x", kaya).ikosa(8.0, (0, 9.0, 3.0), (1.6, 1.0, 0.8), bol=1))
    P.append(Parca("ust", "x", kaya).ikosa(4.0, (0, 3.5, 6.0), (1.5, 1.0, 0.6), bol=0))
    # ağız
    P += [Parca("agiz", "x", koyu).kutu((4.2, 6.0, 4.0), (0, 3.0, 2.0)),
          Parca("dikme1", "x", ahsap).kutu((0.45, 0.45, 4.6), (-2.4, 0.0, 2.3)),
          Parca("dikme2", "x", ahsap).kutu((0.45, 0.45, 4.6), (2.4, 0.0, 2.3)),
          Parca("lento", "x", ahsap).kutu((5.6, 0.5, 0.55), (0, 0.0, 4.75)),
          Parca("dikme3", "x", ahsap).kutu((0.4, 0.4, 4.4), (-2.2, 1.5, 2.2)),
          Parca("dikme4", "x", ahsap).kutu((0.4, 0.4, 4.4), (2.2, 1.5, 2.2)),
          Parca("lento2", "x", ahsap).kutu((5.0, 0.45, 0.45), (0, 1.5, 4.5))]
    for s in (-0.7, 0.7):
        P.append(Parca(f"ray{s}", "x", ray).kutu((0.12, 9.0, 0.14), (s, -1.5, 0.12)))
    for i in range(9):
        P.append(Parca(f"travers{i}", "x", ahsap).kutu((2.0, 0.25, 0.1), (0, -5.5 + i, 0.05)))
    yapi("maden-agzi", P, noktalar=[("agiz", (0, 0.5, 0))])
    disari("maden-agzi")


def vagon():
    """cevher vagonu (dekovil): demir kasa, içinde kızıl cevher, dört tekerlek. Ön yüz −Y (raylar Y boyunca)."""
    temizle()
    _malzemeler.clear()
    kasa, cevher, koyu = malzeme("kasa", "#7a3e22", 0.6, 0.4), malzeme("cevher", "#6e2f1f"), malzeme("koyu", "#2a2420", 0.6, 0.3)
    P = [Parca("kasa", "x", kasa).kutu((1.1, 1.7, 0.75), (0, 0, 0.75)),
         Parca("kasa_ic", "x", koyu).kutu((0.95, 1.55, 0.1), (0, 0, 1.08)),
         Parca("cevher", "x", cevher).ikosa(0.6, (0, 0, 1.12), (0.8, 1.25, 0.45), bol=0),
         Parca("sasi", "x", koyu).kutu((0.9, 1.9, 0.15), (0, 0, 0.32))]
    for x in (-0.48, 0.48):
        for y in (-0.6, 0.6):
            P.append(Parca(f"t{x}{y}", "x", koyu).silindir(0.24, 0.24, 0.1, (x, y, 0.24), eksen="x", kenar=12))
    yapi("vagon", P)
    disari("vagon")


def sumo_sahnesi():
    """Sivas Robot Sumo Turnuvası'nın açık hava sahnesi: ahşap kürsü, ortasında 77 cm'lik ringin 4 kat büyütülmüşü
    (siyah zemin, beyaz kenar, kahverengi başlangıç çizgileri), iki yanda üçer basamaklı tribün, arkada skor tabelasının
    çerçevesi, önde bayraklı giriş kemeri. Ön yüz −Y; ringin ortası (0, 0)."""
    temizle()
    _malzemeler.clear()
    ahsap, koyu, beyaz, siyah = malzeme("ahsap", "#9a7650"), malzeme("koyu", "#4a3a2c"), malzeme("beyaz", "#f4f4f2", 0.5), malzeme("siyah", "#151517", 0.6)
    cizgi, metal, mavi, kirmizi, sari = malzeme("cizgi", "#7a4a2a"), malzeme("metal", "#7d8288", 0.4, 0.6), malzeme("mavi", "#2f80ed"), malzeme("kirmizi", "#d63a3a"), malzeme("sari", "#f2b51f")
    H = 0.8
    P = [Parca("kursu", "x", ahsap).kutu((6.4, 6.4, H), (0, 0, H / 2)),
         Parca("kursu_kenar", "x", koyu).kutu((6.6, 6.6, 0.12), (0, 0, 0.06)),
         Parca("ring_kenar", "x", beyaz).silindir(1.54, 1.54, 0.05, (0, 0, H + 0.025), kenar=48),
         Parca("ring", "x", siyah).silindir(1.44, 1.44, 0.05, (0, 0, H + 0.03), kenar=48)]
    for x in (-0.4, 0.4):
        P.append(Parca(f"cizgi{x}", "x", cizgi).kutu((0.04, 0.8, 0.01), (x, 0, H + 0.058)))
    # kürsünün önünde basamaklar
    for i in range(3):
        P.append(Parca(f"basamak{i}", "x", ahsap).kutu((2.0, 0.4, H * (i + 1) / 3), (0, -3.4 - (2 - i) * 0.4, H * (i + 1) / 6)))
    # iki yanda tribün: üç basamak, basamak başına bir oturak
    for sx in (-1, 1):
        for i in range(3):
            P.append(Parca(f"tribun{sx}{i}", "x", ahsap).kutu((0.9, 8.0, 0.45 * (i + 1)), (sx * (6.0 + i * 0.9), 0, 0.225 * (i + 1))))
            P.append(Parca(f"oturak{sx}{i}", "x", mavi if i % 2 == 0 else kirmizi).kutu((0.5, 7.6, 0.06), (sx * (6.0 + i * 0.9), 0, 0.45 * (i + 1) + 0.03)))
    # skor tabelası çerçevesi (arka, +Y)
    for x in (-1.9, 1.9):
        P.append(Parca(f"tabela_direk{x}", "x", metal).silindir(0.08, 0.08, 4.4, (x, 6.2, 2.2), kenar=8))
    P.append(Parca("tabela", "x", koyu).kutu((3.6, 0.2, 1.9), (0, 6.25, 3.4)))
    # giriş kemeri ve bayraklar
    for x in (-3.2, 3.2):
        P.append(Parca(f"kemer_direk{x}", "x", metal).silindir(0.1, 0.1, 4.2, (x, -7.5, 2.1), kenar=8))
    P.append(Parca("kemer", "x", malzeme("pankart", "#2a5a8a")).kutu((6.8, 0.12, 0.8), (0, -7.5, 3.8)))
    renkler = [kirmizi, sari, mavi, beyaz]
    for i in range(14):
        x = -3.0 + i * (6.0 / 13)
        P.append(Parca(f"bayrak{i}", "x", renkler[i % 4]).kutu((0.28, 0.02, 0.32), (x, -7.42, 3.2 - 0.15 * math.sin(i / 13 * math.pi)), don=(0, 0, 0)))
    yapi("sumo-sahnesi", P, noktalar=[("ring_orta", (0, 0, H + 0.055)), ("tabela_yuz", (0, 6.14, 3.4)), ("pankart_yuz", (0, -7.57, 3.8))])
    disari("sumo-sahnesi")


# ---------------------------------------------------------------- hepsi
if __name__ == "__main__":
    YAPILAR = {"koy-evi-1": lambda: koy_evi("koy-evi-1", 6.5, 5.2, 2.8, True, 1), "koy-evi-2": lambda: koy_evi("koy-evi-2", 5.2, 4.6, 2.6, False, 2),
               "ahir": ahir, "tandir": tandir, "cesme": cesme, "fener-diregi": fener_diregi, "kulube": kulube,
               "bekci-kulubesi": bekci_kulubesi, "masa": masa, "iskele": iskele, "tabela": tabela,
               "ahsap-iskele": ahsap_iskele, "kayik": kayik, "durbun": durbun, "minibus": minibus, "gol-evi": gol_evi,
               "gar-binasi": gar_binasi, "bariyer": bariyer, "gecit-lambasi": gecit_lambasi, "tren": tren, "degirmen": degirmen,
               "gok-medrese": gok_medrese, "cini-panosu": cini_panosu, "kongre-binasi": kongre_binasi,
               "ulu-camii": ulu_camii, "maden-agzi": maden_agzi, "vagon": vagon, "sumo-sahnesi": sumo_sahnesi}
    istenen = sys.argv[1:] or ["kahraman-kiz", "kahraman-erkek", "hoca", "coban", "bekci", "usta", "balikci", "makasci", "degirmenci", "cini-ustasi", "muze-gorevlisi", "madenci", "mihmandar", "hakem", "kaplici", "muzeci", *KOYLULER, "karabas", "koyun", *YAPILAR]
    for ad, f in YAPILAR.items():
        if ad in istenen:
            f()
    if "kahraman-kiz" in istenen:
        insan("kahraman-kiz", 1.45, "#f0c8a4", "#4a2a1a", "#e2563c", "#3d5a80", "#f4efe6", "kiz", [sirt_cantasi, ceket_yakasi("#c8432c")])
    if "kahraman-erkek" in istenen:
        insan("kahraman-erkek", 1.48, "#e3b48e", "#2b1d14", "#2a9d8f", "#33415c", "#f4efe6", "erkek", [sirt_cantasi, ceket_yakasi("#1f7a6e")])
    if "hoca" in istenen:
        insan("hoca", 1.72, "#e8c4a2", "#b9b4ac", "#f1ede4", "#5b5148", "#3b2a20", "kel", [yelek("#7a6a8e"), gozluk_kalici, sakal("#d6d1c8")],
              oran={"bas": 0.11, "kalca": 0.64, "omuz": 0.155, "kol": 0.5})
    if "coban" in istenen:
        insan("coban", 1.7, "#d9a27c", "#2a2018", "#6b4a3a", "#3e3a36", "#2a1e16", "kasket", [kasket("#4a4038"), biyik("#2a2018"), kepenek, degnek],
              oran={"bas": 0.11, "kalca": 0.64, "omuz": 0.16, "kol": 0.5})
    if "bekci" in istenen:
        insan("bekci", 1.68, "#d9a682", "#8a8580", "#2f4058", "#3a3a40", "#2a1e16", "kasket", [kasket("#30343c"), biyik("#9a958c"), yelek("#5a4a3a")],
              oran={"bas": 0.11, "kalca": 0.63, "omuz": 0.16, "kol": 0.5})
    if "usta" in istenen:
        insan("usta", 1.72, "#c98f6a", "#2a2018", "#8a8f96", "#4a5568", "#2a1e16", "kasket", [kasket("#e8e2d6"), biyik("#2a2018")],
              oran={"bas": 0.11, "kalca": 0.64, "omuz": 0.165, "kol": 0.5})
    if "balikci" in istenen:
        insan("balikci", 1.7, "#c98f6a", "#d8d4cc", "#3d5a6b", "#3a3a40", "#2a1e16", "kasket", [kasket("#2f5f6f"), sakal("#e0dcd4"), yelek("#6b8a4a")],
              oran={"bas": 0.11, "kalca": 0.63, "omuz": 0.165, "kol": 0.5})
    if "makasci" in istenen:
        insan("makasci", 1.74, "#d9a682", "#3a2e26", "#2f3f5a", "#2b3340", "#1d1a18", "kasket", [kasket("#2a3550"), biyik("#3a2e26"), yelek("#e0a020")],
              oran={"bas": 0.11, "kalca": 0.64, "omuz": 0.16, "kol": 0.5})
    if "degirmenci" in istenen:
        insan("degirmenci", 1.7, "#e0b08a", "#e8e4dc", "#e8e2d4", "#6b5a44", "#3b2a20", "kasket", [kasket("#d8d2c4"), biyik("#ece8e0"), onluk("#f2ede2")],
              oran={"bas": 0.11, "kalca": 0.63, "omuz": 0.165, "kol": 0.5})
    if "cini-ustasi" in istenen:
        insan("cini-ustasi", 1.62, "#e3b48e", "#3a2a20", "#2f6f8f", "#3d4a6b", "#2a1e16", "kiz", [onluk("#2bb5b0")],
              oran={"bas": 0.112, "kalca": 0.62, "omuz": 0.15, "kol": 0.5})
    if "muze-gorevlisi" in istenen:
        insan("muze-gorevlisi", 1.66, "#d39b78", "#2a201a", "#5a2e3a", "#2b2b33", "#1d1a18", "kiz", [ceket_yakasi("#46222c")],
              oran={"bas": 0.112, "kalca": 0.63, "omuz": 0.15, "kol": 0.5})
    if "madenci" in istenen:
        insan("madenci", 1.73, "#c98f6a", "#2a2018", "#3d4a58", "#2e3238", "#1d1a18", "kasket", [baret("#f2b51f"), biyik("#2a2018"), yelek("#e8702a")],
              oran={"bas": 0.11, "kalca": 0.64, "omuz": 0.168, "kol": 0.5})
    if "mihmandar" in istenen:
        insan("mihmandar", 1.64, "#e0b08a", "#2a201a", "#4f6b4a", "#3a3530", "#2a1e16", "kiz", [yemeni("#8a2f3f", "#e8d9b0"), ceket_yakasi("#3a5236")],
              oran={"bas": 0.112, "kalca": 0.63, "omuz": 0.15, "kol": 0.5})
    if "hakem" in istenen:
        insan("hakem", 1.66, "#e3b48e", "#3a2418", "#1d1d22", "#2b2b33", "#f4efe6", "kiz", [ceket_yakasi("#f2f2f2")],
              oran={"bas": 0.112, "kalca": 0.63, "omuz": 0.15, "kol": 0.5})
    if "kaplici" in istenen:
        insan("kaplici", 1.72, "#d39b78", "#2a201a", "#f2f4f6", "#4a6b8a", "#f4efe6", "kasket", [onluk("#ffffff"), biyik("#2a201a")],
              oran={"bas": 0.11, "kalca": 0.64, "omuz": 0.16, "kol": 0.5})
    if "muzeci" in istenen:
        insan("muzeci", 1.62, "#e0b08a", "#5a3a26", "#7a4a2e", "#3a3530", "#2a1e16", "kiz", [yemeni("#2f5f4f", "#f2efe6"), ceket_yakasi("#5a3420")],
              oran={"bas": 0.112, "kalca": 0.63, "omuz": 0.15, "kol": 0.5})
    for ad, f in KOYLULER.items():
        if ad in istenen:
            f()
    if "karabas" in istenen:
        kangal()
    if "koyun" in istenen:
        koyun()
