# -*- coding: utf-8 -*-
"""Legt de uitkomsten van seal-formule/matrix.py vast, als maatstaf voor onze JS-port src/matrix-kd.js.

    python3 scripts/matrix-kd-pariteit.py        (vanuit systeem/; PyYAML nodig)

Schrijft test/fixtures/matrix-kd-v2-raster.json: de regels uit matrix-k-d.yaml, een raster van invoer met wat
matrix.py daarop antwoordt (ook de teksten en meldingen), en de sha256 van de bronbestanden. test/matrix-kd.test.js
vergelijkt de port daarmee. Verandert de bron, dan faalt die test tot dit script opnieuw is gedraaid en de port klopt.
Dit script rekent niets zelf: elke uitkomst komt uit matrix.py. Het leest seal-formule/ en schrijft daar niets.
"""
import hashlib
import itertools
import json
import random
import sys
from pathlib import Path

sys.dont_write_bytecode = True  # geen __pycache__ in seal-formule/

SYSTEEM = Path(__file__).resolve().parent.parent
REPO = SYSTEEM.parent
sys.path.insert(0, str(REPO / "seal-formule"))
import matrix  # noqa: E402

UIT = SYSTEEM / "test" / "fixtures" / "matrix-kd-v2-raster.json"
BRONNEN = ("seal-formule/matrix-k-d.yaml", "seal-formule/matrix.py", "seal-formule/applicatiefamilies.yaml")
STAP0 = ("kritiek", "kern", "ondersteunend", "onbekend")
VRAGEN = tuple(f"V{i}" for i in range(1, 9))
LETTER = {"ja": "j", "nee": "n", "weet-ik-niet": "w", None: "-"}

teksten = []
_nummer = {}


def t(lijst):
    """Teksten één keer opslaan; de rijen bewaren nummers."""
    uit = []
    for s in lijst:
        if s not in _nummer:
            _nummer[s] = len(teksten)
            teksten.append(s)
        uit.append(_nummer[s])
    return uit


# ---- K: stap 0, formeel, vervangtijd en elke combinatie van B3, B4 en B7 (ook niet ingevuld)
def k_rijen():
    rijen = []
    scores = (None, 1, 2, 3, 4, 5)
    for stap0, formeel in (("kritiek", False), ("kritiek", True), ("kern", False), ("ondersteunend", False), ("onbekend", False)):
        for vt, b3, b4, b7 in itertools.product(range(5), scores, scores, scores):
            b = {n: x for n, x in (("B3", b3), ("B4", b4), ("B7", b7)) if x is not None}
            if not b and stap0 != "onbekend":
                continue  # fout in matrix.py; staat bij de foutgevallen
            k, regels, meldingen = matrix.k_uit_toets_uitleg(stap0, b, vt, formeel)
            rijen.append([stap0, formeel, vt, b3, b4, b7, k, t(regels), meldingen])
    return rijen


# ---- D: alles nee/openbaar, elke enkele en dubbele afwijking, met de kenmerken, plus een vaste trekking
def d_rijen():
    basis = [{v: "nee" for v in VRAGEN}, {**{v: "nee" for v in VRAGEN}, "V8": "ja"}]
    gevallen = []
    for b in basis:
        gevallen.append(b)
        for v, a in itertools.product(VRAGEN, ("ja", "weet-ik-niet", None)):
            gevallen.append({**b, v: a})
    for v, w in itertools.combinations(VRAGEN, 2):
        gevallen.append({**basis[0], v: "ja", w: "ja"})
        gevallen.append({**basis[0], v: "ja", w: "weet-ik-niet"})
    gevallen.append({})
    kenmerken = [(False, 0, False, False), (True, 0, False, False), (False, 1000, False, False), (False, 1001, False, False),
                 (False, 0, True, False), (False, 0, False, True), (True, 5000, True, True)]
    paren = list(itertools.product(gevallen, kenmerken))
    toeval = random.Random(2)
    for _ in range(600):
        v = {x: toeval.choice(("ja", "nee", "nee", "nee", "weet-ik-niet", None)) for x in VRAGEN}
        paren.append((v, (toeval.random() < .2, toeval.choice((0, 999, 1000, 1001, 100000)), toeval.random() < .2, toeval.random() < .1)))
    rijen, gezien = [], set()
    for v, (bijzonder, bsn, fin, staat) in paren:
        schoon = {x: a for x, a in v.items() if a is not None}
        code = "".join(LETTER[schoon.get(x)] for x in VRAGEN)
        sleutel = (code, bijzonder, bsn, fin, staat)
        if sleutel in gezien:
            continue
        gezien.add(sleutel)
        d, regels, meldingen = matrix.d_uit_toets_uitleg(schoon, bijzonder, bsn, fin, staat)
        rijen.append([code, bijzonder, bsn, fin, staat, d, t(regels), meldingen])
    return rijen


