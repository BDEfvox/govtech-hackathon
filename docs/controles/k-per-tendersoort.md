# Controle: de K-waarde van de 107 tendersoorten

> **Historisch.** Stand 10 december 2026. Paden en aantallen kunnen verouderd zijn: `sites/wizard/` is op 10 december 2026 verwijderd (zie [sites/README.md](../../sites/README.md)).

**Stand 10 december 2026.** De kern zet `vei-crisis` en `ws-scada` op K4. Verzwaring voor `fys-woz` en K4 voor `rijk-uitkeringen` blijven open. Zie [de correcties in de kern](../../kern/gegevens/correcties.yaml). De brontabellen en de matrixregels van de demo en wizard bevatten deze correcties nog niet.

Gecontroleerd op `origin/main` (bfd68d4, 10 dec 2026 01:19) en vergeleken met PR 39 (`origin/claude/project-thread-c4x8p2`, c65e981). Alleen gelezen; niets in de repo gewijzigd. Rekenwerk met `seal-formule/matrix.py`; de site (`sites/wizard/js/matrix.js` met `matrix-regels.js`) geeft voor alle 107 soorten dezelfde K en hetzelfde SEAL-niveau als de Python-versie (0 afwijkingen). `seal-formule/test_matrix.py`: 71 geslaagd.

## Uitkomst

| Oordeel | Aantal | Toelichting |
|---|---|---|
| **OK** | 89 | invoer past bij de definities, de ankers en vergelijkbare soorten |
| **FOUT** | 4 | 3 keer een K die botst met een eigen anker of de NCTV-lijst (alle drie K3 waar K4 hoort); 1 keer klopt K maar ontbreekt de verzwaring |
| **TWIJFEL** | 14 | discutabel; beide kanten staan hieronder |

Wat dit betekent voor het SEAL-niveau:

- **Geen enkele FOUT in K verandert de harde eis.** In de matrix zijn de rijen K3 en K4 gelijk (eis 3, of 4 bij D4); K4 voegt alleen streefniveau 4 toe. De drie K-fouten kosten dus hooguit het streefniveau: bij `vei-crisis` en `ws-scada` streef 3 in plaats van 4, bij `rijk-uitkeringen` niets (streef is al 4).
- **De vierde FOUT (`fys-woz`, verzwaring) verandert de eis wel:** SEAL 2 waar de eigen regel 3 geeft.
- **Drie TWIJFEL-gevallen raken de eis:** `ict-soc` (3 of 2), `fys-riolering` (2 of 3), `rijk-onderwijs` (2 of 3).
- De rijen K1 en K2 zijn ook gelijk (2, 2, 3, 4). De enige grens in K die de eis verandert is K2 tegenover K3, en alleen bij D1 of D2. Daar heb ik het scherpst naar gekeken.

Verdeling van K (main en PR 39 gelijk): K1 48, K2 29, K3 26, K4 4.

**Main tegenover PR 39:** er is geen verschil in K. PR 39 voegt aan elk van de 107 regels alleen `wettelijk_minimum: null` toe (plus drie regels commentaar en twee tests). `stap0`, `formeel`, `b`, `vervangtijd_band`, `verzwaring`, `d`, `atlas` en `onderbouwing` zijn voor alle 107 soorten letterlijk gelijk; `matrix-k-d.yaml` ook. Alle bevindingen hieronder gelden dus voor beide versies, en geen van beide is voor K beter.

## Hoe K ontstaat (nagerekend)

`b` → K (5→K4, 4→K3, 3→K2, 2 en 1→K1); daarna band 4 een klasse omhoog (hooguit K3); daarna de grens van stap 0 (kern hooguit K3, ondersteunend hooguit K2, kritiek en formeel minstens K3); daarna de grens van band 0, 1 en 2 (hooguit K1, K2, K3).

In de praktijk doen de begrenzingen weinig:

- **Stap 0 drukt 3 soorten omlaag**, alle drie van K4 naar K3: `ict-datacenter`, `vei-crisis`, `ws-scada` (b5, maar kern).
- **De vervangtijd drukt geen enkele soort omlaag.** Bij geen van de 107 is de grens van band 0, 1 of 2 lager dan de K uit `b`.
- **Band 4 tilt 2 soorten op**, van K2 naar K3: `rijk-reisdocumenten` en `rijk-gerubriceerd`. Bij vier andere soorten met band 4 (`rijk-belasting`, `rijk-uitkeringen`, `rijk-diplomatie`, `ws-zuivering`) staat K al op 3.
- Bij de overige 102 soorten is K gewoon de vertaling van `b`.

## Volledige tabel

Tussenstappen: `b4 → K3` is de vertaling van b; daarna alleen de stappen die K veranderen. SEAL is gerekend met de D uit de tabel, de verzwaring en de vervangtijd van de soort.

