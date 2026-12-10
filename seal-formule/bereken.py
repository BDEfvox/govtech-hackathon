"""SEAL-formule versie 3 (geen eval, geen taalmodel).

Van uitvalimpact, vervangbaarheid en gegevens naar een SEAL-profiel per
soevereiniteitsdoel (EU Cloud Sovereignty Framework v1.2.1).
Concept, indicatief; niet getoetst door inkoopdeskundige of jurist; geen juridisch advies.
De regels staan in seal-formule.yaml; test_bereken.py controleert dat code en YAML gelijk lopen.
"""

VERSIE = "3.0"
DOELEN = ["SOV-1", "SOV-2", "SOV-3", "SOV-4", "SOV-5", "SOV-6", "SOV-7", "SOV-8"]
SCOPE = {
    "cloud": DOELEN,
    "beheer": ["SOV-1", "SOV-2", "SOV-3", "SOV-4", "SOV-7"],
    "software": ["SOV-1", "SOV-2", "SOV-4", "SOV-5", "SOV-6", "SOV-7"],
    "beheer+software": ["SOV-1", "SOV-2", "SOV-3", "SOV-4", "SOV-5", "SOV-6", "SOV-7"],
    "geen": [],
}
MET_TOEGANG = ("cloud", "beheer", "beheer+software")
ONDERGRENS_ATLAS = 2                                  # ATLAS profiel A ~ SEAL-2; geldt als wettelijk minimum
EIS_DOELEN = ("SOV-2", "SOV-3", "SOV-4", "SOV-7")      # hier geldt een minimumeis vanaf niveau 1
GEWICHT = {"SOV-1": 15, "SOV-2": 10, "SOV-3": 10, "SOV-4": 15, "SOV-5": 20, "SOV-6": 15, "SOV-7": 10, "SOV-8": 5}
PARAMETERS = {
    "plafond_eis": 3,
    "plafond_bron": "Gunning EC Cloud III (2026): geen aanbieder op SEAL-4; persbericht Europese Commissie, tweedehands gelezen",
    "plafond_geldig_tot": "2027-06-30",
}
BEWIJS_OK = ("audit", "certificaat", "contract")       # zelfverklaring telt niet voor een eis vanaf niveau 2
GELDT_VOOR = ("De eis geldt voor de hele dienst zoals die aan de opdrachtgever wordt geleverd: elke onderliggende dienst, "
              "elke regio en tenant, elke onderaannemer en elke groepsmaatschappij van de leverancier.")


def _controle(naam, waarde, toegestaan):
    if not isinstance(waarde, int) or isinstance(waarde, bool) or waarde not in toegestaan:
        raise ValueError(f"{naam} moet een van {list(toegestaan)} zijn, kreeg {waarde!r}")


def scope_van(host, toegang, licentie):
    """Drie feitelijke vragen (ja/nee) bepalen de scope."""
    if host:
        return "cloud"
    if toegang and licentie:
        return "beheer+software"
    if toegang:
        return "beheer"
    if licentie:
        return "software"
    return "geen"