# ---- seal(): elke cel met elke verhoging
def seal_rijen():
    rijen = []
    for k, d, atlas, integriteit, wet, verzwaring, vt in itertools.product(
            range(1, 5), range(1, 5), (None, "A", "B", "C"), (1, 4, 5), (None, 0, 2, 3, 4), (False, True), (None, 2, 3, 4)):
        s = matrix.seal(k, d, atlas, integriteit, wet, verzwaring, vt)
        rijen.append([k, d, atlas, integriteit, wet, verzwaring, vt, s["eis"], s["streef"], t(s["redenen"])])
    return rijen


# ---- de hele keten, in de vorm van casus.kd (src/matrix-kd.js, sealUitMatrix)
def keten(i):
    k, k_regels, k_meld = matrix.k_uit_toets_uitleg(i["stap0"], i.get("b", {}), i["vervangtijd"], i.get("formeelKritiek", False))
    d, d_regels, d_meld = matrix.d_uit_toets_uitleg(i.get("v", {}), i.get("bijzonder", False), i.get("bsnAantal", 0),
                                                    i.get("financieelOfInlog", False), i.get("staatsgeheim", False))
    s = matrix.seal(k, d, i.get("atlas"), i.get("integriteit", 1), i.get("wettelijkMinimum"),
                    i.get("verzwaring", False), i["vervangtijd"])
    return {"K": k, "D": d, "eis": s["eis"], "streef": s["streef"],
            "regels": t(k_regels + d_regels + s["redenen"]), "meldingen": k_meld + d_meld}


def familie_invoer(f):
    v = {x: "nee" for x in VRAGEN}
    v.update({x: "ja" for x in f.get("v_ja", [])})
    v.update({x: "weet-ik-niet" for x in f.get("v_weet_niet", [])})
    return {"stap0": f["stap0"], "formeelKritiek": f.get("formeel_kritiek", False), "b": f["b_scores"],
            "vervangtijd": f["vervangtijd_band"], "v": v, "bijzonder": f.get("bijzonder", False),
            "bsnAantal": f.get("bsn_aantal", 0), "financieelOfInlog": f.get("financieel_of_inlog", False),
            "staatsgeheim": f.get("staatsgeheim", False), "atlas": f["atlas_profiel"],
            "integriteit": f.get("integriteit_max", 1), "wettelijkMinimum": f.get("wettelijk_minimum"),
            "verzwaring": f.get("verzwaring", False)}


def familie_rijen():
    rijen = []
    for naam, f in matrix.FAMILIES["families"].items():
        invoer = familie_invoer(f)
        uit = keten(invoer)
        # keten() moet hetzelfde geven als matrix.familie(); anders klopt de vertaling van de veldnamen niet.
        echt = matrix.familie(naam)
        assert [uit["K"], uit["D"], uit["eis"], uit["streef"], uit["meldingen"], [teksten[n] for n in uit["regels"]]] == \
            [echt["K"], echt["D"], echt["eis"], echt["streef"], echt["meldingen"], echt["redenen"]], naam
        rijen.append({"naam": naam, "invoer": invoer, **uit})
    return rijen


