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
    P.append(Parca("govde", "Govde", post).kure(0.21, (0, 0.13, G + 0.01), (0.84, 1.42, 0.8), u=12, v=8))
    P.append(Parca("gogus", "Gogus", post).kure(0.215, (0, -0.1, G + 0.03), (0.9, 1.05, 0.95), u=12, v=8))
    P.append(Parca("gogus_acik", "Gogus", acik).kure(0.12, (0, -0.25, G - 0.06), (0.85, 0.55, 1.15), u=8, v=6))
    P.append(Parca("boyun", "Boyun", post).kure(0.125, (0, -0.27, G + 0.14), (1.0, 1.05, 1.15), u=10, v=7))
    P.append(Parca("kafa", "Bas", post).kure(0.115, (0, -0.37, G + 0.25), (1.0, 1.05, 0.92), u=12, v=8))
    P.append(Parca("maske", "Bas", siyah).kure(0.09, (0, -0.43, G + 0.23), (0.88, 0.85, 0.8), u=10, v=7))
    P.append(Parca("agiz_ust", "Bas", siyah).kure(0.07, (0, -0.49, G + 0.2), (0.9, 1.0, 0.78), u=10, v=7))
    P.append(Parca("burun", "Bas", burun).kure(0.026, (0, -0.555, G + 0.22), (1.2, 0.8, 0.8), u=8, v=5))
    P.append(Parca("cene", "Cene", siyah).kure(0.052, (0, -0.48, G + 0.14), (0.85, 1.1, 0.5), u=8, v=6))
    P.append(Parca("dil", "Cene", dil).kure(0.026, (0, -0.51, G + 0.145), (0.8, 1.2, 0.3), u=6, v=4))
    for yan, i in (("L", 1), ("R", -1)):
        P.append(Parca(f"goz{yan}", "Bas", goz_m).kure(0.017, (i * 0.05, -0.47, G + 0.28), (1, 0.6, 1), u=8, v=5))
        P.append(Parca(f"kas{yan}", "Bas", acik).kure(0.013, (i * 0.052, -0.465, G + 0.305), (1.2, 0.6, 0.6), u=6, v=4))
        P.append(Parca(f"kulak{yan}", f"Kulak{yan}", siyah).kure(0.058, (i * 0.11, -0.36, G + 0.23), (0.4, 0.8, 1.2), u=8, v=6, don=(0, i * 0.35, 0)))
        for on, y in (("On", -0.18), ("Arka", 0.25)):
            P.append(Parca(f"{on}ust{yan}", f"{on}Ust{yan}", post).kure(0.088 if on == "Arka" else 0.075, (i * 0.105, y + 0.01, (G + H * 0.42) / 2), (0.8, 1.0 if on == "On" else 1.25, 1.9), u=8, v=6))
            P.append(Parca(f"{on}alt{yan}", f"{on}Alt{yan}", post).silindir(0.052, 0.044, H * 0.4, (i * 0.105, y + 0.01, H * 0.23), kenar=7))
            P.append(Parca(f"{on}pati{yan}", f"{on}Alt{yan}", acik).kure(0.047, (i * 0.105, y - 0.02, 0.03), (0.9, 1.3, 0.6), u=8, v=5))
    P.append(Parca("kuyruk1", "Kuyruk1", post).silindir(0.048, 0.042, 0.22, (0, 0.375, G + 0.14), kenar=7, don=(-0.45, 0, 0)))
    P.append(Parca("kuyruk2", "Kuyruk2", post).silindir(0.042, 0.03, 0.18, (0, 0.38, G + 0.3), kenar=7, don=(0.55, 0, 0)))
    P.append(Parca("kuyruk_uc", "Kuyruk2", acik).kure(0.035, (0, 0.33, G + 0.38), u=7, v=5))
    birlestir("Karabas_govde", P, arm)
    bos_nokta("goz_noktasi", arm, "Bas", (0, -0.52, G + 0.27))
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


# ---------------------------------------------------------------- hepsi
if __name__ == "__main__":
    istenen = sys.argv[1:] or ["kahraman-kiz", "kahraman-erkek", "hoca", "coban", "karabas", "koyun"]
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
    if "karabas" in istenen:
        kangal()
    if "koyun" in istenen:
        koyun()
