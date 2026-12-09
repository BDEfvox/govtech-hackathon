"""Past formule versie 2.1 uit seal-formule.yaml toe (geen eval, geen taalmodel).

Concept, indicatief; geen juridisch advies. De regels staan onder `formule`
in de YAML en zijn hier met de hand in Python gezet.
"""

DOELEN = ["SOV-1", "SOV-2", "SOV-3", "SOV-4", "SOV-5", "SOV-6", "SOV-7", "SOV-8"]
SCOPE = {
    "cloud": DOELEN,
    "beheer": ["SOV-1", "SOV-2", "SOV-3", "SOV-4", "SOV-7"],
    "software": ["SOV-1", "SOV-2", "SOV-4", "SOV-5", "SOV-6", "SOV-7"],
    "geen": [],
}
EIS_DOELEN = ("SOV-2", "SOV-3", "SOV-4", "SOV-7")      # alleen hier kan een minimumeis ontstaan
GEWICHT = {"SOV-1": 15, "SOV-2": 10, "SOV-3": 10, "SOV-4": 15, "SOV-5": 20, "SOV-6": 15, "SOV-7": 10, "SOV-8": 5}


def _controle(naam, waarde, toegestaan):
    if not isinstance(waarde, int) or isinstance(waarde, bool) or waarde not in toegestaan:
        raise ValueError(f"{naam} moet een van {list(toegestaan)} zijn, kreeg {waarde!r}")


