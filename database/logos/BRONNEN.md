# Logo's per organisatie

Opgehaald 10 december 2026. Alleen voor de demo: gebruik van een logo vraagt altijd toestemming van de organisatie zelf.

| Organisatie | Bestand | Bron | Gebruik |
|---|---|---|---|
| Den Haag | den-haag.svg / den-haag.png | [npm @gemeente-denhaag/header-logo 5.1.3 (HeaderLogo, het logo in de kop van denhaag.nl)](https://www.npmjs.com/package/@gemeente-denhaag/header-logo) | Logo alleen met toestemming van de gemeente (huisstijl@denhaag.nl). |
| Amsterdam | amsterdam.svg / amsterdam.png | [npm @amsterdam/design-system-assets 2.7.0, logo/amsterdam-logo.svg (zelfde als kop amsterdam.nl)](https://www.npmjs.com/package/@amsterdam/design-system-assets) | LICENSE.md van het pakket: eigendom van de gemeente Amsterdam, open licentie geldt niet. |
| Rotterdam | rotterdam.svg / rotterdam.png | [rotterdam.nl, kop van de website](https://www.rotterdam.nl/images/logo-base.svg) | Gebruik volgens Onze Stijl Rotterdam; toestemming nodig. |
| Purmerend | purmerend.svg / purmerend.png | [purmerend.nl, kop van de website](https://purmerend.nl/profiles/custom/pursubsite/themes/custom/pursubsite_theme/images/logo.svg) | Toestemming van de gemeente nodig. |
| Rijksoverheid | rijksoverheid.svg / rijksoverheid.png | [rijksoverheid.nl, kop van de website (lint met beeldmerk)](https://www.rijksoverheid.nl/themes/rijksoverheid/header-logo.svg) | Beeldmerk Rijksoverheid: alleen voor het Rijk zelf. |

De .png is uit de .svg gemaakt (Chromium, transparante achtergrond, bijgesneden). Rijksoverheid is alleen het lint; de naam van het ministerie staat ernaast in de kop.

`python3 database/logos/maak_logos_js.py` zet de logo's in `sites/demo/js/logos.js` (scherm, print en Word van de demo). `contracten/conceptovereenkomst/maak.py` gebruikt de .png op het voorblad en in de kop.