def bereken(taak, bereik, tijd, vervangtijd, gegevens=0, ondergrens=0, wettelijk_minimum=0,
            wettelijk_bron="", scope="cloud", toegang_uitgesloten=False,
            bondgenoot=0, bondgenoot_verdrag=""):
    """Geeft per doel het streefniveau en de minimumeis, met redenen, bewijsplicht en waarschuwingen."""
    r5 = range(5)
    for naam, w, toe in (("taak", taak, r5), ("bereik", bereik, r5), ("tijd", tijd, r5),
                         ("vervangtijd", vervangtijd, r5), ("gegevens", gegevens, r5),
                         ("ondergrens", ondergrens, (0, 3)), ("wettelijk_minimum", wettelijk_minimum, r5)):
        _controle(naam, w, toe)
    if scope not in SCOPE:
        raise ValueError(f"scope moet een van {list(SCOPE)} zijn, kreeg {scope!r}")
    if taak == 4 and (bereik < 3 or tijd < 3):
        raise ValueError("taak 4 (vitaal proces) vraagt bereik >= 3 en tijd >= 3: een vitaal proces is per definitie "
                         "breed en snel voelbaar. Controleer de scores.")
    _controle("bondgenoot", bondgenoot, (0, 1))
    if bondgenoot and not str(bondgenoot_verdrag).strip():
        raise ValueError("bondgenoot vraagt een getekend verdrag: noem het in bondgenoot_verdrag")
    if wettelijk_minimum and not str(wettelijk_bron).strip():
        raise ValueError("wettelijk_minimum vraagt een vindplaats in wettelijk_bron")
    invoer = dict(taak=taak, bereik=bereik, tijd=tijd, vervangtijd=vervangtijd, gegevens=gegevens,
                  ondergrens=ondergrens, wettelijk_minimum=wettelijk_minimum, wettelijk_bron=wettelijk_bron,
                  scope=scope, toegang_uitgesloten=bool(toegang_uitgesloten),
                  bondgenoot=bondgenoot, bondgenoot_verdrag=bondgenoot_verdrag)
    waarschuwingen, bewijsplicht = [], []

    # Scope: wie niet aantoont dat toegang is uitgesloten, wordt behandeld alsof er toegang is.
    scope_eff = scope
    if scope in ("software", "geen") and gegevens >= 1:
        if toegang_uitgesloten:
            bewijsplicht.append("Leverancier heeft geen toegang tot de gegevens, ook niet op afstand of voor support: "
                                "aantonen met architectuur en een contractueel verbod.")
        else:
            scope_eff = "beheer+software" if scope == "software" else "beheer"
            waarschuwingen.append(f"Scope '{scope}' met gegevens {gegevens}: toegang is niet aantoonbaar uitgesloten, "
                                  f"dus gerekend als '{scope_eff}'.")
    if scope_eff == "geen" and wettelijk_minimum:
        scope_eff = "beheer"
        waarschuwingen.append("Scope 'geen' met een wettelijk minimum: het minimum blijft gelden; gerekend als 'beheer'.")

    # Uitvalimpact: zo zwaar als de taak, maar alleen als het ook breed of snel voelbaar is. Taak 4 kan alleen met bereik en tijd van minstens 3 (zie controle hierboven).
    impact = min(taak, max(bereik, tijd))
    # Vervangbaarheid begrenst de impact: wat snel te vervangen is, kan niet hoog uitkomen.
    grens = min(4, vervangtijd + 1 + (1 if tijd >= 3 else 0))
    U = min(impact, grens)
    # Bondgenoot: een bondgenoot in de EU draait een gelijkwaardige dienst en neemt die bij uitval over.
    # Geldt alleen voor de uitvalimpact (nooit voor gegevens), hooguit een niveau, en niet voor vitale processen.
    if bondgenoot:
        if taak == 4:
            waarschuwingen.append("Bondgenoot-verlaging geldt niet voor een vitaal proces (taak 4).")
        elif U >= 1:
            U -= 1
            bewijsplicht.append(f"Bondgenoot-verlaging toegepast (verdrag: {bondgenoot_verdrag}): aantonen dat het verdrag "
                                "getekend en wederkerig is, capaciteit voor ons reserveert, en dat de overname in de "
                                "laatste 12 maanden is geoefend.")
    G = gegevens if scope_eff in MET_TOEGANG else 0
    K = 1 if vervangtijd == 4 else 0
    if U < impact:
        bewijsplicht.append(f"Vervangtijd {vervangtijd} verlaagt de uitvalimpact van {impact} naar {U}: "
                            "onderbouwen met een exitplan of migratieschatting.")

    d, r = {}, {}
    d["SOV-1"] = U
    r["SOV-1"] = f"gelijk aan uitvalimpact U={U}"
    d["SOV-2"] = max(U, G)
    r["SOV-2"] = f"hoogste van uitvalimpact U={U} en gegevens G={G}"
    d["SOV-3"] = max(G, U - 1)
    r["SOV-3"] = f"hoogste van gegevens G={G} en U-1={U - 1}"
    d["SOV-4"] = 4 if U == 4 else min(3, U + K)
    r["SOV-4"] = "U is 4" if U == 4 else f"min(3, U+K) met U={U}, K={K} (K=1 als vervangen langer dan een jaar duurt)"
    d["SOV-5"] = max(0, U - 1)
    r["SOV-5"] = f"U-1 met U={U}; volledige EU-hardwareketen is onrealistisch"
    d["SOV-6"] = 3 if U == 4 else min(3, max(0, U - 1) + K)
    r["SOV-6"] = "U is 4, dus 3" if U == 4 else f"min(3, max(0, U-1)+K) met U={U}, K={K}"
    d["SOV-7"] = max(U, G)
    r["SOV-7"] = f"hoogste van uitvalimpact U={U} en gegevens G={G}"
    d["SOV-8"] = 0
    r["SOV-8"] = "duurzaamheid loopt niet via kritikaliteit; alleen gunning"

    # Gevoelige gegevens vragen ook zeggenschap over het beheer: SOV-4 minstens G-1.
    if G - 1 > d["SOV-4"]:
        d["SOV-4"] = G - 1
        r["SOV-4"] += f"; minstens G-1={G - 1} omdat wie beheert ook bij de gegevens kan"
    # Combinatieregel: zeer gevoelige gegevens in een dienst die niet binnen drie maanden te vervangen is.
    combinatie = G >= 3 and vervangtijd >= 3 and U >= 2
    if combinatie:
        for doel in ("SOV-2", "SOV-3", "SOV-7"):
            if d[doel] < 4:
                d[doel] = 4
                r[doel] += "; streefniveau 4 door combinatie van zeer gevoelige gegevens en lange vervangtijd"
    # Staatsgeheim: ook zeggenschap en beheer minstens 3.
    if G == 4:
        for doel in ("SOV-1", "SOV-4"):
            if d[doel] < 3:
                d[doel] = 3
                r[doel] += "; minstens 3 omdat het om staatsgeheim gaat"

    og = min(ondergrens, max(U, G) + 1)
    for doel in ("SOV-1",) + EIS_DOELEN:
        if d[doel] < wettelijk_minimum:
            d[doel] = wettelijk_minimum
            r[doel] += f"; verhoogd tot {wettelijk_minimum} door wettelijk minimum ({wettelijk_bron})"
    for doel in EIS_DOELEN:
        if d[doel] < og:
            d[doel] = og
            r[doel] += f"; verhoogd tot {og} door verzwaring (veiligheidsdomein of basisregistratie)"
    if ondergrens:
        waarschuwingen.append("Verzwaring gekozen: voor brongegevens van een basisregistratie sluit het Rijksbrede "
                              "cloudbeleid publieke cloud uit. Een SEAL-niveau alleen is dan niet genoeg.")

    binnen = SCOPE[scope_eff]
    plafond = PARAMETERS["plafond_eis"]
    mag_vier = (G == 4 or wettelijk_minimum == 4)
    per_doel, eis, vorm = {}, {}, {}
    for doel in DOELEN:
        if doel not in binnen:
            per_doel[doel], eis[doel], vorm[doel] = None, None, "n.v.t."
            r[doel] = f"valt buiten scope '{scope_eff}'"
            continue
        n = d[doel]
        per_doel[doel] = n
        is_eis = (doel in EIS_DOELEN and n >= 1) or (doel == "SOV-1" and n >= 3)
        if is_eis:
            e = n if (n <= plafond or mag_vier) else plafond
            eis[doel] = e
            vorm[doel] = "eis" if e == n else f"eis op {plafond}, gunning naar {n}"
            if e != n:
                r[doel] += f"; minimumeis begrensd op {plafond} omdat geen aanbieder SEAL-4 aantoonbaar haalt"
        else:
            eis[doel] = 0
            vorm[doel] = "gunning" if (n >= 1 or doel == "SOV-8") else "geen"
        # Ondergrens ATLAS/SVB (Octavian 9 dec 2026, telt als wet): op de eisdoelen nooit lager dan SEAL 2 (profiel A).
        if doel in EIS_DOELEN and eis[doel] < ONDERGRENS_ATLAS:
            r[doel] += f"; verhoogd tot {ONDERGRENS_ATLAS} door de ondergrens ATLAS/SVB (profiel A)"
            per_doel[doel] = max(per_doel[doel], ONDERGRENS_ATLAS)
            eis[doel] = ONDERGRENS_ATLAS
            vorm[doel] = "eis"

    basis = {"versie": VERSIE, "invoer": invoer, "scope_gerekend": scope_eff, "impact": impact, "U": U, "G": G, "K": K,
             "per_doel": per_doel, "eis": eis, "vorm": vorm, "redenen": r, "gewichten_score": GEWICHT,
             "parameters": PARAMETERS, "geldt_voor": GELDT_VOOR, "waarschuwingen": waarschuwingen,
             "bewijsplicht": bewijsplicht, "combinatieregel": combinatie}
    if not binnen:
        return dict(basis, streefniveau=None, eisniveau=None, hoofdniveau=None, motivering_verplicht=False,
                    bepalend=[], marktwaarschuwing="",
                    toelichting="Geen SEAL-uitkomst: de leverancier host niet, heeft geen toegang en de werking hangt "
                                "niet van hem af. Gebruik de gewone beveiligingseisen (BIO, GIBIT).")

    streef = max(per_doel[doel] for doel in binnen)
    eisniveau = max(eis[doel] for doel in binnen)
    bepalend = []
    if streef > 0:
        if U == streef:
            bepalend.append("uitvalimpact")
        if G == streef:
            bepalend.append("gegevens")
        if combinatie and streef == 4 and G < 4:
            bepalend.append("zeer gevoelige gegevens met lange vervangtijd")
        if wettelijk_minimum == streef:
            bepalend.append("wettelijk minimum")
        if og == streef and max(U, G) < streef:
            bepalend.append("verzwaring (veiligheidsdomein of basisregistratie)")
        if not bepalend:
            bepalend.append("lange vervangtijd (afhankelijkheid van een leverancier)")
    markt = ""
    if streef == 4:
        markt = ("Let op: bij de gunning van de Europese Commissie in 2026 haalde geen aanbieder SEAL-4; "
                 "reken op een combinatie van partijen of eigen beheer.")
    elif streef == 3:
        markt = "SEAL-3 is bij de gunning van de Europese Commissie in 2026 door meerdere EU-aanbieders gehaald."
    return dict(basis, streefniveau=streef, eisniveau=eisniveau, hoofdniveau=streef,
                motivering_verplicht=eisniveau >= 3, bepalend=bepalend, marktwaarschuwing=markt, toelichting="")


