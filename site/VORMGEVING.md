# Vormgeving: nieuwe schermen bouwen
De wizard volgt de vormgeving van rijksoverheid.nl. `stijl.css` heeft de ontwerpwaarden, de basis en de paginaschil; `stijl-formulier.css` knoppen, velden, keuzes en de zoeklijst.
`stijl-inhoud.css` heeft meldingen, tabellen, labels, kaarten, overzicht, uitklappers, eisen, Kantoor, downloads en document; `stijl-paneel.css` het paneel Ons systeem, onboarding en archief.
`ambtenaar.html` met `eenvoudig.css` valt hier buiten.

## Vaste regels
- Gebruik ontwerpwaarden (`var(--...)`). Voeg geen losse kleuren of maten toe.
- Geef nieuwe onderdelen geen ronde hoeken en geen schaduwen. De bestaande uitzonderingen (zoals de hoek van de blauwe balk en keuzerondjes) blijven.
- Zet nieuwe opmaak in het stylesheet waar het onderdeel thuishoort. `stijl-extra.css` bestaat niet meer.
- Draai na een wijziging `python3 site/bouw.py`, zodat `dist/index.html` bij is.

## Ontwerpwaarden (`:root` in `stijl.css`)
| Waarvoor | Namen |
| --- | --- |
| Tekst, zachte tekst, koppen | `--tekst`, `--tekst-zacht`, `--koppen` |
| Link op wit | `--link`, `--link-hover` |
| Link op grijs, getint vlak of in een tabel | `--link-alt`, `--link-alt-hover` |
| Knop | `--knop`, `--knop-hover`, `--knop-tekst` |
| Vlak, tabelkop, lijn, veldrand | `--vlak`, `--vlak-donker`, `--lijn`, `--rand-invoer` |
| Tinten voor meldingen | `--tint-info`, `--tint-waarschuwing`, `--tint-bevestiging`, `--tint-fout` |
| SEAL-niveaus | `--seal0` t/m `--seal4`, `--uitzoeken`, `--uitzoeken-accent`, `--uitzoeken-bg` |
| Witruimte, klein naar groot | `--ruimte-xs`, `--ruimte-s`, `--ruimte-m`, `--ruimte-l`, `--ruimte-xl`, `--ruimte-xxl`, `--rij-afstand` |
| Kolombreedte | `--breedte-smal` (768px), `--breedte-breed` (1168px) |
| Knophoogte | `--knop-groot` (56px), `--knop-middel` (48px), `--knop-klein` (40px) |
| Veld en vakje | `--invoer-hoogte` (48px), `--invoer-vulling` (16px), `--vakje` (24px) |
| Focus | `--focus` |

Gebruik lettergrootte en regelhoogte als paar:

| Waarvoor | Paar |
| --- | --- |
| Paginatitel, kop, subkop | `--fs-titel`/`--lh-titel`, `--fs-kop`/`--lh-kop`, `--fs-subkop`/`--lh-subkop` |
| Inleiding, meldingkop | `--fs-intro`/`--lh-intro`, `--fs-meldingkop`/`--lh-meldingkop` |
| Lopende tekst | `--fs-tekst`/`--lh-tekst` |
| Labels, knoppen, invoer | `--fs-tekst`/`--lh-label` |
| Klein, bijschrift en tabel | `--fs-klein`/`--lh-klein`, `--fs-bijschrift`/`--lh-bijschrift` |

## Bouwstenen
Haal tekst uit gegevens altijd door `esc()`. Een scherm staat in een `<form>`: geef eigen knoppen `type="button"`.

**Koppen en tekst.** De paginatitel (`h1.titel`) staat al in de schil en komt uit `titel` van het scherm. Begin in het scherm bij `h2`.
```html
<h2 class="tussenkop">Uw sjablonen</h2>
<p class="inleiding">Uw bestand blijft op uw computer.</p>
<p class="toelichting">3 gegevens in deze groep.</p>
```
**Knoppen.** Hoofdknop `knop--primair`, gewone knop `knop--secundair`, linkknop `knop--link`, kleine maat erbij met `knop--klein`.
Volgende en Vorige onder het scherm maakt `app.js`; stuur ze met `volgendeTekst` en `geenVolgende`.
```html
<div class="knoppenrij">
  <button type="button" class="knop knop--primair">Lever in</button>
  <button type="button" class="knop knop--secundair">Document aftekenen</button>
</div>
<button type="button" class="knop knop--link knop--klein">Alles wissen</button>
```
**Veld en keuzelijst.** Koppel de uitleg met `aria-describedby`. Een kort veld krijgt `invoer--kort`.
```html
<div class="veld">
  <label class="veld__label" for="aantal">Aantal</label>
  <p class="toelichting" id="aantal-uitleg">Een schatting is genoeg.</p>
  <input class="invoer invoer--kort" type="number" id="aantal" aria-describedby="aantal-uitleg">
</div>
<div class="veld">
  <label class="veld__label" for="zelf-scope">Scope</label>
  <select class="keuze" id="zelf-scope"><option value="">Kies</option></select>
</div>
```
`veld__hint` is een kleine hint bij een veld (zie de onboarding).