| Soort | Naam | stap0 | formeel | b | band | verzw. | Tussenstappen | K main | K PR 39 | SEAL bij eigen D (eis/streef) | Oordeel | Opmerking |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ict-saas | Software als dienst (SaaS) | kern | nee | 3 | 3 | nee | b3 → K2 | K2 | K2 | D2: 2/2 | OK |  |
| ict-iaas | Cloudhosting (IaaS en PaaS) | kern | nee | 4 | 3 | nee | b4 → K3 | K3 | K3 | D2: 3/3 | OK |  |
| ict-m365 | Kantoorautomatisering en samenwerking (Microsoft 365 of gelijkwaardig) | kern | nee | 4 | 3 | nee | b4 → K3 | K3 | K3 | D2: 3/3 | OK |  |
| ict-zaak | Zaaksysteem en workflow | kern | nee | 3 | 3 | nee | b3 → K2 | K2 | K2 | D2: 2/2 | OK | anker vergunningen K2 |
| ict-dms | Documentbeheer en e-depot | kern | nee | 2 | 3 | nee | b2 → K1 | K1 | K1 | D2: 2/2 | **TWIJFEL** | tijd 'tot een week' werd b2 (K1) i.p.v. b3 (K2) |
| ict-burgerzaken | Applicatie burgerzaken (BRP, reisdocumenten, burgerlijke stand) | kern | nee | 4 | 3 | ja | b4 → K3 | K3 | K3 | D2: 3/3 | **TWIJFEL** | K klopt; BRP is vitaal proces, formeel? |
| ict-bi | Data-, analyse- en BI-platform | ondersteunend | nee | 2 | 2 | nee | b2 → K1 | K1 | K1 | D2: 2/2 | OK |  |
| ict-iam | Identiteits- en toegangsbeheer | kern | nee | 4 | 3 | nee | b4 → K3 | K3 | K3 | D2: 3/3 | **TWIJFEL** | eigen familietabel zegt K4 (erfregel) |
| ict-soc | Security Operations Center en logmonitoring | kern | nee | 4 | 2 | nee | b4 → K3 | K3 | K3 | D2: 3/3 | **TWIJFEL** | stap 0: beheer is 'ondersteunend' volgens de toets |
| ict-pentest | Penetratietests en beveiligingsaudits | ondersteunend | nee | 1 | 0 | nee | b1 → K1 | K1 | K1 | D2: 2/2 | OK |  |
| ict-integratie | Integratieplatform en koppelingen (ESB, API-gateway) | kern | nee | 4 | 3 | nee | b4 → K3 | K3 | K3 | D2: 3/3 | OK |  |
| ict-ai | AI-toepassingen en taalmodellen | ondersteunend | nee | 2 | 1 | nee | b2 → K1 | K1 | K1 | D2: 2/2 | OK |  |
| ict-werkplek | Werkplekken en eindgebruikersapparatuur (inclusief beheer) | kern | nee | 3 | 2 | nee | b3 → K2 | K2 | K2 | D2: 2/2 | OK |  |
| ict-contact | Telefonie en contactcentrumplatform | kern | nee | 4 | 2 | nee | b4 → K3 | K3 | K3 | D2: 3/3 | OK |  |
| ict-web | Website, intranet en contentbeheer | ondersteunend | nee | 2 | 1 | nee | b2 → K1 | K1 | K1 | D2: 2/2 | OK | familietabel 'website' K2; geen gevolg |
| ict-maatwerk | Softwareontwikkeling op maat | kern | nee | 2 | 2 | nee | b2 → K1 | K1 | K1 | D2: 2/2 | OK |  |
| ict-beheer | Applicatiebeheer en onderhoud | kern | nee | 3 | 2 | nee | b3 → K2 | K2 | K2 | D2: 2/2 | OK |  |
| ict-datacenter | Datacenter en colocatie | kern | nee | 5 | 4 | nee | b5 → K4; stap0 kern → K3 | K3 | K3 | D2: 3/3 | OK | b5 begrensd door kern; terecht zolang het geen kritiek proces draagt |
| ict-netwerk | Netwerk, WAN en connectiviteit | kern | nee | 4 | 3 | nee | b4 → K3 | K3 | K3 | D2: 3/3 | OK |  |
| ict-gis | Geo-informatiesysteem en kaartviewers | ondersteunend | nee | 2 | 1 | nee | b2 → K1 | K1 | K1 | D1: 2/2 | OK | familietabel 'gis' K2; geen gevolg |
| ict-iot | Sensornetwerken en smart city (IoT) | ondersteunend | nee | 2 | 2 | nee | b2 → K1 | K1 | K1 | D2: 2/2 | OK |  |
| ict-tenderplatform | Aanbestedingsplatform en contractmanagement | ondersteunend | nee | 2 | 1 | nee | b2 → K1 | K1 | K1 | D2: 2/2 | OK |  |
| soc-wmo | Maatwerkvoorzieningen Wmo (huishoudelijke hulp, begeleiding) | kern | nee | 3 | 3 | nee | b3 → K2 | K2 | K2 | D3: 3/4 | **TWIJFEL** | anker zaaksysteem sociaal domein = K3 |
| soc-jeugd | Jeugdhulp (ambulant, pleegzorg, residentieel) | kern | nee | 3 | 3 | nee | b3 → K2 | K2 | K2 | D3: 3/4 | **TWIJFEL** | anker zaaksysteem sociaal domein = K3 |
| soc-beschermd | Beschermd wonen en maatschappelijke opvang | kern | nee | 3 | 2 | nee | b3 → K2 | K2 | K2 | D3: 3/3 | **TWIJFEL** | 24-uursopvang 'moet doorgaan', toch b3 |
| soc-schuld | Schuldhulpverlening | kern | nee | 3 | 2 | nee | b3 → K2 | K2 | K2 | D3: 3/3 | OK |  |
| soc-reintegratie | Re-integratie en arbeidsparticipatie (Participatiewet) | kern | nee | 3 | 2 | nee | b3 → K2 | K2 | K2 | D3: 3/3 | OK | geen soort voor de uitkeringsadministratie zelf (anker K4) |
| soc-inburgering | Inburgeringsonderwijs en maatschappelijke begeleiding | ondersteunend | nee | 2 | 1 | nee | b2 → K1 | K1 | K1 | D2: 2/2 | OK |  |
| soc-leerlingenvervoer | Leerlingenvervoer | ondersteunend | nee | 3 | 1 | nee | b3 → K2 | K2 | K2 | D2: 2/2 | OK |  |
| soc-wmo-vervoer | Collectief vraagafhankelijk vervoer (Wmo-vervoer) | ondersteunend | nee | 3 | 1 | nee | b3 → K2 | K2 | K2 | D2: 2/2 | OK |  |
| soc-veilig-thuis | Advies- en meldpunt huiselijk geweld en kindermishandeling | kern | nee | 4 | 3 | nee | b4 → K3 | K3 | K3 | D4: 4/4 | OK | 24/7 meldpunt, b5 verdedigbaar; kern begrenst op K3, D4 bepaalt |
| soc-jgz | Jeugdgezondheidszorg | kern | nee | 3 | 3 | nee | b3 → K2 | K2 | K2 | D3: 3/4 | OK |  |
| soc-ggd | GGD-taken en infectieziektebestrijding | kern | nee | 4 | 3 | nee | b4 → K3 | K3 | K3 | D3: 3/4 | OK |  |
| soc-hulpmiddelen | Hulpmiddelen en woningaanpassingen | ondersteunend | nee | 2 | 1 | nee | b2 → K1 | K1 | K1 | D3: 3/3 | OK |  |
| soc-fraude | Handhaving en fraudeonderzoek sociaal domein (data-analyse) | kern | nee | 3 | 2 | nee | b3 → K2 | K2 | K2 | D3: 3/3 | OK |  |
| soc-clientondersteuning | Onafhankelijke cliëntondersteuning | ondersteunend | nee | 2 | 1 | nee | b2 → K1 | K1 | K1 | D3: 3/3 | OK |  |
| soc-kinderopvang | Toezicht en registratie kinderopvang | ondersteunend | nee | 2 | 2 | nee | b2 → K1 | K1 | K1 | D2: 2/2 | OK |  |
| fys-bouw | Utiliteitsbouw en renovatie (UAV 2012) | ondersteunend | nee | 1 | 0 | nee | b1 → K1 | K1 | K1 | D2: 2/2 | OK |  |
| fys-gww | Grond-, weg- en waterbouw (UAV-GC) | ondersteunend | nee | 1 | 1 | nee | b1 → K1 | K1 | K1 | D1: 2/2 | OK |  |
| fys-onderhoud-openbare-ruimte | Beheer en onderhoud openbare ruimte | ondersteunend | nee | 2 | 1 | nee | b2 → K1 | K1 | K1 | D1: 2/2 | OK |  |
| fys-afval | Afvalinzameling en -verwerking | kern | nee | 3 | 2 | nee | b3 → K2 | K2 | K2 | D2: 2/2 | OK |  |
| fys-riolering | Riolering en watersystemen | kern | nee | 3 | 2 | nee | b3 → K2 | K2 | K2 | D1: 2/2 | **TWIJFEL** | rioolgemalen: een week is ruim; b4? |
| fys-energie | Energietransitie en warmtenetten | ondersteunend | nee | 2 | 2 | nee | b2 → K1 | K1 | K1 | D1: 2/2 | OK |  |
| fys-vastgoed | Vastgoedonderhoud en facility services gebouwen | ondersteunend | nee | 2 | 1 | nee | b2 → K1 | K1 | K1 | D2: 2/2 | OK |  |
| fys-ontwerp | Architect, ontwerp en ingenieursdiensten | ondersteunend | nee | 1 | 0 | nee | b1 → K1 | K1 | K1 | D2: 2/2 | OK |  |
| fys-verlichting | Openbare verlichting | ondersteunend | nee | 3 | 2 | nee | b3 → K2 | K2 | K2 | D1: 2/2 | OK |  |
| fys-groen | Groenbeheer en bomen | ondersteunend | nee | 1 | 0 | nee | b1 → K1 | K1 | K1 | D1: 2/2 | OK |  |
| fys-bodemsanering | Bodemonderzoek en -sanering | ondersteunend | nee | 1 | 1 | nee | b1 → K1 | K1 | K1 | D1: 2/2 | OK |  |
| fys-verkeer | Verkeersmanagement en verkeersregelinstallaties | kern | nee | 4 | 3 | nee | b4 → K3 | K3 | K3 | D2: 3/3 | OK |  |
| fys-vergunningen | Uitbesteding vergunningverlening en toezicht (omgevingsdienst) | kern | nee | 3 | 3 | nee | b3 → K2 | K2 | K2 | D2: 2/2 | OK | anker vergunningen K2 |
| fys-parkeren | Parkeerbeheer en parkeerhandhaving | ondersteunend | nee | 2 | 2 | nee | b2 → K1 | K1 | K1 | D2: 2/2 | OK |  |
| fys-woz | Taxatie WOZ en gemeentelijke belastingen | kern | nee | 3 | 2 | nee | b3 → K2 | K2 | K2 | D2: 2/2 | **FOUT** | K klopt; verzwaring ontbreekt (bronhouder WOZ) |
| fac-schoonmaak | Schoonmaak | ondersteunend | nee | 1 | 0 | nee | b1 → K1 | K1 | K1 | D1: 2/2 | OK |  |
| fac-catering | Catering en bedrijfsrestaurant | ondersteunend | nee | 1 | 0 | nee | b1 → K1 | K1 | K1 | D1: 2/2 | OK |  |
| fac-beveiliging | Bewaking, receptie en toegangscontrole gebouwen | kern | nee | 3 | 1 | nee | b3 → K2 | K2 | K2 | D2: 2/2 | OK |  |
| fac-inrichting | Kantoormeubilair en inrichting | ondersteunend | nee | 1 | 0 | nee | b1 → K1 | K1 | K1 | D1: 2/2 | OK |  |
| fac-print | Printen, scannen en postverwerking | ondersteunend | nee | 2 | 1 | nee | b2 → K1 | K1 | K1 | D2: 2/2 | OK |  |
| fac-wagenpark | Wagenpark en mobiliteit | ondersteunend | nee | 1 | 1 | nee | b1 → K1 | K1 | K1 | D2: 2/2 | OK |  |
| fac-drukwerk | Communicatie, drukwerk en campagnes | ondersteunend | nee | 1 | 0 | nee | b1 → K1 | K1 | K1 | D1: 2/2 | OK |  |
| fac-opleiding | Opleidingen en trainingen | ondersteunend | nee | 1 | 0 | nee | b1 → K1 | K1 | K1 | D2: 2/2 | OK |  |
| fac-reizen | Dienstreizen en evenementen | ondersteunend | nee | 1 | 0 | nee | b1 → K1 | K1 | K1 | D2: 2/2 | OK |  |
| inh-interim | Interim-professionals en zzp (raamovereenkomst) | ondersteunend | nee | 1 | 0 | nee | b1 → K1 | K1 | K1 | D2: 2/2 | OK |  |
| inh-detachering | Detachering en uitzendkrachten | ondersteunend | nee | 1 | 0 | nee | b1 → K1 | K1 | K1 | D2: 2/2 | OK |  |
| inh-ict | ICT-inhuur (programmeurs, architecten, testers) | ondersteunend | nee | 1 | 0 | nee | b1 → K1 | K1 | K1 | D2: 2/2 | OK |  |
| inh-advies | Organisatie- en managementadvies | ondersteunend | nee | 1 | 0 | nee | b1 → K1 | K1 | K1 | D2: 2/2 | OK |  |
| inh-juridisch | Juridisch advies en procesvertegenwoordiging | ondersteunend | nee | 1 | 0 | nee | b1 → K1 | K1 | K1 | D3: 3/3 | OK |  |
| inh-accountant | Accountantscontrole en financiele audit | ondersteunend | nee | 1 | 1 | nee | b1 → K1 | K1 | K1 | D2: 2/2 | OK |  |
| inh-onderzoek | Onderzoek, evaluatie en beleidsadvies | ondersteunend | nee | 1 | 0 | nee | b1 → K1 | K1 | K1 | D2: 2/2 | OK |  |
| inh-salaris | Salaris- en personeelsadministratie | kern | nee | 4 | 3 | nee | b4 → K3 | K3 | K3 | D3: 3/4 | **TWIJFEL** | K3, maar rijk-pdirekt (zelfde functie) K2 |
| inh-projectbureau | Projectbureau en programmamanagement | ondersteunend | nee | 1 | 0 | nee | b1 → K1 | K1 | K1 | D1: 2/2 | OK |  |
| vei-camera | Cameratoezicht openbare ruimte | kern | nee | 3 | 2 | ja | b3 → K2 | K2 | K2 | D3: 3/3 | OK |  |
| vei-boa | Handhavingssysteem en BOA-uitrusting (bodycams, bonnen) | kern | nee | 3 | 2 | ja | b3 → K2 | K2 | K2 | D3: 3/3 | OK |  |
| vei-crisis | Crisisbeheersing en meldkamersystemen | kern | nee | 5 | 3 | ja | b5 → K4; stap0 kern → K3 | K3 | K3 | D2: 3/3 | **FOUT** | anker meldkamer 112 = K4; NCTV-lijst |
| vei-bibob | Bibob-screening en integriteitsonderzoek | ondersteunend | nee | 1 | 1 | ja | b1 → K1 | K1 | K1 | D3: 3/3 | OK |  |
| vei-persoonsgericht | Persoonsgerichte aanpak en zorg- en veiligheidshuis (casusregie) | kern | nee | 3 | 2 | ja | b3 → K2 | K2 | K2 | D3: 3/3 | OK |  |
| vei-anpr | Kentekenherkenning (ANPR) | kern | nee | 2 | 2 | ja | b2 → K1 | K1 | K1 | D3: 3/3 | OK |  |
| vei-brandweer | Brandweermaterieel en -systemen | kern | nee | 4 | 3 | ja | b4 → K3 | K3 | K3 | D2: 3/3 | OK | niet-ICT met K3; past bij definitie |
| vei-evenementen | Evenementen- en horecavergunningen met toezicht | ondersteunend | nee | 2 | 1 | nee | b2 → K1 | K1 | K1 | D2: 2/2 | **TWIJFEL** | anker vergunningen = K2 |
| rijk-pdirekt | HR- en salarisdienstverlening Rijk | kern | nee | 3 | 3 | nee | b3 → K2 | K2 | K2 | D3: 3/4 | **TWIJFEL** | K2, maar inh-salaris (zelfde functie) K3 |
| rijk-reisdocumenten | Productie en uitgifte van reisdocumenten | kern | nee | 3 | 4 | ja | b3 → K2; band4 +1 → K3 | K3 | K3 | D3: 3/4 | OK | K2 plus 1 door band 4 |
| rijk-defensie | Defensie-ICT en operationele systemen | kritiek | ja | 5 | 4 | ja | b5 → K4 | K4 | K4 | D4: 4/4 | OK | NCTV: inzet defensie |
| rijk-gerubriceerd | Gerubriceerde informatieverwerking (VIR-BI) | kern | nee | 3 | 4 | nee | b3 → K2; band4 +1 → K3 | K3 | K3 | D4: 4/4 | OK | K2 plus 1 door band 4; D4 bepaalt |
| rijk-justitie | Justitieketen-ICT (OM, DJI, reclassering) | kern | nee | 4 | 3 | ja | b4 → K3 | K3 | K3 | D3: 3/4 | OK |  |
| rijk-belasting | Belastingdienst, toeslagen en fraudesignalering | kern | nee | 4 | 4 | nee | b4 → K3 | K3 | K3 | D3: 3/4 | OK | anker belastinginning K2; K3 door toeslagen en band 4 |
| rijk-uitkeringen | Uitkeringsuitvoering (UWV, SVB) | kern | nee | 4 | 4 | nee | b4 → K3 | K3 | K3 | D3: 3/4 | **FOUT** | anker betalingen uitkeringen = K4 |
| rijk-logius | Digitale identiteit en overheidsvoorzieningen (DigiD, eHerkenning) | kritiek | ja | 5 | 3 | nee | b5 → K4 | K4 | K4 | D2: 3/4 | OK | anker DigiD |
| rijk-douane | Douane en goederenstromen | kern | nee | 4 | 3 | nee | b4 → K3 | K3 | K3 | D2: 3/3 | OK |  |
| rijk-vreemdelingen | Vreemdelingen- en asielketen (IND, COA) | kern | nee | 3 | 3 | nee | b3 → K2 | K2 | K2 | D3: 3/4 | OK |  |
| rijk-statistiek | Statistiek en onderzoeksdata (CBS, WODC) | ondersteunend | nee | 2 | 1 | nee | b2 → K1 | K1 | K1 | D2: 2/2 | OK |  |
| rijk-subsidies | Subsidie-uitvoering Rijk (RVO) | kern | nee | 2 | 2 | nee | b2 → K1 | K1 | K1 | D2: 2/2 | OK |  |
| rijk-diplomatie | Diplomatiek berichtenverkeer | kern | nee | 4 | 4 | nee | b4 → K3 | K3 | K3 | D4: 4/4 | OK |  |
| rijk-inlichtingen | Inlichtingen- en veiligheidsdiensten | kritiek | ja | 5 | 4 | ja | b5 → K4 | K4 | K4 | D4: 4/4 | OK | formeel: staat niet op NCTV-lijst; geen gevolg (D4) |
| rijk-rws-ot | Operationele technologie waterstaat (sluizen, kunstwerken) | kritiek | ja | 5 | 4 | nee | b5 → K4 | K4 | K4 | D2: 3/4 | OK | NCTV: keren en beheren waterkwantiteit |
| rijk-kamerstukken | Informatievoorziening Kamerstukken en Ministerraad | kern | nee | 3 | 2 | nee | b3 → K2 | K2 | K2 | D3: 3/3 | OK |  |
| rijk-rijksmail | Rijksbrede e-mail en kantoorautomatisering | kern | nee | 4 | 3 | nee | b4 → K3 | K3 | K3 | D3: 3/4 | OK |  |
| rijk-onderwijs | Studiefinanciering en onderwijsregistratie (DUO) | kern | nee | 3 | 3 | nee | b3 → K2 | K2 | K2 | D2: 2/2 | **TWIJFEL** | maandelijkse studiefinanciering, toch lager dan uitkeringen |
| prov-ov | Concessie openbaar vervoer | ondersteunend | nee | 2 | 3 | nee | b2 → K1 | K1 | K1 | D1: 2/2 | **TWIJFEL** | heel ov lager dan leerlingenvervoer |
| prov-wegen | Provinciale wegen en kunstwerken | ondersteunend | nee | 2 | 2 | nee | b2 → K1 | K1 | K1 | D1: 2/2 | OK |  |
| prov-natuur | Natuurbeheer en stikstofmaatregelen | ondersteunend | nee | 1 | 1 | nee | b1 → K1 | K1 | K1 | D2: 2/2 | OK |  |
| prov-subsidies | Subsidieverlening en -beheer | ondersteunend | nee | 2 | 2 | nee | b2 → K1 | K1 | K1 | D2: 2/2 | OK |  |
| prov-omgeving | Omgevingsdienst en vergunningverlening | kern | nee | 3 | 3 | nee | b3 → K2 | K2 | K2 | D2: 2/2 | OK | anker vergunningen K2 |
| prov-gis | Geo-informatie en ruimtelijke data provincie | ondersteunend | nee | 2 | 1 | nee | b2 → K1 | K1 | K1 | D1: 2/2 | OK |  |
| ws-keringen | Waterkeringen en dijkversterking | kern | nee | 3 | 3 | ja | b3 → K2 | K2 | K2 | D3: 3/4 | **TWIJFEL** | 'keren' is vitaal proces; formeel? |
| ws-zuivering | Afvalwaterzuivering (RWZI) en procesautomatisering | kern | nee | 4 | 4 | ja | b4 → K3 | K3 | K3 | D3: 3/4 | OK |  |
| ws-scada | SCADA en telemetrie waterbeheer | kern | nee | 5 | 4 | nee | b5 → K4; stap0 kern → K3 | K3 | K3 | D2: 3/3 | **FOUT** | zelfde vitale proces als rijk-rws-ot (K4) |
| ws-belasting | Waterschapsbelastingen en heffing | kern | nee | 3 | 2 | nee | b3 → K2 | K2 | K2 | D2: 2/2 | OK | anker belastinginning K2 |
| ws-peilbeheer | Peilbeheer en sensoren | kern | nee | 4 | 3 | nee | b4 → K3 | K3 | K3 | D2: 3/3 | OK |  |

