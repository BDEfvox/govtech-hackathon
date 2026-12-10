# Inkoopgesprek (rol: de ambtenaar)

**Idee.** De formele beslissing is een gesprek: één korte vraag tegelijk, groot in beeld, met "waarom vragen we dit".
Bovenaan loopt de voorlopige uitkomst mee (niveau, aantal eisen, welk antwoord haar bepaalt). Kiezen toont eerst
wat het antwoord deed; pas Enter of "Verder" gaat door. "Weet ik niet" is een gewoon antwoord, met de prijs erbij.
Daarna: overzicht met "Wijzig" per antwoord, de eisen, het Kantoor en het contract, in dezelfde rustige stijl.

**Openen.** Dubbelklik `index.html`, of via een server vanuit de hoofdmap. Toetsen: J / N / W of cijfers, Enter = verder.
**Bewijs.** `node schermen/gesprek/doorloop.mjs [--fotos]` (Chrome; vergelijkt met `kern/index.js`).

**Toegepast uit `docs/onderzoek/ontwerp/gesprek-een-vraag-tegelijk.md`**
- 1, 2: één vraag per scherm met eigen adres (`#vraag=…`); elk antwoord meteen bewaard.
- 3, 7: "waarom" onder de vraag; een vraag over de opdracht die niets kan veranderen wordt niet gesteld.
- 4: "weet ik niet" op elke keuzevraag. 5, 11, 12: gewone woorden, rustige toon; K, D, SEAL één klik diep.
- 6: meelopende uitkomst, gestreept en "Voorlopig" zolang iets open staat; "maakt niveau X" vooraf.
- 8, 9: blok aangekondigd, teller "Gegevens, 3 van 6", dunne balk in delen. 10: toetsen en duim.
- Maten: 720px kolom, vraag 26/34 en 20/26, keuzes 8px uit elkaar met toets van 24px, hoek 8px, balk 3px.
- Afwijkingen: eigen kleuren in plaats van `thema.css` (het scherm staat zo op zichzelf, met 4,5:1 gemeten);
  op de telefoon heeft de uitkomstkop 12px marge (32px liet te weinig breedte over voor één regel).

**Maat tot het contract** (standaardtaak, inclusief één antwoord wijzigen, afgevallen eisen bekijken, een eis toevoegen en weghalen)
- 26 toestanden (de kern vraagt elf soorten gegevens). Toetsenbord (1280): 209 getypte tekens, 49 antwoordtoetsen en Enter, 105 keer Tab, 0 klikken.
- Telefoon (390): 50 tikken en 209 getypte tekens.
- Woorden: 2424, waarvan 317 eisentitels (per toestand het meeste dat in kop, vraag en onderbalk zichtbaar was, opgeteld).
  Mediaan per vraagscherm: 57.

**Nog niet af**
- Open plekken zijn hier niet in te vullen (ze blijven `[INVULLEN]`): `maakMeetbaar`/`beoordeelPlek` niet gebruikt.
- Geen route "ik weet het niveau al" en geen niveauwijziging. Geen Word (de kern heeft dat nog niet).
- Versturen bewaart alleen in deze browser; besluiten van het Kantoor komen niet binnen, dus nooit definitief.
- Een intrekking bereikt het Kantoor niet. Schermlezers en andere browsers dan Chrome zijn niet getest.
