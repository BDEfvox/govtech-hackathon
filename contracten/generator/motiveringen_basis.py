# -*- coding: utf-8 -*-
"""Motivering per artikel en bijlage, in de vorm van een rechterlijke overweging.
Concept, opgesteld met behulp van AI. Nog niet getoetst door een jurist. Geen juridisch advies.
Elke eis moet voldoen aan het proportionaliteitsbeginsel van art. 1.10 Aanbestedingswet 2012."""
MOTIVERING = {}
def M(id, grondslag, feiten, afweging, conclusie):
    MOTIVERING[id] = dict(grondslag=grondslag, feiten=feiten, afweging=afweging, conclusie=conclusie)

M('voorwerp',
  'Art. 1.10 Aanbestedingswet 2012: eisen staan in verhouding tot het voorwerp van de opdracht. Voorbeeld: art. 2 Haagse conceptovereenkomst e-depot (gelezen als samenvatting).',
  'Elk contract moet zeggen wat er wordt geleverd. Zonder koppeling aan de gegevens in bijlage A is niet te zien welk SEAL-niveau geldt.',
  'Lid 1 is gewoon contractgebruik en kost niets extra. Lid 2 is eigen afleiding: het koppelt het contract aan één datacompartiment. Zo gelden dure eisen alleen waar ze nodig zijn. Dat is de kern van proportionaliteit.',
  'De eis is proportioneel op elk niveau, omdat hij zelf het niveau begrenst.')
M('rangorde',
  'Geen wettelijke plicht. Het is gebruikelijk in Haagse en Hilversumse stukken (ESB eis 52 geeft de verwerkersovereenkomst voorrang).',
  'Een aanbesteding heeft veel stukken: leidraad, nota van inlichtingen, inschrijving, voorwaarden. Ze kunnen elkaar tegenspreken.',
  'Een vaste volgorde voorkomt discussie achteraf. Het kost de leverancier niets. De uitzondering voor persoonsgegevens volgt uit art. 28 AVG: de verwerkersovereenkomst moet leidend zijn voor die verwerking.',
  'De eis is proportioneel op elk niveau, omdat hij geen last legt maar duidelijkheid geeft.')
M('duur',
  'Geen wettelijke eis. Voorbeeld: ESB par. 1.4 en art. 3 Haagse conceptovereenkomst e-depot.',
  'De looptijd en de verlengopties zijn een keuze van de opdrachtgever. Ze hangen af van de markt en van de investering van de leverancier.',
  'De tekst laat de getallen open. Het artikel stelt geen eis aan de leverancier die met het SEAL-niveau samenhangt. Een te lange looptijd zou wel de overstap bemoeilijken; daarom blijft de keuze bij de opdrachtgever.',
  'De eis is proportioneel op elk niveau, omdat alleen de opdrachtgever de duur bepaalt.')
M('voorwaarden',
  'GIBIT 2025 (gemeenten) of ARBIT-2022 (Rijk). Rechtskeuze en bevoegde rechter: eigen invulling door de opdrachtgever.',
  'De opdrachtgever wil een kort contract. De algemene voorwaarden regelen de standaardzaken. Algemene voorwaarden van de leverancier zouden die regels doorkruisen.',
  'Het uitsluiten van leveranciersvoorwaarden is gebruikelijk bij overheidsopdrachten. Of GIBIT 2025 of ARBIT geldt, is een keuze van de jurist. Ik heb ARBIT alleen op naam gecontroleerd.',
  'De eis is proportioneel op elk niveau, omdat alleen de eigen standaardvoorwaarden worden toegepast.')
M('geen-persoonsgegevens',
  'EU Cloud Sovereignty Framework, definitie SEAL-0. AVG is niet van toepassing zonder persoonsgegevens (art. 2 AVG).',
  'Bij SEAL-0 staat de dienst onder volledige controle van niet-EU-partijen. Alleen openbare gegevens spelen een rol.',
  'Dit niveau is alleen te verantwoorden als de gegevens al openbaar zijn. Daarom is een melding bij twijfel nodig. Dat de gegevens openbaar zijn, is een feit dat de opdrachtgever zelf moet vaststellen. Het artikel is eigen afleiding uit de definitie van SEAL-0.',
  'De eis is proportioneel: hij is licht en voorkomt dat gevoelige gegevens ongemerkt op dit niveau belanden.')
