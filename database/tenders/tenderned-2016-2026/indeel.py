#!/usr/bin/env python3
"""Deterministische indeler: TenderNed-tenders -> 107 tendersoorten (geen taalmodel).

Gebruik:  python3 indeel.py [raw.json(.gz)]    (standaard raw.json.gz naast dit script)
Invoer:   JSON-array van rijen [id, datum, organisatie, ca_type, cofog, titel, beschrijving, cpv,
          cpv_omschrijving, extra_cpv(;), categorie, nat_eur, url]
Uitvoer:  tenders-ingedeeld.xlsx en samenvatting.txt (naast dit script)
Regels:   regels.json (gegenereerd door bouw_regels.py). Soorten: tabblad 'Tendersoorten' van het
          bronnenoverzicht (terugval: soorten.json).
"""
import sys, os, re, json, time, random, unicodedata
from collections import Counter, defaultdict

HIER = os.path.dirname(os.path.abspath(__file__))
XLSX = "/mnt/project-files/contracten/bronnenoverzicht-aanbestedingscontracten.xlsx"
DREMPEL = 3.5          # minimale inhoudelijke score (CPV + trefwoorden) voor indeling
GEEN = "niet-ingedeeld"
BUITEN_ID = "buiten-indeling"
SEED = 42

# gewicht van een CPV-prefix naar lengte (cijfers): 2=divisie, 3=groep, 4=klasse, 5+=categorie
CPV_W = {1: 0.5, 2: 1.5, 3: 3.5, 4: 4.5, 5: 5.2, 6: 5.8, 7: 6.3, 8: 6.8}
EXTRA_F = 0.4          # extra CPV's wegen licht
TITEL_EERSTE, TITEL_VERDER = 5.0, 2.0
BESCH_EERSTE, BESCH_VERDER = 1.5, 0.5
ZWAK = 0.5             # factor voor zwakke trefwoorden ('woord?')
MAX_HITS = 3
ORG_BONUS = 0.5         # alleen om tussen soorten te kiezen; telt nooit mee voor de drempel of de score

DIVISIES = {
 "03": "Landbouw, visserij, bosbouw", "09": "Aardolie, brandstof, elektriciteit, energie", "14": "Mijnbouw, basismetalen",
 "15": "Voedingsmiddelen, dranken", "16": "Landbouwmachines", "18": "Kleding, schoeisel, bagage", "19": "Leer, textiel",
 "22": "Drukwerk", "24": "Chemische producten", "30": "Kantoor- en computerapparatuur", "31": "Elektrische machines, verlichting",
 "32": "Radio, tv, telecommunicatie-apparatuur", "33": "Medische apparatuur, farmaceutica", "34": "Vervoermiddelen, vervoerapparatuur",
 "35": "Veiligheids-, brandweer-, politie- en defensieapparatuur", "37": "Muziek, sport, spellen", "38": "Laboratorium-, optische en precisieapparatuur",
 "39": "Meubilair, huishoudelijke apparaten, schoonmaakmiddelen", "41": "Gezuiverd water", "42": "Industriemachines",
 "43": "Mijnbouw- en bouwmachines", "44": "Bouwconstructies, -materialen", "45": "Bouwwerkzaamheden", "48": "Softwarepakketten en informatiesystemen",
 "50": "Reparatie en onderhoud", "51": "Installatiediensten", "55": "Horeca, verblijf en catering", "60": "Vervoersdiensten",
 "63": "Ondersteunende vervoersdiensten, reisbureaus", "64": "Post en telecommunicatie", "65": "Nutsvoorzieningen", "66": "Financiele en verzekeringsdiensten",
 "70": "Vastgoeddiensten", "71": "Architecten, ingenieurs, inspectie", "72": "IT-diensten", "73": "Onderzoek en ontwikkeling",
 "75": "Overheids-, defensie- en sociale zekerheidsdiensten", "76": "Diensten olie- en gaswinning", "77": "Land-, bos- en tuinbouwdiensten",
 "79": "Zakelijke dienstverlening", "80": "Onderwijs en opleiding", "85": "Gezondheidszorg en maatschappelijke dienstverlening",
 "90": "Afval, riolering, reiniging, milieu", "92": "Recreatie, cultuur, sport", "98": "Overige gemeenschaps- en persoonlijke diensten"}

_CTRL = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f]")
_NONALNUM = re.compile(r"[^a-z0-9]+")


def clean(v):
    return _CTRL.sub("", v)[:32000] if isinstance(v, str) else v


def norm(s):
    s = unicodedata.normalize("NFKD", (s or "").lower())
    s = "".join(c for c in s if not unicodedata.combining(c))
    return _NONALNUM.sub(" ", s).strip()


