"""Eigen matrix v2: K1-K4 x D1-D4 -> SEAL 2-4 (MATRIX-K-D.md).

Deterministisch: geen taalmodel. Alle regels en 'waarom'-teksten staan in matrix-k-d.yaml,
families in applicatiefamilies.yaml. test_matrix.py zet ze vast. De bondgenoot-regel zit in bereken.py.
Niveau 4 is overal het hoogste; SEAL is minimaal 2.
"""
from pathlib import Path

import yaml

HIER = Path(__file__).parent
REGELS = yaml.safe_load((HIER / "matrix-k-d.yaml").read_text(encoding="utf-8"))
VLOER = REGELS["vloer"]
TWIJFEL = "twijfel"
ANTWOORDEN = ("ja", "nee", "weet-ik-niet")


def _bijschrift(regel):
    return f"{regel['id']}: {regel['waarom']}"


# ---------------------------------------------------------------- K
def k_uit_toets_uitleg(stap0, b_scores, vervangtijd_band, formeel_kritiek=False):
    """K1-K4 uit de toets. Geeft (K, regels, meldingen); elke keuze staat als regel met 'waarom'."""
    kr = REGELS["K_regels"]
    stap0 = str(stap0).strip().lower()
    if stap0 not in ("kritiek", "kern", "ondersteunend", "onbekend"):
        raise ValueError(f"onbekende waarde stap 0: {stap0!r}")
    if vervangtijd_band not in kr["vervangtijd"]:
        raise ValueError("vervangtijd_band moet 0-4 zijn")
    if stap0 == "onbekend":
        r = kr["stap0"]["onbekend"]
        return r["k"], [_bijschrift(r)], [TWIJFEL]
    tellen = [b for b in kr["b_vragen"]["tellen_mee"] if b in b_scores]
    if not tellen:
        raise ValueError("geen van B3, B4, B7 ingevuld")
    for b in tellen:
        if b_scores[b] not in (1, 2, 3, 4, 5):
            raise ValueError(f"{b} moet 1-5 zijn")
    hoogste = max(b_scores[b] for b in tellen)
    regels = [f"{kr['b_vragen']['id']}: {kr['b_vragen']['waarom']}",
              f"K-B{hoogste}: {kr['b_naar_k'][hoogste]['waarom']}"]
    k = kr["b_naar_k"][hoogste]["k"]
    # Vervangtijd: band 4 eerst een klasse omhoog (hooguit K3, K4 blijft K4), band 0-2 begrenzen.
    vt = kr["vervangtijd"][vervangtijd_band]
    if "plus" in vt:
        if k < 4:
            k = min(vt["max_na_plus"], k + vt["plus"])
        regels.append(_bijschrift(vt))
    # Stap 0 begrenst.
    s0 = kr["stap0"]["kritiek_formeel" if stap0 == "kritiek" and formeel_kritiek else stap0]
    k = max(s0["min"], min(s0["max"], k))
    regels.append(_bijschrift(s0))
    if "max" in vt and "plus" not in vt:
        k = min(vt["max"], k)
        regels.append(_bijschrift(vt))
    return k, regels, []


def k_uit_toets(stap0, b_scores, vervangtijd_band, formeel_kritiek=False):
    """K (1-4) uit de toets."""
    return k_uit_toets_uitleg(stap0, b_scores, vervangtijd_band, formeel_kritiek)[0]


# ---------------------------------------------------------------- D
def d_uit_toets_uitleg(v_antwoorden, bijzonder=False, bsn_aantal=0, financieel_of_inlog=False,
                       staatsgeheim=False):
    """D1-D4 uit de toets. Geeft (D, regels, meldingen)."""
    for v, a in v_antwoorden.items():
        if a not in ANTWOORDEN:
            raise ValueError(f"{v}: antwoord moet ja, nee of weet-ik-niet zijn")
    if bsn_aantal < 0:
        raise ValueError("bsn_aantal kan niet negatief zijn")
    regel = {r["id"]: r for r in REGELS["D_regels"]}
    ja = {v for v, a in v_antwoorden.items() if a == "ja"}
    # Treffers van hoog naar laag: eerste groep met een treffer bepaalt D.
    treffers = []
    if "V3" in ja:
        treffers.append("D-V3")
    if staatsgeheim:
        treffers.append("D-STAATSGEHEIM")
    for v in ("V1", "V2", "V7", "V4"):
        if v in ja:
            treffers.append(f"D-{v}")
    if bijzonder:
        treffers.append("D-BIJZONDER")
    if bsn_aantal > REGELS["bsn_grens"]:
        treffers.append("D-BSN")
    if financieel_of_inlog:
        treffers.append("D-FIN")
    for v in ("V5", "V6"):
        if v in ja:
            treffers.append(f"D-{v}")
    if treffers:
        d = max(regel[t]["d"] for t in treffers)
        regels = [_bijschrift(regel[t]) for t in treffers if regel[t]["d"] == d]
    elif all(v_antwoorden.get(v) == "nee" for v in ("V1", "V2", "V3", "V4", "V5", "V6", "V7")) \
            and v_antwoorden.get("V8") == "ja":
        d, regels = 1, [_bijschrift(regel["D-OPENBAAR"])]
    else:
        d, regels = 2, [_bijschrift(regel["D-REST"])]
    meldingen = []
    # Weet-ik-niet of ontbrekend telt als twijfel: hoogste waarde, tenzij D4 al vaststaat.
    onzeker = [f"V{i}" for i in range(1, 9) if v_antwoorden.get(f"V{i}", "weet-ik-niet") == "weet-ik-niet"]
    if onzeker and d < 4:
        d = 4
        regels = [_bijschrift(regel["D-TWIJFEL"]) + f" ({', '.join(onzeker)})"]
        meldingen = [TWIJFEL]
    return d, regels, meldingen