def bereken(taak, bereik, tijd, uitwijk=0, gegevens=0, contract=0, concentratie=0,
            ondergrens=0, wettelijk_minimum=0, scope="cloud"):
    """Geeft het SEAL-profiel per doel (streefniveau en minimumeis), het hoofdniveau en de redenen."""
    r5 = range(5)
    for naam, w, toe in (("taak", taak, r5), ("bereik", bereik, r5), ("tijd", tijd, r5),
                         ("uitwijk", uitwijk, (0, 1)), ("gegevens", gegevens, r5),
                         ("contract", contract, (0, 1)), ("concentratie", concentratie, (0, 1)),
                         ("ondergrens", ondergrens, (0, 3)), ("wettelijk_minimum", wettelijk_minimum, r5)):
        _controle(naam, w, toe)
    if scope not in SCOPE:
        raise ValueError(f"scope moet een van {list(SCOPE)} zijn, kreeg {scope!r}")

    tijd_eff = max(0, tijd - uitwijk)
    U = min(taak, max(bereik, tijd_eff))
    # gegevens tellen alleen als de leverancier erbij kan (cloud of beheer)
    G = gegevens if scope in ("cloud", "beheer") else 0
    K = 1 if (contract or concentratie) else 0

    d, r = {}, {}
    d["SOV-1"] = U
    r["SOV-1"] = f"gelijk aan uitvalimpact U={U}"
    d["SOV-2"] = max(U, G)
    r["SOV-2"] = f"hoogste van uitvalimpact U={U} en gegevens G={G}"
    d["SOV-3"] = max(G, U - 1)
    r["SOV-3"] = f"hoogste van gegevens G={G} en U-1={U - 1}"
    d["SOV-4"] = 4 if U == 4 else min(3, U + K)
    r["SOV-4"] = "U is 4" if U == 4 else f"min(3, U+K) met U={U}, K={K}"
    d["SOV-5"] = max(0, U - 1)
    r["SOV-5"] = f"U-1 met U={U}; volledige EU-hardwareketen is onrealistisch"
    d["SOV-6"] = 3 if U == 4 else min(3, max(0, U - 1) + K)
    r["SOV-6"] = "U is 4, dus 3" if U == 4 else f"min(3, max(0, U-1)+K) met U={U}, K={K}"
    d["SOV-7"] = max(U, G)
    r["SOV-7"] = f"hoogste van uitvalimpact U={U} en gegevens G={G}"
    d["SOV-8"] = 0
    r["SOV-8"] = "duurzaamheid loopt niet via kritikaliteit; alleen gunning"

    # verzwaring: een niveau hoger dan max(U, G), hooguit 3
    og = min(ondergrens, max(U, G) + 1)
    for doel in EIS_DOELEN:
        if d[doel] < wettelijk_minimum:
            d[doel] = wettelijk_minimum
            r[doel] += f"; verhoogd tot {wettelijk_minimum} door wettelijk minimum"
        if d[doel] < og:
            d[doel] = og
            r[doel] += f"; verhoogd tot {og} door verzwaring (veiligheidsdomein of basisregistratie)"

    binnen = SCOPE[scope]
    mag_vier = (G == 4 or wettelijk_minimum == 4)
    per_doel, eis, vorm = {}, {}, {}
    for doel in DOELEN:
        if doel not in binnen:
            per_doel[doel], eis[doel], vorm[doel] = None, None, "n.v.t."
            r[doel] = f"valt buiten scope '{scope}'"
            continue
        n = d[doel]
        per_doel[doel] = n
        if doel in EIS_DOELEN and n >= 2:
            e = n if (n < 4 or mag_vier) else 3
            eis[doel] = e
            vorm[doel] = "eis" if e == n else "eis op 3, gunning naar 4"
            if e != n:
                r[doel] += "; minimumeis begrensd op 3 omdat geen aanbieder SEAL-4 aantoonbaar haalt"
        else:
            eis[doel] = 0
            vorm[doel] = "gunning" if (n >= 1 or doel == "SOV-8") else "geen"

    basis = {"U": U, "G": G, "K": K, "scope": scope, "per_doel": per_doel, "eis": eis, "vorm": vorm,
             "redenen": r, "gewichten_score": GEWICHT}
    if not binnen:
        toel = "Geen SEAL-uitkomst: het framework gaat over clouddiensten. Gebruik de gewone beveiligingseisen (BIO, GIBIT)."
        if wettelijk_minimum:
            toel += " Let op: er is een wettelijk minimum ingevuld; controleer of de scope klopt."
        return dict(basis, hoofdniveau=None, eisniveau=None, vereist_seal=None, motivering_verplicht=False,
                    bepalend=[], marktwaarschuwing="", toelichting=toel)

    hoofd = max(per_doel[doel] for doel in binnen)
    eisniveau = max(eis[doel] for doel in binnen)
    bepalend = []
    if hoofd > 0:
        if U == hoofd:
            bepalend.append("uitvalimpact")
        if G == hoofd:
            bepalend.append("gegevens")
        if wettelijk_minimum == hoofd:
            bepalend.append("wettelijk minimum")
        if og == hoofd and max(U, G) < hoofd:
            bepalend.append("verzwaring (veiligheidsdomein of basisregistratie)")
        if not bepalend:
            bepalend.append("afhankelijkheid van een leverancier (contract of concentratie)")
    markt = ""
    if hoofd == 4:
        markt = ("Let op: bij de gunning van de Europese Commissie in 2026 haalde geen aanbieder SEAL-4; "
                 "reken op een combinatie van partijen of eigen beheer.")
    elif hoofd == 3:
        markt = "SEAL-3 is bij de gunning van de Europese Commissie in 2026 door meerdere EU-aanbieders gehaald."
    return dict(basis, hoofdniveau=hoofd, eisniveau=eisniveau, vereist_seal=hoofd,
                motivering_verplicht=eisniveau >= 3, bepalend=bepalend, marktwaarschuwing=markt, toelichting="")


def voldoet(aangeboden, uitkomst):
    """aangeboden: dict doel -> SEAL van de leverancier. Toets per doel op de minimumeis."""
    tekort = {doel: (aangeboden.get(doel, 0), e)
              for doel, e in uitkomst["eis"].items()
              if e and aangeboden.get(doel, 0) < e}
    return (not tekort), tekort