## De vier FOUT-gevallen

### 1. `vei-crisis` Crisisbeheersing en meldkamersystemen: K3, hoort K4

Bewijs:
- Anker in `MATRIX-K-D.md` hoofdstuk 2: K4 = "DigiD, meldkamer 112, betalingen uitkeringen". De enige tendersoort met meldkamersystemen komt op K3.
- NCTV, lijst vitale processen: "Communication with and between emergency services via 112 and C2000" (sector openbare orde en veiligheid). Dat is precies de definitie van `formeel` in `matrix-k-d.yaml` (K-S0-formeel: "vitaal").
- Eigen bronnen van het team spreken de tabel tegen: `applicatiefamilies.yaml` geeft de familie `meldkamer` stap 0 kritiek, formeel, K4; `seal-formule.yaml` noemt bij taak 4 als anker "112 en meldkamers, DigiD".
- Oorzaak: de mechanische afleiding nam de vaste waarde per tendersoort (taak 3) en liet de ophoging door het signaalwoord `meldkamer` (taak minstens 4) uit de kalibratie van v3 vallen. Taak 3 werd "kern", en kern begrenst op K3.

Voorstel:
```yaml
vei-crisis: {stap0: kritiek, formeel: true, b: 5, vervangtijd_band: 3, d: 2, atlas: null, verzwaring: true, onderbouwing: "Meldkamer 112 en C2000 staan op de lijst vitale processen van de NCTV: geen uur zonder. Vervangen duurt tot een jaar. Gewone persoonsgegevens of interne gegevens; valt onder de verzwaring voor openbare orde en veiligheid."}
```
Gevolg: bij D2 (de D van de soort) nu K3, SEAL 3 (streef 3), straks K4, SEAL 3 (streef 4); bij D3 nu K3, SEAL 3 (streef 4), straks K4, SEAL 3 (streef 4). De eis blijft 3 (K4 geeft bij D2 ook 3, en de verzwaring kan niet boven 3); het streefniveau wordt 4.