def d_uit_toets(v_antwoorden, bijzonder=False, bsn_aantal=0, financieel_of_inlog=False,
                staatsgeheim=False):
    """D (1-4) uit de toets."""
    return d_uit_toets_uitleg(v_antwoorden, bijzonder, bsn_aantal, financieel_of_inlog, staatsgeheim)[0]


# ---------------------------------------------------------------- SEAL
def seal(K, D, atlas_profiel=None, integriteit_max=1, wettelijk_minimum=None,
         verzwaring=False, vervangtijd_band=None):
    """SEAL-eis en streefniveau uit K, D en de verhogingen. Geeft {eis, streef, redenen[]}.

    Elke verhoging staat in redenen. De eis is nooit lager dan 2; D4 geeft altijd eis 4.
    """
    if K not in (1, 2, 3, 4) or D not in (1, 2, 3, 4):
        raise ValueError("K en D moeten 1-4 zijn")
    if atlas_profiel not in (None, "A", "B", "C"):
        raise ValueError("ATLAS-profiel moet None, A, B of C zijn")
    if integriteit_max not in (1, 2, 3, 4, 5):
        raise ValueError("integriteit_max moet 1-5 zijn")
    if wettelijk_minimum is not None and wettelijk_minimum not in (0, 1, 2, 3, 4):
        raise ValueError("wettelijk_minimum moet None of 0-4 zijn")
    eis = REGELS["matrix"][K][D]
    streef = eis
    redenen = [f"Matrix K{K} x D{D}: eis {eis}."]
    if K == 4 and D < 4:
        streef = REGELS["k4_streefniveau"]
        redenen.append(f"K4: eis {eis}, streef {streef} als gunningscriterium.")
    if eis < VLOER:
        eis = max(eis, VLOER)
        redenen.append(f"Vloer: nooit lager dan SEAL {VLOER}.")

    def verhoog(nieuw_eis, nieuw_streef, tekst):
        nonlocal eis, streef
        if nieuw_eis > eis or nieuw_streef > streef:
            eis, streef = max(eis, nieuw_eis), max(streef, nieuw_streef)
            redenen.append(tekst)

    if atlas_profiel:
        a = REGELS["atlas_vloer"][atlas_profiel]
        verhoog(a["eis"], a["streef"], f"ATLAS {atlas_profiel}: eis minstens {a['eis']}, streef {a['streef']}. {a['waarom']}")
    if integriteit_max == 5:
        m = REGELS["integriteit5_min"]
        verhoog(m, m, f"Integriteit 5 (fraude of verkeerde besluiten met grote gevolgen): eis minstens {m}.")
    if verzwaring:
        v = REGELS["verzwaring"]
        verhoog(min(v["max"], eis + v["plus"]), 0, f"Verzwaring: {v['waarom']}")
    if D == 3 and K >= 2 and vervangtijd_band is not None and vervangtijd_band >= 3:
        verhoog(0, 4, f"Zeer gevoelig en moeilijk vervangbaar: {REGELS['zeer_gevoelig']['waarom']}")
    if wettelijk_minimum:
        verhoog(wettelijk_minimum, wettelijk_minimum, f"Wettelijk minimum {wettelijk_minimum} (vindplaats verplicht).")
    streef = max(streef, eis)
    return {"eis": eis, "streef": streef, "redenen": redenen}


# ---------------------------------------------------------------- families (C3)
FAMILIES = yaml.safe_load((HIER / "applicatiefamilies.yaml").read_text(encoding="utf-8"))
LABEL = FAMILIES["label"]


def familie(naam):
    """Uitkomst voor een applicatiefamilie: K, D, ATLAS, eis, streef, redenen, label en onderbouwing."""
    f = FAMILIES["families"].get(naam)
    if f is None:
        raise KeyError(f"onbekende applicatiefamilie {naam!r}; kies uit {sorted(FAMILIES['families'])}")
    return uitkomst_velden(naam, f)


def uitkomst_velden(naam, f):
    """Zelfde berekening als familie(), voor een familie met eigen afwijkingen (gezamenlijk/bundel.py)."""
    v = {f"V{i}": "nee" for i in range(1, 9)}
    v.update({x: "ja" for x in f.get("v_ja", [])})
    v.update({x: "weet-ik-niet" for x in f.get("v_weet_niet", [])})
    k, k_regels, k_meld = k_uit_toets_uitleg(f["stap0"], f["b_scores"], f["vervangtijd_band"],
                                             f.get("formeel_kritiek", False))
    d, d_regels, d_meld = d_uit_toets_uitleg(v, f.get("bijzonder", False), f.get("bsn_aantal", 0),
                                             f.get("financieel_of_inlog", False), f.get("staatsgeheim", False))
    s = seal(k, d, f["atlas_profiel"], f.get("integriteit_max", 1), f.get("wettelijk_minimum"),
             f.get("verzwaring", False), f["vervangtijd_band"])
    return {"familie": naam, "K": k, "D": d, "atlas": f["atlas_profiel"], "eis": s["eis"],
            "streef": s["streef"], "redenen": k_regels + d_regels + s["redenen"],
            "meldingen": k_meld + d_meld, "onderbouwing": f["onderbouwing"], "label": LABEL}
