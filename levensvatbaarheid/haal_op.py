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

# Vaste tabel: woord in de locatie -> ISO-landcode. Uitbreiden = bewuste keuze.
LANDEN = {
    "netherlands": "NL", "nederland": "NL", "amsterdam": "NL", "rotterdam": "NL", "utrecht": "NL",
    "the hague": "NL", "den haag": "NL", "eindhoven": "NL", "groningen": "NL", "delft": "NL",
    "germany": "DE", "deutschland": "DE", "berlin": "DE", "munich": "DE", "münchen": "DE", "hamburg": "DE",
    "france": "FR", "paris": "FR", "lyon": "FR", "belgium": "BE", "belgië": "BE", "brussels": "BE",
    "brussel": "BE", "antwerp": "BE", "gent": "BE", "ghent": "BE", "luxembourg": "LU",
    "austria": "AT", "vienna": "AT", "wien": "AT", "switzerland": "CH", "zurich": "CH", "zürich": "CH",
    "spain": "ES", "madrid": "ES", "barcelona": "ES", "italy": "IT", "rome": "IT", "milan": "IT",
    "portugal": "PT", "lisbon": "PT", "ireland": "IE", "dublin": "IE", "denmark": "DK",
    "copenhagen": "DK", "sweden": "SE", "stockholm": "SE", "norway": "NO", "oslo": "NO",
    "finland": "FI", "helsinki": "FI", "poland": "PL", "warsaw": "PL", "czech": "CZ", "prague": "CZ",
    "estonia": "EE", "tallinn": "EE", "greece": "GR", "athens": "GR", "hungary": "HU", "budapest": "HU",
    "romania": "RO", "bulgaria": "BG", "croatia": "HR", "slovenia": "SI", "slovakia": "SK",
    "latvia": "LV", "lithuania": "LT", "iceland": "IS", "united kingdom": "GB", "london": "GB",
    "uk": "GB", "england": "GB", "usa": "US", "united states": "US", "san francisco": "US",
    "new york": "US", "seattle": "US", "california": "US", "canada": "CA", "toronto": "CA",
    "china": "CN", "beijing": "CN", "shanghai": "CN", "india": "IN", "bangalore": "IN",
    "bengaluru": "IN", "japan": "JP", "tokyo": "JP", "brazil": "BR", "australia": "AU",
    "russia": "RU", "moscow": "RU", "ukraine": "UA", "kyiv": "UA", "israel": "IL",
}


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
