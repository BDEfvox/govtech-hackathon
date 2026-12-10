# Werkbank: de wachtrij van het Kantoor

**Het idee.** Eén wachtrij met vaste toetsen. Per zaak eerst het waarom, dan het verschil per zin, dan het spoor.
Een toets (G, A, T, V) opent alleen het besluitvak; vastleggen vraagt een reden en de kern weigert zonder.
Het vak toont vooraf wat het besluit verandert (het scherm voert het op proef uit in de kern) en biedt alleen aan wat de kern bij die zaak aanneemt.

**De rol.** Tab *Wachtrij*: de jurist van het Kantoor. Tab *Dossiers*: de jurist van de organisatie, die ziet wat het
Kantoor besloot, het dossier definitief maakt en het Word-bestand downloadt. Niet voor de ambtenaar.

**Gegevens.** Zaken en dossiers komen uit de gedeelde opslag (`../gedeeld/opslag.js`): wat een ambtenaar in een ander
scherm of tabblad instuurt, verschijnt vanzelf, en het besluit komt in het dossier terug.
Voor een demo: *Laad zes voorbeeldzaken* of *Gebruik het voorbeeld-Kantoor* (allebei als voorbeeld gemerkt).

**Openen.** Dubbelklik `index.html` (Chrome), of open het via een lokale server vanuit de hoofdmap. Geen bouwstap.

**Bewijs.** `node sites/schermen/werkbank/doorloop.mjs` (met `--fotos` schrijft hij ook `schermfotos/`; zonder die vlag
niets in de repository): 1280 en 390 pixels, via server en `file://`, met een tweede tabblad
als ambtenaar. Opslag, niveau, telling, poort en Word-bestand worden naast `kern/index.js` gelegd.

## De maat (door het script geteld)
Standaardtaak: voorbeelden laden, 6 besluiten met reden, dossier definitief, Word gedownload.

| Breedte | Toestanden | Klikken | Toetsaanslagen | Woorden te lezen |
|---|---|---|---|---|
| 1280, toetsenbord | 17 | 7 | 541, waarvan 393 voor de redenen | 2564 |
| 390, klikken | 17 | 21 | 522, waarvan 393 voor de redenen | 2555 |

Het contractsjabloon op het scherm bekijken is één klik extra (*Bekijk het sjabloon*).

## Wat nog niet af is
- Een vraag beantwoorden kan hier niet: dat doet de indiener in een ambtenaarscherm (de doorloop doet het in de kern).
- Er is geen *Nieuw dossier*: de werkbank begint geen dossiers.
- Zolang de bibliotheek niet beoordeeld is, komen er bij de voorbeeldzaken ook toetsen van eisen bij (meer dan zes).
- Een signaal dat veel eisen raakt, geeft evenveel zaken; in één keer besluiten kan niet. Het voorbeeld koppelt er één per signaal.
- Een besluit herzien kent de kern niet. Namen worden opgegeven en niet gecontroleerd.
- De voorbeeldzaken weer weghalen kan alleen door de opslag te wissen (`Opslag.wis()`).
- Geen zoeken, geen opmerking per zin. Alleen in Chrome getest, niet met een schermlezer.
