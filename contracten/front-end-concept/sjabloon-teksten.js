(function (root) {
  var CS = root.CS = root.CS || {};

  // Teksten voor het contractsjabloon per soevereiniteitsniveau (V2.6). Alleen data, geen logica.
  // Concept, opgesteld met behulp van AI. Nog niet getoetst door een jurist. Geen juridisch advies.
  // Plaatshouders: {{opdrachtgever}}, {{aankoop}}, {{niveau}}, {{niveaunaam}}, {{gegevens}}, {{aantalMaatregelen}}, {{datum}}.
  // Invulvelden voor de inkoper staan als [INVULLEN: ...].

  var ALLE = ['seal0', 'seal1', 'seal2', 'seal3', 'seal4'];
  var VANAF1 = ['seal1', 'seal2', 'seal3', 'seal4'];
  var VANAF2 = ['seal2', 'seal3', 'seal4'];

  CS.sjabloonTeksten = {
    status: 'concept',
    disclaimer: 'Concept, opgesteld met behulp van AI. Nog niet getoetst door een jurist. Geen juridisch advies.',

    bronnen: [
      { id: 'arbit', label: 'ARBIT-2022 (Algemene Rijksvoorwaarden bij IT-overeenkomsten), vaststellingsbesluit in de Staatscourant', url: 'https://zoek.officielebekendmakingen.nl/stcrt-2022-22806-n1.pdf' },
      { id: 'pianoo', label: 'PIANOo, Expertisecentrum Aanbesteden (modellen en toelichtingen bij ARBIT)', url: 'https://www.pianoo.nl/' },
      { id: 'gibit', label: 'GIBIT en VNG Model Algemene Inkoopvoorwaarden (VNG)', url: 'https://vng.nl/artikelen/gebruik-vng-model-algemene-inkoopvoorwaarden-of-gibit' },
      { id: 'avg', label: 'Algemene verordening gegevensbescherming (Verordening (EU) 2016/679)', url: 'https://eur-lex.europa.eu/eli/reg/2016/679/oj' },
      { id: 'data-act', label: 'Data Act (Verordening (EU) 2023/2854), met hoofdstuk VI over overstappen tussen dataverwerkingsdiensten', url: 'https://eur-lex.europa.eu/eli/reg/2023/2854/oj' },
      { id: 'ecsf', label: 'EU Cloud Sovereignty Framework, versie 1.2.1 (Europese Commissie)', url: 'https://commission.europa.eu/document/download/09579818-64a6-4dd5-9577-446ab6219113_en?filename=Cloud-Sovereignty-Framework.pdf' },
      { id: 'bio2', label: 'Baseline Informatiebeveiliging Overheid 2 (BIO2)', url: 'https://www.bio-overheid.nl' },
      { id: 'cbw', label: 'Cyberbeveiligingswet (Nederlandse implementatie van NIS2), wetsvoorstel 36764', url: 'https://www.eerstekamer.nl/wetsvoorstel/36764_cyberbeveiligingswet' },
      { id: 'handreiking-cloud', label: 'VNG Handreiking Cloud voor gemeenten', url: 'https://vng.nl/sites/default/files/2026-07/handreiking-cloud-voor-gemeenten.pdf' },
      { id: 'dictu', label: 'Toetsingsinstrument Soevereiniteit Clouddiensten (DICTU)', url: 'https://www.dictu.nl/sites/default/files/bestanden/website/DICTU%20Toetsingsinstrument%20Soevereiniteit%20Clouddiensten%20v1.0.1.pdf' },
      { id: 'ibd-plc', label: 'Proportioneel Leveranciers- en Contractmanagement (IBD)', url: 'https://www.informatiebeveiligingsdienst.nl/plc-proportioneel-leveranciers-en-contractmanagement/' },
      { id: 'toezichthouders', label: 'De route naar digitale autonomie (ACM, AFM, AP, DNB en RDI)', url: 'https://www.acm.nl/system/files/documents/de-route-naar-digitale-autonomie.pdf' }
    ],

    overeenkomst: {
      titel: 'Overeenkomst uitbesteding {{aankoop}}, soevereiniteitsniveau {{niveau}}',
      aanhef: [
        'Ondergetekenden:',
        '1. {{opdrachtgever}}, gevestigd te [INVULLEN: vestigingsplaats en adres], ingeschreven bij de Kamer van Koophandel onder nummer [INVULLEN: KvK-nummer, indien van toepassing], te dezen rechtsgeldig vertegenwoordigd door [INVULLEN: naam en functie van de bevoegde functionaris], hierna te noemen: Opdrachtgever;',
        '2. [INVULLEN: naam leverancier], gevestigd te [INVULLEN: vestigingsplaats en adres], ingeschreven bij de Kamer van Koophandel onder nummer [INVULLEN: KvK-nummer], te dezen rechtsgeldig vertegenwoordigd door [INVULLEN: naam en functie van de bevoegde functionaris], hierna te noemen: Leverancier;',
        'Opdrachtgever en Leverancier hierna samen te noemen: Partijen.'
      ],
      overwegingen: [
        'Opdrachtgever wil de dienstverlening {{aankoop}} uitbesteden aan Leverancier en heeft daartoe een [INVULLEN: aanbestedingsprocedure en kenmerk] gevolgd.',
        'Opdrachtgever heeft de gegevens die bij deze uitbesteding horen geclassificeerd en in compartimenten ingedeeld. Voor de gegevens in deze overeenkomst geldt soevereiniteitsniveau {{niveau}} ({{niveaunaam}}). Het gaat om de volgende gegevens: {{gegevens}}.',
        'Andere gegevens van dezelfde uitbesteding kunnen onder een aparte overeenkomst met een ander soevereiniteitsniveau vallen. Deze overeenkomst geldt alleen voor de gegevens die in de considerans en in Bijlage A zijn genoemd, tenzij Partijen schriftelijk anders overeenkomen.',
        'Het soevereiniteitsniveau is een indicatieve indeling van Opdrachtgever, gebaseerd op het EU Cloud Sovereignty Framework (SEAL-niveaus). Opdrachtgever blijft zelf verantwoordelijk voor de classificatie van haar gegevens.',
        'Leverancier verklaart over de deskundigheid, de middelen en de organisatie te beschikken om de dienstverlening conform deze overeenkomst uit te voeren, en verklaart dat zijn aanbieding aan de eisen van deze overeenkomst voldoet.',
        'Partijen wensen hun rechten en plichten vast te leggen en komen het volgende overeen:'
      ],
      slot: [
        'Aldus overeengekomen en in tweevoud opgemaakt en ondertekend te [INVULLEN: plaats] op {{datum}}.',
        'Namens Opdrachtgever ({{opdrachtgever}}): [INVULLEN: naam, functie, handtekening].',
        'Namens Leverancier: [INVULLEN: naam, functie, handtekening].'
      ]
    },

    artikelen: [

      /* ===== Hoofdstuk: Algemeen ===== */
      {
        id: 'algemeen-definities', titel: 'Definities', hoofdstuk: 'Algemeen', niveaus: ALLE, alsSoort: null,
        leden: [
          'In deze overeenkomst wordt verstaan onder: Opdrachtgever: {{opdrachtgever}}; Leverancier: de wederpartij van Opdrachtgever; Partijen: Opdrachtgever en Leverancier samen; Dienst: de dienstverlening die Leverancier op grond van deze overeenkomst levert, zoals omschreven in het artikel Dienstverlening en de bijlagen.',
          'Gegevens: alle gegevens van of namens Opdrachtgever die Leverancier in het kader van de Dienst verwerkt, opslaat of waartoe hij toegang heeft, waaronder de gegevens genoemd in Bijlage A, inclusief afgeleide gegevens, metagegevens, logbestanden en back-ups.',
          'Persoonsgegevens, verwerken, verwerker en verwerkingsverantwoordelijke hebben dezelfde betekenis als in de AVG. Onderaannemer: een derde die Leverancier inschakelt bij de uitvoering van de Dienst, ook binnen de eigen groep van Leverancier.',
          'Soevereiniteitsniveau: het niveau {{niveau}} ({{niveaunaam}}) van het EU Cloud Sovereignty Framework dat Opdrachtgever voor de Gegevens heeft vastgesteld. Derde land: een land dat geen lid is van de Europese Unie of de Europese Economische Ruimte. Extraterritoriale wetgeving: wetgeving van een Derde land die Leverancier of zijn Onderaannemers kan verplichten Gegevens te verstrekken, ook als die buiten dat land staan.'
        ],
        toelichting: 'Heldere definities voorkomen discussie later, vooral over wat onder Gegevens valt. Let op dat afgeleide gegevens en logbestanden meegenomen zijn; leveranciers willen die soms als eigen bedrijfsgegevens zien.',
        bron: 'ARBIT-2022 en GIBIT 2023 (definitiebepalingen); AVG art. 4'
      },
      {
        id: 'algemeen-onderwerp', titel: 'Onderwerp en reikwijdte', hoofdstuk: 'Algemeen', niveaus: ALLE, alsSoort: null,
        leden: [
          'Deze overeenkomst heeft betrekking op de uitbesteding van {{aankoop}} door Opdrachtgever aan Leverancier.',
          'Deze overeenkomst geldt voor de volgende Gegevens: {{gegevens}}. Voor deze Gegevens geldt soevereiniteitsniveau {{niveau}} ({{niveaunaam}}).',
          'Gegevens die niet onder lid 2 vallen, vallen niet onder de soevereiniteitseisen van deze overeenkomst. Voor die gegevens kan Opdrachtgever een aparte overeenkomst met een ander soevereiniteitsniveau sluiten. Leverancier verwerkt zulke gegevens alleen na schriftelijke instemming van Opdrachtgever binnen deze Dienst.',
          'Leverancier zorgt dat Gegevens van dit niveau logisch of fysiek gescheiden blijven van gegevens van een ander niveau, voor zover de Dienst dat technisch mogelijk maakt. [INVULLEN: beschrijving van de scheiding, indien relevant]'
        ],
        toelichting: 'Dit artikel maakt het compartimentmodel contractueel: alleen de gegevens met dit niveau krijgen deze eisen. Zo betaalt u niet voor SEAL-4 op gegevens die dat niet nodig hebben. Controleer of scheiding technisch haalbaar is voordat u hem eist.',
        bron: 'EU Cloud Sovereignty Framework 1.2.1 (SEAL-niveaus); proportionaliteitsbeginsel Aanbestedingswet 2012'
      },
      {
        id: 'algemeen-rangorde', titel: 'Rangorde van documenten', hoofdstuk: 'Algemeen', niveaus: ALLE, alsSoort: null,
        leden: [
          'Op deze overeenkomst zijn de volgende documenten van toepassing. Bij strijdigheid gaat het eerstgenoemde document voor: a. deze overeenkomst (zonder bijlagen); b. de bijlagen, in de volgorde van hun letters; c. de Algemene Voorwaarden als bedoeld in het artikel Toepasselijkheid van algemene voorwaarden; d. de aanbieding van Leverancier, voor zover die door Opdrachtgever is aanvaard.',
          'Algemene of andere voorwaarden van Leverancier zijn niet van toepassing, ook niet als Leverancier daarnaar verwijst in zijn aanbieding, offerte, facturen of op zijn website. Voorwaarden die online worden aangeboden en die Leverancier eenzijdig kan wijzigen, binden Opdrachtgever niet.'
        ],
        toelichting: 'Veel cloudleveranciers werken met eigen online voorwaarden die zij zelf mogen wijzigen. Dat past slecht bij soevereiniteitseisen. Verwacht dat grote leveranciers hierop tegenwerpen; leg uw minimumeisen dan vast in de aanbestedingsstukken.',
        bron: 'ARBIT-2022 (rangorde en uitsluiting voorwaarden leverancier, zie het model); GIBIT 2023'
      },
      {
        id: 'algemeen-voorwaarden', titel: 'Toepasselijkheid van algemene voorwaarden', hoofdstuk: 'Algemeen', niveaus: ALLE, alsSoort: null,
        leden: [
          'Op deze overeenkomst zijn van toepassing: [INVULLEN: kies ARBIT-2022 (Rijk) of GIBIT 2023 (gemeenten, VNG) of andere voorwaarden van Opdrachtgever], hierna: de Algemene Voorwaarden. Een kopie is als Bijlage [INVULLEN: letter] aan deze overeenkomst gehecht.',
          'Van de Algemene Voorwaarden wordt alleen afgeweken voor zover deze overeenkomst dat uitdrukkelijk bepaalt. De artikelen over soevereiniteit, beveiliging, exit en boetes in deze overeenkomst gaan voor op strijdige bepalingen in de Algemene Voorwaarden.'
        ],
        toelichting: 'Kies de set die bij uw organisatie hoort: ARBIT-2022 voor het Rijk, GIBIT 2023 voor gemeenten. Dit sjabloon vult die voorwaarden aan en vervangt ze niet. Een jurist moet nalopen of artikelverwijzingen en afwijkingen kloppen met de gekozen set.',
        bron: 'ARBIT-2022; GIBIT 2023 (VNG)'
      },

      /* ===== Hoofdstuk: Dienstverlening ===== */
      {
        id: 'dienst-prestaties', titel: 'Dienstverlening', hoofdstuk: 'Dienstverlening', niveaus: ALLE, alsSoort: null,
        leden: [
          'Leverancier levert de Dienst aan Opdrachtgever conform de specificaties in Bijlage [INVULLEN: letter van de functionele en technische specificatie] en met de zorg van een goed en deskundig leverancier.',
          'De Dienst omvat: [INVULLEN: omschrijving van de prestaties, zoals hosting, applicatiebeheer, ondersteuning, licenties].',
          'Leverancier voert de Dienst uit met voldoende gekwalificeerd personeel en houdt zich aan redelijke instructies van Opdrachtgever.',
          'Leverancier levert de Dienst vanaf [INVULLEN: ingangsdatum] en voldoet daarbij vanaf de eerste dag aan de eisen van deze overeenkomst, ook die voor soevereiniteitsniveau {{niveau}}.'
        ],
        toelichting: 'Beschrijf de prestatie zo concreet mogelijk, want boetes en exit hangen daaraan. Let op dat de soevereiniteitseisen vanaf de start gelden en niet pas na een implementatieperiode, tenzij u dat bewust anders regelt.',
        bron: 'ARBIT-2022 en GIBIT 2023 (algemene bepalingen over uitvoering van de overeenkomst)'
      },
      {
        id: 'dienst-servicelevels', titel: 'Service levels', hoofdstuk: 'Dienstverlening', niveaus: ALLE, alsSoort: null,
        leden: [
          'Leverancier voldoet aan de service levels in Bijlage C (Service levels), waaronder beschikbaarheid, reactietijden, hersteltijden en meldtijden voor incidenten.',
          'Leverancier meet de service levels, rapporteert daarover [INVULLEN: frequentie, bijvoorbeeld maandelijks] aan Opdrachtgever en stelt de meetgegevens op verzoek ter beschikking.',
          'Bij niet-naleving van een service level geldt de korting of boete uit Bijlage C. Dit laat de overige rechten van Opdrachtgever onverlet.'
        ],
        toelichting: 'Kies service levels die bij de kritikaliteit van het proces passen. Te zware eisen verhogen de prijs en verkleinen de markt; te lichte eisen helpen u niet bij een storing in een kritiek proces.',
        bron: 'ARBIT-2022 en GIBIT 2023 (service levels); BIO2 (beschikbaarheid)'
      },
      {
        id: 'dienst-wijzigingen', titel: 'Wijzigingen in de Dienst', hoofdstuk: 'Dienstverlening', niveaus: ALLE, alsSoort: null,
        leden: [
          'Leverancier mag de Dienst, de locatie van de verwerking, de gebruikte technologie of de werkwijze alleen wijzigen als dat de naleving van deze overeenkomst, waaronder het soevereiniteitsniveau en de beveiligingseisen, niet verslechtert.',
          'Leverancier kondigt wijzigingen die effect kunnen hebben op Opdrachtgever minstens [INVULLEN: termijn, bijvoorbeeld drie maanden] vooraf schriftelijk aan, met een beschrijving van de gevolgen.',
          'Opdrachtgever mag een wijziging weigeren als die in strijd is met deze overeenkomst. Als Leverancier de wijziging toch doorvoert, is dat een toerekenbare tekortkoming.'
        ],
        toelichting: 'Bij clouddiensten verandert de dienst voortdurend. Dit artikel voorkomt dat een eenzijdige wijziging uw soevereiniteitsniveau stilletjes verlaagt. Voor standaard SaaS kan dit krap zijn; weeg af hoeveel wijzigingsruimte u wilt geven.',
        bron: 'ARBIT-2022 en GIBIT 2023 (wijzigingen); EU Cloud Sovereignty Framework, SOV-1'
      },
      {
        id: 'dienst-onderaannemers-licht', titel: 'Onderaannemers', hoofdstuk: 'Dienstverlening', niveaus: ['seal0', 'seal1'], alsSoort: null,
        leden: [
          'Leverancier mag Onderaannemers inschakelen. Leverancier blijft volledig verantwoordelijk voor de nakoming van deze overeenkomst, ook voor het handelen van Onderaannemers.',
          'Leverancier legt in Bijlage D (Overzicht subverwerkers en onderaannemers) vast welke Onderaannemers hij inschakelt, en meldt wijzigingen daarin tijdig aan Opdrachtgever.'
        ],
        toelichting: 'Op dit lichte niveau volstaat een overzicht en volledige verantwoordelijkheid van de leverancier. Verdergaande eisen aan de keten zijn hier niet gerechtvaardigd en kunnen onnodig de markt beperken.',
        bron: 'ARBIT-2022 en GIBIT 2023 (onderaanneming); AVG art. 28 lid 2 en 4 voor verwerkers'
      },
      {
        id: 'dienst-onderaannemers-seal2', titel: 'Onderaannemers en toestemming', hoofdstuk: 'Dienstverlening', niveaus: ['seal2'], alsSoort: null,
        leden: [
          'Leverancier schakelt Onderaannemers alleen in na voorafgaande schriftelijke toestemming van Opdrachtgever, of op grond van een algemene toestemming met een melding minstens [INVULLEN: termijn, bijvoorbeeld 30 dagen] vooraf en een recht van bezwaar voor Opdrachtgever.',
          'Leverancier legt in Bijlage D vast: de naam en vestigingsplaats van elke Onderaannemer, de taak, de locatie van verwerking en het land waar de moedermaatschappij is gevestigd.',
          'Leverancier legt aan Onderaannemers dezelfde verplichtingen op als in deze overeenkomst, en blijft aansprakelijk voor hun handelen.'
        ],
        toelichting: 'Op SEAL-2 gaat het om zicht op de keten, met name op Onderaannemers buiten de EU. Vraag niet meer dan u kunt beoordelen; een lange lijst die niemand leest helpt niet.',
        bron: 'AVG art. 28 lid 2 en 4; EU Cloud Sovereignty Framework, SOV-5'
      },
      {
        id: 'dienst-onderaannemers-seal3', titel: 'Onderaannemers en toestemming', hoofdstuk: 'Dienstverlening', niveaus: ['seal3'], alsSoort: null,
        leden: [
          'Leverancier schakelt Onderaannemers alleen in na voorafgaande schriftelijke toestemming van Opdrachtgever per Onderaannemer. Opdrachtgever mag toestemming weigeren of intrekken op grond van redenen die verband houden met soevereiniteit, beveiliging of de bescherming van Gegevens.',
          'Leverancier legt in Bijlage D vast: de naam, vestigingsplaats en het land van de uiteindelijke moedermaatschappij van elke Onderaannemer, de taak, de locaties van verwerking en de toegang tot Gegevens. Leverancier werkt Bijlage D bij elke wijziging bij.',
          'Leverancier legt aan Onderaannemers dezelfde verplichtingen op, waaronder de soevereiniteitseisen van deze overeenkomst, en kan dat op verzoek aantonen.',
          'Onderaannemers die hun zetel of uiteindelijke zeggenschap buiten de EU/EER hebben, krijgen geen toegang tot Gegevens, tenzij Opdrachtgever daar schriftelijk en per geval mee instemt (zie het artikel Onderaannemers en de Soevereiniteitsverklaring in Bijlage E).'
        ],
        toelichting: 'Op SEAL-3 hoort bij de ketenkennis ook een instemmingsrecht. De uitzondering voor niet-EU-onderaannemers moet gedocumenteerd en beperkt blijven; wees voorbereid op vragen over proportionaliteit.',
        bron: 'AVG art. 28 lid 2 en 4; EU Cloud Sovereignty Framework, SOV-5'
      },
      {
        id: 'dienst-onderaannemers-seal4', titel: 'Onderaannemers en toestemming', hoofdstuk: 'Dienstverlening', niveaus: ['seal4'], alsSoort: null,
        leden: [
          'Leverancier schakelt alleen Onderaannemers in die gevestigd zijn in de EU/EER en waarvan de uiteindelijke zeggenschap in de EU/EER ligt, en alleen na voorafgaande schriftelijke toestemming van Opdrachtgever per Onderaannemer.',
          'Leverancier legt in Bijlage D de volledige keten vast, tot en met onderaannemers van onderaannemers die toegang tot Gegevens of tot de systemen kunnen hebben, met vestigingsplaats, uiteindelijke zeggenschap, taak en locatie van verwerking.',
          'Leverancier legt aan alle schakels in de keten dezelfde verplichtingen op als in deze overeenkomst, waaronder de eisen van het hoofdstuk Soevereiniteit, en toont dat op verzoek aan.',
          'Leverancier mag een Onderaannemer alleen vervangen of toevoegen na voorafgaande toestemming. Een Onderaannemer die zijn EU-zeggenschap verliest, moet binnen [INVULLEN: termijn] worden vervangen op kosten van Leverancier.'
        ],
        toelichting: 'Op SEAL-4 mag de hele keten uitsluitend onder EU-zeggenschap staan. Dat beperkt de markt sterk. Onderbouw in uw aanbestedingsstukken waarom dit voor deze gegevens nodig is.',
        bron: 'EU Cloud Sovereignty Framework, SOV-5; AVG art. 28'
      },

      /* ===== Hoofdstuk: Gegevens ===== */
      {
        id: 'gegevens-eigendom', titel: 'Eigendom en zeggenschap over Gegevens', hoofdstuk: 'Gegevens', niveaus: ALLE, alsSoort: null,
        leden: [
          'Alle rechten op de Gegevens, waaronder intellectuele eigendomsrechten en databankrechten, blijven bij Opdrachtgever. Leverancier verkrijgt alleen het recht om de Gegevens te gebruiken voor de uitvoering van deze overeenkomst.',
          'Opdrachtgever behoudt te allen tijde de zeggenschap over de Gegevens. Leverancier mag Gegevens niet verwijderen, wijzigen of aan derden verstrekken zonder instructie van Opdrachtgever, behalve als de wet dat verplicht (zie het artikel Verzoeken van buitenlandse overheden, voor zover van toepassing).',
          'Leverancier kan geen retentierecht of ander recht uitoefenen op de Gegevens, ook niet bij een geschil of betalingsachterstand.'
        ],
        toelichting: 'Zorg dat ook afgeleide gegevens en logbestanden onder de zeggenschap van Opdrachtgever vallen. Het uitsluiten van retentierecht voorkomt dat uw gegevens gegijzeld worden bij een conflict.',
        bron: 'ARBIT-2022 en GIBIT 2023 (rechten); Archiefwet en Woo voor overheidsinformatie'
      },
      {
        id: 'gegevens-gebruik', titel: 'Gebruik van Gegevens uitsluitend voor de opdracht', hoofdstuk: 'Gegevens', niveaus: ALLE, alsSoort: null,
        leden: [
          'Leverancier gebruikt de Gegevens uitsluitend voor de uitvoering van deze overeenkomst en niet voor eigen doeleinden, zoals productontwikkeling, marketing, profilering of het verkopen van gegevens of inzichten.',
          'Leverancier mag geanonimiseerde of samengevoegde gegevens over het gebruik van de Dienst (telemetrie) alleen gebruiken voor beveiliging, facturering en het verbeteren van de Dienst, en alleen als deze niet naar Opdrachtgever of personen herleidbaar zijn. [INVULLEN: eventuele aanvullende beperkingen]'
        ],
        toelichting: 'Telemetrie is een veelgebruikt gat in de afbakening. Bepaal vooraf wat u toestaat en wat niet; een absoluut verbod kan bij standaarddiensten onuitvoerbaar zijn.',
        bron: 'AVG art. 28 lid 3 sub a; ARBIT-2022 en GIBIT 2023 (gebruik van gegevens)'
      },
      {
        id: 'gegevens-ai', titel: 'Geen gebruik van Gegevens voor het trainen van AI-modellen', hoofdstuk: 'Gegevens', niveaus: ALLE, alsSoort: null,
        leden: [
          'Leverancier en zijn Onderaannemers gebruiken de Gegevens niet om kunstmatige-intelligentiemodellen of -systemen te trainen, te verfijnen of te verbeteren, tenzij Opdrachtgever daar vooraf schriftelijk en specifiek toestemming voor heeft gegeven.',
          'Dit geldt ook voor invoer en uitvoer van AI-functies binnen de Dienst. Leverancier meldt aan Opdrachtgever welke AI-functies de Dienst bevat en welke gegevens daarvoor worden verwerkt.',
          'Voor zover de Dienst een AI-systeem is of bevat, voldoet Leverancier aan de verplichtingen die voor hem gelden op grond van de Europese verordening kunstmatige intelligentie (AI-verordening, Verordening (EU) 2024/1689).'
        ],
        toelichting: 'Een groeiend risico bij SaaS. Een afspraak vooraf is goedkoper dan een discussie na afloop. Voor lichte niveaus kunt u overwegen toestemming voor geanonimiseerde training toe te staan.',
        bron: 'AI-verordening (Verordening (EU) 2024/1689); AVG art. 5 lid 1 sub b (doelbinding)'
      },
      {
        id: 'gegevens-geheimhouding', titel: 'Geheimhouding', hoofdstuk: 'Gegevens', niveaus: ALLE, alsSoort: null,
        leden: [
          'Leverancier houdt alle informatie van Opdrachtgever geheim, waaronder de Gegevens, en gebruikt die informatie niet voor andere doeleinden dan de uitvoering van deze overeenkomst.',
          'Leverancier legt deze geheimhouding op aan zijn medewerkers en Onderaannemers die toegang tot de informatie kunnen hebben, en blijft hiervoor aansprakelijk.',
          'De geheimhouding geldt niet voor informatie die openbaar is zonder schending van deze overeenkomst, en niet voor zover een wettelijke plicht tot openbaarmaking bestaat. In dat geval volgt Leverancier de procedure van het artikel Verzoeken van buitenlandse overheden, voor zover van toepassing.',
          'Deze verplichting blijft gelden na het einde van de overeenkomst, voor [INVULLEN: termijn].'
        ],
        toelichting: 'Overheidsinformatie kan onder de Wet open overheid vallen. Regel dat de geheimhouding Opdrachtgever niet belet te voldoen aan eigen openbaarmakingsplichten.',
        bron: 'ARBIT-2022 en GIBIT 2023 (geheimhouding); Wet open overheid'
      },
      {
        id: 'gegevens-persoonsgegevens', titel: 'Verwerking van persoonsgegevens', hoofdstuk: 'Gegevens', niveaus: ALLE, alsSoort: ['persoonsgegevens', 'bijzonder'],
        leden: [
          'Voor zover Leverancier bij de uitvoering van de Dienst persoonsgegevens verwerkt namens Opdrachtgever, is Opdrachtgever verwerkingsverantwoordelijke en Leverancier verwerker in de zin van de AVG.',
          'Partijen sluiten daarvoor een verwerkersovereenkomst. De kern daarvan staat in Bijlage B. Voor gemeenten is de Standaard Verwerkersovereenkomst Gemeenten van de VNG het voorkeursmodel. Bij strijd gaat de verwerkersovereenkomst voor op de overige bepalingen van deze overeenkomst, voor zover het de verwerking van persoonsgegevens betreft.',
          'Leverancier voert de verwerking uit volgens documenteerbare instructies van Opdrachtgever, treft passende technische en organisatorische maatregelen (AVG art. 32) en geeft persoonsgegevens alleen door naar een Derde land met inachtneming van hoofdstuk V van de AVG (art. 44 tot en met 49) en, voor zover van toepassing, het artikel Verzoeken van buitenlandse overheden.',
          'Opdrachtgever voert waar nodig een gegevensbeschermingseffectbeoordeling (DPIA) uit. Leverancier verleent daar medewerking aan.'
        ],
        toelichting: 'Dit artikel verwijst naar de verwerkersovereenkomst en vervangt die niet. Gebruik voor gemeenten de VNG-standaard. Let op dat doorgifte naar derde landen een eigen toets vraagt, ook als de soevereiniteitseisen strenger zijn.',
        bron: 'AVG art. 28, 32 en 44 tot en met 49; Standaard Verwerkersovereenkomst Gemeenten (VNG)'
      },
      {
        id: 'gegevens-bijzonder', titel: 'Aanvullende waarborgen voor bijzondere persoonsgegevens', hoofdstuk: 'Gegevens', niveaus: ALLE, alsSoort: ['bijzonder'],
        leden: [
          'Voor zover de Gegevens bijzondere categorieën van persoonsgegevens bevatten (AVG art. 9) of strafrechtelijke gegevens (AVG art. 10), geldt dit artikel aanvullend op het artikel Verwerking van persoonsgegevens.',
          'Leverancier beperkt de toegang tot deze gegevens tot een vaste, schriftelijk vastgelegde groep medewerkers die deze gegevens nodig hebben, en legt elke toegang vast in een logboek dat Opdrachtgever kan inzien.',
          'Leverancier versleutelt deze gegevens tijdens transport en opslag met sterke, actuele methoden. Het sleutelbeheer volgt het artikel Versleuteling en sleutelbeheer.',
          'Leverancier meldt elk beveiligingsincident met deze gegevens zonder onredelijke vertraging, en uiterlijk binnen [INVULLEN: termijn, bijvoorbeeld 24 uur] na ontdekking, aan Opdrachtgever.',
          'Medewerkers van Leverancier met toegang tot deze gegevens zijn opgeleid in de omgang met gevoelige gegevens en getekend voor geheimhouding. [INVULLEN: eventuele screening, bijvoorbeeld een verklaring omtrent het gedrag]'
        ],
        toelichting: 'Bijzondere persoonsgegevens verdienen extra bescherming, ook op een lager soevereiniteitsniveau. Strafrechtelijke gegevens vallen formeel onder art. 10 AVG; dit sjabloon behandelt ze hier samen met art. 9.',
        bron: 'AVG art. 9, 10 en 32'
      },
      {
        id: 'gegevens-staatsgeheim', titel: 'Staatsgeheimen en gerubriceerde informatie', hoofdstuk: 'Gegevens', niveaus: ALLE, alsSoort: ['staatsgeheim'],
        leden: [
          'Voor staatsgeheimen en gerubriceerde informatie gelden eigen regels, onder meer het Voorschrift Informatiebeveiliging Rijksdienst - Bijzondere Informatie (VIR-BI) en het Algemeen Rijksbeveiligingsvoorschrift voor aanbestedingen (ABRO). Deze overeenkomst is daarvoor niet toereikend.',
          'Partijen verwerken staatsgeheimen en gerubriceerde informatie niet onder deze overeenkomst, tenzij Opdrachtgever dat voorafgaand schriftelijk heeft vastgesteld na overleg met zijn beveiligingsambtenaar en, waar nodig, de bevoegde beveiligingsautoriteit.',
          'Opdrachtgever overlegt voor deze gegevens met zijn beveiligingsambtenaar over het toepasselijke regime, de vereiste screening en de te volgen aanbestedingsprocedure. [INVULLEN: verwijzing naar het toepasselijke beveiligingsregime]'
        ],
        toelichting: 'Dit sjabloon volstaat niet voor staatsgeheimen. Gebruik het alleen als uitgangspunt naast de eigen regels en betrek uw beveiligingsambtenaar voordat u een aanbesteding start.',
        bron: 'VIR-BI en ABRO (Rijksbeveiligingsvoorschriften, algemeen verwezen)'
      },

      /* ===== Hoofdstuk: Soevereiniteit ===== */

      /* Locatie van opslag en verwerking (SOV-3) */
      {
        id: 'soev-locatie-seal2', titel: 'Locatie van opslag en verwerking', hoofdstuk: 'Soevereiniteit', niveaus: ['seal2'], alsSoort: null,
        leden: [
          'Leverancier slaat alle Gegevens, inclusief back-ups en logbestanden, op in de EU/EER en verwerkt ze daar. De locaties staan in Bijlage E (Soevereiniteitsverklaring).',
          'Leverancier wijzigt een locatie alleen na voorafgaande schriftelijke toestemming van Opdrachtgever, en alleen naar een locatie in de EU/EER.',
          'Toegang tot Gegevens vanuit een Derde land (zoals voor ondersteuning) is alleen toegestaan als Leverancier die toegang in Bijlage E heeft gemeld en Opdrachtgever die heeft aanvaard. Leverancier legt deze toegang vast.'
        ],
        toelichting: 'Dit is de kern van datasoevereiniteit (SEAL-2). Opslag in de EU is niet hetzelfde als geen toegang vanuit het buitenland; vandaar de meldplicht voor toegang vanuit een Derde land.',
        bron: 'EU Cloud Sovereignty Framework, SOV-3 (Data and AI sovereignty)'
      },
      {
        id: 'soev-locatie-seal3', titel: 'Locatie van opslag en verwerking', hoofdstuk: 'Soevereiniteit', niveaus: ['seal3'], alsSoort: null,
        leden: [
          'Leverancier slaat alle Gegevens, inclusief back-ups, logbestanden, metagegevens en sleutels, op in de EU/EER en verwerkt ze daar. Opslag en verwerking vinden plaats op de in Bijlage E genoemde locaties, in een datacenter dat onder beheer valt van een entiteit in de EU/EER.',
          'Leverancier wijzigt een locatie alleen na voorafgaande schriftelijke toestemming van Opdrachtgever.',
          'Toegang tot Gegevens vanuit een Derde land is verboden, behalve voor een beperkte, gedocumenteerde uitzondering die Opdrachtgever per geval vooraf schriftelijk heeft goedgekeurd. Leverancier registreert elke toegang en stelt de registratie op verzoek ter beschikking.',
          'Leverancier test periodiek, en minstens [INVULLEN: frequentie], of de locatie- en toegangsbeperkingen werken, en rapporteert de uitkomst aan Opdrachtgever.'
        ],
        toelichting: 'SEAL-3 verbiedt in beginsel toegang vanuit Derde landen en laat alleen goedgekeurde, beperkte uitzonderingen toe. Vraag een controleerbare registratie, niet alleen een belofte.',
        bron: 'EU Cloud Sovereignty Framework, SOV-3 en SOV-4'
      },
      {
        id: 'soev-locatie-seal4', titel: 'Locatie van opslag en verwerking', hoofdstuk: 'Soevereiniteit', niveaus: ['seal4'], alsSoort: null,
        leden: [
          'Leverancier slaat alle Gegevens, inclusief back-ups, logbestanden, metagegevens, sleutels en tijdelijke bestanden, uitsluitend op in [INVULLEN: Nederland of EU/EER] en verwerkt ze uitsluitend daar. De locaties staan in Bijlage E.',
          'Leverancier verleent geen toegang tot Gegevens, de systemen of het beheer ervan vanuit een Derde land, ook niet voor ondersteuning, onderhoud of noodgevallen. Er zijn geen uitzonderingen.',
          'Leverancier wijzigt een locatie alleen na voorafgaande schriftelijke toestemming van Opdrachtgever.',
          'Leverancier toont de naleving van dit artikel aan met een onafhankelijke rapportage per [INVULLEN: termijn, bijvoorbeeld jaar] en laat Opdrachtgever of een door hem aangewezen auditor de locaties en logbestanden controleren.'
        ],
        toelichting: 'SEAL-4 laat geen uitzonderingen toe voor toegang vanuit Derde landen. Dit zal veel standaardleveranciers uitsluiten. Beoordeel of de gegevens dit werkelijk vragen.',
        bron: 'EU Cloud Sovereignty Framework, SOV-3 en SOV-4'
      },

      /* Toepasselijk recht en rechtsmacht (SOV-2) */
      {
        id: 'soev-recht-seal1', titel: 'Toepasselijk recht en rechtsmacht', hoofdstuk: 'Soevereiniteit', niveaus: ['seal1'], alsSoort: null,
        leden: [
          'Op deze overeenkomst is het recht van een lidstaat van de Europese Unie van toepassing, te weten Nederlands recht.',
          'Leverancier verklaart dat hij een Europese entiteit is die onder EU-recht kan worden aangesproken en een vertegenwoordiger in de EU heeft bij wie Opdrachtgever zijn rechten kan uitoefenen.'
        ],
        toelichting: 'SEAL-1 gaat om formele juridische soevereiniteit: EU-recht geldt, ook al is afdwingbaarheid beperkt. Meer is op dit niveau niet nodig en zou onevenredig zijn.',
        bron: 'EU Cloud Sovereignty Framework, SOV-2 (Legal and jurisdictional sovereignty)'
      },
      {
        id: 'soev-recht-seal2', titel: 'Toepasselijk recht en rechtsmacht', hoofdstuk: 'Soevereiniteit', niveaus: ['seal2'], alsSoort: null,
        leden: [
          'Op deze overeenkomst en op de verwerking van Gegevens is Nederlands recht en, waar van toepassing, Unierecht van toepassing. Uitsluitend de Nederlandse rechter is bevoegd.',
          'Leverancier verklaart dat hij zijn verplichtingen uit deze overeenkomst in de EU kan nakomen en dat de rechten van Opdrachtgever in de EU afdwingbaar zijn, onder meer door een vestiging met vermogen in de EU/EER.',
          'Leverancier meldt in Bijlage E welke niet-EU-wetgeving op hem of zijn Onderaannemers van toepassing kan zijn en tot verstrekking van Gegevens kan verplichten.'
        ],
        toelichting: 'Op SEAL-2 is de afdwingbaarheid van EU-recht het criterium, plus transparantie over niet-EU-afhankelijkheden. Een rechtsmachtbeding alleen is niet genoeg als de leverancier geen vermogen in de EU heeft.',
        bron: 'EU Cloud Sovereignty Framework, SOV-2'
      },
      {
        id: 'soev-recht-seal3', titel: 'Toepasselijk recht en rechtsmacht', hoofdstuk: 'Soevereiniteit', niveaus: ['seal3'], alsSoort: null,
        leden: [
          'Op deze overeenkomst, de verwerking van Gegevens en alle daaruit voortvloeiende geschillen is uitsluitend Nederlands recht en Unierecht van toepassing. De Nederlandse rechter is exclusief bevoegd; arbitrage buiten de EU is uitgesloten.',
          'Leverancier verklaart dat de uitvoering van de Dienst en de toegang tot Gegevens uitsluitend wordt bestuurd vanuit entiteiten in de EU/EER, en dat hij geen contractuele verplichting heeft die hem dwingt zijn verplichtingen uit deze overeenkomst te schenden.',
          'Leverancier stelt in Bijlage E vast op welke niet-EU-wetgeving hij of zijn Onderaannemers kunnen worden aangesproken, en hoe hij voorkomt dat Gegevens daardoor worden verstrekt. Hij werkt dit bij elke relevante wijziging bij.'
        ],
        toelichting: 'Op SEAL-3 verwacht u meer dan een verklaring: de leverancier moet kunnen uitleggen hoe hij conflicterende verplichtingen voorkomt. Een jurist moet beoordelen of die uitleg overtuigt.',
        bron: 'EU Cloud Sovereignty Framework, SOV-2'
      },
      {
        id: 'soev-recht-seal4', titel: 'Toepasselijk recht en rechtsmacht', hoofdstuk: 'Soevereiniteit', niveaus: ['seal4'], alsSoort: null,
        leden: [
          'Op deze overeenkomst, de Dienst en alle verwerking van Gegevens is uitsluitend Nederlands recht en Unierecht van toepassing. Er is geen enkel ander rechtsstelsel van toepassing. De Nederlandse rechter is exclusief bevoegd.',
          'Leverancier verklaart dat noch hij, noch een entiteit in zijn keten, onderworpen is aan wetgeving of rechtsmacht van een Derde land die tot verstrekking van of toegang tot Gegevens kan verplichten. Leverancier toont dat aan met een juridische analyse die Opdrachtgever kan beoordelen.',
          'Leverancier meldt Opdrachtgever onmiddellijk elke wijziging in zijn juridische positie of die van zijn keten waardoor deze verklaring niet meer juist is.'
        ],
        toelichting: 'SEAL-4 eist dat uitsluitend EU-recht geldt. De verklaring uit lid 2 is zwaar; laat de juridische analyse door een jurist toetsen en vraag niet naar het onmogelijke bewijs van een negatief.',
        bron: 'EU Cloud Sovereignty Framework, SOV-2'
      },

      /* Verzoeken van buitenlandse overheden (SOV-2/SOV-3) */
      {
        id: 'soev-buitenland-seal2', titel: 'Verzoeken van buitenlandse overheden', hoofdstuk: 'Soevereiniteit', niveaus: ['seal2'], alsSoort: null,
        leden: [
          'Leverancier verstrekt Gegevens niet aan een overheid of rechter buiten de EU/EER, tenzij een geldige juridische grondslag dat verplicht.',
          'Leverancier informeert Opdrachtgever zo snel mogelijk over een dergelijk verzoek, tenzij de wet dat verbiedt, en beperkt een eventuele verstrekking tot het strikt noodzakelijke.',
          'Leverancier rapporteert jaarlijks over het aantal en de aard van ontvangen verzoeken en het aantal keren dat hij Gegevens heeft verstrekt.'
        ],
        toelichting: 'Op SEAL-2 gaat het om transparantie en melding. Een leverancier mag soms wettelijk niet melden dat hij een verzoek kreeg; vraag daarom een inspanning en geen resultaat.',
        bron: 'EU Cloud Sovereignty Framework, SOV-2; AVG art. 48; Data Act hoofdstuk VII (toegang door overheden van derde landen)'
      },
      {
        id: 'soev-buitenland-seal3', titel: 'Verzoeken van buitenlandse overheden', hoofdstuk: 'Soevereiniteit', niveaus: ['seal3'], alsSoort: null,
        leden: [
          'Leverancier verstrekt Gegevens niet aan een overheid of rechter buiten de EU/EER, tenzij een geldig instrument van internationale rechtshulp of een verdrag dat toepassing in de EU kent dat toestaat.',
          'Leverancier meldt Opdrachtgever elk verzoek of bevel van een overheid buiten de EU/EER direct, en uiterlijk binnen [INVULLEN: termijn, bijvoorbeeld 48 uur], tenzij een wettelijk verbod dat uitsluit. Als melding verboden is, spant Leverancier zich aantoonbaar in om dat verbod op te heffen.',
          'Leverancier tekent aantoonbaar verzet aan tegen het verzoek, zo nodig in rechte, voor zover dat redelijkerwijs mogelijk is, en verstrekt tot de uitkomst van dat verzet geen Gegevens.',
          'Leverancier beperkt een eventuele verplichte verstrekking tot het minimaal noodzakelijke en informeert Opdrachtgever achteraf volledig.'
        ],
        toelichting: 'SEAL-3 voegt de verplichting toe om verzet aan te tekenen. Dit is een inspanningsverplichting; een volledige garantie kan een leverancier meestal niet geven.',
        bron: 'EU Cloud Sovereignty Framework, SOV-2; AVG art. 48'
      },
      {
        id: 'soev-buitenland-seal4', titel: 'Verzoeken van buitenlandse overheden', hoofdstuk: 'Soevereiniteit', niveaus: ['seal4'], alsSoort: null,
        leden: [
          'Leverancier verstrekt geen Gegevens aan een overheid of rechter buiten de EU/EER. Alleen een verzoek dat via de Nederlandse of Europese rechtshulpprocedures bij een bevoegde EU-autoriteit terechtkomt, kan tot verstrekking leiden.',
          'Leverancier zorgt dat zijn keten juridisch en technisch zodanig is ingericht dat een overheid buiten de EU/EER Gegevens niet kan afdwingen. Leverancier is niet gebonden aan wetgeving van een Derde land die dat wel mogelijk maakt.',
          'Als Leverancier toch een verzoek of bevel ontvangt, meldt hij dat Opdrachtgever onmiddellijk, weigert hij medewerking en dient hij op eigen kosten verzet in. Een schending van dit artikel is een zwaarwegende tekortkoming die Opdrachtgever het recht geeft de overeenkomst direct te beëindigen (zie het artikel Beëindiging bij verlies van EU-zeggenschap).'
        ],
        toelichting: 'SEAL-4 kent geen uitzondering. Dit is alleen houdbaar als de keten werkelijk niet onder Derde-landwetgeving valt. Juridisch is dit het zwaarste artikel; toets het zorgvuldig op proportionaliteit.',
        bron: 'EU Cloud Sovereignty Framework, SOV-2 en SOV-3; Data Act hoofdstuk VII'
      },

      /* Eigendom en zeggenschap over de leverancier (SOV-1/SOV-5) */
      {
        id: 'soev-eigendom-seal2', titel: 'Eigendom en zeggenschap over Leverancier', hoofdstuk: 'Soevereiniteit', niveaus: ['seal2'], alsSoort: null,
        leden: [
          'Leverancier legt in Bijlage E vast wie zijn uiteindelijke eigenaar is, in welk land die is gevestigd, en welke afhankelijkheden van entiteiten of technologie buiten de EU/EER bestaan voor de Dienst.',
          'Leverancier meldt een wijziging in zijn eigendom of zeggenschap waardoor een materiële niet-EU-afhankelijkheid ontstaat of wijzigt, uiterlijk [INVULLEN: termijn, bijvoorbeeld 30 dagen] voor die wijziging ingaat, of zo snel als de wet toestaat.'
        ],
        toelichting: 'SEAL-2 vraagt vooral transparantie. De afhankelijkheid mag blijven bestaan, maar moet bekend en beoordeelbaar zijn.',
        bron: 'EU Cloud Sovereignty Framework, SOV-1 (Strategic sovereignty)'
      },
      {
        id: 'soev-eigendom-seal3', titel: 'Eigendom en zeggenschap over Leverancier', hoofdstuk: 'Soevereiniteit', niveaus: ['seal3'], alsSoort: null,
        leden: [
          'Leverancier legt in Bijlage E vast wie zijn uiteindelijke eigenaar en zeggenschapsdrager is. De zeggenschap over Leverancier en over de beslissingen die de Dienst raken ligt in de EU/EER, of de invloed van een niet-EU-partij is beperkt en gedocumenteerd.',
          'Leverancier meldt een voorgenomen wijziging van eigendom of zeggenschap (waaronder een overname, fusie of aandelenoverdracht boven [INVULLEN: percentage]) voorafgaand aan het doorvoeren ervan, uiterlijk [INVULLEN: termijn, bijvoorbeeld 60 dagen] vooraf, voor zover de wet dat toestaat.',
          'Als de wijziging de naleving van het soevereiniteitsniveau in gevaar brengt, heeft Opdrachtgever het recht de overeenkomst te beëindigen (zie het artikel Beëindiging bij wijziging van zeggenschap) en een exit te starten (zie het hoofdstuk Exit).'
        ],
        toelichting: 'SEAL-3 staat beperkte, gedocumenteerde niet-EU-invloed toe. Let op: een eis aan de nationaliteit van de eigenaar kan discriminerend uitpakken. Formuleer de eis als uitkomst (bijvoorbeeld afdwingbaarheid van EU-recht), niet als landenlijst.',
        bron: 'EU Cloud Sovereignty Framework, SOV-1; Aanbestedingswet 2012 (non-discriminatie en proportionaliteit)'
      },
      {
        id: 'soev-eigendom-seal4', titel: 'Eigendom en zeggenschap over Leverancier', hoofdstuk: 'Soevereiniteit', niveaus: ['seal4'], alsSoort: null,
        leden: [
          'De uiteindelijke zeggenschap over Leverancier en over alle entiteiten in zijn keten die Gegevens kunnen raadplegen ligt volledig in de EU/EER. Geen entiteit buiten de EU/EER heeft direct of indirect beslissende invloed op de Dienst, de gebruikte technologie of de toegang tot Gegevens.',
          'Leverancier legt de volledige eigendomsstructuur vast in Bijlage E en werkt die onmiddellijk bij elke wijziging bij.',
          'Leverancier meldt een voorgenomen wijziging in eigendom of zeggenschap voorafgaand aan het doorvoeren ervan, en in elk geval binnen [INVULLEN: termijn, bijvoorbeeld 5 werkdagen] nadat hij ervan weet.',
          'Verlies van de volledige EU-zeggenschap, of de redelijke verwachting daarvan, geeft Opdrachtgever het recht de overeenkomst zonder ingebrekestelling te beëindigen (zie het artikel Beëindiging bij verlies van EU-zeggenschap) en een exit te starten.'
        ],
        toelichting: 'Dit is de zwaarste eis aan de leverancier zelf. Ze past bij SEAL-4, maar beperkt de markt aanzienlijk. Beschrijf het criterium als uitkomst (vrij van beslissende niet-EU-invloed) en leg uit waarom de gegevens dit nodig hebben.',
        bron: 'EU Cloud Sovereignty Framework, SOV-1 en SOV-5'
      },

      /* Beheer en personeel (SOV-4) */
      {
        id: 'soev-beheer-seal2', titel: 'Beheer, personeel en operationele toegang', hoofdstuk: 'Soevereiniteit', niveaus: ['seal2'], alsSoort: null,
        leden: [
          'Leverancier legt in Bijlage E vast vanuit welke landen beheer, ondersteuning en monitoring van de Dienst plaatsvinden, en of daarbij toegang tot Gegevens mogelijk is.',
          'Leverancier beperkt toegang tot Gegevens tot medewerkers die dat nodig hebben (least privilege) en registreert die toegang.'
        ],
        toelichting: 'Op SEAL-2 volstaat transparantie over waar het beheer vandaan komt. Eisen aan de vestigingsplaats van het beheer komen pas op SEAL-3.',
        bron: 'EU Cloud Sovereignty Framework, SOV-4 (Operational sovereignty); BIO2 (toegangsbeveiliging)'
      },
      {
        id: 'soev-beheer-seal3', titel: 'Beheer, personeel en operationele toegang', hoofdstuk: 'Soevereiniteit', niveaus: ['seal3'], alsSoort: null,
        leden: [
          'Leverancier voert beheer, ondersteuning en monitoring van de Dienst uit vanuit de EU/EER, door medewerkers die onder het recht van een EU-lidstaat vallen.',
          'Toegang tot Gegevens door medewerkers buiten de EU/EER is niet toegestaan, behalve voor een beperkte, gedocumenteerde en door Opdrachtgever per geval goedgekeurde uitzondering. Leverancier registreert die toegang en stelt de registratie ter beschikking.',
          'Leverancier verleent beheerrechten volgens het least-privilege-beginsel, met vier-ogenprincipe voor bevoorrechte handelingen, en beveiligt beheertoegang met sterke authenticatie.',
          'Leverancier laat Opdrachtgever op verzoek inzien welke medewerkers (op functieniveau) toegang tot Gegevens hebben.'
        ],
        toelichting: 'SEAL-3 vraagt dat beheer in beginsel binnen de EU plaatsvindt. Dit raakt ondersteuningsmodellen zoals volg-de-zon-support; bespreek met de leverancier wat realistisch is.',
        bron: 'EU Cloud Sovereignty Framework, SOV-4; BIO2'
      },
      {
        id: 'soev-beheer-seal4', titel: 'Beheer, personeel en operationele toegang', hoofdstuk: 'Soevereiniteit', niveaus: ['seal4'], alsSoort: null,
        leden: [
          'Leverancier voert alle beheer, ondersteuning en monitoring van de Dienst uitsluitend uit vanuit de EU/EER, door medewerkers die onder het recht van een EU-lidstaat vallen. Er is geen toegang vanuit een Derde land.',
          'Medewerkers met toegang tot Gegevens of tot de beheeromgeving zijn gescreend voor aanvang van hun werkzaamheden en daarna periodiek, conform [INVULLEN: screeningsniveau, bijvoorbeeld een verklaring omtrent het gedrag of een vergelijkbaar toetsingsinstrument], voor zover wettelijk toegestaan. Leverancier toont dat op verzoek aan.',
          'Bevoorrechte toegang gebeurt alleen via beheeromgevingen in de EU/EER, met sterke authenticatie, vier-ogenprincipe en volledige, onveranderlijke logging. Opdrachtgever kan deze logging inzien.',
          'Leverancier houdt een actueel overzicht bij van alle medewerkers met toegang en meldt een wijziging aan Opdrachtgever binnen [INVULLEN: termijn].'
        ],
        toelichting: 'SEAL-4 vraagt volledig EU-beheer en screening. Screening van personeel is wettelijk aan grenzen gebonden (privacy, arbeidsrecht); laat de eis door een jurist toetsen.',
        bron: 'EU Cloud Sovereignty Framework, SOV-4; BIO2'
      },

      /* Toeleveringsketen (SOV-5) */
      {
        id: 'soev-keten-seal2', titel: 'Toeleveringsketen en afhankelijkheden', hoofdstuk: 'Soevereiniteit', niveaus: ['seal2'], alsSoort: null,
        leden: [
          'Leverancier legt in Bijlage E vast welke kritieke onderdelen van de toeleveringsketen (hardware, software, cloudplatforms, netwerken en ondersteunende diensten) uit niet-EU-bron komen, en welke gevolgen dat voor de Dienst heeft.',
          'Leverancier actualiseert dit overzicht jaarlijks en bij elke belangrijke wijziging.'
        ],
        toelichting: 'Op SEAL-2 gaat het om inzicht. Vraag dit alleen voor kritieke onderdelen; een volledige stuklijst is niet proportioneel.',
        bron: 'EU Cloud Sovereignty Framework, SOV-5 (Supply chain sovereignty)'
      },
      {
        id: 'soev-keten-seal3', titel: 'Toeleveringsketen en afhankelijkheden', hoofdstuk: 'Soevereiniteit', niveaus: ['seal3'], alsSoort: null,
        leden: [
          'Leverancier beheert de afhankelijkheid van niet-EU-onderdelen in de keten actief. Elke kritieke niet-EU-afhankelijkheid is gedocumenteerd, beoordeeld op risico en voorzien van een mitigerende maatregel of vervangingsplan.',
          'Leverancier meldt een nieuwe of gewijzigde kritieke niet-EU-afhankelijkheid vooraf aan Opdrachtgever.',
          'Leverancier toont aan dat de Dienst blijft werken, binnen de afgesproken service levels, als een niet-EU-toeleverancier wegvalt of niet meer mag leveren, bijvoorbeeld door een alternatief of een noodplan.'
        ],
        toelichting: 'Op SEAL-3 wordt beperkte niet-EU-afhankelijkheid geaccepteerd mits beheerst. Dit is de kern van digitale weerbaarheid; let op de haalbaarheid van de aantoonplicht.',
        bron: 'EU Cloud Sovereignty Framework, SOV-5'
      },
      {
        id: 'soev-keten-seal4', titel: 'Toeleveringsketen en afhankelijkheden', hoofdstuk: 'Soevereiniteit', niveaus: ['seal4'], alsSoort: null,
        leden: [
          'De kritieke onderdelen van de Dienst (platform, software, netwerk en beheertools) komen uit de EU/EER of zijn aantoonbaar volledig onder controle van Leverancier of van entiteiten in de EU/EER, zonder afhankelijkheid van een niet-EU-partij die de Dienst kan stilleggen of beperken.',
          'Leverancier legt de volledige keten vast in Bijlage D en E, tot het niveau waarop afhankelijkheden kritiek zijn, en werkt die onmiddellijk bij.',
          'Leverancier toont met onafhankelijke rapportage aan dat de keten voldoet. Opdrachtgever heeft het recht de keten te laten onderzoeken.'
        ],
        toelichting: 'Volledige onafhankelijkheid van niet-EU-technologie is op SEAL-4 het uitgangspunt, maar bestaat in de praktijk vaak niet voor alle onderdelen. Beschrijf per onderdeel wat u vraagt, en overweeg een overgangsperiode.',
        bron: 'EU Cloud Sovereignty Framework, SOV-5'
      },

      /* Technologie, open standaarden en portabiliteit (SOV-6) */
      {
        id: 'soev-techniek-seal2', titel: 'Technologie, open standaarden en portabiliteit', hoofdstuk: 'Soevereiniteit', niveaus: ['seal2'], alsSoort: null,
        leden: [
          'Leverancier gebruikt waar mogelijk open standaarden uit de Lijst open standaarden van het Forum Standaardisatie en stelt de Gegevens beschikbaar in een gangbaar, machineleesbaar formaat.',
          'Leverancier legt in Bijlage E vast welke eigen (gesloten) technologie of formaten tot afhankelijkheid van Leverancier leiden (vendor lock-in), en hoe Opdrachtgever daaruit kan overstappen.'
        ],
        toelichting: 'Op SEAL-2 vraagt u transparantie over lock-in. Open standaarden kunnen de markt openen; noem ze alleen als er een passende standaard bestaat.',
        bron: 'EU Cloud Sovereignty Framework, SOV-6 (Technology sovereignty); Data Act hoofdstuk VI'
      },
      {
        id: 'soev-techniek-seal3', titel: 'Technologie, open standaarden en portabiliteit', hoofdstuk: 'Soevereiniteit', niveaus: ['seal3'], alsSoort: null,
        leden: [
          'Leverancier gebruikt open standaarden voor interfaces, formaten en protocollen, waar een passende open standaard bestaat, en levert open API\'s waarmee Opdrachtgever alle Gegevens kan ontsluiten, exporteren en overdragen.',
          'Leverancier toont aan dat de Dienst technisch te vervangen is zonder dat Gegevens of functionaliteit verloren gaan, en onderhoudt daartoe documentatie van de interfaces en datamodellen.',
          'Leverancier gebruikt geen technologie die Opdrachtgever dwingt tot verdere afname van diensten van Leverancier of van derden om bij zijn Gegevens te komen.'
        ],
        toelichting: 'SEAL-3 vraagt aantoonbare portabiliteit. Dit verlaagt het lock-in-risico, en past bij de Data Act. Toets of de beschreven open standaarden echt bestaan voor uw dienst.',
        bron: 'EU Cloud Sovereignty Framework, SOV-6; Data Act hoofdstuk VI'
      },
      {
        id: 'soev-techniek-seal4', titel: 'Technologie, open standaarden en portabiliteit', hoofdstuk: 'Soevereiniteit', niveaus: ['seal4'], alsSoort: null,
        leden: [
          'De Dienst is gebouwd op open standaarden en, waar van toepassing, op open source technologie waarvan de broncode controleerbaar is, zodat Opdrachtgever of een door hem aangewezen derde de Dienst kan beheren of overnemen.',
          'Leverancier stelt de documentatie, configuratie en, voor zover noodzakelijk voor continuïteit, de broncode van Leverancier-specifieke onderdelen beschikbaar volgens het artikel Continuïteit en escrow.',
          'Leverancier mag de technologie en de werking van de Dienst niet zo wijzigen dat overstappen naar een alternatieve EU-aanbieder bemoeilijkt wordt.'
        ],
        toelichting: 'Op SEAL-4 gaat portabiliteit samen met het kunnen overnemen van de Dienst. Eisen over broncode kunnen de markt beperken; beperk ze tot wat voor continuïteit echt noodzakelijk is.',
        bron: 'EU Cloud Sovereignty Framework, SOV-6; Data Act hoofdstuk VI'
      },

      /* Sleutelbeheer en versleuteling (SOV-3/SOV-7) */
      {
        id: 'soev-sleutel-seal2', titel: 'Versleuteling en sleutelbeheer', hoofdstuk: 'Soevereiniteit', niveaus: ['seal2'], alsSoort: null,
        leden: [
          'Leverancier versleutelt Gegevens tijdens transport en opslag met actuele, algemeen aanvaarde methoden.',
          'Leverancier beschrijft in Bijlage E waar en door wie de sleutels worden beheerd.'
        ],
        toelichting: 'Op SEAL-2 volstaat versleuteling door de leverancier en transparantie over het sleutelbeheer.',
        bron: 'EU Cloud Sovereignty Framework, SOV-3 en SOV-7; BIO2 (cryptografie); AVG art. 32'
      },
      {
        id: 'soev-sleutel-seal3', titel: 'Versleuteling en sleutelbeheer door Opdrachtgever', hoofdstuk: 'Soevereiniteit', niveaus: ['seal3'], alsSoort: null,
        leden: [
          'Gegevens worden versleuteld tijdens transport en opslag met sleutels die Opdrachtgever beheert (customer-managed keys) of die onder zijn controle staan in een sleutelkluis in de EU/EER.',
          'Leverancier kan zonder medewerking van Opdrachtgever geen toegang krijgen tot de sleutels of de onversleutelde Gegevens, behalve voor beperkte, vooraf overeengekomen beheerhandelingen die worden gelogd.',
          'Opdrachtgever kan sleutels op elk moment intrekken of vernieuwen. Leverancier zorgt dat de Dienst daarop correct reageert, waarna Gegevens onbruikbaar zijn voor Leverancier.',
          'Leverancier gebruikt sleutelbeheerdiensten die niet onder de controle van een niet-EU-entiteit staan, voor zover Opdrachtgever dat in Bijlage E heeft vastgelegd.'
        ],
        toelichting: 'Eigen sleutelbeheer is een belangrijk soevereiniteitsmiddel op SEAL-3. Het vraagt wel beheercapaciteit van Opdrachtgever. Controleer of de Dienst dit technisch ondersteunt.',
        bron: 'EU Cloud Sovereignty Framework, SOV-3 en SOV-7; AVG art. 32; BIO2'
      },
      {
        id: 'soev-sleutel-seal4', titel: 'Versleuteling en sleutelbeheer door Opdrachtgever', hoofdstuk: 'Soevereiniteit', niveaus: ['seal4'], alsSoort: null,
        leden: [
          'Gegevens worden altijd versleuteld, in transport, in opslag en waar technisch mogelijk tijdens verwerking, met sleutels die uitsluitend Opdrachtgever beheert in een sleutelkluis of hardware-beveiligingsmodule onder zijn exclusieve controle in de EU/EER.',
          'Leverancier heeft geen technische mogelijkheid de sleutels of de onversleutelde Gegevens te benaderen zonder actieve, gelogde medewerking van Opdrachtgever. Leverancier toont dit aan met een onafhankelijke rapportage.',
          'Opdrachtgever kan sleutels op elk moment intrekken, vernietigen of vernieuwen, met als gevolg dat Gegevens voor Leverancier onleesbaar zijn.',
          'Cryptografische algoritmen en sleutellengtes volgen de actuele richtlijnen van [INVULLEN: bijvoorbeeld het Nationaal Cyber Security Centrum of ENISA].'
        ],
        toelichting: 'Op SEAL-4 is het sleutelbeheer door Opdrachtgever een knock-out voor veel SaaS-diensten. Bepaal of u dit voor alle gegevens vraagt of alleen voor de gevoeligste.',
        bron: 'EU Cloud Sovereignty Framework, SOV-3 en SOV-7; AVG art. 32; BIO2'
      },

      /* Nakoming van de maatregelen van het niveau */
      {
        id: 'soev-maatregelen-seal2', titel: 'Nakoming maatregelen van het Programma van Eisen', hoofdstuk: 'Soevereiniteit', niveaus: ['seal2'], alsSoort: null,
        leden: [
          'Leverancier voldoet voor de Gegevens aan de {{aantalMaatregelen}} maatregelen van {{niveau}} ({{niveaunaam}}) uit het Programma van Eisen, zoals Opdrachtgever die uit de SVB-maatregelenbibliotheek (concept) heeft overgenomen in Bijlage [INVULLEN: letter van het Programma van Eisen].',
          'Leverancier toont de naleving van elke maatregel aan met het bewijs dat in het Programma van Eisen is genoemd, bij aanvang en daarna [INVULLEN: frequentie, bijvoorbeeld jaarlijks].',
          'Een maatregel die in het Programma van Eisen als gunningscriterium is aangemerkt, is geen eis. Alleen maatregelen die als eis zijn aangemerkt, zijn voorwaarde voor naleving van dit artikel.'
        ],
        toelichting: 'De maatregelenbibliotheek is een concept en geen vastgesteld beleid. Controleer elke maatregel op bron en herkomst voordat u hem als eis opneemt, en laat maatregelen weg die niet bij uw dienst passen. Zo houdt u het pakket proportioneel.',
        bron: 'SVB-maatregelenbibliotheek (concept), indicatief SEAL-2; Programma van Eisen van Opdrachtgever'
      },
      {
        id: 'soev-maatregelen-seal3', titel: 'Nakoming maatregelen van het Programma van Eisen', hoofdstuk: 'Soevereiniteit', niveaus: ['seal3'], alsSoort: null,
        leden: [
          'Leverancier voldoet voor de Gegevens aan de {{aantalMaatregelen}} maatregelen van {{niveau}} ({{niveaunaam}}) uit het Programma van Eisen, zoals Opdrachtgever die uit de SVB-maatregelenbibliotheek (concept) heeft overgenomen in Bijlage [INVULLEN: letter van het Programma van Eisen]. Dit omvat ook de maatregelen van het lagere niveau.',
          'Leverancier toont de naleving van elke maatregel aan met het bewijs dat in het Programma van Eisen is genoemd, bij aanvang en daarna minstens [INVULLEN: frequentie, bijvoorbeeld jaarlijks], en bij elke relevante wijziging van de Dienst.',
          'Opdrachtgever mag de naleving controleren of laten controleren (zie het artikel Audit en inzage). Een niet-nagekomen maatregel is een tekortkoming; Leverancier herstelt die binnen [INVULLEN: termijn].'
        ],
        toelichting: 'Het niveaupakket is groter dan op SEAL-2 en omvat de lagere maatregelen. Controleer de maatregelen op onderlinge strijd en op herkomst voordat u ze opneemt; de bibliotheek is concept.',
        bron: 'SVB-maatregelenbibliotheek (concept), indicatief SEAL-3; Programma van Eisen van Opdrachtgever'
      },
      {
        id: 'soev-maatregelen-seal4', titel: 'Nakoming maatregelen van het Programma van Eisen', hoofdstuk: 'Soevereiniteit', niveaus: ['seal4'], alsSoort: null,
        leden: [
          'Leverancier voldoet voor de Gegevens aan de {{aantalMaatregelen}} maatregelen van {{niveau}} ({{niveaunaam}}) uit het Programma van Eisen, zoals Opdrachtgever die uit de SVB-maatregelenbibliotheek (concept) heeft overgenomen in Bijlage [INVULLEN: letter van het Programma van Eisen]. Dit omvat ook de maatregelen van de lagere niveaus.',
          'Leverancier toont de naleving van elke maatregel aan met onafhankelijk bewijs, bij aanvang en daarna minstens [INVULLEN: frequentie, bijvoorbeeld halfjaarlijks], en bij elke relevante wijziging van de Dienst.',
          'Opdrachtgever mag de naleving ter plaatse en op afstand controleren of laten controleren (zie het artikel Audit en inzage). Een niet-nagekomen maatregel is een tekortkoming; Leverancier herstelt die binnen [INVULLEN: termijn]. Herhaalde of ernstige niet-naleving geeft Opdrachtgever het recht de overeenkomst te beëindigen.'
        ],
        toelichting: 'Op SEAL-4 is het pakket het grootst. Een groot pakket kan de markt beperken en veel toezicht vragen. Weeg per maatregel of hij voor deze dienst nodig is en wat de leverancier moet bewijzen.',
        bron: 'SVB-maatregelenbibliotheek (concept), indicatief SEAL-4; Programma van Eisen van Opdrachtgever'
      },

      /* ===== Hoofdstuk: Beveiliging en continuiteit ===== */
      {
        id: 'beveiliging-bio2', titel: 'Informatiebeveiliging (BIO2)', hoofdstuk: 'Beveiliging en continuiteit', niveaus: ALLE, alsSoort: null,
        leden: [
          'Leverancier treft passende technische en organisatorische maatregelen om de beschikbaarheid, integriteit en vertrouwelijkheid van de Gegevens te waarborgen, die minstens gelijkwaardig zijn aan de Baseline Informatiebeveiliging Overheid 2 (BIO2), voor zover van toepassing op de Dienst.',
          'Leverancier toont de naleving aan met [INVULLEN: bewijs, zoals een ISO 27001-certificaat met geschikte reikwijdte en verklaring van toepasselijkheid, of een ISAE 3402/3000-rapport] en werkt dat jaarlijks bij.',
          'Leverancier houdt zich aan eventuele aanvullende beveiligingseisen van Opdrachtgever in Bijlage [INVULLEN: letter].'
        ],
        toelichting: 'BIO2 is het kader voor de overheid. De BIO2 is zwaar voor kleine leveranciers; pas de bewijslast aan op de kritikaliteit van het proces. Vraag liever een gelijkwaardig certificaat dan een eigen audit.',
        bron: 'BIO2; AVG art. 32'
      },
      {
        id: 'beveiliging-incidenten', titel: 'Meldplicht incidenten', hoofdstuk: 'Beveiliging en continuiteit', niveaus: ALLE, alsSoort: null,
        leden: [
          'Leverancier meldt Opdrachtgever elk beveiligingsincident dat de Gegevens of de Dienst raakt zonder onredelijke vertraging, en uiterlijk binnen [INVULLEN: termijn, bijvoorbeeld 24 uur] na ontdekking. Bij een datalek met persoonsgegevens meldt Leverancier dit zonder onredelijke vertraging, zodat Opdrachtgever zijn meldplicht kan nakomen.',
          'De melding bevat minstens: de aard van het incident, de getroffen Gegevens, de gevolgen, de genomen maatregelen en een contactpersoon.',
          'Leverancier werkt mee aan onderzoek en herstel, en levert op verzoek een evaluatie. Voor zover Opdrachtgever of Leverancier onder de Cyberbeveiligingswet (Nederlandse implementatie van NIS2) valt, werken Partijen mee aan de meldplichten daaruit.'
        ],
        toelichting: 'De meldtermijn moet aansluiten op wat u zelf moet melden aan toezichthouders. Een te strakke termijn voor kleine leveranciers kan onhaalbaar zijn; kies bewust.',
        bron: 'AVG art. 33 en 28 lid 3 sub f; Cyberbeveiligingswet (NIS2); BIO2'
      },
      {
        id: 'audit-licht', titel: 'Audit en inzage', hoofdstuk: 'Beveiliging en continuiteit', niveaus: ['seal0', 'seal1'], alsSoort: null,
        leden: [
          'Opdrachtgever mag de naleving van deze overeenkomst controleren, of laten controleren door een onafhankelijke deskundige, na redelijke aankondiging en zonder de bedrijfsvoering van Leverancier onnodig te verstoren.',
          'Leverancier verleent medewerking en toont de relevante certificaten en auditrapporten.'
        ],
        toelichting: 'Een lichte auditclausule volstaat. Zware auditrechten zijn op dit niveau niet proportioneel.',
        bron: 'ARBIT-2022 en GIBIT 2023 (audit); AVG art. 28 lid 3 sub h'
      },
      {
        id: 'audit-seal2', titel: 'Audit en inzage', hoofdstuk: 'Beveiliging en continuiteit', niveaus: ['seal2'], alsSoort: null,
        leden: [
          'Opdrachtgever of een door hem aangewezen onafhankelijke deskundige mag de naleving van deze overeenkomst, waaronder de eisen van het hoofdstuk Soevereiniteit, controleren. Dit mag één keer per jaar zonder aanleiding, en vaker bij een incident of een gerede aanwijzing van niet-naleving.',
          'Leverancier verleent inzage in relevante documentatie, logbestanden en locaties en verleent medewerking. Als Leverancier een derde-partijrapport (zoals een ISAE-rapport) overlegt, mag Opdrachtgever dat gebruiken als bewijs, tenzij de reikwijdte tekortschiet.',
          'Opdrachtgever draagt de kosten van de audit, tenzij een tekortkoming blijkt; dan draagt Leverancier de redelijke kosten.'
        ],
        toelichting: 'Leveranciers van publieke clouddiensten laten zelden eigen audits toe en verwijzen naar certificaten. Beslis welke bewijsvorm u accepteert, zodat de eis niet de markt sluit.',
        bron: 'AVG art. 28 lid 3 sub h; BIO2; EU Cloud Sovereignty Framework, SOV-7'
      },
      {
        id: 'audit-seal3', titel: 'Audit en inzage', hoofdstuk: 'Beveiliging en continuiteit', niveaus: ['seal3'], alsSoort: null,
        leden: [
          'Opdrachtgever of een door hem aangewezen onafhankelijke deskundige mag de naleving van deze overeenkomst, waaronder alle soevereiniteitseisen, controleren, jaarlijks zonder aanleiding en daarnaast bij een incident of gerede aanwijzing van niet-naleving, ter plaatse en op afstand.',
          'Leverancier verleent inzage in documentatie, logbestanden, toegangsregistraties, de locaties van verwerking en de relevante delen van zijn keten, en dwingt Onderaannemers hetzelfde te doen.',
          'Leverancier laat jaarlijks een onafhankelijk rapport opstellen over de naleving van de soevereiniteitseisen en verstrekt dat aan Opdrachtgever. [INVULLEN: gewenste standaard of toetsingskader]',
          'Toezichthouders van Opdrachtgever, zoals de Auditdienst Rijk of een gemeentelijke rekenkamer, hebben dezelfde rechten.'
        ],
        toelichting: 'SEAL-3 vraagt ook onafhankelijke bevestiging van de soevereiniteitsclaims. Overleg met uw auditor welk bewijs hij aanvaardt, om dubbel werk te voorkomen.',
        bron: 'AVG art. 28 lid 3 sub h; EU Cloud Sovereignty Framework, SOV-7; BIO2'
      },
      {
        id: 'audit-seal4', titel: 'Audit en inzage', hoofdstuk: 'Beveiliging en continuiteit', niveaus: ['seal4'], alsSoort: null,
        leden: [
          'Opdrachtgever of een door hem aangewezen onafhankelijke deskundige, en elke bevoegde toezichthouder, mag de naleving van deze overeenkomst, waaronder alle soevereiniteitseisen, controleren, jaarlijks zonder aanleiding en daarnaast bij een incident of gerede aanwijzing van niet-naleving, ter plaatse en op afstand, met onaangekondigde steekproeven in overleg.',
          'Leverancier verleent volledige inzage in documentatie, broncode- en configuratiebeheer (voor zover noodzakelijk), logbestanden, toegangsregistraties, locaties en de gehele keten, en dwingt alle schakels in de keten hetzelfde te doen.',
          'Leverancier laat jaarlijks een onafhankelijk rapport opstellen over de volledige naleving van de soevereiniteitseisen door een auditor die in de EU/EER is gevestigd en geen belangen heeft in Leverancier.',
          'Een onvolledige of misleidende verklaring van Leverancier over de naleving is een zwaarwegende tekortkoming.'
        ],
        toelichting: 'Op SEAL-4 is ruime auditmogelijkheid essentieel, maar ook kostbaar. Beoordeel of u de capaciteit heeft om deze rechten te benutten; anders zijn ze papieren zekerheid.',
        bron: 'AVG art. 28 lid 3 sub h; EU Cloud Sovereignty Framework, SOV-7; BIO2'
      },
      {
        id: 'continuiteit-basis', titel: 'Continuïteit', hoofdstuk: 'Beveiliging en continuiteit', niveaus: ['seal0', 'seal1', 'seal2'], alsSoort: null,
        leden: [
          'Leverancier treft maatregelen om de continuïteit van de Dienst te waarborgen, waaronder back-ups, herstelprocedures en een noodplan, en test die periodiek. [INVULLEN: herstelpuntdoel (RPO) en hersteltijddoel (RTO)]',
          'Leverancier meldt Opdrachtgever tijdig als hij verwacht de Dienst niet te kunnen blijven leveren, bijvoorbeeld bij faillissement of surseance van betaling, en werkt dan mee aan overdracht van de Gegevens en de Dienst.'
        ],
        toelichting: 'Op de lagere niveaus volstaat een redelijke continuïteitsregeling. Stem RPO en RTO af op de kritikaliteit van het proces uit uw classificatie.',
        bron: 'BIO2 (continuïteit); ARBIT-2022 en GIBIT 2023'
      },
      {
        id: 'continuiteit-hoog', titel: 'Continuïteit en escrow', hoofdstuk: 'Beveiliging en continuiteit', niveaus: ['seal3', 'seal4'], alsSoort: null,
        leden: [
          'Leverancier treft maatregelen om de continuïteit van de Dienst te waarborgen, waaronder geografisch gespreide back-ups binnen de EU/EER, herstelprocedures en een noodplan, en test die minstens [INVULLEN: frequentie] met Opdrachtgever. [INVULLEN: RPO en RTO]',
          'Leverancier sluit een escrowregeling met een onafhankelijke escrowagent in de EU/EER voor de broncode, configuratie en documentatie die nodig zijn om de Dienst voort te zetten, en zorgt dat die actueel blijft. Opdrachtgever kan een beroep op de escrow doen bij faillissement, staking van de Dienst of verlies van de zeggenschap van Leverancier in de EU. [INVULLEN: kosten en agent]',
          'Leverancier houdt een continuïteitsplan voor het wegvallen van een kritieke toeleverancier of een sanctie/exportbeperking, en toont dat op verzoek aan.',
          'Leverancier werkt na een calamiteit mee aan een evaluatie en voert verbeteringen door.'
        ],
        toelichting: 'Escrow is alleen zinvol als Opdrachtgever het geëscrowde materiaal ook kan gebruiken. Overweeg een test van de escrow en reken met de kosten.',
        bron: 'BIO2; EU Cloud Sovereignty Framework, SOV-5 en SOV-6'
      },

      /* ===== Hoofdstuk: Exit ===== */
      {
        id: 'exit-overstappen', titel: 'Overstappen en exit', hoofdstuk: 'Exit', niveaus: ALLE, alsSoort: null,
        leden: [
          'Opdrachtgever mag de Dienst beëindigen om over te stappen naar een andere aanbieder of een eigen omgeving. Leverancier werkt daar volledig aan mee en legt daarvoor geen belemmeringen op, ook niet commercieel, contractueel of technisch.',
          'Leverancier voldoet daarbij aan de bepalingen van hoofdstuk VI van de Data Act (Verordening (EU) 2023/2854) over overstappen tussen dataverwerkingsdiensten, voor zover de Dienst een dataverwerkingsdienst is in de zin van die verordening. De bepalingen daaruit gaan voor als ze meer bescherming bieden dan deze overeenkomst.',
          'Opdrachtgever mag de overstap aanvragen met een opzegtermijn van ten hoogste twee maanden. Leverancier ondersteunt de overgang binnen een redelijke overgangsperiode, met behoud van de Dienst en de beveiliging gedurende die periode. [INVULLEN: overgangsperiode]',
          'Leverancier rekent geen kosten voor het overstappen zelf aan, met uitzondering van de redelijke, vooraf vastgelegde kosten die de wet toestaat. [INVULLEN: afspraken over eventuele kosten]'
        ],
        toelichting: 'Hoofdstuk VI van de Data Act geldt voor dataverwerkingsdiensten zoals cloud, en kent regels over opzegtermijn, overgangsperiode en kosten. Laat een jurist nagaan of uw dienst eronder valt en welke termijnen en kosten wettelijk zijn toegestaan; het sjabloon geeft alleen de richting.',
        bron: 'Data Act (Verordening (EU) 2023/2854), hoofdstuk VI, onder meer art. 23, 25 en 29'
      },
      {
        id: 'exit-teruggave', titel: 'Teruggave en vernietiging van Gegevens', hoofdstuk: 'Exit', niveaus: ALLE, alsSoort: null,
        leden: [
          'Bij het einde van de overeenkomst, of eerder op verzoek, geeft Leverancier alle Gegevens, inclusief metagegevens en logbestanden, kosteloos terug aan Opdrachtgever in een gangbaar, machineleesbaar en gedocumenteerd formaat.',
          'Na bevestiging door Opdrachtgever dat de teruggave volledig is, vernietigt Leverancier de Gegevens op al zijn systemen en bij zijn Onderaannemers, inclusief back-ups, binnen [INVULLEN: termijn], en bevestigt dat schriftelijk, onder vermelding van de gebruikte methode.',
          'Als de wet bewaring vereist, bewaart Leverancier de Gegevens alleen voor dat doel, afgeschermd, en vernietigt ze daarna.',
          'Leverancier maakt Opdrachtgever tijdens de overgangsperiode de Gegevens toegankelijk, zonder voorwaarden, ook bij een geschil.'
        ],
        toelichting: 'Teruggave in een bruikbaar formaat is de kern van een geslaagde exit. Voor de Archiefwet kunnen bewaartermijnen gelden; stem af met uw archivaris.',
        bron: 'AVG art. 28 lid 3 sub g; Data Act hoofdstuk VI; Archiefwet'
      },
      {
        id: 'exit-plan-licht', titel: 'Exitplan', hoofdstuk: 'Exit', niveaus: ['seal0', 'seal1'], alsSoort: null,
        leden: [
          'Leverancier levert op verzoek van Opdrachtgever een beschrijving van de wijze waarop de Dienst kan worden beëindigd en overgedragen, op basis van Bijlage F (Exitplan).',
          'Bij het einde van de overeenkomst werkt Leverancier mee aan de overdracht conform Bijlage F.'
        ],
        toelichting: 'Voor een licht contract volstaat een beknopt exitplan op verzoek. Meer is niet proportioneel.',
        bron: 'ARBIT-2022 en GIBIT 2023 (medewerking bij beëindiging); Data Act hoofdstuk VI'
      },
      {
        id: 'exit-plan', titel: 'Exitplan', hoofdstuk: 'Exit', niveaus: VANAF2, alsSoort: null,
        leden: [
          'Leverancier stelt binnen [INVULLEN: termijn, bijvoorbeeld drie maanden] na de ingangsdatum een exitplan op volgens Bijlage F, laat Opdrachtgever dat goedkeuren en actualiseert het jaarlijks en bij elke belangrijke wijziging van de Dienst.',
          'Het exitplan bevat minstens: de te leveren Gegevens en formaten, de werkwijze en tijdlijn, de rollen en verantwoordelijkheden, de kosten, de wijze van overdracht van configuratie en documentatie, en de manier waarop continuïteit tijdens de overgang wordt gewaarborgd.',
          'Leverancier voert op verzoek van Opdrachtgever, minstens [INVULLEN: frequentie, bijvoorbeeld eens per twee jaar], een oefening of test van het exitplan uit.',
          'Leverancier houdt de Dienst gedurende de uitfasering in stand tegen de afgesproken voorwaarden, ook als Opdrachtgever de overeenkomst heeft opgezegd of ontbonden. Dit geldt ook bij een geschil.'
        ],
        toelichting: 'Een exitplan dat nooit getest is, helpt weinig. Plan een test in en reserveer capaciteit. De Data Act stelt eisen aan overstappen; zie het artikel Overstappen en exit.',
        bron: 'Data Act hoofdstuk VI; EU Cloud Sovereignty Framework, SOV-6; Handreiking exitstrategie (BZK/VNG)'
      },

      /* ===== Hoofdstuk: Financieel en juridisch ===== */
      {
        id: 'fin-prijs', titel: 'Prijs en betaling', hoofdstuk: 'Financieel en juridisch', niveaus: ALLE, alsSoort: null,
        leden: [
          'Opdrachtgever betaalt Leverancier voor de Dienst de prijzen in Bijlage [INVULLEN: letter van de prijsbijlage]. Die prijzen zijn alles inbegrepen, inclusief de kosten van de naleving van de soevereiniteits-, beveiligings- en exiteisen van deze overeenkomst.',
          'Facturen worden betaald binnen [INVULLEN: termijn, bijvoorbeeld 30 dagen] na ontvangst van een correcte factuur.',
          'Prijsindexatie vindt alleen plaats volgens [INVULLEN: indexatieafspraak] en niet vaker dan [INVULLEN: frequentie].'
        ],
        toelichting: 'Zorg dat de kosten van soevereiniteitseisen in de prijs zitten en niet apart worden aangerekend. Voor bepaalde datadiensten gelden wettelijke grenzen aan kosten voor het overstappen.',
        bron: 'ARBIT-2022 en GIBIT 2023 (prijs en betaling)'
      },
      {
        id: 'fin-aansprakelijkheid', titel: 'Aansprakelijkheid', hoofdstuk: 'Financieel en juridisch', niveaus: ALLE, alsSoort: null,
        leden: [
          'Elke Partij is aansprakelijk voor de schade die voortvloeit uit een toerekenbare tekortkoming of onrechtmatige daad, conform de Algemene Voorwaarden, voor zover in dit artikel niet anders bepaald.',
          'De aansprakelijkheid van Leverancier is beperkt tot [INVULLEN: keuze en bedrag of systematiek, bijvoorbeeld een veelvoud van de jaarlijkse vergoeding].',
          'De beperking van lid 2 geldt niet bij opzet of bewuste roekeloosheid, bij schending van de geheimhouding, bij schending van de soevereiniteitseisen van deze overeenkomst en bij schade door een datalek of een schending van de AVG die aan Leverancier kan worden toegerekend. [INVULLEN: of u hier een aparte, hogere grens wilt]'
        ],
        toelichting: 'De hoogte van de aansprakelijkheidsgrens is een keuze voor Opdrachtgever en afhankelijk van het risico. Leveranciers vragen vaak een lage grens; ARBIT en GIBIT kennen eigen regelingen. Laat dit door een jurist bepalen.',
        bron: 'ARBIT-2022 en GIBIT 2023 (aansprakelijkheid)'
      },
      {
        id: 'fin-boetes-seal2', titel: 'Herstel en boete bij schending van de soevereiniteitseisen', hoofdstuk: 'Financieel en juridisch', niveaus: ['seal2'], alsSoort: null,
        leden: [
          'Als Leverancier een soevereiniteitseis uit het hoofdstuk Soevereiniteit niet nakomt, herstelt hij dat binnen [INVULLEN: termijn] na een melding van Opdrachtgever of na eigen ontdekking.',
          'Herstelt Leverancier niet binnen die termijn, dan verbeurt hij een boete van [INVULLEN: bedrag of berekening] per dag of per geval, tot een maximum van [INVULLEN: maximum]. De boete is een vergoeding van de schade; Opdrachtgever behoudt het recht op aanvullende schadevergoeding. [INVULLEN: keuze tussen boete in plaats van, of naast, schadevergoeding]'
        ],
        toelichting: 'Op SEAL-2 past een herstelregeling met een boete bij het uitblijven van herstel. Een boete moet in verhouding staan tot het risico; een te hoge boete kan door de rechter worden gematigd.',
        bron: 'ARBIT-2022 en GIBIT 2023 (boeteregelingen); art. 6:91 e.v. Burgerlijk Wetboek (boetebeding)'
      },
      {
        id: 'fin-boetes-hoog', titel: 'Boete bij schending van de soevereiniteitseisen', hoofdstuk: 'Financieel en juridisch', niveaus: ['seal3', 'seal4'], alsSoort: null,
        leden: [
          'Voor elke schending door Leverancier van een soevereiniteitseis uit het hoofdstuk Soevereiniteit verbeurt hij een boete van [INVULLEN: bedrag of berekening] per geval, vermeerderd met [INVULLEN: bedrag of berekening] per dag dat de schending voortduurt, tot een maximum van [INVULLEN: maximum].',
          'Bij een schending van de eisen over de locatie, toegang vanuit een Derde land, verstrekking aan buitenlandse overheden of het sleutelbeheer geldt een verhoogde boete van [INVULLEN: bedrag of berekening] per geval.',
          'De boete laat het recht van Opdrachtgever op schadevergoeding en op beëindiging onverlet. [INVULLEN: keuze of de boete op de schadevergoeding in mindering komt]',
          'Leverancier neemt zonder uitstel alle maatregelen om de schending te beëindigen en te herstellen en meldt dat aan Opdrachtgever.'
        ],
        toelichting: 'Hogere niveaus rechtvaardigen een hogere prikkel, maar de rechter kan een boete matigen als die onevenredig is. Stem de bedragen af op het werkelijke risico en op de contractwaarde.',
        bron: 'ARBIT-2022 en GIBIT 2023 (boeteregelingen); art. 6:91 en 6:94 Burgerlijk Wetboek'
      },
      {
        id: 'fin-duur', titel: 'Duur en beëindiging', hoofdstuk: 'Financieel en juridisch', niveaus: ALLE, alsSoort: null,
        leden: [
          'Deze overeenkomst gaat in op [INVULLEN: ingangsdatum] en loopt tot [INVULLEN: einddatum of looptijd]. [INVULLEN: verlengingsmogelijkheden]',
          'Opdrachtgever mag de overeenkomst tussentijds opzeggen met een opzegtermijn van [INVULLEN: termijn], met inachtneming van het artikel Overstappen en exit en de wettelijke termijnen.',
          'Elke Partij mag de overeenkomst met onmiddellijke ingang schriftelijk ontbinden als de andere Partij een ernstige tekortkoming begaat en deze na ingebrekestelling niet binnen een redelijke termijn herstelt, of als de andere Partij failliet gaat of surseance van betaling krijgt.',
          'Bij beëindiging, om welke reden ook, blijven de artikelen over geheimhouding, Gegevens, exit en aansprakelijkheid van kracht.'
        ],
        toelichting: 'Een lange looptijd verhoogt het lock-in-risico; kies de duur in verhouding tot de investering van de leverancier. Let op dat de Data Act grenzen stelt aan opzegtermijnen voor cloudcontracten.',
        bron: 'ARBIT-2022 en GIBIT 2023 (duur en beëindiging); Data Act hoofdstuk VI; Burgerlijk Wetboek boek 6'
      },
      {
        id: 'fin-zeggenschap-seal3', titel: 'Beëindiging bij wijziging van zeggenschap', hoofdstuk: 'Financieel en juridisch', niveaus: ['seal3'], alsSoort: null,
        leden: [
          'Als de eigendom of zeggenschap over Leverancier of een belangrijke Onderaannemer zo wijzigt dat Leverancier de soevereiniteitseisen van deze overeenkomst niet meer kan naleven, of als Opdrachtgever daar redelijkerwijs aan mag twijfelen, mag Opdrachtgever de overeenkomst opzeggen met een opzegtermijn van [INVULLEN: termijn, bijvoorbeeld drie maanden], zonder schadevergoeding verschuldigd te zijn.',
          'Leverancier werkt tijdens die termijn mee aan een exit conform het hoofdstuk Exit en houdt de Dienst in stand.',
          'Leverancier draagt de redelijke kosten van de overstap, als de wijziging aan hem kan worden toegerekend. [INVULLEN: afspraak over kosten]'
        ],
        toelichting: 'Dit recht dekt het risico dat de leverancier tijdens de looptijd wordt overgenomen door een partij die uw soevereiniteit aantast. Overweeg of u het ook wilt koppelen aan een wijziging in de wetgeving van een derde land.',
        bron: 'EU Cloud Sovereignty Framework, SOV-1; ARBIT-2022 en GIBIT 2023 (beëindiging)'
      },
      {
        id: 'fin-zeggenschap-seal4', titel: 'Beëindiging bij verlies van EU-zeggenschap', hoofdstuk: 'Financieel en juridisch', niveaus: ['seal4'], alsSoort: null,
        leden: [
          'Verliest Leverancier of een Onderaannemer in zijn keten de volledige EU-zeggenschap, of verliest een van de soevereiniteitsvoorwaarden van het hoofdstuk Soevereiniteit zijn geldigheid, dan mag Opdrachtgever de overeenkomst, geheel of gedeeltelijk, met onmiddellijke ingang schriftelijk ontbinden, zonder ingebrekestelling en zonder schadevergoeding verschuldigd te zijn.',
          'Leverancier meldt een dergelijke gebeurtenis onmiddellijk. Als Leverancier zijn meldplicht niet nakomt, is dat een zwaarwegende tekortkoming.',
          'Leverancier houdt de Dienst gedurende [INVULLEN: overgangsperiode] na de ontbinding in stand, en werkt mee aan een exit volgens het hoofdstuk Exit. Leverancier draagt de kosten van de overstap die aan het verlies van EU-zeggenschap zijn toe te rekenen.',
          'Opdrachtgever kan de overeenkomst ook ontbinden als Leverancier een verzoek van een overheid buiten de EU/EER in strijd met het artikel Verzoeken van buitenlandse overheden inwilligt.'
        ],
        toelichting: 'Dit is de zwaarste beëindigingsgrond. Hij past bij SEAL-4, maar maakt de leverancier afhankelijk van gebeurtenissen buiten zijn macht; verwacht discussie over proportionaliteit en over de schadeloosstelling.',
        bron: 'EU Cloud Sovereignty Framework, SOV-1 en SOV-2; Burgerlijk Wetboek (ontbinding, art. 6:265)'
      },
      {
        id: 'fin-recht', titel: 'Toepasselijk recht en geschillen', hoofdstuk: 'Financieel en juridisch', niveaus: ALLE, alsSoort: null,
        leden: [
          'Op deze overeenkomst is Nederlands recht van toepassing, voor zover dwingend recht niet anders bepaalt. Het Weens Koopverdrag is uitgesloten.',
          'Geschillen worden voorgelegd aan de bevoegde rechter in [INVULLEN: arrondissement], tenzij Partijen eerst overleggen of [INVULLEN: alternatieve geschilbeslechting, zoals mediation of de Geschillencommissie] toepassen.',
          'Dit artikel laat de strengere bepalingen over toepasselijk recht en rechtsmacht in het hoofdstuk Soevereiniteit onverlet.'
        ],
        toelichting: 'De rechtskeuze is hier algemeen; de soevereiniteitsvarianten in het hoofdstuk Soevereiniteit gaan voor als ze strenger zijn. Controleer of de gekozen bevoegdheid past bij de plaats waar u een vonnis kunt uitvoeren.',
        bron: 'ARBIT-2022 en GIBIT 2023 (toepasselijk recht en geschillen)'
      },
      {
        id: 'fin-slot', titel: 'Slotbepalingen', hoofdstuk: 'Financieel en juridisch', niveaus: ALLE, alsSoort: null,
        leden: [
          'Wijzigingen van deze overeenkomst zijn alleen geldig als Partijen die schriftelijk zijn overeengekomen.',
          'Als een bepaling nietig of niet afdwingbaar blijkt, blijven de overige bepalingen gelden, en vervangen Partijen die bepaling door een geldige die zoveel mogelijk dezelfde strekking heeft.',
          'Leverancier mag zijn rechten en plichten uit deze overeenkomst alleen overdragen na voorafgaande schriftelijke toestemming van Opdrachtgever.',
          'De bijlagen maken deel uit van deze overeenkomst. Opdrachtgever voegt aan Bijlage A een overzicht van de Gegevens toe, en de verantwoording van de indeling.'
        ],
        toelichting: 'Standaard slotbepalingen. Neem de overdrachtsbeperking serieus: bij een overname van de leverancier bepaalt dit artikel samen met de artikelen over beëindiging bij wijziging van zeggenschap wat u kunt doen.',
        bron: 'ARBIT-2022 en GIBIT 2023 (overige bepalingen)'
      }
    ],

    bijlagen: [
      {
        id: 'bijlage-verwerkersovereenkomst', titel: 'Bijlage B: Kern van de verwerkersovereenkomst', niveaus: ALLE, alsSoort: ['persoonsgegevens', 'bijzonder'],
        inhoud: [
          'Deze bijlage bevat de kern van de verwerkersovereenkomst die het artikel Verwerking van persoonsgegevens vereist. Voor gemeenten is de Standaard Verwerkersovereenkomst Gemeenten van de VNG het voorkeursmodel; gebruik die voor de volledige tekst. [INVULLEN: model verwerkersovereenkomst en datum]',
          '1. Onderwerp en duur: de verwerking van persoonsgegevens door Leverancier voor Opdrachtgever voor de duur van de overeenkomst. [INVULLEN: onderwerp van de verwerking]',
          '2. Aard en doel van de verwerking, het soort persoonsgegevens en de categorieën betrokkenen: [INVULLEN: beschrijving]. Persoonsgegevens in dit contract: {{gegevens}}.',
          '3. Instructies: Leverancier verwerkt persoonsgegevens alleen op basis van gedocumenteerde instructies van Opdrachtgever, ook voor doorgifte naar een Derde land, tenzij een wettelijke plicht anders bepaalt, in welk geval hij Opdrachtgever dat vooraf meldt (AVG art. 28 lid 3 sub a).',
          '4. Vertrouwelijkheid: personen die persoonsgegevens verwerken zijn gebonden aan geheimhouding (art. 28 lid 3 sub b).',
          '5. Beveiliging: passende technische en organisatorische maatregelen (art. 28 lid 3 sub c en art. 32), zoals beschreven in het artikel Informatiebeveiliging (BIO2) en, voor het niveau, in het hoofdstuk Soevereiniteit.',
          '6. Subverwerkers: alleen met toestemming van Opdrachtgever en met dezelfde verplichtingen, zoals in het artikel Onderaannemers en toestemming (art. 28 lid 2 en 4). De lijst staat in Bijlage D.',
          '7. Bijstand: Leverancier helpt Opdrachtgever bij verzoeken van betrokkenen, de beveiliging, datalekken, DPIA en voorafgaande raadpleging (art. 28 lid 3 sub e en f).',
          '8. Einde van de verwerking: teruggave of vernietiging van persoonsgegevens volgens het artikel Teruggave en vernietiging van Gegevens (art. 28 lid 3 sub g).',
          '9. Verantwoording en audit: Leverancier toont de naleving aan en staat audits toe (art. 28 lid 3 sub h), conform het artikel Audit en inzage.',
          '10. Doorgifte naar derde landen: alleen met inachtneming van hoofdstuk V van de AVG en de soevereiniteitseisen van deze overeenkomst.',
          '11. Melding datalekken: zoals in het artikel Meldplicht incidenten.'
        ],
        toelichting: 'Dit is een samenvatting van de onderwerpen van art. 28 lid 3 AVG, geen volwaardige verwerkersovereenkomst. Gebruik voor gemeenten de VNG-standaard en voor het Rijk het model van uw eigen organisatie.'
      },
      {
        id: 'bijlage-servicelevels', titel: 'Bijlage C: Service levels', niveaus: ALLE, alsSoort: null,
        inhoud: [
          'Beschikbaarheid van de Dienst: [INVULLEN: percentage per maand] gemeten [INVULLEN: meetmethode, bijvoorbeeld op de klantomgeving], exclusief overeengekomen onderhoudsvensters ([INVULLEN: venster]).',
          'Reactietijd bij een storing met prioriteit 1 (kritiek): [INVULLEN: tijd]. Hersteltijd: [INVULLEN: tijd].',
          'Reactietijd bij een storing met prioriteit 2 (hoog): [INVULLEN: tijd]. Hersteltijd: [INVULLEN: tijd].',
          'Reactietijd bij een storing met prioriteit 3 (normaal): [INVULLEN: tijd]. Hersteltijd: [INVULLEN: tijd].',
          'Servicetijden van de helpdesk: [INVULLEN: dagen en uren]. Taal van de ondersteuning: [INVULLEN: taal].',
          'Herstelpuntdoel (RPO): [INVULLEN: tijd]. Hersteltijddoel (RTO): [INVULLEN: tijd].',
          'Meldtijd voor beveiligingsincidenten: [INVULLEN: tijd] (zie het artikel Meldplicht incidenten).',
          'Korting of boete bij niet halen van een service level: [INVULLEN: afspraak]. Rapportage: [INVULLEN: frequentie en inhoud].'
        ],
        toelichting: 'Vul de tabel in op basis van de kritikaliteit van het proces. Wees terughoudend met extreem hoge beschikbaarheid; die drijft de prijs op en past niet bij elk proces.'
      },
      {
        id: 'bijlage-exitplan', titel: 'Bijlage F: Exitplan', niveaus: ALLE, alsSoort: null,
        inhoud: [
          '1. Doel en reikwijdte: het ordelijk beëindigen en overdragen van de Dienst aan Opdrachtgever of een door hem aangewezen derde. [INVULLEN: reikwijdte]',
          '2. Triggers: einde van de overeenkomst, opzegging, ontbinding, wijziging van zeggenschap, schending van de soevereiniteitseisen of faillissement.',
          '3. Te leveren Gegevens en formaten: [INVULLEN: lijst van gegevens, formaten, metagegevens en documentatie]. Alle Gegevens, ook logbestanden en configuratie.',
          '4. Werkwijze en tijdlijn: [INVULLEN: stappen, mijlpalen en doorlooptijden]. Overgangsperiode: [INVULLEN: duur]. Parallelle werking van de Dienst tijdens de overgang.',
          '5. Rollen en verantwoordelijkheden: [INVULLEN: contactpersonen en taken van Opdrachtgever, Leverancier en de nieuwe aanbieder].',
          '6. Continuïteit en beveiliging tijdens de overgang: de eisen van de overeenkomst blijven gelden.',
          '7. Teruggave en vernietiging: volgens het artikel Teruggave en vernietiging van Gegevens, met bevestiging door Leverancier.',
          '8. Kosten: [INVULLEN: afspraak over kosten, binnen de grenzen van de Data Act].',
          '9. Test en onderhoud: het plan wordt jaarlijks bijgewerkt en getest volgens het artikel Exitplan.'
        ],
        toelichting: 'Een exitplan is pas bruikbaar als het concreet is. Laat Leverancier het invullen en toets het op uitvoerbaarheid.'
      },
      {
        id: 'bijlage-subverwerkers', titel: 'Bijlage D: Overzicht subverwerkers en onderaannemers', niveaus: ALLE, alsSoort: null,
        inhoud: [
          'Overzicht per Onderaannemer of subverwerker, met de volgende gegevens: naam, rechtsvorm en vestigingsplaats; land van de uiteindelijke moedermaatschappij; taak of dienst; soort Gegevens waartoe toegang bestaat; locatie van opslag en verwerking; of toegang vanuit een Derde land mogelijk is; datum van toestemming van Opdrachtgever.',
          'Onderaannemer 1: [INVULLEN: naam en gegevens volgens bovenstaande kolommen].',
          'Onderaannemer 2: [INVULLEN: naam en gegevens volgens bovenstaande kolommen].',
          'Overige Onderaannemers: [INVULLEN: aanvullen naar behoefte].',
          'Leverancier werkt dit overzicht bij elke wijziging bij en stuurt het naar Opdrachtgever.'
        ],
        toelichting: 'Zorg dat de leverancier dit overzicht echt invult en bijhoudt. Een verouderde lijst geeft schijnzekerheid.'
      },
      {
        id: 'bijlage-soev-seal2', titel: 'Bijlage E: Soevereiniteitsverklaring van de Leverancier (SEAL-2)', niveaus: ['seal2'], alsSoort: null,
        inhoud: [
          'Leverancier verklaart dat de Dienst voldoet aan de eisen voor soevereiniteitsniveau SEAL-2 (Datasoevereiniteit) uit deze overeenkomst en vult het volgende in.',
          'Locaties van opslag en verwerking (land, plaats, aanbieder): [INVULLEN].',
          'Toegang vanuit Derde landen, met reden en frequentie: [INVULLEN].',
          'Uiteindelijke eigenaar en land van vestiging: [INVULLEN].',
          'Niet-EU-wetgeving die op Leverancier of zijn keten van toepassing kan zijn: [INVULLEN].',
          'Kritieke afhankelijkheden van niet-EU-leveranciers of -technologie: [INVULLEN].',
          'Plaats van beheer en ondersteuning: [INVULLEN].',
          'Beheer van sleutels en versleuteling: [INVULLEN].',
          'Open standaarden en formaten voor export: [INVULLEN].',
          'Ondertekening door een bevoegde functionaris van Leverancier: [INVULLEN: naam, functie, datum].'
        ],
        toelichting: 'Laat de leverancier de verklaring bij de inschrijving invullen en toets de antwoorden op juistheid. Een onjuiste verklaring moet gevolgen hebben: regel dat in de aanbestedingsstukken.'
      },
      {
        id: 'bijlage-soev-seal3', titel: 'Bijlage E: Soevereiniteitsverklaring van de Leverancier (SEAL-3)', niveaus: ['seal3'], alsSoort: null,
        inhoud: [
          'Leverancier verklaart dat de Dienst voldoet aan de eisen voor soevereiniteitsniveau SEAL-3 (Digitale weerbaarheid) uit deze overeenkomst en vult het volgende in.',
          'Locaties van opslag en verwerking, inclusief back-ups, logbestanden en sleutels: [INVULLEN].',
          'Toegang vanuit Derde landen: niet toegestaan, behalve de goedgekeurde uitzonderingen: [INVULLEN: lijst met reden, duur en goedkeuring].',
          'Eigendomsstructuur tot de uiteindelijke eigenaar, met landen: [INVULLEN]. Niet-EU-invloed op beslissingen over de Dienst en de beperking daarvan: [INVULLEN].',
          'Plaats van beheer en ondersteuning, en de nationaliteit of arbeidsrechtelijke positie van beheerders voor zover relevant: [INVULLEN].',
          'Niet-EU-wetgeving die op Leverancier of zijn keten van toepassing is en hoe verstrekking aan buitenlandse overheden wordt voorkomen: [INVULLEN].',
          'Kritieke niet-EU-afhankelijkheden, risicobeoordeling en mitigatie: [INVULLEN].',
          'Sleutelbeheer door Opdrachtgever: technische werking en grenzen: [INVULLEN].',
          'Open standaarden, API\'s en portabiliteit: [INVULLEN].',
          'Verwerkers en subverwerkers: verwijzing naar Bijlage D.',
          'Ondertekening door een bevoegde functionaris van Leverancier: [INVULLEN: naam, functie, datum].'
        ],
        toelichting: 'Bij SEAL-3 moet de verklaring onderbouwd zijn. Vraag om bewijs en neem het op in de beoordeling. Wees duidelijk over welke afhankelijkheden toelaatbaar zijn.'
      },
      {
        id: 'bijlage-soev-seal4', titel: 'Bijlage E: Soevereiniteitsverklaring van de Leverancier (SEAL-4)', niveaus: ['seal4'], alsSoort: null,
        inhoud: [
          'Leverancier verklaart dat de Dienst voldoet aan de eisen voor soevereiniteitsniveau SEAL-4 (Volledige digitale soevereiniteit) uit deze overeenkomst en vult het volgende in.',
          'Locaties van opslag en verwerking, inclusief back-ups, logbestanden, metagegevens en sleutels, uitsluitend in de EU/EER: [INVULLEN].',
          'Verklaring dat geen toegang vanuit Derde landen mogelijk is, met onderbouwing: [INVULLEN].',
          'Volledige eigendomsstructuur van Leverancier en alle schakels in de keten, met bevestiging van volledige EU-zeggenschap: [INVULLEN].',
          'Verklaring dat uitsluitend EU-recht van toepassing is op Leverancier en zijn keten, met juridische analyse: [INVULLEN].',
          'Beheer, ondersteuning en personeel: uitsluitend in de EU/EER, met beschrijving van de screening: [INVULLEN].',
          'Technologie en toeleveringsketen: alle kritieke onderdelen uit de EU/EER of onder EU-zeggenschap, met onderbouwing: [INVULLEN].',
          'Sleutelbeheer exclusief door Opdrachtgever, met technisch bewijs: [INVULLEN].',
          'Open standaarden, open source onderdelen en escrow: [INVULLEN].',
          'Onafhankelijke rapportage over de naleving: [INVULLEN: rapport, auditor en datum].',
          'Ondertekening door een bevoegde bestuurder van Leverancier: [INVULLEN: naam, functie, datum].'
        ],
        toelichting: 'De verklaring op SEAL-4 is zwaar en moet door onafhankelijk bewijs worden gedragen. Verwacht dat weinig partijen deze volledig kunnen afgeven; houd rekening met de gevolgen voor de mededinging.'
      }
    ],

    opmerkingenVoorJurist: [
      'Dit sjabloon is een concept dat met behulp van AI is opgesteld. Geen enkel artikel is door een jurist getoetst. Alle verwijzingen naar ARBIT-2022, GIBIT 2023 en de VNG-verwerkersovereenkomst zijn algemeen gehouden; artikelnummers daarvan zijn niet gecontroleerd en moeten worden aangevuld na keuze van de voorwaarden.',
      'Proportionaliteit en non-discriminatie (Aanbestedingswet 2012 en Europese aanbestedingsrichtlijnen): soevereiniteitseisen, vooral die over eigendom en zeggenschap (SEAL-3 en SEAL-4) en over personeel, kunnen leveranciers uit derde landen of met niet-EU-moederbedrijf indirect uitsluiten. Toets of de eis samenhangt met het voorwerp van de opdracht en formuleer eisen als uitkomst (afdwingbaarheid, afwezigheid van toegang) en niet als nationaliteit.',
      'De artikelen over weigering van verstrekking aan buitenlandse overheden (SEAL-3 en SEAL-4) vragen een leverancier mogelijk iets dat hij wettelijk niet mag toezeggen. Beoordeel of een inspanningsverplichting beter past dan een resultaatsverplichting, en of de verklaring uit het artikel Toepasselijk recht en rechtsmacht (SEAL-4) ("vrij van Derde-landrecht") haalbaar en bewijsbaar is.',
      'Soevereiniteitsniveaus komen uit het EU Cloud Sovereignty Framework 1.2.1. Het sjabloon vertaalt de acht doelen (SOV-1 tot SOV-8) naar contractartikelen voor SOV-1 tot en met SOV-7; SOV-8 (duurzaamheid) is niet opgenomen. Overweeg of dat ook in het contract moet.',
      'De maatregelenaantallen (28, 72, 113) komen uit de SVB-maatregelenbibliotheek, een concept waarvan de hergebruikvoorwaarden en een deel van de bronverwijzingen niet zijn bevestigd. Het sjabloon neemt de maatregeltekst zelf niet over; de inkoper moet ze zelf overnemen na controle van de herkomst en rechten.',
      'Data Act hoofdstuk VI: art. 23, 25 en 29 zijn genoemd op basis van een secundaire bron; een jurist moet de actuele tekst nalopen, de reikwijdte voor de Dienst vaststellen (is het een dataverwerkingsdienst?), en de wettelijke termijnen (maximaal twee maanden opzegtermijn, overgangsperiode) en kostenregels toepassen. Het artikel over exit is mogelijk in strijd met de Data Act als het die rechten beperkt.',
      'AVG art. 28, 32 en 44 tot en met 49 zijn algemeen bekend, maar tijdens het opstellen niet opnieuw tegen de brontekst gelegd. De verwerkersovereenkomst in Bijlage B is een kern; voor een volwaardige overeenkomst is het VNG-model (gemeenten) of het model van de eigen organisatie nodig.',
      'Het artikel over staatsgeheimen verwijst alleen naar VIR-BI en ABRO. Een jurist en de beveiligingsambtenaar moeten bepalen welke regels precies gelden; het sjabloon volstaat daar niet voor.',
      'Boetes en aansprakelijkheid: bedragen zijn bewust niet ingevuld. Toets matiging door de rechter (art. 6:94 BW), de verhouding tot de aansprakelijkheidsbeperking uit ARBIT of GIBIT, en of de boete naast of in plaats van schadevergoeding komt.',
      'Beëindiging bij wijziging van zeggenschap (artikelen Beëindiging bij wijziging van zeggenschap en bij verlies van EU-zeggenschap): onderzoek of de ontbindingsgrond voldoende bepaald is, welke bewijslast Opdrachtgever draagt en of een zeggenschapsclausule zonder schadevergoeding standhoudt tegenover de redelijkheid en billijkheid.',
      'Verwijzingen tussen artikelen gebeuren bewust met de artikeltitel en niet met een nummer, omdat de nummering per niveau verschilt. Controleer in elk gegenereerd contract of de genoemde artikelen voor dat niveau bestaan (bijvoorbeeld: lichte niveaus hebben geen artikel over buitenlandse overheden).',
      'Eisen aan screening van personeel (SEAL-4) zijn gebonden aan privacy- en arbeidsrecht. Controleer of de gevraagde screening, en de verwerking van de resultaten, wettelijk is toegestaan.',
      'Eisen aan broncode-escrow en eigen sleutelbeheer kunnen standaard-SaaS uitsluiten. Leg in het aanbestedingsdossier vast waarom ze nodig zijn, en weeg of een lichtere vorm (bijvoorbeeld escrow van alleen configuratie) volstaat.',
      'Cyberbeveiligingswet (NIS2): de wet is in dit sjabloon alleen algemeen genoemd. Controleer of Opdrachtgever of Leverancier als essentiële of belangrijke entiteit onder de wet valt, en pas de meld- en zorgplichten daarop aan.'
    ]
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
