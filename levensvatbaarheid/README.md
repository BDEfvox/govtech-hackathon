# Levensvatbaarheid van een open-source-alternatief (bonus C1)

Een kleine, deterministische toets: is een open-source-alternatief betrouwbaar en levensvatbaar genoeg om op te bouwen? De toets kijkt alleen naar openbare gegevens: wie er actief bijdraagt, hoe dat werk over organisaties en landen is verdeeld, en hoe de activiteit zich in de tijd ontwikkelt.

**Geen taalmodel beslist.** Negen vaste regels in [`regels.json`](regels.json) geven per regel *voldoet*, *voldoet niet* of *onbekend*, met de reden erbij. Ontbreken gegevens, dan zegt de toets *onbekend* en gokt hij niet. De uitkomst is indicatief; de inkoper beslist.

## Regels

| Regel | Wat | Drempel | Soort |
|---|---|---|---|
| LV-1 | actieve bijdragers in 12 maanden | ≥ 5 | hard |
| LV-2 | aandeel grootste bijdrager | ≤ 50% | zacht |
| LV-3 | aantal organisaties | ≥ 3 | zacht |
| LV-4 | aandeel grootste organisatie | ≤ 60% | zacht |
| LV-5 | aandeel werk uit EU/EER (SOV-6, SEAL-3) | ≥ 50% | zacht |
| LV-6 | maanden met activiteit (van 12) | ≥ 9 | zacht |
| LV-7 | laatste 6 maanden t.o.v. de 6 daarvoor | ≥ 0,5 | zacht |
| LV-8 | maanden sinds laatste release | ≤ 12 | zacht |
| LV-9 | OSI-goedgekeurde licentie | ja | hard |

Eindoordeel: een harde regel faalt → **niet levensvatbaar**; een zachte regel faalt of twee of meer regels onbekend → **nader onderzoek**; anders **levensvatbaar**.

De drempels zijn aannames van het team, geen norm. Het EU Cloud Sovereignty Framework vraagt bij SOV-6 (SEAL-3) om "predominance of European contributors" zonder getal; "meer dan de helft van het werk" is onze lezing. Organisatie en land komen uit het openbare GitHub-profiel (`company`, `location`). Een locatie telt alleen als die in een vaste tabel staat ([`haal_op.py`](haal_op.py)); is minder dan de helft van het werk toe te wijzen, dan zijn LV-3 tot en met LV-5 onbekend.

## Gebruik

```bash
python3 haal_op.py eigenaar/repo > voorbeelden/repo.json   # openbare GitHub-API, optioneel GITHUB_TOKEN
python3 beoordeel.py voorbeelden/repo.json                 # Markdown-rapport
python3 beoordeel.py voorbeelden/repo.json --json          # JSON voor de site
python3 -m unittest discover -s tests                      # 12 tests
```

Alleen Python 3 (standaardbibliotheek). De drie bestanden in `voorbeelden/` zijn **verzonnen** (gemaakt met `maak_voorbeelden.py`) en laten de drie uitkomsten zien; het zijn geen metingen van echte projecten.

## Grenzen

- Commits zijn een ruwe maat voor werk; reviews, documentatie en beheer tellen niet mee.
- Profielvelden zijn zelf ingevuld en kunnen verouderd zijn.
- Alleen GitHub; projecten op GitLab of Codeberg vragen een eigen ophaalscript (zelfde snapshotformaat).
- Het bestand van `haal_op.py` bevat loginnamen van GitHub. Bewaar het niet langer dan nodig.

## Bron en gegenereerd

- **Bronbestanden:** `regels.json`, `beoordeel.py`, `haal_op.py`, `maak_voorbeelden.py` en `tests/test_levensvatbaarheid.py`.
- **Gegenereerde bestanden:** de drie voorbeeldbestanden in `voorbeelden/` (via `python3 levensvatbaarheid/maak_voorbeelden.py`) en de bijbehorende sectie in `sites/wizard/js/bijlagen-data.js` (via `node sites/wizard/tools/maak_bijlagen.mjs` of `python3 bouw.py`).

Code onder de MIT-licentie in de hoofdmap ([../LICENSE](../LICENSE)); regels en tekst onder CC BY 4.0 ([../LICENSE-docs](../LICENSE-docs)).
