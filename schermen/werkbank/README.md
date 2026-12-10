# Werkbank: de wachtrij van het Kantoor

**Het idee.** Eén wachtrij met vaste toetsen. Per zaak eerst het waarom, dan het verschil per zin, dan het spoor.
Een toets (G, A, T) opent alleen het besluitvak; vastleggen vraagt een reden en de kern weigert zonder.
Het vak toont vooraf wat het besluit verandert: het scherm voert het besluit op proef uit in de kern (zuiver, op een kopie).
Na het besluit springt de focus naar de volgende zaak en ontvangt het dossier het besluit.
Is de wachtrij leeg, dan staat er per dossier of het definitief kan worden, of waarom niet.

**Voor wie.** Tab *Wachtrij*: de jurist van het Kantoor. Tab *Dossiers*: de jurist van de organisatie; die ziet wat het
Kantoor besloot, maakt het dossier definitief en opent het sjabloon. Niet voor de ambtenaar.

**Openen.** Dubbelklik `index.html`, of open het via een lokale server vanuit de hoofdmap. Geen bouwstap.
**Bewijs.** `node schermen/werkbank/doorloop.mjs`: 249 controles, 1280 via server met toetsen en 390 via `file://` met klikken; de eindstand is teken voor teken gelijk aan de kern in Node, ook bij een tweede doorloop met andere uitkomsten.

## Principes uit `docs/onderzoek/ontwerp/linear-primer-werkbank.md` en waar ze zitten
- **1, vaste uitkomsten:** lijst links (320 px) met *Open* en *Afgehandeld*; goedkeuren, afwijzen, andere tekst.
- **2, volledig de bak uit:** de reden is de poort; de melding van de kern staat bij het veld en de invoer blijft staan.
- **4, eerst waarom:** reden, bron, tendersoort, organisatie en niveau staan boven het verschil.
- **5, oordeel hoort bij een versie:** versieregel boven het verschil en bij het besluit; melding als de tekst daarna wijzigde.
- **7, wie voorstelt keurt niet goed:** alleen de rol Kantoor kan besluiten; de tab Dossiers heeft geen besluitknoppen.
- **9, nooit alleen kleur:** elk label heeft een teken en een woord; het verschil heeft + en − en "nieuw", "weg", "blijft".
- **10, toetsen zichtbaar en uit te zetten:** de toets staat op de knop, `?` toont de lijst, met een schakelaar.
- **11, focus:** na een besluit staat de focus op de volgende zaak (door het script gecontroleerd).
- **12, wat niet bij de taak hoort wijkt:** gedempte kop; wachtrij en zaak zijn het felst.
- **Patronen:** besluitvak vast onderaan; knop met werkwoord en voorwerp ("Leg afwijzing vast"); Ctrl+Enter; geen "gelukt"-melding (lijst en spoor zijn de bevestiging); "opgegeven naam" in plaats van een bewezen identiteit; tijdlijn.
- **Maten:** tekst 15 px, leestekst 16 px, leeskolom 670 px, radius 6 px, knop 32 px, label 20 px, status en stip 32 px, kleuren uit het startpakket. Afwijking: groen en geel zijn donkerder, voor contrast van minstens 4,5:1.
- **Niet overgenomen:** bulk goedkeuren, cijfertoetsen, donker als standaard (donker volgt wel het systeem).

## De maat (door het script geteld, standaardtaak: 22 besluiten, dossier definitief, sjabloon open)
Sinds de integratie maakt de kern van een Wetwacht-signaal één zaak per geraakte eis. De voorbeeldwachtrij heeft daardoor 22 open zaken (drie van ambtenaren, negentien van Wetwacht) in plaats van zes; de maat is navenant groter.
| Breedte | Toestanden | Klikken | Toetsaanslagen | Woorden te lezen |
|---|---|---|---|---|
| 1280, toetsenbord | 49 | 3 | 1507, waarvan 1307 voor de redenen | 4900 |
| 390, klikken | 49 | 52 | 1436 | 4858 |

## Wat nog niet af is
- "Terug met een vraag" kent de kern nu wel (`besluitKantoor` met uitkomst `terug-met-vraag`); het scherm biedt het nog niet aan. Uitstellen en een besluit herzien kent de kern niet.
- Een signaal dat negen eisen raakt, geeft negen zaken met hetzelfde signaal. In één keer afwijzen voor alle eisen van een signaal kan niet.
- De stand wordt niet bewaard (herladen begint opnieuw) en het scherm bezorgt elk besluit zelf meteen bij de dossiers.
- Twee signalen komen uit `wetwacht/demo`; het derde is een voorbeeld in dezelfde vorm. Namen en redenen zijn verzonnen.
- Eisteksten zonder tender toont de kern ingevuld ("Opdrachtgever", niveau 2); een signaal dat meer eisen raakt, kan één eis een nieuwe tekst geven.
- Geen zoeken, geen opmerking per zin. Alleen in Chrome getest, niet met een schermlezer.