# ------------------------------------------------------------------ trefwoord-matcher
def _trie_re(words):
    trie = {}
    for w in words:
        n = trie
        for ch in w:
            n = n.setdefault(ch, {})
        n[""] = True

    def build(n):
        end = "" in n
        br = [re.escape(ch) + build(c) for ch, c in sorted(n.items()) if ch != ""]
        if not br:
            return ""
        body = "|".join(br)
        if len(br) == 1 and not end:
            return body
        return "(?:" + body + ")" + ("?" if end else "")
    return build(trie)


class Matcher:
    """Trefwoorden -> soorten. Drie typen: woordbegin (standaard), exact woord ($ of eindigend op -), infix (~)."""
    def __init__(self, kwmap):
        # kwmap: {(type, normkw): [(soort, zwak, origineel)]}
        self.ws, self.ex, self.inf = {}, {}, {}
        for (t, k), lst in kwmap.items():
            {"ws": self.ws, "ex": self.ex, "inf": self.inf}[t].setdefault(k, []).extend(lst)
        self.re_ws = re.compile(r"\b" + _trie_re(list(self.ws))) if self.ws else None
        self.re_ex = re.compile(r"\b(?:" + _trie_re(list(self.ex)) + r")\b") if self.ex else None
        self.re_inf = re.compile(_trie_re(list(self.inf))) if self.inf else None
        # sluiting: gevonden stam -> alle trefwoorden die er prefix (of deelstring) van zijn
        self.cache_ws, self.cache_inf = {}, {}

    def _ws_hits(self, m):
        r = self.cache_ws.get(m)
        if r is None:
            r = [x for i in range(1, len(m) + 1) for x in self.ws.get(m[:i], ())]
            self.cache_ws[m] = r
        return r

    def _inf_hits(self, m):
        r = self.cache_inf.get(m)
        if r is None:
            r = [x for k, l in self.inf.items() if k in m for x in l]
            self.cache_inf[m] = r
        return r

    def scan(self, text):
        """-> {soort: {origineel: zwak}}"""
        out = defaultdict(dict)
        if not text:
            return out
        if self.re_ws:
            for m in self.re_ws.finditer(text):
                for s, z, o in self._ws_hits(m.group()):
                    out[s][o] = z
        if self.re_ex:
            for m in self.re_ex.finditer(text):
                for s, z, o in self.ex[m.group()]:
                    out[s][o] = z
        if self.re_inf:
            for m in self.re_inf.finditer(text):
                for s, z, o in self._inf_hits(m.group()):
                    out[s][o] = z
        return out


def parse_kw(raw):
    """'~stam' infix, 'stam$' of 'stam-' exact woord, 'stam?' zwak. -> (type, normkw, zwak, origineel)"""
    o = raw.strip()
    k, zwak = o, False
    if k.endswith("?"):
        k, zwak = k[:-1], True
    typ = "ws"
    if k.startswith("~"):
        typ, k = "inf", k[1:]
    elif k.endswith("$"):
        typ, k = "ex", k[:-1]
    elif k.endswith("-"):
        typ = "ex"
    nk = norm(k)
    return (typ, nk, zwak, nk) if nk else None


def build_matcher(regels, veld):
    kwmap = defaultdict(list)
    for sid, r in regels.items():
        for raw in r.get(veld, []):
            p = parse_kw(raw)
            if p:
                typ, nk, zwak, o = p
                kwmap[(typ, nk)].append((sid, zwak, o))
    return Matcher(kwmap)


