# Conceptovereenkomst in dezelfde soort als Den Haag

`maak.py` bouwt de Conceptovereenkomst e-depot (bijlage 4, aanbesteding 210162 van de gemeente Den Haag, 11-2-2022, openbaar op TenderNed) opnieuw op. De opbouw en tekst blijven gelijk, voor Den Haag, Amsterdam, Rotterdam, Purmerend en het ministerie van BZK.

Per organisatie veranderen alleen:
- de partij, het adres en de vertegenwoordiging (artikel 171 Gemeentewet, of het mandaat voor het Rijk);
- het kenmerk en de plaats van ondertekening;
- het lettertype, uit `database/huisstijlen.json`;
- het logovak.

Voor het Rijk is GIBIT-2020 vervangen door ARBIT-2022. De artikelnummers tussen [ ] moet een jurist nalopen.

Opmaak zoals het origineel:
- schuin CONCEPT-watermerk op elke pagina;
- open velden in rood;
- voettekst met paginanummer en paraafregel.

Er staan geen logo's in, want hergebruik mag alleen met toestemming. Een tweede argument met een map `<sleutel>.png` zet een beeld op het voorblad.

    python3 contracten/conceptovereenkomst/maak.py <uitmap> [logomap]