def voldoet(aangeboden, uitkomst, bewijs=None):
    """Toets per doel op de minimumeis. aangeboden: doel -> niveau; bewijs: doel -> soort bewijs.

    Een eis vanaf niveau 2 telt alleen als gehaald met bewijs uit BEWIJS_OK (geen zelfverklaring).
    """
    if uitkomst.get("eisniveau") is None:
        raise ValueError("Geen SEAL-profiel (scope geen): er valt niets te toetsen.")
    bewijs = bewijs or {}
    for doel, n in aangeboden.items():
        if doel not in DOELEN:
            raise ValueError(f"onbekend doel {doel!r}")
        _controle(f"aangeboden niveau {doel}", n, range(5))
    for doel, b in bewijs.items():
        if doel not in DOELEN or b not in BEWIJS_OK + ("zelfverklaring",):
            raise ValueError(f"onbekend bewijs {b!r} voor {doel!r}")
    tekort = {}
    for doel, e in uitkomst["eis"].items():
        if not e:
            continue
        geboden = aangeboden.get(doel, 0)
        if e >= 2 and bewijs.get(doel) not in BEWIJS_OK:
            geboden = min(geboden, 1)
        if geboden < e:
            tekort[doel] = (geboden, e)
    return (not tekort), tekort


def sovereignty_score(aangeboden, uitkomst, bewijs=None):
    """Gunning: gewogen score 0..100 volgens par. 5 van het framework, over de doelen binnen scope.

    Niveaus boven 1 zonder bewijs uit BEWIJS_OK tellen als 1.
    """
    bewijs = bewijs or {}
    doelen = [d for d in DOELEN if uitkomst["per_doel"][d] is not None]
    if not doelen:
        raise ValueError("Geen SEAL-profiel (scope geen): er valt niets te scoren.")
    totaal = sum(GEWICHT[d] for d in doelen)
    punten = 0.0
    for d in doelen:
        n = aangeboden.get(d, 0)
        if n >= 2 and bewijs.get(d) not in BEWIJS_OK:
            n = 1
        punten += GEWICHT[d] * min(n, 4) / 4
    return round(100 * punten / totaal, 1)