Onzekerheid: de soort is breder dan de meldkamer (ook crisisbeheersing, bijvoorbeeld een crisisinformatiesysteem). Een crisissysteem zonder meldkamerfunctie is geen K4. De tabel kent één waarde per soort, dus de zwaarste functie bepaalt. Wie dat te grof vindt, moet de soort splitsen.

### 2. `ws-scada` SCADA en telemetrie waterbeheer: K3, hoort K4

Bewijs:
- NCTV, lijst vitale processen: "Water quantity control and management" (keren en beheren waterkwantiteit). Rijkswaterstaat en de waterschappen voeren dat proces samen uit.
- `rijk-rws-ot` (sluizen, kunstwerken) rust op hetzelfde vitale proces en staat op kritiek, formeel, b5, K4. `ws-scada` heeft dezelfde b5 en dezelfde band 4, maar stap 0 kern, en komt daardoor op K3. Twee soorten met dezelfde grond krijgen een verschillende K.
- Oorzaak: in de kalibratie van v3 heeft `rijk-rws-ot` taak 4 en `ws-scada` taak 3. Het signaalwoord `scada|gemalen|sluizen|waterkering` tilde `ws-scada` daar niet op tot 4.

Voorstel:
```yaml
ws-scada: {stap0: kritiek, formeel: true, b: 5, vervangtijd_band: 4, d: 2, atlas: null, verzwaring: false, onderbouwing: "Besturing van gemalen en keringen hoort bij het vitale proces keren en beheren waterkwantiteit (NCTV): hooguit een paar uur zonder. Pas na meer dan een jaar te vervangen. Gewone persoonsgegevens of interne gegevens."}
```
Gevolg: bij D2 (de D van de soort) nu K3, SEAL 3 (streef 3), straks K4, SEAL 3 (streef 4); bij D3 nu K3, SEAL 3 (streef 4), straks K4, SEAL 3 (streef 4). Eis blijft 3, streef wordt 4.

Onzekerheid: of een individueel waterschap schriftelijk als vitale aanbieder is aangewezen staat niet in de openbare lijst; de lijst noemt het proces, niet de organisaties. Het argument is de gelijke behandeling met `rijk-rws-ot`.

### 3. `rijk-uitkeringen` Uitkeringsuitvoering (UWV, SVB): K3, anker zegt K4

Bewijs:
- Anker in `MATRIX-K-D.md` hoofdstuk 2: "betalingen uitkeringen" staat als voorbeeld bij K4. De tabel geeft K3 (kern, b4).
- `applicatiefamilies.yaml`, familie `uitkeringen`: stap 0 kritiek, B3, B4 en B7 op 5, K4 ("Betalingen van levensonderhoud; geen minuut zonder").
- De toets (`data/toets.yaml`) noemt een proces ook kritiek zonder formele aanwijzing: "ernstige gevolgen bij uitval (van 72 uur) en geen betrouwbare noodoplossing". De mechanische afleiding kent "kritiek" alleen toe bij taak 4 (NCTV-lijst), en dat is smaller dan de toets.

Voorstel, als het anker blijft staan:
```yaml
rijk-uitkeringen: {stap0: kritiek, formeel: false, b: 5, vervangtijd_band: 4, d: 3, atlas: null, verzwaring: false, onderbouwing: "Betalingen van levensonderhoud (anker K4): op een betaaldag kan de dienst geen uur uitvallen en er is geen betrouwbare noodoplossing. Niet formeel aangewezen als vitaal. Pas na meer dan een jaar te vervangen. BSN in bulk en financiele gegevens."}
```
Gevolg: bij D3 (de D van de soort) nu K3, SEAL 3 (streef 4), straks K4, SEAL 3 (streef 4). Voor het SEAL-niveau verandert er niets: eis 3 en streef 4 staan er al (D3, band 4).

