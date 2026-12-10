/* Organisaties waaruit een ambtenaar kiest (SPEC V2.4). Alleen data, geen logica. Gegenereerd uit officiele openbare bronnen; zie per groep bron en geverifieerd. */
(function (root) {
  var CS = root.CS = root.CS || {};
  CS.organisaties = {
    "peildatum": "2026-01-01",
    "bron": "CBS Gebieden in Nederland 2026 (gemeenten), Register van Overheidsorganisaties organisaties.overheid.nl, rijksoverheid.nl; opgehaald december 2026",
    "groepen": [
      {
        "id": "ministerie",
        "label": "Ministeries",
        "bestuurslaag": "rijk",
        "bron": "https://www.rijksoverheid.nl/ministeries",
        "geverifieerd": true,
        "opmerking": "Lijst volgens rijksoverheid.nl/ministeries (12). Bij de kabinetswisseling van 2026 zijn volgens nieuwsberichten ministeries samengevoegd; controleer bij wijziging.",
        "namen": [
          "Ministerie van Algemene Zaken", "Ministerie van Binnenlandse Zaken en Koninkrijksrelaties", "Ministerie van Buitenlandse Zaken",
          "Ministerie van Defensie", "Ministerie van Economische Zaken en Klimaat", "Ministerie van Financiën",
          "Ministerie van Infrastructuur en Waterstaat", "Ministerie van Justitie en Veiligheid",
          "Ministerie van Landbouw, Visserij, Voedselzekerheid en Natuur", "Ministerie van Onderwijs, Cultuur en Wetenschap",
          "Ministerie van Sociale Zaken en Werkgelegenheid", "Ministerie van Volksgezondheid, Welzijn en Sport"
        ]
      },
      {
        "id": "gemeente",
        "label": "Gemeenten",
        "bestuurslaag": "gemeente",
        "voorvoegsel": "Gemeente ",
        "bron": "https://opendata.cbs.nl/ODataApi/OData/86247NED (CBS, Gebieden in Nederland 2026); aantal: https://www.cbs.nl/nl-nl/onze-diensten/methoden/classificaties/overig/gemeentelijke-indelingen-per-jaar/indeling-per-jaar/gemeentelijke-indeling-op-1-januari-2026",
        "geverifieerd": true,
        "opmerking": "342 gemeenten per 1-1-2026. Schrijfwijze van de disambiguaties ((L), (NH), (O), (Z), (ZH)) volgens het Register van Overheidsorganisaties; CBS gebruikt (LI), (OV), (ZE).",
        "namen": [
          "'s-Hertogenbosch", "Aa en Hunze", "Aalsmeer", "Aalten", "Achtkarspelen", "Alblasserdam", "Albrandswaard", "Alkmaar", "Almelo", "Almere",
          "Alphen aan den Rijn", "Alphen-Chaam", "Altena", "Ameland", "Amersfoort", "Amstelveen", "Amsterdam", "Apeldoorn", "Arnhem", "Assen",
          "Asten", "Baarle-Nassau", "Baarn", "Barendrecht", "Barneveld", "Beek", "Beekdaelen", "Beesel", "Berg en Dal", "Bergeijk", "Bergen (L)",
          "Bergen (NH)", "Bergen op Zoom", "Berkelland", "Bernheze", "Best", "Beuningen", "Beverwijk", "Bladel", "Blaricum", "Bloemendaal",
          "Bodegraven-Reeuwijk", "Boekel", "Borger-Odoorn", "Borne", "Borsele", "Boxtel", "Breda", "Bronckhorst", "Brummen", "Brunssum", "Bunnik",
          "Bunschoten", "Buren", "Capelle aan den IJssel", "Castricum", "Coevorden", "Cranendonck", "Culemborg", "Dalfsen", "Dantumadiel", "De Bilt",
          "De Fryske Marren", "De Ronde Venen", "De Wolden", "Delft", "Den Haag ('s-Gravenhage)", "Den Helder", "Deurne", "Deventer", "Diemen",
          "Dijk en Waard", "Dinkelland", "Doesburg", "Doetinchem", "Dongen", "Dordrecht", "Drechterland", "Drimmelen", "Dronten", "Druten", "Duiven",
          "Echt-Susteren", "Edam-Volendam", "Ede", "Eemnes", "Eemsdelta", "Eersel", "Eijsden-Margraten", "Eindhoven", "Elburg", "Emmen", "Enkhuizen",
          "Enschede", "Epe", "Ermelo", "Etten-Leur", "Geertruidenberg", "Geldrop-Mierlo", "Gemert-Bakel", "Gennep", "Gilze en Rijen",
          "Goeree-Overflakkee", "Goes", "Goirle", "Gooise Meren", "Gorinchem", "Gouda", "Groningen", "Gulpen-Wittem", "Haaksbergen", "Haarlem",
          "Haarlemmermeer", "Halderberge", "Hardenberg", "Harderwijk", "Hardinxveld-Giessendam", "Harlingen", "Hattem", "Heemskerk", "Heemstede",
          "Heerde", "Heerenveen", "Heerlen", "Heeze-Leende", "Heiloo", "Hellendoorn", "Helmond", "Hendrik-Ido-Ambacht", "Hengelo (O)", "Het Hogeland",
          "Heumen", "Heusden", "Hillegom", "Hilvarenbeek", "Hilversum", "Hoeksche Waard", "Hof van Twente", "Hollands Kroon", "Hoogeveen", "Hoorn",
          "Horst aan de Maas", "Houten", "Huizen", "Hulst", "IJsselstein", "Kaag en Braassem", "Kampen", "Kapelle", "Katwijk", "Kerkrade",
          "Koggenland", "Krimpen aan den IJssel", "Krimpenerwaard", "Laarbeek", "Land van Cuijk", "Landgraaf", "Landsmeer", "Lansingerland",
          "Laren (NH)", "Leeuwarden", "Leiden", "Leiderdorp", "Leidschendam-Voorburg", "Lelystad", "Leudal", "Leusden", "Lingewaard", "Lisse",
          "Lochem", "Loon op Zand", "Lopik", "Losser", "Maasdriel", "Maasgouw", "Maashorst", "Maassluis", "Maastricht", "Medemblik", "Meerssen",
          "Meierijstad", "Meppel", "Middelburg (Z)", "Midden-Delfland", "Midden-Drenthe", "Midden-Groningen", "Moerdijk", "Molenlanden",
          "Montferland", "Montfoort", "Mook en Middelaar", "Neder-Betuwe", "Nederweert", "Nieuwegein", "Nieuwkoop", "Nijkerk", "Nijmegen",
          "Nissewaard", "Noardeast-Fryslân", "Noord-Beveland", "Noordenveld", "Noordoostpolder", "Noordwijk", "Nuenen, Gerwen en Nederwetten",
          "Nunspeet", "Oegstgeest", "Oirschot", "Oisterwijk", "Oldambt", "Oldebroek", "Oldenzaal", "Olst-Wijhe", "Ommen", "Oost Gelre", "Oosterhout",
          "Ooststellingwerf", "Oostzaan", "Opmeer", "Opsterland", "Oss", "Oude IJsselstreek", "Ouder-Amstel", "Oudewater", "Overbetuwe",
          "Papendrecht", "Peel en Maas", "Pekela", "Pijnacker-Nootdorp", "Purmerend", "Putten", "Raalte", "Reimerswaal", "Renkum", "Renswoude",
          "Reusel-De Mierden", "Rheden", "Rhenen", "Ridderkerk", "Rijssen-Holten", "Rijswijk (ZH)", "Roerdalen", "Roermond", "Roosendaal",
          "Rotterdam", "Rozendaal", "Rucphen", "Schagen", "Scherpenzeel", "Schiedam", "Schiermonnikoog", "Schouwen-Duiveland", "Simpelveld",
          "Sint-Michielsgestel", "Sittard-Geleen", "Sliedrecht", "Sluis", "Smallingerland", "Soest", "Someren", "Son en Breugel", "Stadskanaal",
          "Staphorst", "Stede Broec", "Steenbergen", "Steenwijkerland", "Stein (L)", "Stichtse Vecht", "Súdwest-Fryslân", "Terneuzen", "Terschelling",
          "Texel", "Teylingen", "Tholen", "Tiel", "Tilburg", "Tubbergen", "Twenterand", "Tynaarlo", "Tytsjerksteradiel", "Uitgeest", "Uithoorn",
          "Urk", "Utrecht", "Utrechtse Heuvelrug", "Vaals", "Valkenburg aan de Geul", "Valkenswaard", "Veendam", "Veenendaal", "Veere", "Veldhoven",
          "Velsen", "Venlo", "Venray", "Vijfheerenlanden", "Vlaardingen", "Vlieland", "Vlissingen", "Voerendaal", "Voorne aan Zee", "Voorschoten",
          "Voorst", "Vught", "Waadhoeke", "Waalre", "Waalwijk", "Waddinxveen", "Wageningen", "Wassenaar", "Waterland", "Weert", "West Betuwe",
          "West Maas en Waal", "Westerkwartier", "Westerveld", "Westervoort", "Westerwolde", "Westland", "Weststellingwerf", "Wierden", "Wijchen",
          "Wijdemeren", "Wijk bij Duurstede", "Winterswijk", "Woensdrecht", "Woerden", "Wormerland", "Woudenberg", "Zaanstad", "Zaltbommel",
          "Zandvoort", "Zeewolde", "Zeist", "Zevenaar", "Zoetermeer", "Zoeterwoude", "Zuidplas", "Zundert", "Zutphen", "Zwartewaterland",
          "Zwijndrecht", "Zwolle"
        ]
      },
      {
        "id": "openbaarlichaam",
        "label": "Openbare lichamen (Caribisch Nederland)",
        "bestuurslaag": "gemeente",
        "voorvoegsel": "Openbaar lichaam ",
        "bron": "https://parlement.com/gemeente",
        "geverifieerd": true,
        "opmerking": "Bonaire, Sint Eustatius en Saba.",
        "namen": ["Bonaire", "Saba", "Sint Eustatius"]
      },
      {
        "id": "provincie",
        "label": "Provincies",
        "bestuurslaag": "gemeente",
        "voorvoegsel": "Provincie ",
        "bron": "https://organisaties.overheid.nl/export/Provincies.csv",
        "geverifieerd": true,
        "opmerking": "Bestuurslaag gemeente = decentrale catalogus.",
        "namen": [
          "Drenthe", "Flevoland", "Fryslân", "Gelderland", "Groningen", "Limburg", "Noord-Brabant", "Noord-Holland", "Overijssel", "Utrecht",
          "Zeeland", "Zuid-Holland"
        ]
      },
      {
        "id": "waterschap",
        "label": "Waterschappen",
        "bestuurslaag": "gemeente",
        "bron": "https://organisaties.overheid.nl/export/Waterschappen.csv",
        "geverifieerd": true,
        "opmerking": "21 waterschappen; namen volledig uitgeschreven (geen voorvoegsel nodig). Het register noemt de meeste zonder het woord Waterschap; dat is hier voor de leesbaarheid toegevoegd.",
        "namen": [
          "Hoogheemraadschap De Stichtse Rijnlanden", "Hoogheemraadschap Hollands Noorderkwartier", "Hoogheemraadschap van Delfland",
          "Hoogheemraadschap van Rijnland", "Hoogheemraadschap van Schieland en de Krimpenerwaard", "Waterschap Aa en Maas",
          "Waterschap Amstel, Gooi en Vecht", "Waterschap Brabantse Delta", "Waterschap De Dommel", "Waterschap Drents Overijsselse Delta",
          "Waterschap Hollandse Delta", "Waterschap Hunze en Aa's", "Waterschap Limburg", "Waterschap Noorderzijlvest", "Waterschap Rijn en IJssel",
          "Waterschap Rivierenland", "Waterschap Scheldestromen", "Waterschap Vallei en Veluwe", "Waterschap Vechtstromen",
          "Waterschap Zuiderzeeland", "Wetterskip Fryslân"
        ]
      },
      {
        "id": "uitvoering",
        "label": "Uitvoeringsorganisaties en agentschappen",
        "bestuurslaag": "rijk",
        "bron": "https://organisaties.overheid.nl/",
        "geverifieerd": false,
        "opmerking": "Samengesteld uit eigen kennis; de exportlijst van het Register was niet volledig op te halen. Niet uitputtend: ontbrekende organisaties kunnen als vrije invoer worden getypt.",
        "namen": [
          "Belastingdienst", "Centraal Administratie Kantoor (CAK)", "Centraal Bureau Rijvaardigheidsbewijzen (CBR)",
          "Centraal Bureau voor de Statistiek (CBS)", "Centraal Justitieel Incassobureau (CJIB)", "Centraal Orgaan opvang asielzoekers (COA)",
          "Centrum Indicatiestelling Zorg (CIZ)", "CIBG", "DICTU", "Dienst Justitiële Inrichtingen (DJI)", "Dienst Toeslagen",
          "Dienst Uitvoering Onderwijs (DUO)", "Douane", "Immigratie- en Naturalisatiedienst (IND)", "Kadaster", "Kamer van Koophandel (KVK)",
          "Koninklijk Nederlands Meteorologisch Instituut (KNMI)", "Logius", "Nationaal Archief", "Nederlandse Voedsel- en Warenautoriteit (NVWA)",
          "Openbaar Ministerie", "Operationeel Dienstencentrum Noord (ODC-Noord)", "Politie", "Raad voor de rechtspraak",
          "Rijksdienst voor het Wegverkeer (RDW)", "Rijksdienst voor Identiteitsgegevens (RvIG)", "Rijksdienst voor Ondernemend Nederland (RVO)",
          "Rijksinstituut voor Volksgezondheid en Milieu (RIVM)", "Rijksvastgoedbedrijf", "Rijkswaterstaat", "Sociale Verzekeringsbank (SVB)",
          "SSC-ICT", "Uitvoeringsinstituut Werknemersverzekeringen (UWV)"
        ]
      },
      {
        "id": "hogecolleges",
        "label": "Hoge Colleges van Staat en adviesorganen",
        "bestuurslaag": "rijk",
        "bron": "https://organisaties.overheid.nl/",
        "geverifieerd": false,
        "opmerking": "Eerste Kamer, Tweede Kamer, Raad van State, Algemene Rekenkamer, Nationale ombudsman, Autoriteit Persoonsgegevens, College voor de Rechten van de Mens en Autoriteit Consument en Markt komen voor in het Register; de overige (Kiesraad, SER, WRR, ROB) zijn uit eigen kennis.",
        "namen": [
          "Algemene Rekenkamer", "Autoriteit Consument en Markt", "Autoriteit Persoonsgegevens", "College voor de Rechten van de Mens",
          "Eerste Kamer der Staten-Generaal", "Kiesraad", "Nationale ombudsman", "Raad van State", "Raad voor het Openbaar Bestuur (ROB)",
          "Sociaal-Economische Raad (SER)", "Tweede Kamer der Staten-Generaal", "Wetenschappelijke Raad voor het Regeringsbeleid (WRR)"
        ]
      },
      {
        "id": "samenwerking",
        "label": "Veiligheidsregio's",
        "bestuurslaag": "gemeente",
        "voorvoegsel": "Veiligheidsregio ",
        "bron": "https://organisaties.overheid.nl/",
        "geverifieerd": false,
        "opmerking": "Alleen de 25 veiligheidsregio's, uit eigen kennis (de officiele lijst was niet op te halen). GGD'en en omgevingsdiensten zijn niet opgenomen; die kunnen als vrije invoer worden getypt.",
        "namen": [
          "Veiligheidsregio Amsterdam-Amstelland", "Veiligheidsregio Brabant-Noord", "Veiligheidsregio Brabant-Zuidoost", "Veiligheidsregio Drenthe",
          "Veiligheidsregio Flevoland", "Veiligheidsregio Fryslân", "Veiligheidsregio Gelderland-Midden", "Veiligheidsregio Gelderland-Zuid",
          "Veiligheidsregio Gooi en Vechtstreek", "Veiligheidsregio Groningen", "Veiligheidsregio Haaglanden", "Veiligheidsregio Hollands Midden",
          "Veiligheidsregio IJsselland", "Veiligheidsregio Kennemerland", "Veiligheidsregio Limburg-Noord",
          "Veiligheidsregio Midden- en West-Brabant", "Veiligheidsregio Noord- en Oost-Gelderland", "Veiligheidsregio Noord-Holland-Noord",
          "Veiligheidsregio Rotterdam-Rijnmond", "Veiligheidsregio Twente", "Veiligheidsregio Utrecht", "Veiligheidsregio Zaanstreek-Waterland",
          "Veiligheidsregio Zeeland", "Veiligheidsregio Zuid-Holland-Zuid", "Veiligheidsregio Zuid-Limburg"
        ]
      }
    ]
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