M('verwerkersrelatie',
  'Art. 28 lid 3 AVG: verwerking door een verwerker gaat op grond van een overeenkomst. Zie ook ESB eis 52 en GIBIT 2025 art. 31.',
  'Vanaf niveau 1 gaat het om persoonsgegevens. De leverancier verwerkt die namens de opdrachtgever.',
  'De wet laat hier geen keuze. Een verwerkersovereenkomst is verplicht, ongeacht het niveau. Het lage niveau maakt de plicht niet lichter.',
  'De eis is verplicht en daarmee proportioneel op alle niveaus vanaf 1.')
M('doelbinding',
  'Art. 28 lid 3 onder a AVG (alleen op instructie) en ESB eis 53. Lid 2 is eigen afleiding.',
  'Cloudaanbieders gebruiken gegevens soms voor productverbetering of voor het trainen van AI-modellen. Dat staat niet vanzelf in elke standaardvoorwaarde.',
  'Lid 1 volgt de wet. Lid 2 maakt de wet concreet voor huidige diensten. Het kost een zorgvuldige leverancier niets, want hij mocht dit al niet. Het gebruik voor eigen doelen zou een nieuwe verwerkingsverantwoordelijke maken.',
  'De eis is proportioneel: hij herhaalt de wet en maakt hem controleerbaar.')
M('geheimhouding',
  'GIBIT 2025 art. 19 (twee jaar nawerking, boete 10.000 euro per overtreding). Termijn en bedrag blijven open.',
  'Elke leverancier komt in aanraking met vertrouwelijke informatie, ook bij openbare gegevens (denk aan configuraties en beveiligingsgegevens).',
  'Bij hogere niveaus kan een langere termijn passen. Dat is mijn eigen afleiding en geen eis uit een bron. De boete moet in verhouding staan tot de schade.',
  'De eis is proportioneel op elk niveau, omdat termijn en boete per niveau kunnen worden gekozen.')
M('locatie-1',
  'ESB eis 53 (verwerking binnen de EER); art. 44 tot en met 46 AVG (doorgifte met waarborgen).',
  'Het gaat om gegevens met lage impact. Verwerking buiten de EER kan voorkomen, bijvoorbeeld bij ondersteuning.',
  'Op niveau 1 is doorgifte met waarborgen en toestemming genoeg. Een verbod op alle doorgifte zou veel aanbieders uitsluiten, terwijl de impact laag is. Dat zou niet proportioneel zijn.',
  'De eis is proportioneel: EER als regel, doorgifte alleen met toestemming en waarborgen.')
M('locatie-2',
  'EU Cloud Sovereignty Framework, SEAL-2 en SOV-3; AVG art. 44 t/m 46. GIBIT 2025 art. 25 gaat over de Software Bill of Materials en niet over locatie van data; de locatie-eis is eigen afleiding.',
  'Het gaat om gewone persoonsgegevens en vertrouwelijke bedrijfsvoering (niveau 2) of om bijzondere en strafrechtelijke gegevens en kritieke processen (niveau 3). Back-ups en beheer op afstand zijn de bekende lekken in een EER-eis.',
  'Een eis die back-ups en beheer buiten beschouwing laat, zou de EU-rechtsgebieden uithollen. Daarom gelden ze mee. De EER is genoeg: een verbod op alles buiten de EU is pas nodig op niveau 4.',
  'De eis is proportioneel voor niveau 2 en 3, omdat hij strikt is waar de gegevens gevoelig zijn en niet verder gaat dan de EER.')
M('locatie-4',
  'EU Cloud Sovereignty Framework, SEAL-4 en SOV-3. Eigen afleiding.',
  'Het gaat om zeer kritieke gegevens. Metagegevens, logbestanden en ondersteuningsgegevens kunnen zelf gevoelig zijn.',
  'SEAL-4 vraagt volledige EU-controle. Daarom is ook tijdelijke toegang van buiten de EU uitgesloten. De Europese Commissie noemt dit niveau moeilijk haalbaar. De eis is dus zwaar en alleen te verdedigen als het risico dat echt rechtvaardigt.',
  'De eis is alleen proportioneel op niveau 4 en voor zeer kritieke gegevens.')
M('beveiliging-0',
  'GIBIT 2025 art. 32 (alleen de titel is gelezen). Eigen afleiding.',
  'Openbare gegevens hoeven niet geheim te blijven. Ze moeten wel kloppen en bereikbaar zijn.',
  'Een ISO-certificaat zou hier te veel vragen. Een algemene zorgplicht volstaat voor gegevens zonder vertrouwelijkheid.',
  'De eis is proportioneel: licht en gericht op beschikbaarheid en juistheid.')