Onzekerheid, eerlijk gezegd: inhoudelijk is K3 goed te verdedigen. Uitkeringen worden in batches betaald; een storing van vier uur houdt geen betaling tegen, een storing van een dag op de betaaldag wel. Uitkeringsbetalingen staan niet op de NCTV-lijst (daar staat het betalingsverkeer van banken), dus `formeel` blijft `false`. De fout zit in de tegenspraak tussen tabel en anker. Die is op twee manieren op te lossen: de tabel naar K4 (regel hierboven), of het anker in `MATRIX-K-D.md` en de familie `uitkeringen` naar K3. Omdat de uitkomst gelijk blijft, is de keuze vooral een kwestie van een kloppend verhaal voor de jury.

### 4. `fys-woz` Taxatie WOZ en gemeentelijke belastingen: K2 klopt, verzwaring ontbreekt

Bewijs:
- K2 spoort met het anker "belastinginning = K2".
- De eigen regel voor verzwaring (`matrix-k-d.yaml`: "brongegevens basisregistratie"; `seal-formule.yaml`, ondergrens onder c: "brongegevens van een basisregistratie waarvan u bronhouder bent (BRP, BRK, BAG, BGT, WOZ, ...)") noemt de WOZ met naam. De gemeente is bronhouder van de WOZ en van de BAG; beide zitten in de datasoorten van deze soort (`woz`, `gemb`, `bag`). Toch staat `verzwaring: false`.
- `vervangtijd_band: 2` (3 maanden) wijkt af van de eigen standaard in `MATRIX-K-D.md` 7b punt 6: standaard-SaaS 3 tot 12 maanden (band 3), basisregistraties langer dan een jaar (band 4). De familie `belastingen-woz` rekent met band 4.

Voorstel (verzwaring aan, band 3):
```yaml
fys-woz: {stap0: kern, formeel: false, b: 3, vervangtijd_band: 3, d: 2, atlas: null, verzwaring: true, onderbouwing: "Aanslagen kunnen een week wachten; een belastingpakket met koppelingen vervangen duurt tot een jaar; namen, adressen en waarden van woningen. De gemeente is bronhouder van de basisregistratie WOZ: verzwaring."}
```
Gevolg: bij D2 (de D van de soort) nu K2, SEAL 2 (streef 2), straks K2, SEAL 3 (streef 3); bij D3 nu K2, SEAL 3 (streef 3), straks K2, SEAL 3 (streef 4). K blijft K2; de eis gaat van 2 naar 3 door de verzwaring. Met band 4 in plaats van 3 wordt K zelf K3 en is de eis ook zonder verzwaring 3.

Onzekerheid: de soort is deels een taxatiedienst. Een taxatiebureau dat alleen waarden levert en de registratie niet beheert, valt strikt genomen niet onder "brongegevens". De tabel kent één waarde per soort; de zwaarste functie (de WOZ-administratie) bepaalt.

## De veertien TWIJFEL-gevallen

Bij elk geval: wat er nu staat, het argument voor en tegen, de regel die ik zou voorstellen als het Kantoor de andere kant kiest, en het gevolg. "Hoe lang kan een overheid zonder" is steeds een inschatting; ik baseer hem op de eigen ankers, de eigen familietabel, de toetsdefinities en de vergelijking met soorten die er vlak naast liggen.

### Met gevolg voor de eis

**`ict-soc` Security Operations Center en logmonitoring (kern, b4, K3; SEAL 3).**
- Voor de huidige waarde: `MATRIX-K-D.md` hoofdstuk 7b punt 7 zegt dat logging altijd minstens ATLAS-profiel B (SEAL 3) krijgt; de familie `soc-logging` is ook kern en K3.
- Ertegen: de toets noemt een proces "ondersteunend" als het "vooral helpt bij sturing, planning of beheer; de hoofdtaak kan voorlopig doorgaan". Een SOC is beheer: valt het uit, dan draait de gemeente door. Ondersteunend begrenst op K2.
- Andere kant: `ict-soc: {stap0: ondersteunend, formeel: false, b: 4, vervangtijd_band: 2, d: 2, atlas: null, verzwaring: false, onderbouwing: "Bewaking en logmonitoring is beheer: de hoofdtaak gaat voorlopig door (ondersteunend). Een dag zonder zicht is al een risico; binnen 3 maanden te vervangen. Gewone persoonsgegevens of interne gegevens."}`
- Gevolg: bij D2 (de D van de soort) nu K3, SEAL 3 (streef 3), straks K2, SEAL 2 (streef 2); bij D3 nu K3, SEAL 3 (streef 3), straks K2, SEAL 3 (streef 3). Mijn inschatting: laat K3 staan. De hogere uitkomst is de bedoelde, maar hij hoort eigenlijk uit het ATLAS-profiel te komen en niet uit stap 0.

**`fys-riolering` Riolering en watersystemen (kern, b3, K2; SEAL 2).**
- Ertegen: een storing aan een rioolgemaal geeft bij regen binnen uren tot een dag overlast; "binnen een week opgelost" is ruim. De soort staat nu gelijk aan `fys-verlichting` (b3) en lager dan `fys-verkeer` (b4), `ws-peilbeheer` (b4) en `ws-zuivering` (b4), terwijl inzameling van stedelijk afvalwater in NIS2 een sector van hoge kritikaliteit is.
- Voor de huidige waarde: de soort bestaat in aanbestedingen vooral uit werken (aanleg, relinen, onderhoud), en die kunnen wachten.
- Andere kant: `fys-riolering: {stap0: kern, formeel: false, b: 4, vervangtijd_band: 2, d: 1, atlas: null, verzwaring: false, onderbouwing: "Een storing aan een rioolgemaal moet binnen een dag verholpen zijn, anders loopt het riool over; een andere partij kost maanden; vooral kaarten en metingen."}`
- Gevolg: bij D1 (de D van de soort) nu K2, SEAL 2 (streef 2), straks K3, SEAL 3 (streef 3); bij D3 nu K2, SEAL 3 (streef 3), straks K3, SEAL 3 (streef 3).

