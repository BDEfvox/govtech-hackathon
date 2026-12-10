#!/usr/bin/env python3
"""Haalt een momentopname op uit de openbare GitHub-API voor beoordeel.py.

Leest alleen openbare gegevens: licentie, laatste release, commits van de
laatste 12 maanden en per bijdrager het openbare profielveld 'company' en
'location'. Een locatie wordt alleen omgezet naar een land als die letterlijk
in de vaste tabel hieronder staat; anders blijft het land leeg (onbekend).

Gebruik:  python3 haal_op.py eigenaar/repo > voorbeelden/repo.json
Optioneel: GITHUB_TOKEN in de omgeving voor een hogere limiet.
Persoonsgegevens: het bestand bevat GitHub-loginnamen; deel het niet verder
dan nodig en bewaar alleen wat voor de toets nodig is.
"""
import json
import os
import re
import sys
import urllib.error
import urllib.request
from datetime import date, timedelta

API = "https://api.github.com"
MAX_PAGINAS = 10  # hooguit 1000 commits; genoeg voor een indicatie

# Vaste tabel: ISO-landcode -> woorden in de locatie. Uitbreiden = bewuste keuze.
PER_LAND = {
    "NL": "netherlands, nederland, amsterdam, rotterdam, utrecht, the hague, den haag, eindhoven, groningen, delft",
    "DE": "germany, deutschland, berlin, munich, münchen, hamburg",
    "FR": "france, paris, lyon", "BE": "belgium, belgië, brussels, brussel, antwerp, gent, ghent", "LU": "luxembourg",
    "AT": "austria, vienna, wien", "CH": "switzerland, zurich, zürich", "ES": "spain, madrid, barcelona",
    "IT": "italy, rome, milan", "PT": "portugal, lisbon", "IE": "ireland, dublin", "DK": "denmark, copenhagen",
    "SE": "sweden, stockholm", "NO": "norway, oslo", "FI": "finland, helsinki", "PL": "poland, warsaw",
    "CZ": "czech, prague", "EE": "estonia, tallinn", "GR": "greece, athens", "HU": "hungary, budapest",
    "RO": "romania", "BG": "bulgaria", "HR": "croatia", "SI": "slovenia", "SK": "slovakia", "LV": "latvia",
    "LT": "lithuania", "IS": "iceland", "GB": "united kingdom, london, uk, england",
    "US": "usa, united states, san francisco, new york, seattle, california", "CA": "canada, toronto",
    "CN": "china, beijing, shanghai", "IN": "india, bangalore, bengaluru", "JP": "japan, tokyo", "BR": "brazil",
    "AU": "australia", "RU": "russia, moscow", "UA": "ukraine, kyiv", "IL": "israel",
}
LANDEN = {woord: code for code, woorden in PER_LAND.items() for woord in woorden.split(", ")}


def land_uit_locatie(locatie):
    if not locatie:
        return None
    tekst = locatie.lower()
    gevonden = {code for woord, code in LANDEN.items()
                if re.search(r"(?<![a-zà-ÿ])" + re.escape(woord) + r"(?![a-zà-ÿ])", tekst)}
    return gevonden.pop() if len(gevonden) == 1 else None  # tegenstrijdig = onbekend


def organisatie_uit_company(company):
    if not company:
        return None
    naam = company.strip().lstrip("@").strip().lower()
    naam = re.sub(r"[,.]?\s*(b\.?v\.?|n\.?v\.?|gmbh|inc\.?|ltd\.?|llc|sas|ab)$", "", naam).strip()
    return naam or None


def _get(pad):
    req = urllib.request.Request(API + pad, headers={"Accept": "application/vnd.github+json",
                                                     "User-Agent": "levensvatbaarheid-toets"})
    if os.environ.get("GITHUB_TOKEN"):
        req.add_header("Authorization", "Bearer " + os.environ["GITHUB_TOKEN"])
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        if e.code == 404:
            return None
        raise


def _spdx(meta):
    code = (meta.get("license") or {}).get("spdx_id")
    return None if code in (None, "", "NOASSERTION") else code  # GitHub herkent hem niet = onbekend


def haal_op(repo, peil=None):
    peil = peil or date.today()
    meta = _get(f"/repos/{repo}") or {}
    rel = _get(f"/repos/{repo}/releases/latest")
    since = (peil - timedelta(days=366)).isoformat()
    commits = []
    for p in range(1, MAX_PAGINAS + 1):
        blad = _get(f"/repos/{repo}/commits?since={since}T00:00:00Z&per_page=100&page={p}") or []
        for c in blad:
            login = (c.get("author") or {}).get("login")
            if login and not login.endswith("[bot]"):
                commits.append({"auteur": login, "datum": c["commit"]["author"]["date"][:10]})
        if len(blad) < 100:
            break
    bijdragers = {}
    for login in sorted({c["auteur"] for c in commits}):
        u = _get(f"/users/{login}") or {}
        bijdragers[login] = {"organisatie": organisatie_uit_company(u.get("company")),
                             "land": land_uit_locatie(u.get("location"))}
    return {"project": repo, "bron": f"GitHub-API, opgehaald {peil.isoformat()}",
            "peildatum": peil.isoformat(),
            "licentie": _spdx(meta),
            "laatste_release": (rel or {}).get("published_at", "")[:10] or None,
            "bijdragers": bijdragers, "commits": commits}


if __name__ == "__main__":
    if len(sys.argv) != 2 or "/" not in sys.argv[1]:
        print(__doc__)
        sys.exit(2)
    print(json.dumps(haal_op(sys.argv[1]), ensure_ascii=False, indent=1))
