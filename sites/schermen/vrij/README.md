# Variant "vrij": uw inkoop in zes zinnen

**Het idee.** Het dossier is één korte tekst van zes zinnen: wat u koopt, welke gegevens erin staan, welk niveau daaruit volgt, welke eisen gelden, hoe het bij het Kantoor staat, en of het contract definitief mag.
Elke zin is een knop die zijn eigen diepte opent (antwoorden, uitleg van begrippen, bron). Na elk antwoord herschrijven de andere zinnen zich. Word en afdrukken staan altijd bovenaan.

**Rol.** De ambtenaar. Besluiten neemt het Kantoor in zijn werkbank; dit scherm toont de status, beantwoordt een vraag van het Kantoor en verwijst met een link.

**Openen:** dubbelklik op `index.html` (Chrome), of start een server in de hoofdmap en open `/schermen/vrij/`.
**Bewijs:** `node sites/schermen/vrij/doorloop.mjs` (119 controles op 1280×800 en 390×844, via `file://` en via een server). Met `--fotos` schrijft hij ook `schermfotos/` en `maat.json`; zonder die vlag niets in de repository.

## De maat (door `doorloop.mjs` geteld, standaardtaak, 1280×800)
- Eén pagina; 20 toestanden van een leeg dossier tot de download.
- Tot het niveau met reden: 3 klikken en 24 toetsaanslagen; het beeld telt dan 162 woorden. Via een voorbeeld: 2 klikken.
- Tot het Word-sjabloon: 26 klikken en 191 toetsaanslagen, met de bron van het niveau bekijken, een eis weghalen en een toevoegen (met reden en naam), twee bewuste pogingen zonder reden en versturen naar het Kantoor.

## Waar het scherm op rust
Niveau, tellingen, poort, redenen, verschil, begrippen, document en bestanden komen uit `kern/`. Dossier en Kantoor staan in `sites/schermen/gedeeld/opslag.js`; onder een eigen sleutel staat alleen de ingevulde naam van de ambtenaar.

## Wat nog niet af is
- Open plekken vullen (`maakMeetbaar`, `beoordeelPlek`): geen bronnen in het scherm, dus plekken blijven "[INVULLEN: …]".
- De vragen over wettelijke voorwaarden en "heeft de leverancier toegang" zijn niet te beantwoorden; de soort organisatie wordt niet gevraagd.
- Eerdere dossiers terughalen kan hier niet; "Nieuw dossier" laat ze wel in de opslag staan.
- Meer soorten in één tender (`extraTendersoorten`) toont het scherm, maar u kunt ze niet zelf samenstellen; een andere soort kiezen vervangt ze.
- Delen tussen tabbladen via `file://` is alleen in Chrome getest. Niet getest met een schermlezer of met echte ambtenaren.
