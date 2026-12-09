# -*- coding: utf-8 -*-
"""Zet de matrix K x D (seal-formule/matrix-k-d.yaml) en de toetsinvoer per tendersoort
(seal-formule/kd-per-soort.yaml) om naar site/js/matrix-regels.js (CS.matrixRegels).

    python3 site/tools/maak_matrix.py (vanuit de repo-root)

Alles is vaste regels, geen taalmodel. Niet met de hand wijzigen: pas de yaml aan en draai dit script opnieuw.
"""
import json
from pathlib import Path

import yaml

REPO = Path(__file__).resolve().parent.parent.parent  # site/tools/ -> repo
MATRIX = REPO / "seal-formule" / "matrix-k-d.yaml"
SOORTEN = REPO / "seal-formule" / "kd-per-soort.yaml"
UIT = REPO / "site" / "js" / "matrix-regels.js"


def bouw():
    m = yaml.safe_load(MATRIX.read_text(encoding="utf-8"))
    s = yaml.safe_load(SOORTEN.read_text(encoding="utf-8"))
    return {
        "versie": m["versie"], "licentie": m["licentie"], "label": s["label"],
        "vloer": m["vloer"], "K_regels": m["K_regels"], "D_regels": m["D_regels"], "bsn_grens": m["bsn_grens"],
        "matrix": m["matrix"], "k4_streefniveau": m["k4_streefniveau"], "atlas_vloer": m["atlas_vloer"],
        "integriteit5_min": m["integriteit5_min"], "verzwaring": m["verzwaring"], "zeer_gevoelig": m["zeer_gevoelig"],
        "d_per_gegevenssoort": s["d_per_gegevenssoort"], "soorten": s["soorten"],
    }


def main():
    data = json.dumps(bouw(), ensure_ascii=False, separators=(",", ":"), sort_keys=True)
    UIT.write_text(
        "// Gegenereerd door site/tools/maak_matrix.py uit seal-formule/matrix-k-d.yaml en kd-per-soort.yaml. Niet met de hand wijzigen.\n"
        "(function (root) {\n  var CS = root.CS = root.CS || {};\n"
        f"  CS.matrixRegels = {data};\n"
        "})(typeof globalThis !== 'undefined' ? globalThis : this);\n", encoding="utf-8")
    print("geschreven:", UIT)


if __name__ == "__main__":
    main()