# ------------------------------------------------------------------ soort organisatie
ORG_REGELS = [
    ("Waterschap", r"waterschap|hoogheemraadschap|wetterskip|waterboard|water board|waternet|unie van waterschappen"),
    ("Provincie", r"(^| )provincie|provinciaal"),
    ("Gemeente", r"(^| )gemeente|stadsdeel|deelgemeente|bestuurscommissie|(^| )stad "),
    ("Gemeenschappelijke regeling / uitvoeringsorganisatie",
     r"omgevingsdienst|veiligheidsregio|(^| )ggd|gezondheidsdienst|(^| )regio|samenwerkingsverband|gemeenschappelijke regeling|uitvoeringsorganisatie|sociale dienst|werkbedrijf|(^| )rud( |$)|metropool|belastingsamenwerking|werkvoorzieningsschap|sociaal domein"),
    ("Rijk", r"ministerie|rijksdienst|rijkswaterstaat|belastingdienst|(^| )uwv( |$)|(^| )svb( |$)|(^| )duo( |$)|(^| )ind( |$)|(^| )coa( |$)|defensie|logius|(^| )cbs( |$)|politie|(^| )rvo( |$)|inspectie|openbaar ministerie|kadaster|(^| )rdw( |$)|rivm|knmi|(^| )rijks|dienst justitiele|centraal justitieel|raad voor|nationaal|staat der nederlanden|tweede kamer|eerste kamer|ictu|cjib|kamer van koophandel|autoriteit|nvwa|(^| )cpb( |$)|planbureau|commissariaat|sociale verzekeringsbank|justid|(^| )om( |$)|rechtspraak|(^| )nfi( |$)|dienst toeslagen|centraal orgaan|koninklijke bibliotheek|nederlandse organisatie voor"),
    ("Onderwijs en onderzoek", r"universiteit|hogeschool|(^| )roc( |$)|(^| )school|onderwijs|academisch|(^| )nwo( |$)|(^| )tno( |$)|onderzoek|scholengroep|college|stichting openbaar|vmbo|mbo|(^| )hbo( |$)"),
    ("Zorg", r"ziekenhuis|(^| )umc|zorg|ggz|medisch|patient|gezondheid"),
    ("Corporatie, nutsbedrijf of overig publiekrechtelijk",
     r"woningcorporatie|woonstichting|(^| )wonen|corporatie|haven|prorail|netbeheer|stedin|liander|enexis|vitens|waterbedrijf|energie|nutsbedrijf|vervoer|luchthaven|schiphol|(^| )ns( |$)|(^| )gvb|(^| )ret( |$)|(^| )htm( |$)|openbaar lichaam|bedrijfsvoeringsorganisatie|(^| )gr( |$)"),
]
ORG_RE = [(n, re.compile(p)) for n, p in ORG_REGELS]
CA_RE = [("Rijk", re.compile(r"ministr|ministerie|national|nationale|federal|centrale overheid")),
         ("Regionaal of lokaal (niet nader bepaald)", re.compile(r"regional|local|regionale|lokale")),
         ("Overig publiekrechtelijk", re.compile(r"public law|publiekrecht|body governed"))]


def soort_org(orgnaam_norm, ca_norm, cache={}):
    key = (orgnaam_norm, ca_norm)
    r = cache.get(key)
    if r is None:
        r = "Onbekend"
        for n, rx in ORG_RE:
            if rx.search(orgnaam_norm):
                r = n
                break
        else:
            for n, rx in CA_RE:
                if rx.search(ca_norm):
                    r = n
                    break
        cache[key] = r
    return r


# ------------------------------------------------------------------ hulpfuncties
def laad_soorten():
    try:
        import openpyxl
        wb = openpyxl.load_workbook(XLSX, read_only=True, data_only=True)
        ws = wb["Tendersoorten"]
        rows = [tuple(r[:3]) for r in ws.iter_rows(min_row=2, values_only=True) if r and r[0]]
        wb.close()
        if rows:
            return rows, "tabblad 'Tendersoorten' van " + os.path.basename(XLSX)
    except Exception as e:  # noqa
        print("Waarschuwing: bronnenoverzicht niet leesbaar (%s); soorten.json gebruikt" % e, file=sys.stderr)
    return [tuple(x) for x in json.load(open(os.path.join(HIER, "soorten.json"), encoding="utf-8"))], "soorten.json (kopie van het tabblad)"


def cpv_code(s):
    m = re.search(r"\d{8}", s or "")
    return m.group() if m else ""


def cpv_codes(s):
    return re.findall(r"\d{8}", s or "")


def pad(row, n=13):
    row = list(row) if isinstance(row, (list, tuple)) else []
    return row + [""] * (n - len(row))


def s(v):
    return "" if v is None else str(v)


# ------------------------------------------------------------------ hoofdlogica
ZEK = ("hoog", "middel", "laag")