M('beveiliging-1',
  'Art. 32 AVG; ESB eis 54 en 56 en document 15 (ISO 27001); BIO.',
  'Vanaf niveau 1 gaat het om persoonsgegevens. Een inbreuk kan mensen schaden. De opdrachtgever moet de beveiliging kunnen controleren.',
  'Een certificaat en een jaarlijkse toets maken beveiliging controleerbaar. Veel aanbieders hebben ISO 27001 al, dus de last is beperkt. De BIO is door mij alleen op naam gecontroleerd.',
  'De eis is proportioneel vanaf niveau 1, omdat hij bewijs vraagt dat een goede aanbieder al heeft.')
M('incidenten',
  'Art. 33 lid 2 AVG (verwerker meldt zonder onredelijke vertraging); ESB eis 55.',
  'De opdrachtgever moet een datalek binnen 72 uur melden aan de Autoriteit Persoonsgegevens. Dat lukt alleen als de leverancier snel meldt.',
  'De wet verplicht de melding zonder vertraging. De termijn in uren blijft open voor de opdrachtgever. Een korte termijn is zwaarder voor de leverancier, maar nodig om de 72 uur te halen.',
  'De eis is proportioneel vanaf niveau 1, omdat hij uit de wet volgt.')
M('versleuteling-1',
  'Art. 32 lid 1 onder a AVG (versleuteling als voorbeeld van een passende maatregel).',
  'Het gaat om gegevens met lage impact. Versleuteling beschermt tegen toegang van buiten.',
  'Standaardversleuteling door de leverancier is genoeg. Eigen sleutelbeheer is hier niet nodig, want de impact is laag. Meer vragen zou duurder zijn dan het risico rechtvaardigt.',
  'De eis is proportioneel op niveau 1.')
M('versleuteling-2',
  'Art. 32 lid 1 onder a AVG; EU Cloud Sovereignty Framework, SOV-3. Het sleutelbeheer is eigen afleiding.',
  'Op niveau 2 blijven afhankelijkheden van niet-EU-partijen bestaan. Het gaat om gewone persoonsgegevens en vertrouwelijke bedrijfsvoering.',
  'Eigen sleutelbeheer, of beheer door een EER-partij, beperkt wat niet-EU-partijen kunnen lezen. Het is minder zwaar dan een volledig EU-beheer en past bij de rest van niveau 2.',
  'De eis is proportioneel op niveau 2.')
M('versleuteling-3',
  'EU Cloud Sovereignty Framework, SEAL-3, SOV-3 en SOV-4. Eigen afleiding.',
  'Het gaat om bijzondere of strafrechtelijke gegevens, kritieke processen of zeer kritieke gegevens. Misbruik door beheerders of onder dwang van een derde land is hier het risico.',
  'Alleen met sleutels bij de opdrachtgever in de EU kan de leverancier technisch niet zelf bij de inhoud. Dat is zwaar. Het is nodig, want een belofte in het contract houdt een bevel van een derde land niet tegen. Versleuteling tijdens verwerking is "waar mogelijk": niet elke dienst kan dat nu.',
  'De eis is proportioneel op niveau 3 en 4.')
M('backup',
  'ESB eis 67 (herstel binnen 4 uur, ten hoogste 1 werkdag verlies, jaarlijkse test). Getallen blijven open.',
  'Elke dienst kan uitvallen. Ook openbare gegevens moeten na een storing terugkomen.',
  'Het artikel vraagt geen vaste getallen. De opdrachtgever kiest per niveau en per dienst. Een jaarlijkse test is licht en geeft zekerheid.',
  'De eis is proportioneel op elk niveau, omdat de zwaarte van de getallen vrij te kiezen is.')
M('personeel',
  'EU Cloud Sovereignty Framework, SEAL-3 en SOV-4. Eigen afleiding. Zie ook art. 32 AVG (personeel op instructie).',
  'Vanaf niveau 3 mag een niet-EU-partij hooguit marginale controle hebben. Beheerders met toegang zijn de grootste directe bron van invloed.',
  'Beheer vanuit de EU door EU-personeel is dan nodig om de soevereiniteit echt te maken. Een VOG is zwaar, maar past bij bijzondere gegevens. De eis kost veel en beperkt het aantal aanbieders. Daarom geldt hij niet voor niveau 2.',
  'De eis is proportioneel op niveau 3 en 4.')