def bereken_pakket(functies):
    """Meerdere functies onder een contract: per functie rekenen, daarna per doel het hoogste nemen."""
    uit = [bereken(**f) for f in functies]
    met = [u for u in uit if u["eisniveau"] is not None]
    if not met:
        return {"per_functie": uit, "per_doel": None, "eis": None, "eisniveau": None, "streefniveau": None, "advies": ""}
    per_doel = {d: max((u["per_doel"][d] for u in met if u["per_doel"][d] is not None), default=None) for d in DOELEN}
    eis = {d: max((u["eis"][d] for u in met if u["eis"][d] is not None), default=None) for d in DOELEN}
    niveaus = [u["eisniveau"] for u in met]
    advies = ""
    if max(niveaus) - min(niveaus) >= 2:
        advies = ("De functies lopen twee of meer niveaus uiteen: overweeg percelen, zodat de zware eis niet voor "
                  "alles geldt.")
    return {"per_functie": uit, "per_doel": per_doel, "eis": eis, "eisniveau": max(niveaus),
            "streefniveau": max(u["streefniveau"] for u in met), "advies": advies}


def gevoeligheid(**invoer):
    """Welke score bepaalt het niveau? Geeft per factor of een stap omlaag of omhoog het eisniveau verandert."""
    basis = bereken(**invoer)["eisniveau"]
    uit = {}
    for f in ("taak", "bereik", "tijd", "vervangtijd", "gegevens"):
        for stap in (-1, 1):
            w = invoer.get(f, 0) + stap
            if 0 <= w <= 4:
                try:
                    nieuw = bereken(**dict(invoer, **{f: w}))["eisniveau"]
                except ValueError:      # buurinvoer is ongeldig (bijv. taak 4 met bereik of tijd onder 3): overslaan
                    continue
                if nieuw != basis:
                    uit.setdefault(f, {})["omlaag" if stap < 0 else "omhoog"] = nieuw
    return {"eisniveau": basis, "bepalende_scores": uit,
            "advies": "Laat een tweede persoon de bepalende scores onafhankelijk invullen." if uit else ""}