def main():
    t0 = time.time()
    pad_in = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HIER, "raw.json.gz")
    if not os.path.isabs(pad_in) and not os.path.exists(pad_in):
        pad_in = os.path.join(HIER, pad_in)
    soorten, bron_soorten = laad_soorten()
    naam = {i: n for i, n, g in soorten}
    groep = {i: g for i, n, g in soorten}
    regels = json.load(open(os.path.join(HIER, "regels.json"), encoding="utf-8"))
    meta = regels.pop("_meta")
    ontbreekt = [i for i in naam if i not in regels]
    if ontbreekt:
        sys.exit("regels.json mist soorten: %s" % ontbreekt)
    regels = {i: regels[i] for i in naam}
    if pad_in.endswith(".gz"):
        import gzip
        tenders = json.load(gzip.open(pad_in, "rt", encoding="utf-8"))
    else:
        tenders = json.load(open(pad_in, encoding="utf-8"))

    prio = {i: r.get("prioriteit", 5) for i, r in regels.items()}
    gated = {i for i, r in regels.items() if r.get("organisatie_vereist")}
    domein = {i: set(r["cpv_domein"]) for i, r in regels.items()}
    alle_domein = set().union(*domein.values())
    BUITEN = meta["buiten"]
    TERUGVAL = meta["terugval"]
    # CPV-index: prefix -> [soorten]
    cpv_idx = defaultdict(list)
    for i, r in regels.items():
        for p in r["cpv_prefixen"]:
            p = re.sub(r"\D", "", p)
            if len(p) >= 2:
                cpv_idx[p].append(i)
    soort_prefixen = {p for p in cpv_idx if len(p) >= 3}
    # rijk-/prov-/ws-soorten: een trefwoord dat alleen de organisatienaam is, telt niet als inhoud
    for i in gated:
        rx = re.compile("|".join("(?:%s)" % p for p in regels[i]["organisatie_patronen"]), re.I)
        regels[i]["trefwoorden"] = [k for k in regels[i]["trefwoorden"]
                                    if not rx.fullmatch(norm(k.strip("~$-?")))]
    m_tw = build_matcher(regels, "trefwoorden")
    m_uit = build_matcher(regels, "uitsluit_trefwoorden")
    org_rx = {i: re.compile("|".join("(?:%s)" % p for p in r["organisatie_patronen"]), re.I)
              for i, r in regels.items() if r["organisatie_patronen"]}
    org_cache = {}

    def org_match(onorm):
        r = org_cache.get(onorm)
        if r is None:
            r = {i: rx.search(onorm).group() for i, rx in org_rx.items() if rx.search(onorm)}
            org_cache[onorm] = r
        return r

    def cpv_hits(code):
        best = {}
        for L in range(2, 9):
            for sid in cpv_idx.get(code[:L], ()):
                best[sid] = (L, code[:L])
        return best

    def kw_score(hits, eerste, verder):
        ks = list(hits)
        hits = {k: z for k, z in hits.items() if not any(k != k2 and k in k2 for k2 in ks)}  # alleen langste variant
        items = sorted(hits.items(), key=lambda kv: (kv[1], kv[0]))[:MAX_HITS]  # sterke eerst
        tot = 0.0
        for n, (kw, zwak) in enumerate(items):
            v = eerste if n == 0 else verder
            tot += v * (ZWAK if zwak else 1)
        return tot, [kw for kw, _ in items], any(not z for _, z in items)

    def buiten_reden(main):
        """-> reden of None. Een langere soort-CPV-prefix dan de buiten-prefix houdt de tender 'niet ingedeeld'."""
        if not main:
            return None
        bp = max((p for p in BUITEN if main.startswith(p)), key=len, default=None)
        sp = max((p for p in soort_prefixen if main.startswith(p)), key=len, default="")
        if bp is not None:
            if len(sp) > len(bp):
                return None
            return "CPV %s: %s" % (main, BUITEN[bp])
        if main[:2] not in alle_domein:
            return "CPV-divisie %s (%s) valt buiten alle 107 soorten" % (main[:2], DIVISIES.get(main[:2], "overig"))
        return None

    resultaat = []   # dict per tender
    tel = Counter()
    for raw in tenders:
        t = pad(raw)
        (tid, datum, orgn, ca, cofog, titel, besch, cpv, cpvo, extra, cat, eur, url) = [s(x) for x in t[:13]]
        tn, bn, on = norm(titel), norm(besch), norm(orgn)
        main = cpv_code(cpv)
        div = main[:2]
        ch = cpv_hits(main) if main else {}
        eh = {}
        for c in (c for c in cpv_codes(extra) if c != main):
            for sid, (L, p) in cpv_hits(c).items():
                if sid not in eh or L > eh[sid][0]:
                    eh[sid] = (L, p, c)
        th = m_tw.scan(tn)
        bh = m_tw.scan(bn)
        excl = set(m_uit.scan(tn))
        om = org_match(on)
        kand = set(ch) | set(eh) | set(th) | set(bh)
        best = None
        beste_lager = (-1.0, None)
        for sid in kand:
            if sid in excl:
                continue
            delen, score = [], 0.0
            cL = ch[sid][0] if sid in ch else 0
            # trefwoorden tellen alleen met CPV-steun op de hoofd-CPV, of als de hoofd-CPV-divisie in het domein valt
            kw_ok = bool(cL) or not main or div in domein[sid]
            if cL and sid in gated and main.startswith("75"):
                cL = 0          # 75xxxxxx (overheidsdiensten) weerspiegelt alleen de organisatie, niet de inhoud
                kw_ok = kw_ok and div in domein[sid]
            if cL:
                score += CPV_W[cL]
                delen.append("CPV %s (prefix %s)" % (main, ch[sid][1]))
            if sid in eh:
                L, p, c = eh[sid]
                score += CPV_W[L] * EXTRA_F
                delen.append("extra CPV %s (prefix %s)" % (c, p))
            sterk_kw = titel_sterk = False
            if kw_ok:
                if sid in th:
                    sc, kws, st = kw_score(th[sid], TITEL_EERSTE, TITEL_VERDER)
                    score += sc
                    sterk_kw |= st
                    titel_sterk |= st
                    delen.append(", ".join("'%s'" % k for k in kws) + " in titel")
                if sid in bh:
                    sc, kws, st = kw_score(bh[sid], BESCH_EERSTE, BESCH_VERDER)
                    score += sc
                    sterk_kw |= st
                    delen.append(", ".join("'%s'" % k for k in kws) + " in beschrijving")
            elif sid in th or sid in bh:
                delen.append("trefwoorden genegeerd: CPV-divisie %s valt buiten het domein" % div)
            score = round(score, 2)
            if score <= 0:
                continue
            if score < DREMPEL:
                if score > beste_lager[0]:
                    beste_lager = (score, sid)
                continue
            org_ok = sid in om
            if sid in gated:
                # organisatie is voorwaarde, maar de inhoud moet zelf voldoende en specifiek zijn
                if not org_ok or not (titel_sterk or (cL >= 5 and sterk_kw)):
                    continue
            if org_ok:
                delen.append("organisatie past ('%s')" % om[sid])
            if cL >= 4 and sterk_kw:
                zek = "hoog"
            elif cL >= 3 or sterk_kw:
                zek = "middel"
            else:
                zek = "laag"
            rank = score + (ORG_BONUS if org_ok else 0.0)
            key = (rank, prio[sid])
            if best is None or key > best[0] or (key == best[0] and sid < best[1]):
                best = (key, sid, "; ".join(delen), score, zek)
        if best:
            sid, reden, score, zek = best[1], best[2], best[3], best[4]
        else:
            zek = ""
            score = beste_lager[0] if beste_lager[1] else 0.0
            br = buiten_reden(main)
            if br:
                sid = BUITEN_ID
                reden = "buiten de 107 soorten: " + br
            elif main and div in TERUGVAL:
                sid, zek = TERUGVAL[div], "laag"
                reden = "alleen CPV-divisie %s (%s) wijst eenduidig op deze soort; geen trefwoord of langere CPV-prefix" % (
                    div, DIVISIES.get(div, ""))
            else:
                sid = GEEN
                if not main:
                    reden = "geen CPV en geen trefwoordmatch boven drempel (%.1f)" % DREMPEL
                elif beste_lager[1]:
                    reden = "beste kandidaat %s met %.1f, onder drempel %.1f (CPV-divisie %s)" % (beste_lager[1], beste_lager[0], DREMPEL, div)
                else:
                    reden = "geen regel raak: CPV %s en tekst bevatten geen aanwijzing voor een van de soorten" % main
        tel[sid] += 1
        if zek:
            tel[(sid, zek)] += 1
        resultaat.append(dict(sid=sid, zek=zek, reden=reden, score=score, org=orgn, sorg=soort_org(on, norm(ca)),
                              titel=titel, datum=datum, cpv=cpv, cpvo=cpvo, url=url, main=main))

    # ------------------------------------------------------------------ uitvoer
    from openpyxl import Workbook
    from openpyxl.cell import WriteOnlyCell
    from openpyxl.styles import Font, PatternFill, Alignment
    wb = Workbook(write_only=True)
    w_t, w_n, w_b, w_c, w_l = (wb.create_sheet(x) for x in ("Tenders", "Tellingen", "Buiten indeling", "Niet ingedeeld", "Leeswijzer"))
    kop = ["organisatie", "soort organisatie", "titel", "datum", "CPV", "CPV-omschrijving", "bron-URL",
           "tendersoort-id", "tendersoort", "groep", "zekerheid", "reden", "score"]
    breed = [38, 26, 70, 12, 14, 40, 45, 24, 44, 24, 11, 70, 8]
    NAAM_SPEC = {GEEN: "niet ingedeeld", BUITEN_ID: "buiten de 107 soorten"}

    def hdr(ws, cells):
        out = []
        for c in cells:
            x = WriteOnlyCell(ws, value=c)
            x.font = Font(bold=True, color="FFFFFF")
            x.fill = PatternFill("solid", fgColor="1F4E78")
            x.alignment = Alignment(vertical="center", wrap_text=True)
            out.append(x)
        return out

    def bold(ws, v):
        x = WriteOnlyCell(ws, value=v)
        x.font = Font(bold=True)
        return x

    def rij(r):
        sid = r["sid"]
        return [clean(r["org"]), r["sorg"], clean(r["titel"]), r["datum"], clean(r["cpv"]), clean(r["cpvo"]), clean(r["url"]),
                sid, naam.get(sid, NAAM_SPEC.get(sid, "")), groep.get(sid, NAAM_SPEC.get(sid, "")), r["zek"], clean(r["reden"]), r["score"]]

    for ws in (w_t, w_b, w_c):
        for n, b in enumerate(breed):
            ws.column_dimensions[chr(65 + n)].width = b
        ws.freeze_panes = "A2"
    w_t.append(hdr(w_t, kop))
    for r in resultaat:
        w_t.append(rij(r))

    def deelblad(ws, rows):
        """rijen + telling per CPV-hoofdgroep (CPV-divisie, 2 cijfers) rechts ervan"""
        divtel = Counter((r["main"][:2] if r["main"] else "") for r in rows)
        dr = [[(d or "(geen CPV)"), DIVISIES.get(d, "") if d else "", n, round(100 * n / max(len(rows), 1), 1)]
              for d, n in sorted(divtel.items(), key=lambda kv: (-kv[1], kv[0]))]
        ws.column_dimensions["O"].width = 3
        for c, b in zip("PQRS", (14, 52, 10, 8)):
            ws.column_dimensions[c].width = b
        ws.append(hdr(ws, kop) + [None, None] + hdr(ws, ["CPV-hoofdgroep", "omschrijving", "aantal", "%"]))
        for n, r in enumerate(rows):
            ws.append(rij(r) + ([None, None] + dr[n] if n < len(dr) else []))
        for n in range(len(rows), len(dr)):
            ws.append([None] * 15 + dr[n])

    bi = [r for r in resultaat if r["sid"] == BUITEN_ID]
    ni = [r for r in resultaat if r["sid"] == GEEN]
    deelblad(w_b, bi)
    deelblad(w_c, ni)

    # Tellingen
    totaal = len(resultaat)
    n_bi, n_ni = tel.get(BUITEN_ID, 0), tel.get(GEEN, 0)
    ingedeeld = totaal - n_bi - n_ni
    pct = lambda n: round(100 * n / totaal, 1) if totaal else 0
    for c, b in zip("ABCDEFGH", (26, 60, 30, 10, 8, 10, 10, 10)):
        w_n.column_dimensions[c].width = b
    w_n.append([bold(w_n, "Tellingen per tendersoort")])
    w_n.append(hdr(w_n, ["tendersoort-id", "tendersoort", "groep", "aantal", "%", "hoog", "middel", "laag"]))
    for i, n_, g in sorted(soorten, key=lambda x: (x[2], -tel.get(x[0], 0), x[0])):
        w_n.append([i, n_, g, tel.get(i, 0), pct(tel.get(i, 0))] + [tel.get((i, z), 0) for z in ZEK])
    w_n.append([])
    w_n.append([bold(w_n, "Tellingen per groep")])
    w_n.append(hdr(w_n, ["", "groep", "", "aantal", "%", "hoog", "middel", "laag"]))
    gt, gz = Counter(), Counter()
    for i, n_, g in soorten:
        gt[g] += tel.get(i, 0)
        for z in ZEK:
            gz[(g, z)] += tel.get((i, z), 0)
    for g, n in sorted(gt.items(), key=lambda kv: -kv[1]):
        w_n.append(["", g, "", n, pct(n)] + [gz[(g, z)] for z in ZEK])
    w_n.append([])
    w_n.append([bold(w_n, "Totaal")])
    zt = [sum(tel.get((i, z), 0) for i in naam) for z in ZEK]
    w_n.append(["", "Totaal aantal tenders", "", totaal, 100.0 if totaal else 0])
    w_n.append(["", "Ingedeeld (107 soorten)", "", ingedeeld, pct(ingedeeld)] + zt)
    w_n.append(["", "Buiten de 107 soorten (tabblad 'Buiten indeling')", "", n_bi, pct(n_bi)])
    w_n.append(["", "Niet ingedeeld (tabblad 'Niet ingedeeld')", "", n_ni, pct(n_ni)])
    w_n.append(["", "Tendersoorten zonder enkele tender", "", sum(1 for i in naam if not tel.get(i)), ""])

    # Leeswijzer
    w_l.column_dimensions["A"].width = 130
    tekst = [
        ("Leeswijzer: indeling van TenderNed-tenders op tendersoorten", True),
        ("Gegenereerd door indeel.py (deterministisch, regelgebaseerd); invoer: %s; %d tenders." % (os.path.basename(pad_in), totaal), False),
        ("Er is geen taalmodel gebruikt voor de indeling per tender: elke indeling volgt uit vaste regels (CPV-prefixen, trefwoorden, organisatiepatronen) en is reproduceerbaar.", False),
        ("", False),
        ("Bron", True),
        ("TenderNed open data, jaarbestanden 2016 t/m 1 oktober 2026, alleen type 'Aankondiging opdracht'.", False),
        ("Tendersoorten (id, naam, groep): %s; %d soorten." % (bron_soorten, len(soorten)), False),
        ("Regels: regels.json (gegenereerd door bouw_regels.py) per tendersoort: CPV-prefixen, toegestane CPV-divisies (cpv_domein), trefwoorden, organisatiepatronen, uitsluit-trefwoorden en prioriteit.", False),
        ("", False),
        ("Methode", True),
        ("1. Tekst wordt kleingemaakt, zonder accenten; leestekens worden spaties. Trefwoorden zijn woordstammen van minstens 5 tekens die op een woordgrens beginnen ('schoonmaak' vindt ook 'schoonmaakdiensten'); korte afkortingen alleen als exact woord en alleen een korte vaste lijst (saas, iaas, paas, siem, rwzi, anpr, pfas, itil, itsm).", False),
        ("2. CPV hoofdcode: langste prefixmatch per soort. Gewicht naar prefixlengte: 2 cijfers 1,5; 3 cijfers 3,5; 4 cijfers 4,5; 5: 5,2; 6: 5,8; 7: 6,3; 8: 6,8. Extra CPV's tellen met factor %.1f." % EXTRA_F, False),
        ("3. Trefwoord in titel: eerste treffer %.1f, volgende %.1f (max. %d treffers); in beschrijving %.1f en %.1f; zwakke trefwoorden tellen half." % (TITEL_EERSTE, TITEL_VERDER, MAX_HITS, BESCH_EERSTE, BESCH_VERDER), False),
        ("4. CPV-domein: een treffer op alleen trefwoorden telt alleen als de hoofd-CPV-divisie (2 cijfers) in het cpv_domein van de soort valt, of als de CPV leeg is. Hiermee vallen bv. bestekcodes of woorden in een niet-passende sector weg.", False),
        ("5. Drempel: inhoudelijke score (CPV + trefwoorden) minstens %.1f. Hoogste score wint; bij gelijkspel de hoogste prioriteit, daarna alfabetisch." % DREMPEL, False),
        ("6. Organisatie (rijk-*, prov-*, ws-*): de organisatie moet passen EN de inhoud moet zelf de drempel halen, met een CPV-prefix van minstens 4 cijfers of een specifiek trefwoord in de titel. De organisatie geeft bij de keuze tussen soorten hooguit +%.1f en telt niet mee in de score; een inhoudelijk betere algemene soort (bouw, voertuigen, schoonmaak) wint dus." % ORG_BONUS, False),
        ("7. Uitsluit-trefwoorden in de titel sluiten een soort uit.", False),
        ("", False),
        ("Zekerheid", True),
        ("hoog: CPV-prefix van minstens 4 cijfers EN een specifiek trefwoord. middel: een van beide (CPV-prefix van minstens 3 cijfers, of een specifiek trefwoord). laag: alleen de CPV-divisie (2 cijfers), via een terugval die alleen geldt voor divisies die eenduidig bij een soort horen: %s." % ", ".join("%s -> %s" % kv for kv in sorted(TERUGVAL.items())), False),
        ("", False),
        ("Buiten indeling en niet ingedeeld", True),
        ("Buiten de 107 soorten: de CPV valt in een gebied waarvoor geen soort bestaat (bv. verzekeringen, laboratoriumapparatuur, schoolboeken, brandstof, voedsel, medische producten, geschenken). Tabblad 'Buiten indeling', met reden en telling per CPV-hoofdgroep.", False),
        ("Niet ingedeeld: de tender zou wel bij een soort kunnen passen, maar geen regel is raak genoeg (of er is geen CPV). Tabblad 'Niet ingedeeld', met reden en telling per CPV-hoofdgroep.", False),
        ("Kolom 'reden': de gebruikte aanwijzingen, bv. \"CPV 90910000 (prefix 9091); 'schoonmaak' in titel\". Score is de optelsom van CPV en trefwoorden (zonder organisatiebonus). Soort organisatie is afgeleid uit de naam van de aanbestedende dienst; dat is een benadering.", False),
        ("", False),
        ("Beperkingen", True),
        ("- De regels (CPV-koppelingen, trefwoorden, domeinen) zijn niet door een inkoopdeskundige getoetst.", False),
        ("- De indeling is geen juridisch advies en geen oordeel over de aanbestedingsrechtelijke aard van een tender.", False),
        ("- Eén tendersoort per tender; tenders met meerdere percelen of onderwerpen krijgen de best scorende soort.", False),
        ("- Er is nog geen vaste steekproef met menselijk oordeel; verwacht resterende fouten bij algemene woorden en generieke CPV-codes (bv. 79, 72, 45).", False),
        ("- Titels en beschrijvingen in het Engels of Frans worden beperkt herkend; samenstellingen worden alleen herkend als woordbegin.", False),
        ("- 'Buiten indeling' is een indeling op CPV-gebied; een enkele tender daarin kan toch bij een soort passen als de CPV niet klopt.", False),
        ("- De score is een rangschikking, geen kans; drempel (%.1f) en gewichten staan bovenaan indeel.py." % DREMPEL, False),
    ]
    for tx, b in tekst:
        w_l.append([bold(w_l, tx) if b else tx])

    uit = os.path.join(HIER, "tenders-ingedeeld.xlsx")
    wb.save(uit)

    # ------------------------------------------------------------------ controle.txt (4 per soort, seed 7)
    rng = random.Random(7)
    per = defaultdict(list)
    for r in resultaat:
        per[r["sid"]].append(r)
    C = ["Controle-steekproef: 4 willekeurige rijen per tendersoort (seed 7). Per rij: titel (80 tekens) | CPV | zekerheid | reden", ""]
    for i, n_, g in soorten:
        rows = per.get(i, [])
        C.append("== %s  %s  (%d tenders)" % (i, n_, len(rows)))
        for r in rng.sample(rows, min(4, len(rows))):
            C.append("  %s | %s | %s | %s" % (r["titel"][:80].replace("\n", " "), r["main"] or "-", r["zek"], r["reden"][:200]))
    open(os.path.join(HIER, "controle.txt"), "w", encoding="utf-8").write("\n".join(C) + "\n")

    # ------------------------------------------------------------------ samenvatting
    cpvcode = Counter(r["main"][:4] or "(geen)" for r in ni)
    cpvbi = Counter(r["main"][:2] or "(geen)" for r in bi)
    L = ["Samenvatting indeling (%s)" % os.path.basename(pad_in), "=" * 60,
         "Totaal tenders: %d" % totaal,
         "Ingedeeld: %d (%.1f%%)  hoog %d (%.1f%%), middel %d (%.1f%%), laag %d (%.1f%%)" % (
             ingedeeld, pct(ingedeeld), zt[0], pct(zt[0]), zt[1], pct(zt[1]), zt[2], pct(zt[2])),
         "Buiten de 107 soorten: %d (%.1f%%)" % (n_bi, pct(n_bi)),
         "Niet ingedeeld: %d (%.1f%%)" % (n_ni, pct(n_ni)), "", "Per groep", "-" * 60]
    for g, n in sorted(gt.items(), key=lambda kv: -kv[1]):
        L.append("%6d  %5.1f%%  %s" % (n, pct(n), g))
    L += ["", "Per tendersoort (aantal | hoog/middel/laag)", "-" * 60]
    for i, n_, g in sorted(soorten, key=lambda x: (-tel.get(x[0], 0), x[0])):
        L.append("%6d  %-30s %s | %d/%d/%d" % (tel.get(i, 0), i, n_, *[tel.get((i, z), 0) for z in ZEK]))
    L += ["", "Niet ingedeeld: top-25 CPV-klassen (4 cijfers)", "-" * 60]
    for c, n in cpvcode.most_common(25):
        L.append("%6d  %s" % (n, c))
    L += ["", "Buiten indeling per CPV-hoofdgroep", "-" * 60]
    for c, n in cpvbi.most_common():
        L.append("%6d  %-8s %s" % (n, c, DIVISIES.get(c, "")))
    L += ["", "Looptijd: %.1f s" % (time.time() - t0)]
    open(os.path.join(HIER, "samenvatting.txt"), "w", encoding="utf-8").write("\n".join(L) + "\n")
    print("\n".join(L[:8]))
    print("Uitvoer:", uit, "| %.1f s" % (time.time() - t0))


if __name__ == "__main__":
    main()