M('audit-1',
  'Art. 28 lid 3 onder h AVG (de verwerker toont aan dat hij de verplichtingen naleeft).',
  'Op niveau 1 gaat het om lage impact. Controle ter plaatse is zelden nodig.',
  'Een verklaring van een onafhankelijke derde is genoeg. Dat is minder zwaar dan een recht op controle ter plaatse en past bij het risico.',
  'De eis is proportioneel op niveau 1.')
M('audit-2',
  'GIBIT 2025 art. 28; art. 28 lid 3 onder h AVG; SOV-7 van het EU Cloud Sovereignty Framework.',
  'Op niveau 2 en 3 moet de opdrachtgever de soevereiniteitsverklaring kunnen toetsen. Anders blijft het bij een belofte.',
  'GIBIT geeft een controlerecht bij gerede twijfel. Een controle met vooraankondiging is minder zwaar dan zonder aankondiging. Het is nodig, want zonder toetsing is bijlage E niets waard.',
  'De eis is proportioneel op niveau 2 en 3.')
M('audit-4',
  'EU Cloud Sovereignty Framework, SEAL-4 en SOV-7; GIBIT 2025 art. 28. Eigen afleiding.',
  'Bij zeer kritieke gegevens moet de opdrachtgever zelf kunnen zien dat er geen afhankelijkheden buiten de EU zijn.',
  'Controle zonder aanleiding en zonder aankondiging, ook bij onderaannemers, is zwaar voor de leverancier. Het past alleen bij het hoogste niveau. Het beveiligingstoezicht binnen de EU volgt uit dezelfde lijn.',
  'De eis is alleen proportioneel op niveau 4.')
M('beschikbaarheid',
  'ESB eis 69 (99,5 procent per maand). Percentage blijft open.',
  'Elke dienst heeft een afgesproken bereikbaarheid nodig. Het belang verschilt per proces.',
  'De opdrachtgever kiest het percentage. Een hoger percentage kost meer. Het artikel dwingt dat niet af.',
  'De eis is proportioneel op elk niveau, omdat het percentage vrij te kiezen is.')
M('helpdesk',
  'ESB eis 66 en 68; art. 19 Haagse conceptovereenkomst e-depot (DAP).',
  'Gebruikers hebben hulp nodig bij storingen. Werkafspraken horen vastgelegd te zijn.',
  'Een Nederlandstalige helpdesk is gebruikelijk bij gemeenten. De tijden blijven open. Een DAP is licht en voorkomt discussie.',
  'De eis is proportioneel op elk niveau.')
M('verzoeken',
  'Art. 48 AVG (bevel van een derde land alleen via een internationale overeenkomst); EU Cloud Sovereignty Framework, SOV-2. Eigen afleiding.',
  'Een leverancier met een groepsmaatschappij buiten de EER kan een bevel krijgen om gegevens te geven, bijvoorbeeld van een Amerikaanse autoriteit.',
  'De eis vraagt melding, aanvechten en niet meer geven dan verplicht. Dat is mild, want hij verbiedt niets. Hij maakt het risico zichtbaar. Dat past vanaf niveau 1, waar persoonsgegevens spelen. Een melding is niet altijd toegestaan; daarom staat er "voor zover de wet dat toelaat".',
  'De eis is proportioneel vanaf niveau 1, omdat hij weinig kost en het risico zichtbaar maakt.')
M('jurisdictie-2',
  'EU Cloud Sovereignty Framework, SEAL-2 en SOV-2. Eigen afleiding.',
  'Op niveau 2 mogen afhankelijkheden van niet-EU-recht bestaan. De opdrachtgever moet ze wel kennen.',
  'Een verklaring is licht en eerlijk. Een verbod op niet-EU-recht zou te zwaar zijn, want dat is pas het doel van niveau 3. Jaarlijkse vernieuwing houdt de verklaring actueel.',
  'De eis is proportioneel op niveau 2.')
M('jurisdictie-3',
  'EU Cloud Sovereignty Framework, SEAL-3, SOV-1 en SOV-2. Eigen afleiding.',
  'Bij bijzondere gegevens en kritieke processen moet een EU-partij de wezenlijke invloed hebben. Dat begint bij eigendom en rechtsmacht.',
  'Een EU-vestiging alleen is niet genoeg. Een moederbedrijf buiten de EU kan toch toegang afdwingen. De eis is daardoor zwaar en beperkt de markt. Hij is nodig, want anders is de EU-locatie schijn.',
  'De eis is proportioneel op niveau 3 en 4.')