# ---- Matrix K1-K4 x D1-D4 (eigen matrix; voorlopige definities, zie MATRIX-K-D.md) ----
# Rij = kritikaliteit (uitval, vervangbaarheid en bondgenoot samen), kolom = gegevens. Cel = minimumeis.
MATRIX = {
    1: {1: 2, 2: 2, 3: 3, 4: 4},     # ondergrens ATLAS/SVB: nooit lager dan 2
    2: {1: 2, 2: 2, 3: 3, 4: 4},
    3: {1: 3, 2: 3, 3: 3, 4: 4},
    4: {1: 3, 2: 3, 3: 3, 4: 4},     # K4: streefniveau 4, minimumeis 3 (plafond), behalve bij D4
}


def matrix_klasse(uitkomst):
    """Leest uit een uitkomst van bereken() de klasse K1-K4 en D1-D4 en de cel van de matrix.

    K volgt uit de uitvalimpact U (na vervangbaarheid en bondgenoot) plus een stap als vervangen langer
    dan een jaar duurt (hooguit K3). D volgt uit de gegevens. Verzwaring en wettelijk minimum komen
    daarna bovenop de cel en staan niet in de matrix.
    """
    U, G, K = uitkomst["U"], uitkomst["G"], uitkomst["K"]
    k = 4 if U == 4 else max(1, min(3, U + K))
    d = max(1, G)
    cel = MATRIX[k][d]
    return {"K": f"K{k}", "D": f"D{d}", "eis_volgens_matrix": cel, "streef_volgens_matrix": 4 if k == 4 else cel}
