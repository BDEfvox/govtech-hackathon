"""Past de formule uit seal-formule.yaml toe (geen eval, geen taalmodel).

Concept, indicatief; geen juridisch advies. Alle regels staan letterlijk
onder `formule` in de YAML en zijn hier met de hand in Python gezet.
"""

DOELEN = ["SOV-1", "SOV-2", "SOV-3", "SOV-4", "SOV-5", "SOV-6", "SOV-7", "SOV-8"]


def begrens(x, laag, hoog):
    return max(laag, min(hoog, x))


def mediaan3(a, b, c):
    return sorted((a, b, c))[1]


def _controle(naam, waarde, hoogste):
    if not isinstance(waarde, int) or isinstance(waarde, bool) or not 0 <= waarde <= hoogste:
        raise ValueError(f"{naam} moet een geheel getal 0..{hoogste} zijn, kreeg {waarde!r}")


def bereken(taak, bereik, tijd, uitwijk, gegevens, contract, ondergrens=0):
    """Geeft dict met U, G, C, per_doel, vereist_seal, redenen."""
    for naam, w, h in (("taak", taak, 4), ("bereik", bereik, 4), ("tijd", tijd, 4),
                       ("uitwijk", uitwijk, 1), ("gegevens", gegevens, 4), ("contract", contract, 1)):
        _controle(naam, w, h)
    if ondergrens not in (0, 3):
        raise ValueError(f"ondergrens moet 0 of 3 zijn, kreeg {ondergrens!r}")

    med = mediaan3(taak, bereik, tijd)
    U = begrens(med - uitwijk, 0, 4)
    G = gegevens
    C = contract if U >= 2 else 0

    d, r = {}, {}
    d["SOV-1"] = U
    r["SOV-1"] = f"gelijk aan uitvalimpact U={U} (mediaan {med} min uitwijk {uitwijk})"

    d["SOV-2"] = max(U, G)
    r["SOV-2"] = f"hoogste van uitvalimpact U={U} en gegevens G={G}"

    d["SOV-3"] = max(G, U - 1)
    r["SOV-3"] = f"hoogste van gegevens G={G} en U-1={U - 1}"

    if U == 4:
        d["SOV-4"] = U
        r["SOV-4"] = "U is 4, dus volledige uitvalimpact; contract verhoogt niet verder"
    else:
        d["SOV-4"] = min(3, U + C)
        r["SOV-4"] = f"min(3, U+C) met U={U}, C={C}" + (" (vastzittend contract telt mee)" if C else "")

    d["SOV-5"] = max(0, U - 1)
    r["SOV-5"] = f"max(0, U-1) met U={U} (EU-markt voor hardware nog beperkt, aanname)"

    if U == 4:
        d["SOV-6"] = U - 1
        r["SOV-6"] = "U is 4, dus U-1=3"
    else:
        d["SOV-6"] = min(3, max(0, U - 1) + C)
        r["SOV-6"] = f"min(3, max(0, U-1)+C) met U={U}, C={C}" + (" (vastzittend contract telt mee)" if C else "")

    d["SOV-7"] = max(U, G)
    r["SOV-7"] = f"hoogste van uitvalimpact U={U} en gegevens G={G}"

    d["SOV-8"] = 0
    r["SOV-8"] = "duurzaamheid loopt niet via kritikaliteit, wel via gunningscriterium"

    # Vaste ondergrens voor bepaalde domeinen (zie `ondergrens` in de YAML); nooit voor SOV-5, 6, 8.
    if ondergrens:
        for doel in ("SOV-1", "SOV-2", "SOV-3", "SOV-4", "SOV-7"):
            if d[doel] < ondergrens:
                d[doel] = ondergrens
                r[doel] += f"; verhoogd tot {ondergrens} door domein-ondergrens"

    vereist = max(d.values())
    markt = ""
    if vereist == 4:
        markt = ("Let op: bij de gunning van de Europese Commissie (april 2026) haalde geen aanbieder "
                 "SEAL-4; reken op een combinatie van partijen of eigen beheer.")
    elif vereist == 3:
        markt = "SEAL-3 is bij de gunning van de Europese Commissie (april 2026) door meerdere EU-aanbieders gehaald."
    return {"U": U, "G": G, "C": C, "per_doel": d, "vereist_seal": vereist,
            "redenen": r, "reden": r, "marktwaarschuwing": markt}