M('zeggenschap',
  'EU Cloud Sovereignty Framework, SOV-1; ESB eis 13 (overname). Eigen afleiding.',
  'Een overname kan een leverancier van niveau 3 in een keer onder niet-EU-zeggenschap brengen.',
  'Een melding vooraf en een recht op ontbinding laten de opdrachtgever weg kunnen, zonder dat hij schade lijdt. Dat is een gematigd middel. Het verbiedt de overname niet.',
  'De eis is proportioneel op niveau 3 en 4.')
M('subverwerkers-1',
  'Art. 28 lid 2 en 4 AVG (algemene toestemming met bezwaarrecht); ESB par. 2.7.6.3.',
  'Het gaat om lage impact. De leverancier heeft vaak veel subverwerkers.',
  'De wet staat algemene toestemming met bezwaarrecht toe. Toestemming per geval zou hier te zwaar zijn voor beide kanten.',
  'De eis is proportioneel op niveau 1.')
M('subverwerkers-2',
  'Art. 28 lid 2 en 4 AVG; EU Cloud Sovereignty Framework, SOV-5. Toestemming per geval is eigen afleiding.',
  'De keten bepaalt het werkelijke niveau. Een nieuwe subverwerker kan het niveau ongemerkt verlagen.',
  'Toestemming per geval geeft de opdrachtgever controle. Het vertraagt de leverancier, maar het risico is hoger dan op niveau 1. De wet staat het toe: de opdrachtgever mag specifieke toestemming eisen.',
  'De eis is proportioneel op niveau 2, 3 en 4.')
M('keten-3',
  'GIBIT 2025 art. 25 (Software Bill of Materials); SOV-5. Het niveau is eigen afleiding.',
  'Op niveau 3 moet de opdrachtgever afhankelijkheden buiten de EU kunnen zien.',
  'Een overzicht van onderdelen is werk, maar veel leveranciers hebben het al. Het is minder zwaar dan het verbod op afhankelijkheden van niveau 4.',
  'De eis is proportioneel op niveau 3.')
M('keten-4',
  'EU Cloud Sovereignty Framework, SEAL-4, SOV-5 en SOV-6. Eigen afleiding.',
  'Het gaat om zeer kritieke gegevens. De hele keten, tot hardware, moet onder EU-zeggenschap staan.',
  'Dit is de definitie van SEAL-4. De Europese Commissie noemt dit niveau nu moeilijk haalbaar. Open source of escrow beschermt tegen uitval van de leverancier. De eis kan het aantal aanbieders tot bijna nul brengen. Vraag hem alleen als het echt nodig is.',
  'De eis is alleen proportioneel op niveau 4, en alleen met een duidelijke onderbouwing van het risico.')
M('dataoverdracht',
  'GIBIT 2025 art. 22; ESB eis 12; Data Act hoofdstuk VI (alleen op naam gelezen).',
  'Zonder eigen gegevens kan de opdrachtgever niet overstappen. Dat geldt ook bij openbare gegevens.',
  'Kosteloze toegang en een open formaat zijn gewoon contractgebruik. Het artikel verbiedt de leverancier niets wat hij redelijk nodig heeft.',
  'De eis is proportioneel op elk niveau.')
M('exitplan-1',
  'ESB eis 13; GIBIT 2025 art. 29; Rijksoverheid cloudbeleid 3 juli 2026 (exitplan verplicht voor belangrijke clouddiensten); Data Act hoofdstuk VI (alleen op naam).',
  'Bij niveau 1 en 2 spelen persoonsgegevens. Faillissement of overname van de leverancier kan de dienst stilzetten.',
  'Een plan op papier is genoeg. Een jaarlijkse test is hier niet nodig. Ik heb de details van het rijksbeleid alleen als samenvatting gelezen.',
  'De eis is proportioneel op niveau 1 en 2.')
M('exitplan-3',
  'ESB eis 13; GIBIT 2025 art. 29; Rijksoverheid cloudbeleid 3 juli 2026; SOV-4. De jaarlijkse test is eigen afleiding.',
  'Bij kritieke processen en zeer kritieke gegevens mag een overstap niet mislukken.',
  'Een plan op papier is dan niet genoeg. Een test laat zien of overstappen echt kan. Het kost tijd van beide partijen, maar het risico van een mislukte overstap is groter.',
  'De eis is proportioneel op niveau 3 en 4.')
M('vernietiging',
  'Art. 28 lid 3 onder g AVG (teruggave of wissen); GIBIT 2025 art. 22.',
  'Na het contract blijven gegevens bij de leverancier achter, ook in back-ups.',
  'Wissen met een schriftelijke bevestiging volgt uit de wet en is licht. De termijn blijft open, zodat back-ups mee kunnen.',
  'De eis is proportioneel vanaf niveau 1.')
