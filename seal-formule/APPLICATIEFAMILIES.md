# Applicatiefamilies: K, D, ATLAS en SEAL-eis

**Status: teamvoorstel, Kantoor stelt vast.** Gemaakt door `maak_familietabel.py`; niet met de hand bewerken. Niet getoetst door een jurist of inkoopdeskundige.

| Familie | K | D | ATLAS | Eis | Streef | Onderbouwing |
|---|---|---|---|---|---|---|
| zaaksysteem | K2 | D3 | B | 3 | 4 | Draagt vergunningen en zaken; een week zonder is op te vangen. Standaard-SaaS met koppelingen: 3 tot 12 maanden vervangen. Bevat BSN in bulk. |
| burgerzaken-brp | K3 | D4 | C | 4 | 4 | Basisregistratie, balie kan hooguit een dag zonder. Bevat afgeschermde adressen (D4). Brongegevens basisregistratie, I5. |
| digid-koppeling | K4 | D3 | C | 3 | 4 | Toegang tot vrijwel alle digitale dienstverlening; geen minuut zonder. Draagt inlog en BSN-verkeer. |
| m365-kantoor | K3 | D3 | B | 3 | 4 | Mail en documenten; een dag zonder hapert het werk. Niet in een jaar te vervangen. Bevat verspreid bijzondere persoonsgegevens, dus D3. |
| website | K2 | D1 | A | 2 | 2 | Publieke informatie, binnen 2 weken te herbouwen. Gegevens zijn openbaar. |
| intranet | K1 | D2 | A | 2 | 2 | Interne informatie; een week of meer zonder kan. Interne notities en namen (D2). |
| gis | K2 | D1 | A | 2 | 2 | Kaartlagen en ruimtelijke gegevens; een week zonder is op te vangen. Hoofdzakelijk openbare kaartdata. |
| belastingen-woz | K3 | D3 | B | 3 | 4 | Aanslagen kennen wettelijke termijnen (B4). Maatwerk en gekoppeld aan basisregistraties, dus langer dan een jaar. BSN en financiele gegevens. |
| sociaal-domein | K3 | D3 | B | 3 | 4 | Wmo en jeugdzorg: zorg aan kwetsbare inwoners mag niet stilvallen. Bijzondere persoonsgegevens (gezondheid), D3. Ketens met zorgaanbieders. |
| uitkeringen | K4 | D3 | C | 3 | 4 | Betalingen van levensonderhoud; geen minuut zonder. Maatwerk, ketens, langer dan een jaar. BSN en financiele gegevens. |
| iam | K4 | D3 | C | 3 | 4 | Identiteit en toegang: als dit uitvalt, valt alles uit. Bevat inloggegevens en sleutels. Identiteit en sleutelbeheer krijgen altijd minstens profiel B, hier C. |
| soc-logging | K3 | D3 | B | 3 | 4 | Logging en detectie; wettelijke plicht tot meldingen. Logs bevatten inloggegevens en IP-adressen. Logging krijgt altijd minstens profiel B. |
| back-up-herstel | K4 | D4 | C | 4 | 4 | Herstel moet binnen uren. Back-ups bevatten alle gegevens, dus ook de zwaarste (erfregel): D4. Herstel krijgt altijd minstens profiel B, hier C. |
| meldkamer | K4 | D4 | C | 4 | 4 | Hulpverlening en openbare orde; geen minuut zonder. Gegevens kunnen levensgevaar opleveren (V3). |
| facilitair | K1 | D2 | A | 2 | 2 | Gebouwbeheer, kantine, reserveringen; weken zonder kan. Binnen 3 dagen te vervangen. Namen en kenmerken (D2). |
