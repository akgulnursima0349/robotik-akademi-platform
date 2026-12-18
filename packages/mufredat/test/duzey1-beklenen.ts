/* Ders spec’lerinden alınan beklenen değerler: kod sahnesinin C++ metni ve başlangıç programlarının durma sebebi. */

export const BEKLENEN: Record<string, { cpp: string; baslangic: Record<number, (string | null)[]> }> = {
  "d1-2-1": {
    "cpp": "void bayragaTiklaninca() {\n  ileriGit(6);\n}",
    "baslangic": {
      "2": [
        "hedef_eksik"
      ],
      "3": [
        "hedef_eksik"
      ],
      "5": [
        "su"
      ],
      "10": [
        "su"
      ]
    }
  },
  "d1-2-2": {
    "cpp": "void bayragaTiklaninca() {\n  sagaDon();\n  ileriGit(2);\n  solaDon();\n  ileriGit(2);\n  solaDon();\n  ileriGit(3);\n  sagaDon();\n  ileriGit(2);\n}",
    "baslangic": {
      "2": [
        "carpma"
      ],
      "3": [
        "hedef_eksik"
      ],
      "5": [
        "carpma"
      ],
      "10": [
        "carpma"
      ]
    }
  },
  "d1-2-3": {
    "cpp": "void bayragaTiklaninca() {\n  for (int i = 0; i < 4; i++) {\n    for (int j = 0; j < 3; j++) {\n      ileri();\n      fideDik();\n    }\n    sagaDon();\n  }\n}",
    "baslangic": {
      "2": [
        "hedef_eksik"
      ],
      "3": [
        "hedef_eksik"
      ],
      "5": [
        "bos_eylem"
      ],
      "10": [
        "carpma"
      ]
    }
  },
  "d1-2-4": {
    "cpp": "void bayragaTiklaninca() {\n  for (int i = 0; i < 4; i++) {\n    for (int j = 0; j < 4; j++) {\n      for (int k = 0; k < 3; k++) {\n        ileri();\n      }\n      sagaDon();\n    }\n    solaDon();\n  }\n}",
    "baslangic": {
      "2": [
        "carpma"
      ],
      "3": [
        "hedef_eksik"
      ],
      "5": [
        "carpma"
      ],
      "10": [
        "carpma"
      ]
    }
  },
  "d1-2-5": {
    "cpp": "void bayragaTiklaninca() {\n  while (!gorevBitti()) {\n    if (onuKapali()) {\n      if (sagiAcik()) {\n        sagaDon();\n      }\n      if (soluAcik()) {\n        solaDon();\n      }\n      bekle();\n    }\n    if (onuAcik()) {\n      ileri();\n    }\n  }\n}",
    "baslangic": {
      "2": [
        "hedef_eksik"
      ],
      "3": [
        "hedef_eksik"
      ],
      "5": [
        "carpma",
        "carpma"
      ],
      "10": [
        "carpma",
        "carpma"
      ]
    }
  },
  "d1-2-6": {
    "cpp": "void bayragaTiklaninca() {\n  int un = 0;\n  while (un < 10) {\n    if (onuKapali()) {\n      sagaDon();\n    }\n    ileri();\n    cuvalAl();\n    un = un + 1;\n  }\n}",
    "baslangic": {
      "2": [
        "degisken_un"
      ],
      "3": [
        "hedef_eksik"
      ],
      "5": [
        "degisken_un"
      ],
      "10": [
        "degisken_bulgur"
      ]
    }
  },
  "d1-2-7": {
    "cpp": "void bayragaTiklaninca() {\n  for (int i = 0; i < 8; i++) {\n    ileri();\n  }\n}\n\nvoid suyaDeginince() {\n  for (int i = 0; i < 2; i++) {\n    sagaDon();\n  }\n}\n\nvoid boslugaBasilinca() {\n  sagaDon();\n  for (int i = 0; i < 3; i++) {\n    ileri();\n  }\n}",
    "baslangic": {
      "2": [
        "hedef_eksik"
      ],
      "3": [
        "hedef_eksik"
      ],
      "5": [
        "hedef_eksik"
      ],
      "10": [
        "carpma"
      ]
    }
  },
  "d1-2-8": {
    "cpp": "void basamakIn(int adim) {\n  for (int i = 0; i < adim; i++) {\n    ileri();\n  }\n  ileri();\n  sagaDon();\n  ileri();\n  solaDon();\n  tamirEt();\n}\n\nvoid bayragaTiklaninca() {\n  basamakIn(1);\n  basamakIn(2);\n  basamakIn(3);\n  basamakIn(4);\n}",
    "baslangic": {
      "2": [
        "hedef_eksik"
      ],
      "3": [
        "hedef_eksik"
      ],
      "5": [
        "carpma"
      ],
      "10": [
        "bos_eylem"
      ]
    }
  }
};