M('prijs',
  'Art. 4 en 5 Haagse conceptovereenkomst e-depot. Geen wettelijke eis.',
  'Elke overeenkomst heeft prijs en facturering nodig.',
  'Het artikel verwijst naar de Inschrijving en legt niets extra op.',
  'De eis is proportioneel op elk niveau.')
M('aansprakelijkheid',
  'GIBIT 2025 art. 17 en 18 (overige schade beperkt tot tweemaal de jaarvergoeding per gebeurtenis); ESB par. 3.6.1.',
  'Bij gevoelige gegevens kan de schade veel groter zijn dan twee keer de jaarvergoeding.',
  'De standaardgrens is een keuze van de voorwaarden. Een hogere grens bij gevoelige gegevens is denkbaar, maar kost de leverancier meer en maakt de prijs hoger. Dat oordeel laat ik aan de jurist. Het verzekeringsvereiste is gebruikelijk.',
  'De eis is proportioneel met de standaardgrens. Een hogere grens vraagt een eigen afweging.')
M('beeindiging-0',
  'GIBIT 2025 art. 27.',
  'Bij niveau 0 en 1 is de dienst niet de kern van een soevereiniteitsafspraak.',
  'De standaardregels zijn genoeg. Extra ontbindingsgronden zouden de leverancier onnodig belasten.',
  'De eis is proportioneel op niveau 0 en 1.')
M('beeindiging-2',
  'GIBIT 2025 art. 27; EU Cloud Sovereignty Framework (het niveau als kern van de opdracht). Eigen afleiding.',
  'Vanaf niveau 2 is het niveau de reden voor het contract. Een onjuiste verklaring of een schending van de locatie-eis haalt die reden weg.',
  'Zonder ontbindingsrecht heeft de opdrachtgever geen middel bij schending. De eis geldt alleen voor de kernartikelen, niet voor kleine fouten. Of dit in het gekozen kader werkt, is een vraag voor de jurist.',
  'De eis is proportioneel op niveau 2, 3 en 4.')

# Bijlagen
M('bijlage-a',
  'Art. 1.10 Aanbestedingswet 2012; eigen opzet.',
  'Het contract moet weten welke gegevens op welk niveau vallen. Alleen namen van kolommen en soorten, nooit de gegevens zelf.',
  'Deze lijst begrenst de dure eisen tot de gegevens die ze nodig hebben. Dat is de praktische uitwerking van proportionaliteit.',
  'De bijlage is nodig op elk niveau.')
M('bijlage-b',
  'Art. 28 lid 3 AVG; ESB eis 52; VNG Standaard Verwerkersovereenkomst (alleen op naam gecontroleerd).',
  'Vanaf niveau 1 verwerkt de leverancier persoonsgegevens namens de opdrachtgever.',
  'De wet verplicht deze inhoud. De modeltekst is bewust niet overgenomen. De opdrachtgever gebruikt het eigen model. De opsomming is mijn samenvatting van artikel 28 lid 3.',
  'De bijlage is verplicht en proportioneel vanaf niveau 1.')
M('bijlage-c',
  'ESB eis 66 tot en met 69. Getallen blijven open.',
  'Beschikbaarheid, herstel en helpdesk bepalen de dagelijkse kwaliteit.',
  'De vergelijking met Hilversum is alleen ter oriëntatie. De opdrachtgever kiest per dienst. Hogere waarden zijn duurder.',
  'De bijlage is proportioneel op elk niveau.')
M('bijlage-d',
  'Art. 28 lid 2 AVG; GIBIT 2025 art. 25.',
  'De keten en de locaties bepalen het werkelijke niveau.',
  'Zonder lijst van subverwerkers en landen is het niveau niet te beoordelen. Het opstellen is weinig werk voor een leverancier die zijn keten kent. Op niveau 0 is de lijst niet nodig.',
  'De bijlage is proportioneel vanaf niveau 1.')
M('bijlage-e',
  'EU Cloud Sovereignty Framework, SOV-1 tot en met SOV-5. Eigen afleiding bij de vijf punten.',
  'Vanaf niveau 2 is het niveau de reden voor het contract. De opdrachtgever moet weten wie de leverancier is en welk recht erop kan werken.',
  'Een verklaring is het lichtste middel om dit vast te leggen. Een onjuiste verklaring is een tekortkoming, waardoor de leverancier zich eraan houdt. Op niveau 1 is zo een verklaring te veel.',
  'De bijlage is proportioneel vanaf niveau 2.')
