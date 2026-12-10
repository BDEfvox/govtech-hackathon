# -*- coding: utf-8 -*-
"""Genereert matrix-verwachtingen.json: de uitkomsten van seal-formule/matrix.py waar test_matrix.js mee vergelijkt.

    python3 sites/wizard/tests/maak_matrix_verwachtingen.py   (vanuit de repo-root)
"""
import itertools
import json
import sys
from pathlib import Path

import yaml

REPO = Path(__file__).resolve().parent.parent.parent.parent
sys.path.insert(0, str(REPO / "seal-formule"))
import matrix  # noqa: E402

seal_rijen = []
for K, D, atlas, verz, vt in itertools.product((1, 2, 3, 4), (1, 2, 3, 4), (None, "A", "B", "C"), (False, True), (None, 0, 1, 2, 3, 4)):
    s = matrix.seal(K, D, atlas, 1, None, verz, vt)
    seal_rijen.append({"K": K, "D": D, "atlas": atlas, "verzwaring": verz, "vervangtijd": vt, "eis": s["eis"], "streef": s["streef"]})

k_rijen = []
for s0, b, vt, formeel in itertools.product(("kritiek", "kern", "ondersteunend", "onbekend"), (1, 2, 3, 4, 5), (0, 1, 2, 3, 4), (False, True)):
    k = matrix.k_uit_toets(s0, {"B3": b, "B4": b, "B7": b}, vt, formeel)
    k_rijen.append({"stap0": s0, "b": b, "vervangtijd": vt, "formeel": formeel, "K": k})

soorten = yaml.safe_load((REPO / "seal-formule" / "kd-per-soort.yaml").read_text(encoding="utf-8"))
dgs = soorten["d_per_gegevenssoort"]
voorstel_rijen = []
for tender, w in soorten["soorten"].items():
    for extra in ([], ["persoonsgegevens"], ["identificatienummer"], ["bijzonder"], ["staatsgeheim"], ["openbaar", "identificatienummer"]):
        k, _, _ = matrix.k_uit_toets_uitleg(w["stap0"], {"B3": w["b"], "B4": w["b"], "B7": w["b"]}, w["vervangtijd_band"], w["formeel"])
        d = max([w["d"]] + [dgs[x] for x in extra])
        s = matrix.seal(k, d, w["atlas"], 1, None, w["verzwaring"], w["vervangtijd_band"])
        voorstel_rijen.append({"tender": tender, "datasoorten": extra, "K": k, "D": d, "eis": s["eis"], "streef": s["streef"]})

d_rijen = []
for ja in ([], ["V5"], ["V6"], ["V4"], ["V1"], ["V2"], ["V3"], ["V7"], ["V8"], ["V5", "V8"]):
    for extra in ({}, {"bijzonder": True}, {"bsn_aantal": 5000}, {"financieel_of_inlog": True}, {"staatsgeheim": True}):
        v = {f"V{i}": "nee" for i in range(1, 9)}
        v.update({x: "ja" for x in ja})
        d = matrix.d_uit_toets(v, **extra)
        d_rijen.append({"v": v, "opties": extra, "D": d})
v = {f"V{i}": "nee" for i in range(1, 9)}
v["V2"] = "weet-ik-niet"
d_rijen.append({"v": v, "opties": {}, "D": matrix.d_uit_toets(v)})

uit = {"seal": seal_rijen, "k": k_rijen, "d": d_rijen, "voorstel": voorstel_rijen}
(Path(__file__).parent / "matrix-verwachtingen.json").write_text(json.dumps(uit, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print({k: len(x) for k, x in uit.items()})
