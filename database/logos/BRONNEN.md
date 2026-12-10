# Logo's per organisatie

Opgehaald 10 december 2026. Alleen voor de demo: gebruik van een logo vraagt altijd toestemming van de organisatie zelf.

| Organisatie | Bestand | Bron | Gebruik |
|---|---|---|---|
| Den Haag | den-haag.svg / den-haag.png | De SVG-paden komen overeen met HeaderLogo uit [@gemeente-denhaag/header-logo 3.1.3](https://registry.npmjs.org/@gemeente-denhaag%2Fheader-logo/3.1.3). | Logo alleen met toestemming van de gemeente. |
| Amsterdam | amsterdam.svg / amsterdam.png | `logo/amsterdam-logo.svg` uit [@amsterdam/design-system-assets 2.7.0](https://registry.npmjs.org/@amsterdam%2Fdesign-system-assets/2.7.0). | LICENSE.md van het pakket: eigendom van de gemeente Amsterdam, open licentie geldt niet. |
| Rotterdam | rotterdam.svg / rotterdam.png | [rotterdam.nl, kop van de website](https://www.rotterdam.nl/images/logo-base.svg) | Gebruik volgens Onze Stijl Rotterdam; toestemming nodig. |
| Purmerend | purmerend.svg / purmerend.png | [purmerend.nl, kop van de website](https://purmerend.nl/profiles/custom/pursubsite/themes/custom/pursubsite_theme/images/logo.svg) | Toestemming van de gemeente nodig. |
| Rijksoverheid | rijksoverheid.svg / rijksoverheid.png | [rijksoverheid.nl, kop van de website (lint met beeldmerk)](https://www.rijksoverheid.nl/themes/rijksoverheid/header-logo.svg) | Beeldmerk Rijksoverheid: alleen voor het Rijk zelf. |

De .png is uit de .svg gemaakt (Chromium, transparante achtergrond, bijgesneden). Rijksoverheid is alleen het lint; de naam van het ministerie staat ernaast in de kop.

Draai `python3 database/logos/maak_logos_js.py` vanuit de hoofdmap met Pillow geïnstalleerd. Het script zet de logo's in [sites/demo/js/logos.js](../../sites/demo/js/logos.js). De demo gebruikt SVG op het scherm en bij afdrukken, en PNG voor Word. [De conceptovereenkomstgenerator](../../contracten/conceptovereenkomst/README.md) gebruikt de PNG op het voorblad.