M('bijlage-f',
  'ESB eis 13; GIBIT 2025 art. 29; Rijksoverheid cloudbeleid 3 juli 2026.',
  'Bij einde van het contract, faillissement of overname moet de dienst doorgaan.',
  'De inhoud staat los van het niveau, maar de test is zwaarder op niveau 3 en 4. Op niveau 0 volstaat de overdracht van gegevens.',
  'De bijlage is proportioneel vanaf niveau 1.')

# Nieuwe algemene artikelen uit de redteam van 9 december 2026 (afgeleid; niet getoetst door een jurist).
M('begrippen',
  'Geen wettelijke eis. Bron: redteam 9 dec 2026 (contracten-A M1, contracten-B D0, eisen.md N-3). Het begrip Buitenlands Bevel volgt art. 48 AVG.',
  'Het sjabloon had geen definities. Zonder definitie vallen telemetrie, logs en afgeleide gegevens buiten de eisen, is lezen op afstand geen opslag en is de eigen groep van de leverancier geen partij.',
  'Brede definities zijn het goedkoopste middel tegen uitleg achteraf. Het kost de leverancier niets zolang hij niet van plan is Toegang te houden. De drempel voor Zeggenschap (voorstel 10 procent) is een invulpunt en een keuze voor de jurist.',
  'Het artikel is proportioneel op elk niveau, omdat het alleen duidelijkheid geeft en zelf geen last legt.')
M('antiomzeiling',
  'Geen wettelijke eis. Bron: redteam 9 dec 2026 (formule-leverancier-loopholes AB-1, eisen.md N-15).',
  'Elke eis die de letter volgt kan worden omzeild met een constructie, een splitsing van opdrachten of een uitzondering.',
  'Een algemene bepaling die de strekking leidend maakt en de bewijslast bij de leverancier legt, is gebruikelijk in contracten waar partijen belang hebben bij uitleg. Of de rechter lid 2 volledig toepast, is een vraag voor de jurist.',
  'Het artikel is proportioneel op elk niveau, omdat het geen nieuwe eis stelt maar de bestaande eisen beschermt.')
M('telemetrie',
  'Geen wettelijke eis als zodanig; volgt uit art. 28 lid 3 onder a AVG (alleen op instructie). Bron: redteam 9 dec 2026 (eisen.md N-2).',
  'Telemetrie, crashrapporten en licentiecontroles sturen gegevens naar de leverancier zonder dat het contract ze noemt.',
  'Een goedgekeurde lijst van technische velden is het lichtste middel. Uitzetten zonder verlies van support kan de leverancier tegenhouden als zijn dienst zonder telemetrie niet werkt; dat is dan een reden om hem niet te kiezen.',
  'Het artikel is proportioneel vanaf niveau 1, omdat het de gegevensstroom beperkt tot wat nodig is.')
M('bewijs',
  'Geen wettelijke eis. Bron: redteam 9 dec 2026 (formule-leverancier-loopholes AB-4, eisen.md N-16). Art. 28 lid 3 onder h AVG geeft een auditrecht.',
  'Veel eisen vragen een verklaring zonder te zeggen wat de leverancier overlegt en wie controleert. Een certificaat bewijst alleen zijn reikwijdte.',
  'Bewijs per eis, door een onafhankelijke auditor, met technisch bewijs en een bestuurdersverklaring is zwaar. Daarom geldt het artikel pas vanaf niveau 2, waar de soevereiniteit de reden voor het contract is. De bewijsmiddelen mogen na overleg worden aangepast aan de omvang van de dienst.',
  'Het artikel is proportioneel vanaf niveau 2.')
M('logboek',
  'Geen wettelijke eis als zodanig. Bron: redteam 9 dec 2026 (eisen.md N-1). Art. 32 AVG vraagt passende maatregelen.',
  'Zonder logboek dat de leverancier niet kan aanpassen is niet vast te stellen of Toegang is misbruikt.',
  'Een logboek beheerd door de opdrachtgever kost de leverancier technische aanpassing. Vanaf niveau 2 is dat te verantwoorden omdat controle op Toegang de kern is. Voor niveau 1 volstaat de jaarlijkse verklaring.',
  'Het artikel is proportioneel vanaf niveau 2.')
