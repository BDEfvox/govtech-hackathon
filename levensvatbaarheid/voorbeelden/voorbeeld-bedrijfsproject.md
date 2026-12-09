# Levensvatbaarheid: voorbeeld-bedrijfsproject

**Oordeel: nader onderzoek.** Faalt: LV-2, LV-3, LV-4, LV-5, LV-6, LV-7, LV-8.

Peildatum 2026-12-01, regels v1.0, bron: verzonnen voorbeeld (geen echte meting). Toe te wijzen werk: organisatie 93%, land 98% van 103 commits.

| Regel | Meting | Waarde | Drempel | Uitkomst | Waarom |
|---|---|---|---|---|---|
| LV-1 Genoeg actieve bijdragers (hard) | aantal mensen met minstens 1 commit in de laatste 12 maanden | 6 | 5 | voldoet | Met minder dan vijf actieve mensen staat onderhoud stil zodra één of twee vertrekken. |
| LV-2 Niet afhankelijk van één persoon (zacht) | aandeel commits van de grootste bijdrager in de laatste 12 maanden | 78% | 50% | voldoet niet | Doet één persoon meer dan de helft van het werk, dan is het project kwetsbaar (lage bus-factor). |
| LV-3 Spreiding over organisaties (zacht) | aantal verschillende bekende organisaties onder actieve bijdragers | 1 | 3 | voldoet niet | Hangt het project aan één bedrijf, dan verdwijnt het onderhoud als dat bedrijf stopt of wordt overgenomen. |
| LV-4 Geen dominante organisatie (zacht) | aandeel commits van de grootste organisatie (alleen bekende organisaties) | 100% | 60% | voldoet niet | Ook met meerdere organisaties is de afhankelijkheid groot als één partij het meeste werk doet. |
| LV-5 Overwegend Europese bijdragers (zacht) | aandeel commits van bijdragers met een EU/EER-locatie (alleen bekende locaties) | 5% | 50% | voldoet niet | EU Cloud Sovereignty Framework, SOV-6 bij SEAL-3: 'Open-source majority and predominance of European contributors'. Het kader geeft geen getal; 'meer dan de helft' is de lezing van het team. |
| LV-6 Doorlopende activiteit (zacht) | aantal van de laatste 12 maanden met minstens 1 commit | 7 | 9 | voldoet niet | Een project dat maanden stilligt, lost beveiligingsproblemen niet op tijd op. |
| LV-7 Activiteit neemt niet sterk af (zacht) | commits laatste 6 maanden gedeeld door commits de 6 maanden daarvoor | 10% | 50% | voldoet niet | Halveert de activiteit, dan is het project mogelijk op zijn retour. |
| LV-8 Recente release (zacht) | maanden sinds de laatste release | 16 | 12 | voldoet niet | Zonder release in een jaar krijgen gebruikers geen beveiligingsupdates via de normale weg. |
| LV-9 Open-source-licentie (OSI) (hard) | SPDX-code van de licentie staat op de lijst OSI-goedgekeurd | Apache-2.0 | op OSI-lijst | voldoet | Zonder OSI-licentie is het geen open source en vervallen de rechten op aanpassen en doorgeven (GIBIT hoofdstuk IV noemt EUPL-1.2). |

_Indicatief hulpmiddel op openbare data. Geen juridisch advies; de inkoper beslist._

