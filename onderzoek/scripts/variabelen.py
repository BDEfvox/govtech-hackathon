"""Maakt een lijst van losse variabelen met een SEAL-gok per regel.
Gebruik: python3 -I variabelen.py <vars-map> <onderzoek-map> <uit.json>"""
import csv, json, os, re, sys, collections
vd, od, out = sys.argv[1:4]

def rd(f):
    return list(csv.DictReader(open(os.path.join(vd, f), encoding="utf-8"), delimiter=";"))

SKIP_ENT = re.compile(r"(Foutbericht|ListParams|Zoek|Paginated|InvalidParam|Fout|Link|_links|Problem|Waardetabel$|Expand|Query|Filter|Request|Response$|Params$)", re.I)
SKIP_VAR = re.compile(r"^(_links|_embedded|href|templated|title|status|type|detail|instance|code|invalidParams|page|pageSize|count|next|previous|results|fields|expand|noValue|exact|StUFentiteit|entiteittype|sleutel\w*|verwerkingssoort|functie|scope|parameters|stuurgegevens|tijdstipRegistratie|historieMaterieel|historieFormeel|extraElementen|aanvullendeElementen)$", re.I)

# Entiteit -> (gekoppelde datasoort, type gegeven, standaard-SEAL, reden)
ENT = [
    (r"ZaakType|Catalog|CheckList|StatusType|ResultaatType|InformatieObjectType|BesluitType|ResultaatType|StatusType|RolType|Eigenschap(?!Waarde)|ZaakObjectType|BesluitType|^ZKT|^STT|^RTT|^RST", "Zaaktypecatalogus (configuratie)", "Geen persoonsgegeven", 0, "Inrichtingsgegevens (zaaktypen), vaak openbaar via ZTC/GEMMA"),
    (r"^NPS|Persoon|Partner|Ouder|Kind|Naam|Geboorte|Overlijden|Nationaliteit|Verblijf|Adres|Bewoning|Bewoner|Reisdocument|^RSD|Gezag|RniDeelnemer|Immigratie|Verblijfstitel|Locatie|Opschorting|Inschrijving",
     "BRP-gegevens (Wet BRP)", "Persoonsgegeven (basisregistratie)", 3,
     "Brongegevens basisregistratie BRP: Rijksbreed cloudbeleid 2026 sluit publieke cloud uit; grootschalig persoonsgegeven"),
    (r"^HHD|^SUB|^RPS|^ANP|^AOA_NPS|^KDP_NPS", "Huishouden/subject", "Persoonsgegeven", 2, "Persoonsgegevens, geen bijzondere categorie"),
    (r"^NNP|^VES|^MAC|Vestiging|Onderneming", "Handelsregister (KvK)", "Grotendeels openbaar", 1, "Grotendeels openbaar register; eenmanszaak kan persoonsgegeven zijn"),
    (r"WOZ|Koopsom|WaardeGegevens|^KZA|^KWD|^WOZ|^WRD|^WDO|^SWO", "WOZ-waarden", "Persoonsgegeven (koppeling eigenaar)", 2, "WOZ-waarde is via WOZ-loket inzichtelijk, maar gekoppeld aan eigenaar/belanghebbende"),
    (r"^KDP|^KPR|^KOZ|^APR|^ZKR|^KAD", "Kadaster (BRK)", "Openbaar register met persoonsgegevens", 2, "Openbaar register, wel persoonsgegevens van rechthebbenden; basisregistratie-brondata ligt bij Kadaster"),
    (r"^(WDL|SBD|OWG|OND|BTR|KDL|OTR|OBW|ONG|ONS|SCH|TRS|VGT|BAK|MST|PAL|PUT|SSE|KST|WSN|VWN|WTN|ISE|FUN|GBI|TDL|GKS|OVB|PAD|SPD|STR|WGD|BGT|IMGeo)|^GOR|^LND|^ADR|^AOA|^OPR|^WPL|^NUM|^VBO|^LIG|^STA|^PND|^TGO|^OBJ|^GEM|^BRT|^WYK|^BRT|^GBO|^OVR|^SPA|^WGD|^BRW|^MOR|^IHD|^bag", "BAG/BGT en ruimtelijke objecten", "Geen persoonsgegeven (open data)", 1, "Objectgegevens, grotendeels open data (BAG/BGT); laag risico bij buitenlandse toegang"),
    (r"^MDW|Medewerker", "Personeelsdossier", "Persoonsgegeven", 2, "Gegevens eigen medewerkers"),
    (r"AuditTrail", "Logbestanden / audittrail", "Persoonsgegeven (gebruikersactiviteit)", 2, "Logging bevat wie wat deed; integriteit hoog"),
    (r"^AFD|^OEH|^ORG|^VTB", "Organisatiegegevens", "Geen persoonsgegeven", 1, "Organisatiestructuur, niet gevoelig"),
    (r"EnkelvoudigInformatieObject|Document|^EDC|Gebruiksrechten|ObjectInformatieObject|Verzending|Bestandsdeel", "Documenten bij zaken", "Afhankelijk van zaaktype", 3, "Documentinhoud kan bijzondere persoonsgegevens bevatten (bezwaar, Wmo, jeugd); hoogste plausibele niveau gekozen"),
    (r"Zaak|^ZAK|Rol|Status|Resultaat|KlantContact|Besluit|^BSL|Klant|Contact|^ZRA|^ZTG|^DTG|^DCT|^CTP|^BST|Beschikking|Activiteit", "Zaakgegevens / klantcontact", "Persoonsgegeven", 2, "Zaak koppelt burger aan dienstverlening; gevoeligheid hangt af van zaaktype"),
]
# Veldniveau: overschrijft als het hoger is (of expliciet lager bij techniek)
VAR = [
    (r"burgerservicenummer|^bsn|sofinummer|aNummer|a_nummer|administratienummer", 3, "BSN/A-nummer: wettelijk identificatienummer (art. 46 UAVG)"),
    (r"geheimhouding|indicatieGeheim|vertrouwelijkheid|beperking|verstrekkingsbeperking", 3, "Geheimhoudingsindicatie: wijst op afgeschermde persoon (bv. bedreigd)"),
    (r"religie|geloof|ras|etnisch|gezondheid|medisch|diagnose|handicap|beperking|zorg|indicatie(?!Geheim)|seksu|vakbond|biometr|vingerafdruk|pasfoto|gelaat", 3, "Mogelijk bijzonder persoonsgegeven (art. 9 AVG)"),
    (r"strafr|veroordeel|justiti|delict|curatele|gezag", 3, "Strafrechtelijk of rechterlijke maatregel (art. 10 AVG / curatele, gezag)"),
    (r"verblijfstitel|immigratie|vreemdeling", 3, "Verblijfsstatus: vreemdelingengegevens, hoge impact bij lek"),
    (r"inkomen|uitkering|loon|salaris|vermogen|schuld", 3, "Financiële situatie burger"),
    (r"iban|rekeningnummer|bankrekening|bic", 2, "Bankgegevens: fraudegevoelig"),
    (r"telefoon|email|e-mail|emailadres", 2, "Contactgegeven persoon"),
]
TECH = re.compile(r"^(url|uuid|identificatie|id|self|uri|versie|bronorganisatie|registratiedatum|ingangsdatum|einddatum|datum\w*|begin\w*|eind\w*|aanduiding\w*|omschrijving|toelichting|code\w*|soort\w*|indicatie\w*Authentiek|authentiek|inOnderzoek|geometrie)$", re.I)

