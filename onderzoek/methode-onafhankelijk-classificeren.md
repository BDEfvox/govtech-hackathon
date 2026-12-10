# Onafhankelijk classificeren: zo komen we tot één profiel

*Concept. Bedoeld voor elke grote organisatie (ministerie, gemeente, uitvoeringsorganisatie) die kritikaliteit (K1-K4) en dataclassificatie (D1-D4, of B, I en V) vaststelt.*

**Waarom.** Eén persoon die classificeert, geeft een eigen oordeel. We willen dat een besluit over het SEAL-niveau niet afhangt van wie het invult. Daarom beoordelen meerdere mensen los van elkaar, en meten we of ze het eens zijn.

## Stappen

1. **Panel kiezen.** Minimaal drie beoordelaars per organisatie, bij voorkeur vijf. Meng rollen: proceseigenaar, informatiebeveiliger, privacyadviseur of juridisch adviseur, applicatiebeheerder. Niemand beoordeelt zijn eigen systeem alleen.
2. **Blind beoordelen.** Elke beoordelaar vult zelf de classificatietoets in voor dezelfde set systemen. Ze zien elkaars score niet en overleggen niet. Dezelfde vragen, dezelfde schaal, dezelfde bronnen.
3. **Overeenstemming meten.** Bereken Krippendorffs alfa met een ordinale schaal, apart voor K (K1-K4) en voor D (D1-D4), telkens over alle beoordeelde systemen samen. Alfa is een maat voor de hele set, niet per systeem. Rapporteer ook het percentage items waarop alle beoordelaars gelijk zitten. Leg de drempels vooraf vast:
   - alfa van 0,80 of hoger: de uitkomst is betrouwbaar;
   - alfa van 0,667 tot minder dan 0,80: voorlopig bruikbaar, bespreek de afwijkende items;
   - lager dan 0,667: te weinig overeenstemming. Alfa zegt niet waarom; zoek de oorzaak (onduidelijke vragen, ontbrekende informatie of een echt verschil van inzicht) en verbeter eerst de vragen.
4. **Delphi-ronde bij onenigheid.** Alleen voor items waarop minder dan het vooraf gekozen percentage (voorstel 70 tot 80 procent) van de beoordelaars dezelfde score geeft. Beoordelaars krijgen anoniem de verdeling en de onderbouwingen van de anderen en scoren opnieuw. Maximaal twee rondes.
5. **Geen consensus.** Een vijfde beoordelaar of een korte groepssessie (nominale groepstechniek) beslist, met de onderbouwing erbij. Bij twijfel geldt de hogere score.
6. **Vastleggen.** Per systeem: alle individuele scores en de afwijkingen daartussen, de rondes, de eindscore, de onderbouwing en de datum. Voor de hele set: alfa voor K en voor D. Bewaar het zodat een derde het kan nalopen. De uitkomst is een classificatieprofiel. In de demo gebruikt het SEAL-voorstel de [matrix K × D van het team](../seal-formule/MATRIX-K-D.md). Een bekend ATLAS-profiel kan de ondergrens verhogen.

## Waar komt dit vandaan

- Delphi en nominale groepstechniek: PMC, checklist voor consensusmethoden in zorgonderzoek. Daar staat geen drempel voor panelovereenstemming; de 70 tot 80 procent komt uit CREDES en OMERACT, zoals de bron die noemt.
- Krippendorffs alfa en de drempels 0,80 en 0,667: Krippendorff (2004/2011). Niet opgehaald in deze sessie, uit literatuurkennis. Controleer dit voor gebruik.
- De volgorde (eerst blind, dan meten, dan Delphi) is onze eigen samenstelling.

## Let op

- Blind werkt alleen als beoordelaars echt niet overleggen. Spreek dit af.
- Een hoge alfa betekent dat mensen het eens zijn, niet dat ze gelijk hebben. Laat daarom ook een externe toetser steekproefsgewijs meekijken.
- Drempels en aantal rondes zijn voorstellen. Stel ze vast voordat de eerste score binnenkomt.
