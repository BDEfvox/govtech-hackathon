# -*- coding: utf-8 -*-
"""Maakt invoer-per-tendersoort.yaml uit contracten/generator/bron/tendersoorten.yaml. Deterministisch, geen taalmodel.
Concept, opgesteld met behulp van AI. Niet getoetst door een inkoopdeskundige. Geen juridisch advies.
Gebruik: python3 maak_invoer.py   (herschrijft invoer-per-tendersoort.yaml)"""
import os, yaml
HIER = os.path.dirname(os.path.abspath(__file__))

def lees_soorten():
    pad = os.path.join(HIER, '..', 'generator', 'bron', 'tendersoorten.yaml')
    with open(pad, encoding='utf-8') as f:
        soorten = yaml.safe_load(f)['tendersoorten']
    return [dict(id=s['id'], label=s['label'], groep=s['groep'], seal=int(s['seal'])) for s in soorten]

OMVANG = ['saas', 'hosting', 'beheer', 'advies', 'standaardsoftware']
def v(id, vraag, type, voedt, **kw):
    d = {'id': id, 'vraag': vraag, 'type': type, 'voedt': voedt}
    d.update(kw)
    return d
def jn(id, vraag, groep): return v(id, vraag, 'janee', 'scope.veldgroepen', waarde=groep)
OMV_Q = lambda std: v('omvang', 'Wat koopt u in?', 'keuze', 'scope.omvang', opties=OMVANG, standaard=std,
                      uitleg='saas = applicatie als dienst; hosting = opslag/back-up; beheer = onderhoud met toegang; advies = geen toegang tot gegevens; standaardsoftware = u draait het zelf')
APP_Q = v('applicaties', 'Op hoeveel systemen of applicaties gaat dit contract van toepassing zijn?', 'getal', 'scope.schaal.applicaties', min=1)
PG_Q = v('persoonsgegevens', 'Verwerkt de leverancier gegevens van personen (naam, adres, e-mail)?', 'janee', 'scope.datasoorten', waarde='persoonsgegevens')
BZ_Q = v('bijzonder', 'Gaat het om gezondheid, strafrecht, biometrie of een kopie van een identiteitsbewijs?', 'janee', 'scope.datasoorten', waarde='bijzonder')
BSN_Q = jn('bsn', 'Wordt het BSN verwerkt?', 'bsn')
NIS2_Q = v('nis2', 'Valt uw organisatie onder de NIS2 (Cyberbeveiligingswet)?', 'janee', 'scope.voorwaarden.nis2', uitleg='Niet zeker? Antwoord "weet ik niet": de eis blijft staan met een open vraag.')
TEKST_Q = v('omschrijving', 'Wat wordt ingekocht? Een korte omschrijving of plak tekst uit een Word, PDF of mail.', 'tekst', None)

