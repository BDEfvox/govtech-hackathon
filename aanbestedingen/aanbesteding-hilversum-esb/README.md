# Gemeente Hilversum – Enterprise Service Bus applicatie (2026)

Bron: TenderNed (opgehaald 9 dec 2026). Alle 21 aanbestedingsdocumenten staan in `documenten/`. De onderhandse gunning aan Enable U staat los in `2025-onderhandse-gunning-EnableU-TN367875.pdf`.

## Kern
| | |
|---|---|
| Koper | Gemeente Hilversum (team Functioneel Beheer Bedrijfsvoering, afd. IIO) |
| Kenmerk | TenderNed 1893008 / TN-588272 |
| Procedure | Europees, openbaar |
| Wat | Integratieplatform ("digitale stekkerblok"): routeren, transformeren en loggen van koppelingen. Leverancier **host** het platform, bouwt en onderhoudt de koppelingen en levert support |
| Buiten scope | Gegevensdistributie (GEMMA-component) |
| Raming | € 790.000 excl. btw over de maximale looptijd |
| Looptijd | 3 jaar en 5 maanden (1 sep 2026 – 31 dec 2029) + verlengingen. Let op: de leidraad zegt max. 5 × 24 maanden, het TenderNed-veld zegt max. 4 verlengingen |
| Gunning | Prijs 30% (300 pt) · Kwaliteit 70% (700 pt), en die kwaliteit is één criterium: het concept-implementatieplan (max. 6 A4) |
| Sluiting inschrijving | 8 jul 2026 12:00 (na klacht verschoven) |
| Geplande gunningsbeslissing | 10 aug 2026, ingang 1 sep 2026, implementatie gewenst klaar op 1 jan 2027 |
| Status | Geen gunningsaankondiging gevonden op TenderNed (stand 9 dec 2026) |
| Huidige leverancier | **Enable U B.V.**: onderhandse gunning (2025), € 326.048, looptijd 1 jan 2024 – 31 dec 2026. Is geen open source en kan dus niet opnieuw worden aangeboden (NvI 1, vraag 40) |

## Digitale autonomie: harde eisen (knock-out)
- **Eis 1, open source:** de hele Oplossing moet onder een OSI-erkende licentie vallen.
  - NvI: "integrale open-source Oplossing", ook voor generieke platformcomponenten, niet alleen voor de maatwerkkoppelingen.
  - Een closed component met escrow is ook niet genoeg: "voor een kerncomponent in ons applicatielandschap is dat onvoldoende".
  - Op de vraag naar een Haven(+)-compliant, cloud-agnostische oplossing met closed delen: "Dan voldoet de oplossing niet."
  - Motivatie: Common Ground-principes, vrij zijn van licentiekosten, vrije keuze van toekomstige onderhoudspartij, ontwikkeling delen met andere overheden.
  - "Een closed source standaardoplossing is per definitie niet leveranciersonafhankelijk."
- **Eis 3, autonoom:** leverancier en Oplossing voldoen aan **SEAL-4** volgens het (EU) **Cloud Sovereignty Framework**, en blijven dat de hele looptijd doen.
  - NvI: hardware van Europese fabrikanten die in Europa wordt geproduceerd valt onder SEAL-4.
  - Een "gedeeltelijk SEAL-4 met roadmap" werd niet expliciet toegestaan.
- **Eis 4, onafhankelijk:** koppelingen zoveel mogelijk via standaarden.
- **Eis 12:** data kosteloos terug bij einde contract (GIBIT 2025 art. 22.2).
- **Eis 13:** expliciet exitplan bij faillissement of overname van de leverancier of een ketenpartner.
- **Standaarden (Eis 30–51):** o.a. Forum Standaardisatie, GEMMA, REST/SOAP/MQ, SSO (SAML/OAuth) via MS Entra ID óf **GovConext**, Haal Centraal, Logboek Dataverwerkingen, **FSC (Federated Service Connectivity)**, NL GOV API-profiel.
- Klacht van een (potentiële) inschrijver, waarschijnlijk over de open-source-eis/proportionaliteit (af te leiden uit de vragen 31–38 en 49–54 in de nota's van inlichtingen): **ongegrond** verklaard door het Klachtenmeldpunt (22 jun 2026).

## Koppelingen in scope (Bijlage I): 25 integraties, ~1,42 mln berichten/jaar
BAG digilevering (Logius) · DSO/STAM & SWF (PowerBrowser) · ZaakDMS naar xxllnc Zaken (ZSNL) vanuit PowerBrowser, iBabs, Suite4SD, S4SR, Stratech · eFacturen via Peppol (KEY2FIN) · Centric KEY2BEL/KEY2WOZ (WOZ ebMS, Digimelding, WOZ-lv) · CORV (Justid) · GGK (CIZ) · WLZ-signalen · BRK via Haal Centraal · Xential via NFS.
Grootste stromen: Suite4SD→ZSNL (~405k/jaar), WOZ ebMS (~299k), PowerBrowser→ZSNL (~263k), KEY2BEL→DDB (~339k).

## Links
- TenderNed (laatste rectificatie): https://www.tenderned.nl/aankondigingen/overzicht/430098
- Oorspronkelijke aankondiging: https://www.tenderned.nl/aankondigingen/overzicht/423834
- Onderhandse gunning Enable U (2025): https://www.tenderned.nl/aankondigingen/overzicht/367875
