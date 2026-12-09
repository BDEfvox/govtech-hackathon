"""Bouwt het Excel-overzicht uit de JSON-bestanden in de onderzoeksmap.
Gebruik: python3 -I bouw_excel.py <onderzoeksmap> <uitvoer.xlsx>"""
import json, sys, os
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import CellIsRule

src, out = sys.argv[1], sys.argv[2]
def load(n):
    p = os.path.join(src, n)
    return json.load(open(p, encoding="utf-8")) if os.path.exists(p) else []

HDR = PatternFill("solid", fgColor="154273")
HFONT = Font(bold=True, color="FFFFFF")
THIN = Side(style="thin", color="BFBFBF")
WRAP = Alignment(wrap_text=True, vertical="top")
SEALFILL = {"0": "E2EFDA", "1": "C6E0B4", "2": "FFF2CC", "3": "F8CBAD", "4": "E06666"}
BIVFILL = {"Laag": "E2EFDA", "Midden": "FFF2CC", "Hoog": "F8CBAD", "Zeer hoog": "E06666"}

wb = Workbook(); wb.remove(wb.active)

def sheet(title, cols, rows, widths=None, first=False):
    ws = wb.active if first else wb.create_sheet()
    ws.title = title
    ws.append([c[1] for c in cols])
    for r in rows:
        ws.append([str(r.get(c[0], "")) if r.get(c[0], "") is not None else "" for c in cols])
    for i, c in enumerate(cols, 1):
        cell = ws.cell(1, i); cell.fill = HDR; cell.font = HFONT; cell.alignment = WRAP
        ws.column_dimensions[get_column_letter(i)].width = (widths or {}).get(c[0], c[2] if len(c) > 2 else 25)
    for row in ws.iter_rows(min_row=2):
        for cell in row:
            cell.alignment = WRAP; cell.border = Border(top=THIN, bottom=THIN, left=THIN, right=THIN)
    ws.freeze_panes = "C2"
    ws.auto_filter.ref = ws.dimensions
    return ws

# 1. Catalogus datasoorten
cat_cols = [
    ("nr", "Nr", 6), ("datasoort", "Datasoort", 30), ("domein", "Domein", 11), ("sector", "Sector", 16),
    ("voorbeeld_kolomkoppen", "Voorbeeld kolomkoppen", 30), ("type_gegeven", "Type gegeven", 22),
    ("wettelijke_grondslag", "Wettelijke grondslag (wet + artikel)", 38), ("wet_link", "Wetlink", 30),
    ("B", "B", 8), ("I", "I", 8), ("V", "V", 9), ("biv_toelichting", "BIV-toelichting", 40),
    ("bio_bbn", "BIO2 BBN", 10), ("rubricering_vir_bi", "Rubricering (VIRBI)", 14),
    ("cloud_beleid", "Cloudbeleid", 40), ("seal_voorstel", "SEAL-voorstel", 9),
    ("seal_redenering", "SEAL-redenering", 45),
    ("seal_oud", "SEAL oud (v1)", 9), ("seal_verhoging_reden", "Reden verhoging (assume breach)", 50),
    ("koppelsleutels", "Koppelsleutels", 22), ("dpia_verplicht", "DPIA verplicht?", 22),
    ("bewaartermijn", "Bewaartermijn", 22), ("jurisprudentie_handhaving", "Jurisprudentie / handhaving", 40),
    ("aanbesteding_voorbeeld", "Aanbestedingsvoorbeeld", 30), ("status", "Status (gevonden/afgeleid)", 12),
    ("bron_urls", "Bron-URL's", 45), ("opmerkingen", "Opmerkingen", 40),
]
rows = []
for r in load("gemeenten.json") + load("rijk.json"):
    rows.append(r)
# ontdubbelen op datasoort (Beide-rijen kunnen dubbel voorkomen)
seen, cat = set(), []
for r in rows:
    k = r["datasoort"].strip().lower()
    if k in seen:
        continue
    seen.add(k); cat.append(r)
cat.sort(key=lambda r: ({"Gemeente": 0, "Beide": 1, "Rijk": 2}.get(r.get("domein"), 3), r.get("sector", ""), r["datasoort"]))
for i, r in enumerate(cat, 1):
    r["nr"] = i
    r["seal_voorstel"] = str(r.get("seal_voorstel", "")).replace("SEAL-", "")
    if isinstance(r.get("koppelsleutels"), list): r["koppelsleutels"] = ", ".join(r["koppelsleutels"])
ws = sheet("Catalogus datasoorten", cat_cols, cat)
letters = {c[0]: get_column_letter(i) for i, c in enumerate(cat_cols, 1)}
n = len(cat) + 1
for key in ("B", "I", "V"):
    rng = f"{letters[key]}2:{letters[key]}{n}"
    for val, col in BIVFILL.items():
        ws.conditional_formatting.add(rng, CellIsRule(operator="equal", formula=[f'"{val}"'], fill=PatternFill("solid", fgColor=col)))
rng = f"{letters['seal_voorstel']}2:{letters['seal_voorstel']}{n}"
for val, col in SEALFILL.items():
    ws.conditional_formatting.add(rng, CellIsRule(operator="equal", formula=[f'"{val}"'], fill=PatternFill("solid", fgColor=col)))