M('toegang',
  'EU Cloud Sovereignty Framework, SOV-2 en SOV-3. Bron: redteam 9 dec 2026 (formule-leverancier-loopholes D-8 en D-25).',
  'De eisen noemden Toegang niet als zelfstandig begrip. Leveranciers houden vaak beheer- en supporttoegang, ook als ze de gegevens niet gebruiken.',
  'Het artikel zegt wat de bedoeling van de hogere niveaus is: alleen de opdrachtgever kan bij de gegevens. Goedgekeurde Toegang per geval blijft mogelijk, zodat de dienst werkbaar blijft.',
  'Het artikel is proportioneel vanaf niveau 2.')
M('conflict-van-recht',
  'Art. 48 AVG (bevel van een derde land) en bron: redteam 9 dec 2026 (eisen.md N-6 en N-11, formule-leverancier-loopholes AB-6).',
  'Voor zover de wet dat toelaat, redelijke inspanning en overmacht zijn de gebruikelijke uitwegen van een leverancier onder buitenlands recht.',
  'De leverancier die onder buitenlands recht valt, draagt dat risico en kan het beperken door zijn structuur. Het artikel maakt dat risico contractueel van hem. Of een rechter dat volledig toepast, is een vraag voor de jurist.',
  'Het artikel is proportioneel op elk niveau vanaf 1, omdat het alleen het risico van het conflict bij de partij legt die het kan beheersen.')
M('meldplichten',
  'Art. 33 lid 2 AVG voor datalekken. De rest is eigen afleiding. Bron: redteam 9 dec 2026 (formule-leverancier-loopholes AB-3, eisen.md N-7).',
  'Een meldplicht met het voorbehoud voor zover de wet dat toelaat is nutteloos als de wet melden juist verbiedt.',
  'De vaste bestuurdersverklaring (warrant canary) werkt als de leverancier erin gelooft; uitblijven geldt als melding. Of een bestuurder van een buitenlandse moeder dat wil ondertekenen, is onzeker en daarom een inschrijvingsvraag.',
  'Het artikel is proportioneel vanaf niveau 1, omdat het de melding regelt zonder meer te vragen dan melden.')
M('opschortingsmiddel',
  'Geen wettelijke eis. Eigen afleiding uit de sanctierisico\'s. Bron: redteam 9 dec 2026 (eisen.md N-5, contracten-B 11 en 17).',
  'Een licentiecontrole, remote disable of updatekanaal van een buitenlandse partij kan een dienst in een keer stilleggen.',
  'Wie dit eist, sluit een deel van de markt uit, vooral standaardsoftware met cloudlicenties. Daarom geldt het vanaf niveau 2 en moet de opdrachtgever in de leidraad motiveren waarom het nodig is.',
  'Het artikel is proportioneel vanaf niveau 2.')
M('kettingbeding',
  'Art. 28 lid 4 AVG: dezelfde verplichtingen voor subverwerkers. Bron: redteam 9 dec 2026 (formule-leverancier-loopholes AB-2).',
  'Een eis die alleen de contractpartij bindt, is te omzeilen met een onderaannemer.',
  'Doorleggen kost de leverancier contractuele afspraken met zijn keten. Dat is gebruikelijk bij overheidscontracten. Het derdenbeding in lid 3 is een keuze voor de jurist.',
  'Het artikel is proportioneel vanaf niveau 1.')
M('sancties',
  'GIBIT 2025 art. 17 en 18 (aansprakelijkheid). De boeten en de uitsluiting van het plafond zijn eigen afleiding. Bron: redteam 9 dec 2026 (contracten-A M10, eisen.md N-8, formule-leverancier-loopholes AB-5).',
  'Alleen geheimhouding had een boete. Ontbinding dekte niet alle soevereiniteitsartikelen. De aansprakelijkheid stond ver onder de werkelijke schade.',
  'Hoge boeten en onbeperkte aansprakelijkheid zijn zwaar en kunnen inschrijvers afschrikken. De bedragen zijn daarom invulpunten die moeten passen bij de waarde van de overeenkomst. Matiging door de rechter blijft mogelijk voor zover de wet dat dwingend toelaat.',
  'Het artikel is proportioneel op elk niveau, mits de bedragen in verhouding staan tot de overeenkomst.')
M('overdracht',
  'Aanbestedingsrecht legt grenzen aan vervanging van de opdrachtnemer na gunning (de artikelnummers zijn niet gecontroleerd). Bron: redteam 9 dec 2026 (eisen.md N-12).',
  'Overdracht binnen de groep of een bedrijfsoverdracht kan de leverancier vervangen door een partij die niet aan de eisen voldoet.',
  'Toestemming vooraf kost de leverancier weinig en beschermt de gunning. Weigering moet wel passen binnen het aanbestedingsrecht.',
  'Het artikel is proportioneel op elk niveau.')