def ent_info(bron, ent):
    key = ent
    for pat, ds, tg, s, why in ENT:
        if re.search(pat, key, re.I):
            return ds, tg, s, why
    if bron.startswith("BRP"):
        return ENT[0][1:]
    return "Overig / onbekend", "Onbekend", 2, "Geen specifieke regel; middenwaarde gekozen"

rows, seen = [], set()
for f in ("registers.csv", "standaarden.csv"):
    for r in rd(f):
        ent, var = r["entiteit"].strip(), r["variabele"].strip()
        if not var or SKIP_ENT.search(ent) or SKIP_VAR.match(var):
            continue
        base = re.split(r"-(?=[a-z]|basis|antwoord|vraag|kennisgeving|gerelateerde|bag|kerngegevens)", ent, maxsplit=1)[0] if "StUF" in r["bron"] else re.sub(r"(Create|Update|Patched|Basis|Beperkt|Voorkomen|InOnderzoek|Request|Response)", "", ent)
        fam = r["bron"].split(" ")[0] if "StUF" in r["bron"] else r["bron"]
        k = (fam, base.lower(), var.lower())
        if k in seen:
            continue
        seen.add(k)
        ds, tg, s, why = ent_info(r["bron"], base)
        reasons = [why]
        for pat, vs, vwhy in VAR:
            if re.search(pat, var, re.I) and vs > s:
                s, tg = vs, tg + "; veld verhoogd"
                reasons.append(vwhy)
                break
        else:
            if TECH.match(var) and s >= 2 and ds not in ("BRP-gegevens (Wet BRP)",):
                reasons.append("Technisch/beschrijvend veld; SEAL volgt het record")
        rows.append({"bron": r["bron"], "entiteit": base, "variabele": var, "omschrijving": r["omschrijving"][:300],
                     "datasoort": ds, "type_gegeven": tg, "seal_gok": s, "redenering": " | ".join(reasons),
                     "herkomst": "Officiële standaard (veldnaam gevonden); SEAL = gok via regel", "bron_url": r["bron_url"]})

# Aanvulling: voorbeeldkolomkoppen uit de 108 datasoorten (domeinen zonder bereikbare officiële lijst)
for f in ("gemeenten.json", "rijk.json"):
    for c in json.load(open(os.path.join(od, f), encoding="utf-8")):
        try:
            s = int(str(c.get("seal_voorstel", "")).replace("SEAL-", "").strip()[0])
        except (ValueError, IndexError):
            s = 2
        for var in [v.strip() for v in re.split(r"[,;]", c.get("voorbeeld_kolomkoppen", "")) if v.strip()]:
            k = ("catalogus", c["datasoort"].lower(), var.lower())
            if k in seen:
                continue
            seen.add(k)
            vs, why = s, f"Erft SEAL-voorstel van datasoort ({c.get('seal_redenering','')[:150]})"
            for pat, vv, vwhy in VAR:
                if re.search(pat, var, re.I) and vv > vs:
                    vs, why = vv, why + " | verhoogd: " + vwhy
                    break
            rows.append({"bron": "Eigen catalogus (" + c.get("domein", "") + ")", "entiteit": c.get("sector", ""), "variabele": var,
                         "omschrijving": "", "datasoort": c["datasoort"], "type_gegeven": c.get("type_gegeven", ""), "seal_gok": vs,
                         "redenering": why, "herkomst": "Voorbeeldkolomkop (afgeleid, geen officiële lijst); SEAL = gok",
                         "bron_url": c.get("wet_link", "")})

json.dump(rows, open(out, "w", encoding="utf-8"), ensure_ascii=False)
print("totaal", len(rows))
print("per bron", collections.Counter(r["bron"] for r in rows).most_common())
print("per SEAL", sorted(collections.Counter(r["seal_gok"] for r in rows).items()))
print("per datasoort", collections.Counter(r["datasoort"] for r in rows).most_common(12))