# per groep: (typische bronnen, standaard omvang, extra vragen)
GROEP = {
  'ICT': (['formulier', 'vrije_tekst', 'word_pdf', 'spreadsheet', 'database'], 'saas',
          [APP_Q, PG_Q, jn('authenticatie', 'Loggen medewerkers of burgers in bij de leverancier?', 'authenticatie'), NIS2_Q]),
  'Sociaal domein en zorg': (['formulier', 'vrije_tekst', 'word_pdf', 'spreadsheet'], 'saas',
          [PG_Q, BZ_Q, BSN_Q, jn('kinderen', 'Gaat het (ook) om kinderen?', 'kinderen')]),
  'Fysiek domein en bouw': (['formulier', 'vrije_tekst', 'word_pdf', 'tekening_of_bestek'], 'advies',
          [PG_Q, jn('adres', 'Worden adressen van bewoners of eigenaren gebruikt?', 'adres')]),
  'Facilitair': (['formulier', 'vrije_tekst', 'offerte_of_prijslijst'], 'advies',
          [PG_Q, v('toegang', 'Krijgt de leverancier toegang tot gebouwen, systemen of gegevens?', 'janee', 'scope.omvang', waarde='beheer')]),
  'Inhuur en advies': (['formulier', 'vrije_tekst', 'word_pdf', 'cv_of_profiel'], 'advies',
          [PG_Q, v('toegang', 'Krijgt de inhuurkracht toegang tot systemen of gegevens van de organisatie?', 'janee', 'scope.omvang', waarde='beheer')]),
  'Veiligheid en handhaving': (['formulier', 'vrije_tekst', 'word_pdf', 'database'], 'saas',
          [APP_Q, PG_Q, BZ_Q, jn('locatie', 'Worden locaties of kentekens van personen vastgelegd?', 'locatie')]),
  'Rijk-specifiek': (['formulier', 'word_pdf', 'spreadsheet', 'database'], 'saas',
          [APP_Q, PG_Q, BZ_Q, BSN_Q, NIS2_Q]),
  'Provincie en waterschap': (['formulier', 'vrije_tekst', 'word_pdf', 'spreadsheet', 'database'], 'beheer',
          [APP_Q, PG_Q, NIS2_Q]),
}
# per soort aanvullende of afwijkende bronnen (alleen waar zinvol)
BRON = {
  'ict-pentest': ['formulier', 'vrije_tekst'], 'ict-ai': ['formulier', 'word_pdf', 'vrije_tekst'],
  'ict-gis': ['formulier', 'database', 'spreadsheet'], 'ict-bi': ['database', 'spreadsheet', 'formulier'],
  'ict-maatwerk': ['word_pdf', 'vrije_tekst', 'formulier'], 'ict-tenderplatform': ['formulier', 'vrije_tekst'],
  'inh-interim': ['formulier', 'cv_of_profiel'], 'inh-detachering': ['formulier', 'cv_of_profiel'],
  'inh-salaris': ['spreadsheet', 'database', 'formulier'], 'fac-drukwerk': ['formulier', 'offerte_of_prijslijst'],
  'soc-fraude': ['database', 'spreadsheet', 'formulier'], 'fys-woz': ['database', 'spreadsheet', 'formulier'],
  'ws-belasting': ['database', 'spreadsheet', 'formulier'],
}
EXTRA = {   # soort: extra vraag(en) die iets voedt in selectie.yaml
  'ict-ai': [v('ai-hoogrisico', 'Neemt de toepassing beslissingen over personen (bijv. toekenning, controle)?', 'janee', 'scope.voorwaarden.hoog-risico-ai')],
  'ict-pentest': [v('toegang', 'Krijgt de tester toegang tot productiegegevens?', 'janee', 'scope.omvang', waarde='beheer')],
  'ict-iaas': [v('locatie-opslag', 'Slaat de leverancier gegevens van u op (opslag of back-up)?', 'janee', 'scope.omvang', waarde='hosting')],
  'ict-datacenter': [v('locatie-opslag', 'Slaat de leverancier gegevens van u op (opslag of back-up)?', 'janee', 'scope.omvang', waarde='hosting')],
  'ict-beheer': [v('toegang', 'Krijgt de beheerder toegang tot gegevens in productie?', 'janee', 'scope.omvang', waarde='beheer')],
  'ict-werkplek': [v('standaardsoftware', 'Draait de organisatie de software zelf (alleen licenties)?', 'janee', 'scope.omvang', waarde='standaardsoftware')],
  'inh-juridisch': [v('vertrouwelijk', 'Gaat het om stukken over personen of lopende procedures?', 'janee', 'scope.datasoorten', waarde='persoonsgegevens')],
  'inh-salaris': [jn('iban', 'Worden bankrekeningnummers en salarisgegevens verwerkt?', 'iban'), BSN_Q],
  'fys-vergunningen': [jn('adres2', 'Worden aanvragers met adres vastgelegd?', 'adres')],
  'fys-parkeren': [jn('kenteken', 'Worden kentekens vastgelegd?', 'locatie')],
  'fac-beveiliging': [jn('beeld', 'Worden foto\'s of camerabeelden van personen gemaakt?', 'biometrie')],
  'vei-camera': [jn('beeld', 'Worden camerabeelden van personen opgeslagen?', 'biometrie')],
  'rijk-gerubriceerd': [v('gerubriceerd', 'Zijn de stukken gerubriceerd (Departementaal Vertrouwelijk of hoger)?', 'janee', 'scope.opmerking', uitleg='Geen selectieveld: leidt tot melding "buiten dit hulpmiddel, volg het Rijksbeleid"')],
}
def bouw():
    uit = []
    for s in lees_soorten():
        bronnen, std, extra = GROEP[s['groep']]
        bronnen = BRON.get(s['id'], bronnen)
        licht = s['seal'] <= 1
        vragen = [TEKST_Q, OMV_Q(std)] + extra + EXTRA.get(s['id'], [])
        if licht:   # lichte route: alleen wat nodig is om scope en persoonsgegevens vast te stellen
            vragen = [q for q in vragen if q['id'] in ('omschrijving', 'omvang', 'persoonsgegevens', 'toegang', 'applicaties', 'adres', 'bijzonder')][:5]
        else:
            vragen = vragen[:8]
        seen, uniek = set(), []
        for q in vragen:
            if q['id'] not in seen: seen.add(q['id']); uniek.append(q)
        uit.append({'id': s['id'], 'label': s['label'], 'groep': s['groep'], 'bronnen': bronnen, 'lichte_route': licht, 'vragen': uniek})
    return uit

KOP = """# Hoe leveren ambtenaren informatie aan per tendersoort, en welke korte vragen volstaan om de scope te bepalen.
# Gegenereerd door maak_invoer.py uit ../tendersoorten.js. Alleen data. Concept, opgesteld met behulp van AI.
# Nog niet getoetst door een inkoopdeskundige. Geen juridisch advies. Bepaalt niets zelf: de antwoorden vullen alleen de scope-velden
# die selectie.yaml en selecteer.py gebruiken; de vaste regels (0/1, geen taalmodel) bepalen daarna welke eisen gelden.
# bronnen: formulier (korte vragen), vrije_tekst (plakken), word_pdf (bestand of tekst plakken), spreadsheet (alleen kolomkoppen),
#   database (alleen structuur/kolomnamen), cv_of_profiel, offerte_of_prijslijst, tekening_of_bestek.
# voedt: scope-veld in selecteer.py. waarde: wat bij 'ja' wordt toegevoegd (scope.omvang / datasoorten / veldgroepen) of ingesteld.
# lichte_route: true bij tendersoorten met SEAL-0 of 1; maximaal 5 vragen, geen database nodig.
"""
if __name__ == '__main__':
    data = {'versie': 1, 'tendersoorten': bouw()}
    with open(os.path.join(HIER, 'invoer-per-tendersoort.yaml'), 'w', encoding='utf-8') as f:
        f.write(KOP)
        yaml.safe_dump(data, f, allow_unicode=True, sort_keys=False, width=140)