**`rijk-onderwijs` Studiefinanciering en onderwijsregistratie (kern, b3, K2; SEAL 2).**
- Ertegen: studiefinanciering is een maandelijkse betaling van levensonderhoud aan honderdduizenden studenten, vergelijkbaar met `rijk-uitkeringen` (b4) en de toeslagen in `rijk-belasting` (b4). Dat de drie verschillen, komt uit de kalibratie van v3 (tijd 2 tegenover tijd 3), niet uit een inhoudelijk argument.
- Voor de huidige waarde: de onderwijsregistratie (diploma's, inschrijvingen) kan een week zonder.
- Andere kant: `rijk-onderwijs: {stap0: kern, formeel: false, b: 4, vervangtijd_band: 3, d: 2, atlas: null, verzwaring: false, onderbouwing: "Studiefinanciering is een maandelijkse betaling van levensonderhoud, net als een uitkering: hooguit een dag zonder. In maximaal een jaar te vervangen; bevat gewone persoonsgegevens of interne gegevens."}`
- Gevolg: bij D2 (de D van de soort) nu K2, SEAL 2 (streef 2), straks K3, SEAL 3 (streef 3); bij D3 nu K2, SEAL 3 (streef 4), straks K3, SEAL 3 (streef 4). (De D van deze soort is voor de andere controleur; bij D3 is de eis hoe dan ook 3.)

### Met gevolg voor alleen het streefniveau

**`ict-iam` Identiteits- en toegangsbeheer (kern, b4, K3).**
- Ertegen: de eigen familietabel geeft `iam` stap 0 kritiek, b5, K4 ("als dit uitvalt, valt alles uit"); de erfregel van v3 zegt dat inlog de taak overneemt van het proces dat erachter zit.
- Voor de huidige waarde: bij een gemeente is het zwaarste proces achter de inlog K3 (burgerzaken). Geërfd wordt dan hooguit K3. K4 klopt alleen als de inlog een K4-proces draagt.
- Andere kant: `ict-iam: {stap0: kritiek, formeel: false, b: 5, vervangtijd_band: 3, d: 2, atlas: null, verzwaring: false, onderbouwing: "Identiteit en toegang: valt dit uit, dan valt alles uit wat erachter zit (erfregel). In maximaal een jaar te vervangen. Gewone persoonsgegevens of interne gegevens."}`
- Gevolg: bij D2 (de D van de soort) nu K3, SEAL 3 (streef 3), straks K4, SEAL 3 (streef 4); bij D3 nu K3, SEAL 3 (streef 4), straks K4, SEAL 3 (streef 4). De twee tabellen van het team spreken elkaar hier tegen; kies er een.

**`ict-dms` Documentbeheer en e-depot (kern, b2, K1).**
- Ertegen: in v3 staat tijd 1 = "schade ontstaat binnen een week". De eigen definitie noemt "hooguit een week zonder" K2. De afleiding `b = tijd + 1` maakt er b2 van (K1), en de onderbouwing zegt "kan een week tot een maand zonder". Zie ook "De 47 afgeleide soorten", punt 2.
- Voor de huidige waarde: het anker "archief = K1" past bij het e-depot.
- Andere kant: `ict-dms: {stap0: kern, formeel: false, b: 3, vervangtijd_band: 3, d: 2, atlas: null, verzwaring: false, onderbouwing: "Afgeleid uit de kalibratie: de schade ontstaat binnen een week, dus de dienst kan hooguit een week zonder; in maximaal een jaar te vervangen; bevat gewone persoonsgegevens of interne gegevens."}`
- Gevolg: bij D2 (de D van de soort) nu K1, SEAL 2 (streef 2), straks K2, SEAL 2 (streef 2); bij D3 nu K1, SEAL 3 (streef 3), straks K2, SEAL 3 (streef 4). Dit is de enige van de dertien soorten met tijd 1 waar het verschil iets doet, en alleen als de ambtenaar zware gegevens aanvinkt (D3 met band 3 en K2 geeft streef 4).

### Zonder gevolg voor eis of streef (wel voor de K die de ambtenaar ziet)

**`soc-wmo`, `soc-jeugd`, `soc-beschermd` (kern, b3, K2).**
- Ertegen: het anker noemt "zaaksysteem sociaal domein" bij K3 en de familie `sociaal-domein` is K3 ("zorg aan kwetsbare inwoners mag niet stilvallen"). Bij `soc-beschermd` zegt de onderbouwing zelf "opvang moet doorgaan" en kiest toch b3; bij `soc-jeugd` hoort crisis- en residentiële hulp, die geen week kan stilliggen.
- Voor de huidige waarde: deze drie soorten zijn inkoop van zorg, geen zaaksysteem. Huishoudelijke hulp en ambulante begeleiding kunnen een paar dagen zonder; de administratie een week.
- Andere kant: `soc-wmo: {stap0: kern, formeel: false, b: 4, vervangtijd_band: 3, d: 3, atlas: null, verzwaring: false, onderbouwing: "Begeleiding en hulp aan kwetsbare inwoners kan hooguit een dag stilvallen; vervangen duurt maanden tot een jaar; het dossier bevat gezondheidsgegevens."}` en hetzelfde (`b: 4`) voor `soc-jeugd` en `soc-beschermd`.
- Gevolg: bij D3 (de D van de soort) nu K2, SEAL 3 (streef 4), straks K3, SEAL 3 (streef 4). Geen verschil, want D3 geeft al eis 3.
- Let op: er is geen tendersoort voor het zaaksysteem sociaal domein zelf. Wie dat inkoopt, kiest `ict-zaak` (K2). Het anker K3 is dus met geen enkele soort te halen.

**`inh-salaris` (kern, b4, K3) en `rijk-pdirekt` (kern, b3, K2).**
- Dezelfde functie (salaris en personeelsadministratie) krijgt bij de gemeente een hogere K dan bij het Rijk. De ene is met de hand ingevuld ("een dag uitstel is al een probleem"), de andere afgeleid (tijd 2).
- Welke klopt: salaris loopt één keer per maand, met dagen speling en een noodoplossing (de betaalbatch van vorige maand herhalen). Dat pleit voor K2 bij beide. Wie de betaaldag als maatstaf neemt, komt bij beide op K3.
- Voorstel (gelijk trekken op K2): `inh-salaris: {stap0: kern, formeel: false, b: 3, vervangtijd_band: 3, d: 3, atlas: null, verzwaring: false, onderbouwing: "Salarissen worden een keer per maand betaald; een week uitval is op te vangen, zoals bij de salarisdienst van het Rijk; vervangen tot een jaar; BSN en bankgegevens van alle medewerkers."}`. Of andersom bij `rijk-pdirekt`: `b: 4`.
- Gevolg: bij D3 (de D van de soort) nu K3, SEAL 3 (streef 4), straks K2, SEAL 3 (streef 4). Geen verschil in eis of streef.

**`prov-ov` Concessie openbaar vervoer (ondersteunend, b2, K1).**
- Ertegen: de onderbouwing redeneert vanuit de provincie ("zelf niet afhankelijk van het systeem"), terwijl de andere niet-ICT-soorten redeneren vanuit de dienst aan inwoners. Daardoor staat het hele openbaar vervoer (b2) lager dan `soc-leerlingenvervoer`, `soc-wmo-vervoer` en `fys-afval` (alle b3). Openbaar vervoer is een primaire taak van de concessieverlener, dus kern.
- Voor de huidige waarde: regionaal busvervoer staat niet op de NCTV-lijst (wel hoofdspoor en hoofdwegennet); de gegevens zijn openbaar.
- Andere kant: `prov-ov: {stap0: kern, formeel: false, b: 3, vervangtijd_band: 3, d: 1, atlas: null, verzwaring: false, onderbouwing: "Reizigers kunnen het openbaar vervoer hooguit een week missen, net als leerlingenvervoer; een andere vervoerder vraagt een aanbesteding; dienstregelingen zijn openbaar."}`
- Gevolg: bij D1 (de D van de soort) nu K1, SEAL 2 (streef 2), straks K2, SEAL 2 (streef 2); bij D3 nu K1, SEAL 3 (streef 3), straks K2, SEAL 3 (streef 4). Pas bij b4 (een dag) wordt de eis 3; dat vind ik te hoog voor een busconcessie.

**`vei-evenementen` Evenementen- en horecavergunningen met toezicht (ondersteunend, b2, K1).**
- Ertegen: het anker zegt vergunningen = K2, en `fys-vergunningen` en `prov-omgeving` staan op kern, b3, K2. Vergunningverlening is een primair proces met wettelijke beslistermijnen.
- Voor de huidige waarde: het aantal aanvragen is klein en een week vertraging is zelden een probleem.
- Andere kant: `vei-evenementen: {stap0: kern, formeel: false, b: 3, vervangtijd_band: 2, d: 2, atlas: null, verzwaring: false, onderbouwing: "Vergunningen kennen wettelijke beslistermijnen en kunnen hooguit een week wachten (anker vergunningen K2); vervangen in maanden; namen en adressen van organisatoren."}`
- Gevolg: bij D2 (de D van de soort) nu K1, SEAL 2 (streef 2), straks K2, SEAL 2 (streef 2); bij D3 nu K1, SEAL 3 (streef 3), straks K2, SEAL 3 (streef 3).

**`ws-keringen` Waterkeringen en dijkversterking (kern, niet formeel, b3, K2).**
- Ertegen: "keren" is letterlijk het vitale proces van de NCTV-lijst. Met `stap0: kritiek` en `formeel: true` geldt minstens K3.
- Voor de huidige waarde: de soort is vooral inkoop van dijkversterking (werken); die kan weken stilliggen. De bediening van keringen zit in `ws-scada`.
- Andere kant: `ws-keringen: {stap0: kritiek, formeel: true, b: 3, vervangtijd_band: 3, d: 3, atlas: null, verzwaring: true, onderbouwing: "Keren van water staat op de lijst vitale processen (NCTV); dijkwerk kan niet lang stilliggen; vervangen tot een jaar; gegevens over kwetsbare plekken van de waterveiligheid."}`
- Gevolg: bij D3 (de D van de soort) nu K2, SEAL 3 (streef 4), straks K3, SEAL 3 (streef 4).

**`ict-burgerzaken` Applicatie burgerzaken (kern, niet formeel, b4, K3).**
- K3 klopt met het anker "burgerzaken aan de balie = K3".
- Twijfel over `stap0` en `formeel`: de NCTV-lijst noemt "Basic registrations of persons and organisations", en de familie `burgerzaken-brp` staat op kritiek en formeel. Daartegenover: het vitale proces is de landelijke BRP-voorziening, niet het pakket van één gemeente.
- Andere kant: `ict-burgerzaken: {stap0: kritiek, formeel: true, b: 4, vervangtijd_band: 3, d: 2, atlas: null, verzwaring: true, onderbouwing: "De balie kan hooguit een dag zonder. De basisregistratie personen staat op de lijst vitale processen (NCTV). In maximaal een jaar te vervangen; gewone persoonsgegevens of interne gegevens; brongegevens basisregistratie, dus verzwaring."}`
- Gevolg: bij D2 (de D van de soort) nu K3, SEAL 3 (streef 3), straks K3, SEAL 3 (streef 3); bij D3 nu K3, SEAL 3 (streef 4), straks K3, SEAL 3 (streef 4). Niets verandert; het is een kwestie van een kloppend etiket.

## De 47 afgeleide soorten

De afleiding klopt rekenkundig: voor alle 47 soorten uit `seal-formule.yaml` (`kalibratie.per_tendersoort`) zijn `b`, `stap0`, `formeel`, `vervangtijd_band`, `d` en `verzwaring` precies wat de kop van het bestand belooft (0 afwijkingen op 6 velden). De 47 soorten met "Afgeleid uit de kalibratie" in de onderbouwing zijn precies die 47.

Inhoudelijk levert de afleiding vier dingen op die niet kloppen of schuren:

1. **De ophoging door signaalwoorden is weggevallen.** In v3 tilde een woord in de titel de taak op (`meldkamer` naar 4, `scada`/`gemalen`/`waterkering` naar 3 met tijd 4). De tabel per soort gebruikt alleen de vaste waarde. Gevolg: `vei-crisis` en `ws-scada` zijn kern in plaats van kritiek (FOUT 1 en 2).
2. **Tijd 1 valt een klasse te laag.** v3: tijd 1 = "tot een week", tijd 0 = "langer dan een week". Eigen definitie: K2 = hooguit een week, K1 = een week tot een maand of langer. Tijd 1 hoort dus bij K2 (b3), maar `b = tijd + 1` geeft b2 (K1). Dit raakt 13 soorten: `ict-dms`, `ict-bi`, `ict-ai`, `ict-web`, `ict-maatwerk`, `ict-gis`, `ict-iot`, `ict-tenderplatform`, `fac-print`, `vei-anpr`, `prov-gis`, `rijk-statistiek`, `rijk-subsidies`. Omdat K1 en K2 in de matrix dezelfde rij hebben, verandert de eis nergens; alleen bij `ict-dms` kan het streefniveau schuiven (zie TWIJFEL). Voor twaalf van de dertien vind ik K1 inhoudelijk ook gewoon goed (de ankers intranet en archief zijn K1). Wel wringt de tekst: de onderbouwing zegt bij deze soorten "kan een week tot een maand zonder", terwijl de bron "schade binnen een week" zegt. Bij `ict-pentest` en `inh-ict` (tijd 0) staat "een maand of langer", terwijl de bron "langer dan een week" zegt. Dat is netter te maken met een andere zin; de waarde hoeft niet te wijzigen.
3. **"Kritiek" is smaller gemaakt dan de toets.** De afleiding geeft alleen taak 4 (NCTV-lijst) stap 0 kritiek. De toets noemt ook "ernstige gevolgen bij uitval van 72 uur en geen betrouwbare noodoplossing" kritiek. Taak 3 in v3 ("een wettelijke taak kan ook met een omweg niet worden uitgevoerd") ligt daar dicht bij, maar wordt kern. Alleen zichtbaar bij b5: `rijk-uitkeringen` (FOUT 3, via het anker), `ict-datacenter` (zie hieronder).
4. **`formeel: true` bij `rijk-inlichtingen` heeft geen bron.** De inlichtingendiensten staan niet op de NCTV-lijst (wel "inzet defensie" en "inzet politie"). Geen gevolg: b5 met kritiek geeft K4 ook zonder `formeel`, en D4 bepaalt het niveau. Oordeel OK, etiket onzeker.

## Begrenzingen: per geval terecht?

| Soort | Wat gebeurt er | Terecht? |
|---|---|---|
| `ict-datacenter` | b5, kern drukt K4 naar K3 | Ja, als standaard. Een datacenter van een gemeente is niet formeel kritiek. Maar de erfregel van v3 (een dienst neemt de taak over van wat hij draagt) zit niet in de tabel: een datacenter dat DigiD of een meldkamer draagt hoort K4 te zijn, en dat kan de ambtenaar alleen met een + bij het Kantoor bereiken. |
| `vei-crisis` | b5, kern drukt K4 naar K3 | Nee, zie FOUT 1. |
| `ws-scada` | b5, kern drukt K4 naar K3 | Nee, zie FOUT 2. |
| `rijk-reisdocumenten` | b3 (K2), band 4 tilt naar K3 | Ja: de beveiligde productieketen is niet binnen een jaar te vervangen. Geen gevolg voor de eis (D3). |
| `rijk-gerubriceerd` | b3 (K2), band 4 tilt naar K3 | Ja. Geen gevolg (D4 geeft 4). |

**Wie haalt K4:** `rijk-defensie`, `rijk-logius`, `rijk-inlichtingen`, `rijk-rws-ot`. Drie van de vier hebben een grond op de NCTV-lijst (inzet defensie; digitale overheidsprocessen; keren en beheren waterkwantiteit).

**Wie ontbreekt bij K4:** `vei-crisis` (meldkamer, anker en NCTV) en `ws-scada` (zelfde vitale proces als `rijk-rws-ot`); `rijk-uitkeringen` volgens het eigen anker. Daarnaast ontbreken soorten: er is geen tendersoort voor de uitkeringsadministratie van een gemeente (bijstand; het dichtst bij komt `soc-reintegratie`, K2), voor politiesystemen ("inzet politie" is vitaal), voor back-up en herstel (familie `back-up-herstel`, K4) of voor het zaaksysteem sociaal domein (anker K3). Een ambtenaar die zoiets inkoopt krijgt de K van een soort die er maar half op lijkt.

**Kan een niet-ICT-soort te hoog uitkomen?** Schoonmaak, catering, inrichting, drukwerk, bouw, groen, ontwerp, inhuur: allemaal ondersteunend, b1 en band 0, dus K1. Zelfs als iemand daar b5 invult blijft het K1 (band 0 begrenst op K1, ondersteunend op K2): dubbel slot. De hoogste niet-ICT-soorten zijn `vei-brandweer`, `ws-zuivering`, `soc-ggd`, `soc-veilig-thuis` en `inh-salaris` (K3) en `fys-verkeer` (K3, deels techniek). Bij al deze past K3 bij de definitie "hooguit een dag zonder". Of een SEAL-niveau iets zegt over een brandweerwagen is een vraag over de reikwijdte van het model (v3 gaf buiten de cloud geen SEAL; de matrix geeft elke soort minstens 2); dat is het deel van de controleur van het model.

## Onderlinge consistentie

Per groep de K van vergelijkbare soorten; uitschieters staan bij FOUT of TWIJFEL.

| Groep | Soorten en K | Oordeel |
|---|---|---|
| Vitale techniek water | `rijk-rws-ot` K4; `ws-scada` K3; `ws-peilbeheer` K3; `ws-zuivering` K3; `ws-keringen` K2 | `ws-scada` uitschieter (FOUT 2); `ws-keringen` twijfel |
| Betalingen aan burgers en personeel | `rijk-uitkeringen` K3; `rijk-belasting` (toeslagen) K3; `inh-salaris` K3; `rijk-pdirekt` K2; `rijk-onderwijs` K2 | niet in lijn (FOUT 3, twee keer TWIJFEL) |
| Vergunningen | `fys-vergunningen` K2; `prov-omgeving` K2; `ict-zaak` K2; `vei-evenementen` K1 | `vei-evenementen` uitschieter (TWIJFEL) |
| Belastingen | `fys-woz` K2; `ws-belasting` K2; `rijk-belasting` K3 | in lijn met het anker; `rijk-belasting` hoger door toeslagen en band 4 |
| Vervoer | `soc-leerlingenvervoer` K2; `soc-wmo-vervoer` K2; `prov-ov` K1 | `prov-ov` uitschieter (TWIJFEL) |
| Zorg in het sociaal domein | `soc-veilig-thuis` K3; `soc-ggd` K3; `soc-wmo`, `soc-jeugd`, `soc-beschermd`, `soc-jgz`, `soc-schuld`, `soc-reintegratie`, `soc-fraude` K2 | intern consistent; botst met het anker en de familietabel (TWIJFEL) |
| Dragende ICT | `ict-iaas`, `ict-m365`, `ict-iam`, `ict-integratie`, `ict-netwerk`, `ict-datacenter`, `ict-soc`, `ict-contact` K3; `ict-werkplek`, `ict-beheer`, `ict-saas` K2 | consistent; `ict-iam` en `ict-soc` twijfel |
| Openbare ruimte | `fys-verkeer` K3; `fys-afval`, `fys-riolering`, `fys-verlichting` K2; onderhoud, groen, wegen K1 | `fys-riolering` gelijk aan verlichting (TWIJFEL) |
| Facilitair, inhuur, bouw | alle K1, behalve `fac-beveiliging` K2 en `inh-salaris` K3 | consistent |
| Veiligheid | `vei-crisis` K3; `vei-brandweer` K3; `vei-camera`, `vei-boa`, `vei-persoonsgericht` K2; `vei-anpr`, `vei-bibob`, `vei-evenementen` K1 | `vei-crisis` te laag (FOUT 1) |

Vergelijking met de eigen familietabel (`applicatiefamilies.yaml`), waar de twee tabellen van het team een andere K geven: `meldkamer` K4 tegenover `vei-crisis` K3; `uitkeringen` K4 tegenover `rijk-uitkeringen` K3; `iam` K4 tegenover `ict-iam` K3; `sociaal-domein` K3 tegenover `soc-wmo` en `soc-jeugd` K2; `belastingen-woz` K3 tegenover `fys-woz` K2 (hier volgt de tendersoort het anker en de familie niet); `website` K2 en `gis` K2 tegenover `ict-web` en `ict-gis` K1 (geen gevolg). De site rekent met `kd-per-soort.yaml`; de familietabel staat alleen in de documentatie. Als de jury beide ziet, zijn dit de plekken waar ze elkaar tegenspreken.

## Opmerkingen zonder oordeel per soort

- **`stap0: ondersteunend` wordt in de handmatige soorten gebruikt als "minder belangrijk"**, niet in de betekenis van de toets (sturing, planning, beheer). Diensten aan inwoners zoals `soc-leerlingenvervoer`, `soc-wmo-vervoer`, `soc-hulpmiddelen`, `soc-clientondersteuning`, `soc-inburgering`, `soc-kinderopvang`, `fys-verlichting`, `fys-parkeren`, `vei-bibob` en `prov-subsidies` zijn uitvoerend en dus kern. Geen gevolg voor K: `b` is bij al deze soorten hooguit 3, en ondersteunend laat K2 toe. Het gaat wel mis zodra iemand een van deze soorten later op b4 zet.
- **Band 0 ("binnen 3 dagen") staat bij 15 handmatige soorten (17 in totaal)** (schoonmaak, catering, bouw, ontwerp, inhuur, advies, juridisch). Een nieuwe aannemer of advocaat contracteren duurt weken tot maanden; de eigen standaard (7b punt 6) noemt voor facilitair 2 weken (band 1), en v3 vraagt bij band 0 en 1 een exitplan als bewijs. Geen gevolg voor K (b1 geeft al K1), maar band 0 zet K voorgoed vast op K1.
- **De verzwaring verandert bij geen van de 14 soorten waar hij aan staat de uitkomst.** Overal is de eis al 3 door K3 of door D3, en de verzwaring gaat niet boven 3. De enige soort waar hij iets zou doen is `fys-woz`, en daar staat hij uit (FOUT 4). `ict-gis` en `prov-gis` bevatten kopieën van BAG, BGT en BRO; v3 rekent "elke kopie" mee, maar SEAL 3 voor een kaartviewer met open data lijkt me niet de bedoeling. Laten staan, wel als bewuste keuze opschrijven.
- **De omschrijving van `formeel` in `matrix-k-d.yaml` is te ruim:** "vitaal, essentieel onder de Cyberbeveiligingswet". Sinds de Cyberbeveiligingswet geldt (15 augustus 2026) zijn alle ministeries, gemeenten, provincies, waterschappen en gemeenschappelijke regelingen essentiële entiteit. Dat is een etiket op de organisatie, niet op het proces; letterlijk gelezen zou elke soort formeel kritiek kunnen heten. De tabel gebruikt in de praktijk alleen de NCTV-lijst. Voorstel voor de tekst: "het proces staat op de lijst vitale processen van de NCTV, of het vakdepartement heeft de aanbieder schriftelijk als vitaal aangewezen".
- **`soc-veilig-thuis` (b4, K3):** het meldpunt is wettelijk dag en nacht bereikbaar, dus b5 is verdedigbaar. Kern begrenst op K3 en D4 geeft eis 4, dus geen gevolg.
- **`rijk-belasting` (K3) tegenover het anker "belastinginning = K2":** K3 komt door de toeslagen (betalingen) en zou met b3 door band 4 ook K3 worden. Geen probleem, wel goed om te weten als iemand naar het anker vraagt.

## Als u iets wijzigt

`kd-per-soort.yaml` is de bron. Na een wijziging: `python3 sites/wizard/tools/maak_matrix.py` (maakt `sites/wizard/js/matrix-regels.js`), `python3 sites/wizard/tests/maak_matrix_verwachtingen.py` (maakt `sites/wizard/tests/matrix-verwachtingen.json`), daarna de site opnieuw bouwen (`sites/wizard/bouw.py`, schrijft `sites/wizard/dist/`) en de tests draaien. De waarden staan ook in de gebouwde `sites/wizard/dist/ambtenaar.html`; zonder opnieuw bouwen rekent de ingeleverde site met de oude tabel. PR 39 raakt dezelfde 107 regels (het veld `wettelijk_minimum`), dus een wijziging op main geeft daar een samenvoegconflict per gewijzigde regel.

Mijn volgorde bij weinig tijd: (1) `vei-crisis` en `ws-scada`, omdat de jury het anker "meldkamer 112 = K4" kan narekenen; (2) het anker of de regel van `rijk-uitkeringen` gelijk trekken; (3) `fys-woz`, de enige fout die een eis verandert. De TWIJFEL-gevallen kunnen als open punten voor het Kantoor in de documentatie.

## Bronnen en wat ik niet kon nagaan

- Repo: `seal-formule/kd-per-soort.yaml`, `matrix-k-d.yaml`, `matrix.py`, `MATRIX-K-D.md`, `applicatiefamilies.yaml`, `seal-formule.yaml`, `contracten/generator/tenders.py`, `sites/wizard/js/matrix.js`, `sites/wizard/js/matrix-regels.js`.
- Starter-repo: `data/toets.yaml` (definities kritiek, kern, ondersteunend; schaal van de B-vragen), opgehaald van github.com/govtechnl/onegov3-inkooptafel.
- NCTV, lijst vitale processen: https://english.nctv.nl/topics/c/critical-infrastructure-protection (gelezen 10 dec 2026). De Nederlandse pagina (nctv.nl, "Overzicht vitale processen") laadt alleen met JavaScript en kon ik niet uitlezen; ik heb de Engelse lijst gebruikt. Die noemt onder "Government" drie processen (basisregistraties personen en organisaties, interconnectiviteit, elektronisch berichtenverkeer en informatieverschaffing). "Identificatie en authenticatie" (DigiD) stond in de oudere lijst en staat niet als aparte regel op de pagina die ik las; `rijk-logius` blijft formeel kritiek via de andere digitale overheidsprocessen.
- Cyberbeveiligingswet: in werking sinds 15 augustus 2026 (bericht rijksoverheid.nl van die datum; Stb. 2026, 187 en 189 volgens njb.nl); gemeenten, provincies, waterschappen en gemeenschappelijke regelingen zijn essentiële entiteit (vng.nl, artikel over Cbw en Wwke). Dit komt uit zoekresultaten; de wettekst zelf heb ik niet gelezen.
- Niet gebruikt: materiaal dat alleen via Alkemio is gedeeld.
- Niet nagegaan: of individuele organisaties (een waterschap, een veiligheidsregio) een schriftelijke aanwijzing als vitale aanbieder hebben; de D-waarden; de cellen van de matrix.