def casus_rijen():
    """De blokken kd van onze eigen casussen, zodat de Proef aantoonbaar toont wat matrix.py rekent."""
    rijen = []
    for pad in sorted((SYSTEEM / "casussen").glob("*.json")):
        kd = json.loads(pad.read_text(encoding="utf-8")).get("kd")
        if not kd:
            continue
        invoer = {n: x for n, x in kd.items() if n not in ("herkomst", "toelichting")}
        rijen.append({"naam": pad.stem, "invoer": invoer, **keten(invoer)})
    return rijen


def keten_rijen(aantal=800):
    toeval = random.Random(7)
    rijen = []
    for _ in range(aantal):
        invoer = {
            "stap0": toeval.choice(STAP0[:3] * 4 + STAP0[3:]),
            "formeelKritiek": toeval.random() < .3,
            "b": {n: toeval.randint(1, 5) for n in ("B3", "B4", "B7") if toeval.random() < .7} or {"B3": toeval.randint(1, 5)},
            "vervangtijd": toeval.randint(0, 4),
            "v": {x: toeval.choice(("ja",) * 2 + ("nee",) * 12 + ("weet-ik-niet",)) for x in VRAGEN},
            "bijzonder": toeval.random() < .15,
            "bsnAantal": toeval.choice((0, 0, 500, 1000, 1001, 50000)),
            "financieelOfInlog": toeval.random() < .15,
            "staatsgeheim": toeval.random() < .03,
            "atlas": toeval.choice((None, None, "A", "B", "C")),
            "integriteit": toeval.randint(1, 5),
            "wettelijkMinimum": toeval.choice((None, None, None, 0, 2, 3, 4)),
            "verzwaring": toeval.random() < .25,
        }
        rijen.append({"invoer": invoer, **keten(invoer)})
    return rijen


def fout_gevallen():
    """Invoer die matrix.py weigert; de port moet dan ook weigeren."""
    goed = {"stap0": "kern", "b": {"B3": 3}, "vervangtijd": 3, "v": {x: "nee" for x in VRAGEN}}
    wijzigingen = [{"stap0": "vitaal"}, {"vervangtijd": 5}, {"vervangtijd": -1}, {"vervangtijd": None},
                   {"stap0": "onbekend", "vervangtijd": 5}, {"b": {}}, {"b": {"B1": 5}}, {"b": {"B3": 6}}, {"b": {"B7": 0}},
                   {"v": {"V1": "misschien"}}, {"v": {"V9": "misschien"}}, {"bsnAantal": -1}, {"atlas": "D"},
                   {"integriteit": 0}, {"integriteit": 6}, {"wettelijkMinimum": 5}]
    gevallen = []
    for w in wijzigingen:
        invoer = {**goed, **w}
        try:
            keten(invoer)
        except (ValueError, KeyError, TypeError):
            gevallen.append(invoer)
        else:
            raise AssertionError(f"matrix.py weigert dit niet: {w}")
    return gevallen


def main():
    uit = {
        "toelichting": "Gemaakt door scripts/matrix-kd-pariteit.py uit seal-formule/matrix.py. Niet met de hand wijzigen.",
        "versie": matrix.REGELS["versie"],
        "sha256": {p: hashlib.sha256((REPO / p).read_bytes()).hexdigest() for p in BRONNEN},
        "regels": matrix.REGELS,
        "k": k_rijen(),
        "d": d_rijen(),
        "seal": seal_rijen(),
        "families": familie_rijen(),
        "casussen": casus_rijen(),
        "keten": keten_rijen(),
        "fouten": fout_gevallen(),
        "teksten": teksten,
    }
    UIT.parent.mkdir(parents=True, exist_ok=True)
    UIT.write_text(json.dumps(uit, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    aantallen = {n: len(uit[n]) for n in ("k", "d", "seal", "families", "casussen", "keten", "fouten", "teksten")}
    print(f"{UIT.relative_to(SYSTEEM)}: versie {uit['versie']}, {aantallen}, {UIT.stat().st_size // 1024} kB")
    for r in uit["casussen"]:
        print(f"  {r['naam']}: K{r['K']} x D{r['D']}, eis {r['eis']}, streef {r['streef']}, meldingen {r['meldingen']}")


if __name__ == "__main__":
    main()
