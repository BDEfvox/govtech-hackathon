# Variant "vrij": uw inkoop in zes zinnen

**Het idee.** Het dossier is één korte tekst van zes zinnen: wat u koopt, welke gegevens erin staan, welk niveau daaruit volgt, welke eisen erbij horen, wat het Kantoor ervan vindt, en of het contract definitief mag.
De tekst klopt op elk moment, ook als u nog niets hebt gezegd: dan staat er dat het strengste geldt. "Weet ik niet" is daardoor geen knop maar de beginstand.
Er is geen formulier en geen stap: elke zin is een knop die zijn eigen diepte opent, en na elk antwoord herschrijven de andere zinnen zich.
De gegevens kiest u op een meetlat: elke soort staat in de band van het niveau dat zij geeft, zodat u het gevolg ziet voordat u tikt.
Zin 3 zegt welk antwoord het niveau draagt en wat het zonder zou zijn; het scherm vraagt dat aan de kern en rekent niet zelf.

**Rol.** De ambtenaar; het besluit van het Kantoor is alleen als gemarkeerde proef na te spelen, om het vervolg tot "definitief" te zien. **Openen:** dubbelklik op `index.html`, of start een server in de hoofdmap en open `/schermen/vrij/`. **Bewijs:** `node schermen/vrij/doorloop.mjs` (52 controles; maakt `schermfotos/` en `maat.json`).

## De maat (door `doorloop.mjs` geteld, standaardtaak, 1280×800)
- **Schermen:** 1 (één pagina, 19 toestanden).
- **Tot het niveau met reden:** 3 klikken en 24 toetsaanslagen; het beeld telt dan 162 woorden (428 onderweg). Via een voorbeeld: 1 klik.
- **Tot het contractsjabloon:** 22 klikken en 191 toetsaanslagen, met een eis weghalen én een toevoegen (elk met reden en naam) en twee bewuste pogingen zonder reden. Leeswerk: 832 woorden zonder de lijsten met eisen, 2179 met de titels en redenen van alle 141 eisen.

## Principes uit het onderzoek, en waar ze zitten
- *Keuze en gevolg tegelijk in beeld; details pas op verzoek; nooit een leeg vlak* (alles-in-een-scherm 1, 3, 5): de meetlat, de zes zinnen, en de beginstand die al een uitkomst toont.
- *Laat de uitkomst meelopen; "weet ik niet" is een geldig antwoord* (gesprek 4 en 6, GOV.UK 3): zin 3 tot en met 6 volgen elk antwoord; onbekend telt als het strengste en zin 3 zegt wat het kost.
- *Maak duidelijk hoe een besluit tot stand kwam; markeer de uitzondering, niet het normale* (GOV.UK 8 en 9): uitleg, rekenstappen en bron onder zin 3; een label staat alleen bij wat openstaat of afwijkt.
- *Een voorstel verandert niets tot iemand het aanneemt; afwijken is zichtbaar en vraagt een reden* (document-eerst 4, 6, 7): herkende gegevens via "Neem over"; "toegevoegd" en "door u weggehaald" als label; elke wijziging en intrekking met reden.
- *Status nooit alleen met kleur; focus na verwijderen naar een logische plek; terugdraaien vraagt een reden* (linear-primer 8, 9, 11).
- *Maten:* knop 38 px, veld 40 px, raakvlak 44 px op smal scherm en bij aanraking, uitleg hooguit 62 tekens breed, overgang 0,2 s (een gewijzigde zin licht 1,6 s op) en niets daarvan bij "minder beweging". De vormtaal (blok in een bak, pillen, één accent) is die van `systeem/ui/thema.css`.

## Drie ruwe ideeën, gemeten op dezelfde taak (code in commit `eb09a7d`)
| Idee | Klikken tot niveau | Toetsen | Woorden onderweg |
|---|---|---|---|
| A. De zin | 6 | 23 | 385 |
| B. Het peil | 6 | 23 | 304 |
| C. Het strengste eerst | 9 | 23 | 288 |

Gekozen: A, omdat alleen een tekst alle zes onderdelen draagt en tegelijk de controle van de antwoorden is. De uitwerking haalt het niveau in 3 klikken in plaats van 6; ze toont onderweg wel meer woorden dan de ruwe versie, omdat nu ook Kantoor, contract, voorbeelden en voetregel in beeld staan.

**Afvaller B, het peil** ([foto](schermfotos/afvallers/peil.png)). Een meetlat met drie banden waarop u aantikt wat erin staat, met de uitkomst ernaast. Het sterkste beeld van "het zwaarste telt", maar als hele pagina werd het twee kolommen (keuzes en resultaat, de vorm van een collega) en de lat heeft geen plek voor eisen, Kantoor en contract. De lat zelf is overgenomen als de diepte van zin 2.

**Afvaller C, het strengste eerst** ([foto](schermfotos/afvallers/strengste-eerst.png)). Het contract bestaat vanaf de eerste seconde op het strengste niveau; u streept aannames weg met "Klopt" en "Klopt niet". Het kostte de meeste klikken (9) en las als een formulier in vermomming; "Er staan in: alleen openbare gegevens. Klopt niet" is als aanname onbegrijpelijk. De beginstand (de uitkomst staat er al) is overgenomen.

## Wat nog niet af is
- Open plekken vullen (`maakMeetbaar`, `beoordeelPlek`): het scherm heeft geen bronnen om in te zoeken, dus plekken blijven gemarkeerd als "[INVULLEN: …]".
- De open vragen bij wettelijke voorwaarden en "heeft de leverancier toegang" zijn te lezen maar niet te beantwoorden; de soort organisatie wordt niet gevraagd.
- Het Kantoor is een proef in dezelfde browser: geen verbinding, geen Wetwacht. Word-export verschijnt vanzelf zodra de kern die levert. Niet getest met een schermlezer of met echte ambtenaren; alleen in Chrome.