dv = DataValidation(type="list", formula1='"0,1,2,3,4"', allow_blank=True); ws.add_data_validation(dv); dv.add(rng)

# 1b. Alle variabelen
var = load("variabelen.json")
for i, r in enumerate(var, 1): r["nr"] = i
wsv = sheet("Alle variabelen", [("nr","Nr",7),("variabele","Variabele",28),("entiteit","Entiteit",22),("bron","Bron",24),
    ("omschrijving","Omschrijving",40),("datasoort","Gekoppelde datasoort",28),("type_gegeven","Type gegeven (gok)",24),
    ("seal_gok","SEAL-gok",9),("redenering","Redenering",60),("herkomst","Herkomst",34),("bron_url","Bron-URL",40)], var)
for val, col in SEALFILL.items():
    wsv.conditional_formatting.add(f"H2:H{len(var)+1}", CellIsRule(operator="equal", formula=[f'"{val}"'], fill=PatternFill("solid", fgColor=col)))

# 2. Kaders
sheet("Normenkaders", [("kader", "Kader", 32), ("type", "Type", 14), ("artikel_onderdeel", "Artikel/onderdeel", 22),
    ("wat_het_eist", "Wat het eist", 50), ("relevantie_voor_strengheid", "Relevantie voor strengheid", 50),
    ("geldt_voor", "Geldt voor", 11), ("status_datum", "Versie / datum", 20), ("status", "Status", 12), ("bron_url", "Bron-URL", 45)],
    load("kaders.json"))

# 3. SEAL
sheet("SEAL en SOV-doelen", [("niveau", "Niveau / doel", 12), ("officiele_omschrijving", "Officiële omschrijving", 70),
    ("praktische_betekenis_voor_inkoop", "Betekenis voor inkoop (afgeleid)", 55), ("status", "Status", 20), ("bron_url", "Bron-URL", 45)],
    load("seal_definities.json"))

# 4. Jurisprudentie
sheet("Jurisprudentie en aanbesteding", [("titel", "Titel", 32), ("soort", "Soort", 18), ("datum", "Datum", 12),
    ("kenmerk", "Kenmerk / ECLI", 24), ("instantie", "Instantie", 18), ("kern", "Kern", 50),
    ("les_voor_strengheid", "Les voor strengheid", 50), ("raakt_datasoorten", "Raakt datasoorten", 28),
    ("seal_relevantie", "SEAL-relevantie (afgeleid)", 40), ("status", "Status", 12), ("bron_url", "Bron-URL", 45)],
    load("jurisprudentie.json"))


# 4b. Afhankelijkheid VS en markt
sheet("Afhankelijkheid VS", [("onderwerp", "Onderwerp", 34), ("bewering", "Bewering", 60), ("bron", "Bron", 40), ("bron_url", "Bron-URL", 45),
    ("datum", "Datum", 12), ("status", "Status (gevonden/afgeleid)", 14), ("criterium_voorstel", "Voorgesteld criterium of eis", 60)],
    load("afhankelijkheid.json"))
sheet("Markt en instrumenten", [("onderwerp", "Onderwerp", 34), ("bewering", "Bewering", 60), ("bron", "Bron", 40), ("bron_url", "Bron-URL", 45),
    ("datum", "Datum", 12), ("status", "Status (gevonden/afgeleid)", 14), ("criterium_voorstel", "Voorgesteld criterium of eis", 60)],
    load("markt.json"))

# 5. Extra onderzoek
ex = load("extra.json")
if ex:
    sheet("Cloudbeleid 2026 en VNG", [("bron", "Bron", 28), ("onderdeel", "Onderdeel", 20), ("datasoort_of_categorie", "Datasoort / categorie", 28),
        ("regel", "Regel (citaat)", 60), ("status", "Status", 12), ("bron_url", "Bron-URL", 45)], ex)
wl = load("wetlinks_check.json")
if wl:
    sheet("Controle wetlinks", [("wet", "Wet", 30), ("link_in_data", "Link in data", 40), ("juiste_link", "Juiste link", 40),
        ("bwbr_klopt", "BWBR klopt?", 10), ("artikel_check", "Artikelcontrole", 50), ("bron_url", "Bron-URL", 40)], wl)

# 6. Aanbevelingen en leeswijzer (vooraan)
lw = wb.create_sheet("Leeswijzer", 0)
for line in json.load(open(os.path.join(src, "leeswijzer.json"), encoding="utf-8")):
    lw.append(line if isinstance(line, list) else [line])
lw.column_dimensions["A"].width = 30; lw.column_dimensions["B"].width = 110; lw.column_dimensions["C"].width = 30
for row in lw.iter_rows():
    for c in row: c.alignment = WRAP
for row in lw.iter_rows():
    if row[0].value and str(row[0].value).isupper():
        row[0].font = Font(bold=True, size=12, color="154273")
lw["A1"].font = Font(bold=True, size=14, color="154273")
wb.save(out)
print("rijen catalogus", len(cat), "->", out)