**Foutmelding bij een veld.** `app.js` maakt deze bij validatie, samen met de samenvatting `foutsamenvatting` bovenaan. Geef het veld een `id` en zet het in `.veld` of een `fieldset`.
```html
<div class="veld veld--fout">
  <!-- label en veld; het veld krijgt aria-invalid="true" en aria-describedby="fout-..." -->
  <p class="veld__fout" id="fout-...">Tekst van de fout</p>
</div>
```
**Vinkjes en keuzerondjes.** Beide gebruiken `label.vinkje`.
```html
<fieldset class="keuzegroep"><legend class="keuzegroep__legenda">Hoe wilt u het niveau bepalen?</legend>
  <label class="vinkje"><input type="radio" name="ingang"><span>Ik weet het niveau of profiel al</span></label>
  <label class="vinkje"><input type="radio" name="ingang"><span>Ik lever gegevens aan</span></label>
</fieldset>
```
**Melding.** Vier soorten: `melding--info`, `melding--waarschuwing`, `melding--succes`, `melding--fout`. De titel mag weg. Een fout krijgt `role="alert"`.
```html
<div class="melding melding--info"><p class="melding__titel">Ronde 2</p><p>Alleen de open punten staan hieronder.</p></div>
```
**Tabel.** Altijd in `tabelwrap`. Varianten: `tabel--compact`, `tabel--rustig` (lijst met dunne lijnen).
```html
<div class="tabelwrap"><table class="tabel tabel--compact">
  <thead><tr><th scope="col">Tender</th><th scope="col">Datum</th></tr></thead>
  <tbody><!-- rijen --></tbody>
</table></div>
```
**Label.** Niveau: `label--seal0` t/m `label--seal4` en `label--uitzoeken`. Status: `label--neutraal`. Zet de betekenis altijd in de tekst.
```html
<span class="label label--seal3">SEAL-3</span> <span class="label label--neutraal">Voorstel</span>
```
**Kaart.** Een rand per niveau met `kaart--seal3`, `kaart--uitzoeken` of `kaart--buiten`. Zet meer kaarten in `kaartenrij`; `kaartenrij--een` houdt ze onder elkaar.
```html
<div class="kaartenrij kaartenrij--een">
  <div class="kaart kaart--buiten">
    <div class="kaart__kop"><h3 class="kaart__titel">Niet uitbesteed</h3></div>
    <div class="kaart__inhoud"><p>Uw organisatie bewaart dit gegeven zelf.</p></div>
  </div>
</div>
```
Onderaan kan een `div.kaart__voet`.

**Overzichtslijst.** Zeg in de verborgen tekst wát er gewijzigd wordt.
```html
<dl class="overzicht">
  <div class="overzicht__rij"><dt>Scope</dt><dd>SaaS</dd>
    <a href="#" class="overzicht__wijzig">Wijzig<span class="verborgen"> scope</span></a></div>
</dl>
```
**Uitklapper.**
```html
<details class="uitklap"><summary>Invulregels</summary><ol class="lijst"><li>...</li></ol></details>
```
**Lijst met toelichting onder een vette titel.** Voor regels die met een vinkje beginnen is er `lijst--vinkjes` (zonder opsommingstekens). Houd de `<br>`: daardoor krijgt de toelichting een eigen regel.
```html
<ul class="lijst">
  <li><strong>Titel van de eis</strong> <span class="label label--neutraal">Toegevoegd</span><br><span class="toelichting">Tekst van de eis.</span></li>
</ul>
```
## Breedte
Tekst blijft in de smalle kolom. Wil een scherm brede onderdelen tonen, zet dan `inhoudBreed: true` in het schermobject. `app.js` geeft `main` dan de klasse `inhoud--breed`.

- Op een breed scherm lopen dan door: een direct kind van het scherm met `tabelwrap`, `kaartenrij`, `document` of `kolomvoorbeeld`, of een losse `table`.
- Een omhullend element dat zo'n onderdeel (behalve een losse `table`) bevat, wordt in zijn geheel breed, ook de tekst erin. Zet tekst er dus naast, niet erin.
- Een `tabel--rustig` in zijn `tabelwrap` blijft smal.

## Toegankelijkheid
1. **Contrast.** Gebruik op een grijs of getint vlak `--link-alt`. In bestaande vlakken (zoals `kaart` en `melding`) gaat dat vanzelf. Voeg een nieuw vlak toe aan de `:is(...)`-regel in `stijl-formulier.css`, en voor uitklappers aan de regel in `stijl-inhoud.css`.
2. **Focus.** Haal de zichtbare focus niet weg bij bedieningselementen. Eigen regel: `outline: var(--focus); outline-offset: 3px`. Op de blauwe balk en voet is de rand wit.
3. **Niet alleen kleur.** Zet bij elke toestand ook tekst, een teken of een andere vorm.
4. **Aanraakdoelen.** Gebruik de knop-, veld- en vinkjesklassen; die regelen hoogte en klikvlak. Maak eigen doelen niet kleiner dan `--knop-klein`.
5. **Meegroeiende tekst.** Gebruik `--fs-*` met `--lh-*`, `min-height` in plaats van een vaste hoogte, en laat tekst afbreken.
6. **Verbergen.** Gebruik `[hidden]`. Tekst alleen voor schermlezers krijgt `verborgen`.

## Controleren
Vanuit de hoofdmap van de repository:
```sh
python3 site/bouw.py
(cd site && for t in tests/test_*.js; do node "$t" || echo "MISLUKT: $t"; done)
(cd systeem && node scripts/doorklik-site.mjs --breedte 1280,390 --uit <map>)
```
- `test_documentinvoer.js` heeft eerst testbestanden nodig: `python3 site/tests/documentinvoer/maak_fixtures.py`.
- `test_sjabloon.js` schrijft in `site/tests/uitvoer/`. Kijk in `git status` of je die wijziging wilt houden.
- De doorkliktest heeft Chrome nodig en start zelf een lokale server.

## Bewust niet overgenomen
- Het Rijkslogo en het lettertype RijksSans zijn van de Rijksoverheid. De site gebruikt een eigen beeldmerk en Source Sans 3.
- De grijze proefmelding (`proefbanner`) bovenaan blijft op elk scherm staan, omdat de pagina op een overheidssite lijkt.
