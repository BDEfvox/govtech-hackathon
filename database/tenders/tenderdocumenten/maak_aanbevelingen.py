"""Vergelijkt wat echte tenders (documenten van TenderNed, alleen demo-categorieën) regelen
met onze 147 eisen, en maakt de tenderdatabase voor de demo.

Invoer: themas.json (uit lees_documenten.py), ../recente-tenders.csv, contracten/regels/eisen.yaml
Uitvoer: tenderdocumenten.csv, dekking.csv, AANBEVELINGEN.md, sites/demo/js/tenderdocumenten.js
Alles deterministisch (zoekpatronen), geen taalmodel. Gebruik: python3 maak_aanbevelingen.py"""
import csv, json, os, re, sys
import yaml

HIER = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HIER, '..', '..', '..'))
sys.path.insert(0, HIER)
from lees_documenten import THEMAS, vlag  # noqa: E402

NAMEN = {
 'verwerkersovereenkomst': 'Verwerkersovereenkomst', 'bio': 'BIO (Baseline Informatiebeveiliging Overheid)',
 'iso27001': 'ISO 27001 / NEN 7510', 'iso_overig': 'Andere ISO-normen (9001, 14001, 27701, 22301)',
 'certificaat_audit': 'Assurance-verklaring (ISAE 3402/3000, SOC 2, TPM)', 'auditrecht': 'Recht op audit',
 'datalocatie_eu': 'Verwerking binnen EU/EER', 'buitenlandse_autoriteit': 'Buitenlandse autoriteiten / CLOUD Act',
 'subverwerkers': 'Subverwerkers', 'meldplicht_datalek': 'Melden van datalekken',
 'incidentmelding_termijn': 'Meldtermijn in uren', 'beschikbaarheid_sla': 'Beschikbaarheid en service levels',
 'reactietijd_oplostijd': 'Reactie- en oplostijden', 'backup_herstel': 'Back-up en herstel',
 'continuiteit_escrow': 'Continuïteit / escrow / faillissement', 'exit_overdracht': 'Exit en teruggave van gegevens',
 'vernietiging': 'Vernietigen van gegevens', 'versleuteling': 'Versleuteling', 'sleutelbeheer': 'Sleutelbeheer',
 'mfa_toegang': 'Toegangsbeheer en meerfactor', 'logging': 'Logging', 'pentest': 'Pentest en kwetsbaarheden',
 'patch_updates': 'Patches en updates', 'vog_screening': 'VOG en screening', 'geheimhouding': 'Geheimhouding',
 'open_standaarden': 'Open standaarden / API / Common Ground', 'toegankelijkheid': 'Digitale toegankelijkheid',
 'digid_eherkenning': 'DigiD / eHerkenning', 'archief': 'Archiefwet en bewaartermijnen', 'ai': 'AI en algoritmen',
 'mvi_duurzaam': 'Duurzaam inkopen (MVI)', 'social_return': 'Social return', 'aansprakelijkheid': 'Aansprakelijkheid',
 'verzekering': 'Verzekering', 'boete': 'Boetes', 'algemene_voorwaarden': 'Algemene (inkoop)voorwaarden (GIBIT/ARBIT/ARVODI)',
 'intellectueel_eigendom': 'Intellectueel eigendom en broncode', 'licentie': 'Licenties', 'telemetrie': 'Telemetrie',
 'dpia': 'DPIA', 'bsn': 'BSN', 'zeggenschap': 'Wijziging van zeggenschap', 'nis2_bbn': 'NIS2 / Cyberbeveiligingswet / BBN',
 'sancties_rusland': 'Sancties (o.a. Rusland)', 'opleiding': 'Opleiding en kennisoverdracht',
 'uitschakeling_afstand': 'Geen uitschakeling op afstand', 'vendor_lock_in': 'Leveranciersafhankelijkheid / lock-in',
 'soevereiniteit': 'Digitale soevereiniteit',
}
# Thema's waar de zoekpatronen in onze eisteksten te grof zijn: vaste koppeling (handmatig, zie AANBEVELINGEN.md).
VAST = {
 'reactietijd_oplostijd': ['helpdesk'], 'certificaat_audit': ['audit-1', 'audit-2', 'bewijs'],
 'auditrecht': ['audit-1', 'audit-2', 'audit-4'], 'mfa_toegang': ['toegang', 'ict-toegangslogging'],
 'logging': ['logboek', 'ict-toegangslogging'], 'pentest': ['ict-pentest-kader'],
 'backup_herstel': ['backup'], 'continuiteit_escrow': ['ict-escrow', 'ict-step-in'],
 'beschikbaarheid_sla': ['beschikbaarheid', 'ict-beschikbaarheid'], 'archief': ['arch-bewaren-vernietigen', 'soc-bewaartermijn-dossier'],
 'digid_eherkenning': ['rijk-digid-betrouwbaarheid'], 'bio': [], 'ai': ['ict-ai-toezicht', 'ict-ai-geen-training'],
 'uitschakeling_afstand': ['opschortingsmiddel', 'ict-geen-uitschakeling'],
 'vendor_lock_in': ['ketenafhankelijkheid-laag', 'exit-portabiliteit', 'ict-exit-data-act'],
 'soevereiniteit': ['gunning-soevereiniteit', 'europese-jurisdictie-uitsluiting', 'buitenlandse-bevelen', 'sanctiebestendigheid'],
 'sancties_rusland': ['sancties', 'sanctiebestendigheid'],
}
# Gedekt, maar onze eis regelt minder dan de tenders (handmatig vastgesteld na lezen van de fragmenten).
DEELS = {'reactietijd_oplostijd': 'eis helpdesk noemt geen reactie- en oplostijden per prioriteit',
         'dpia': 'alleen bij AI en IoT, niet algemeen',
         'opleiding': 'alleen kennisoverdracht bij exit (exitplan-3), niet bij start',
         'verzekering': 'eis aansprakelijkheid noemt verzekering zonder minimumbedrag'}
GAT_DREMPEL = 0.2  # thema staat in minstens een vijfde van de gelezen tenders


def eisen():
    return yaml.safe_load(open(os.path.join(REPO, 'contracten/regels/eisen.yaml')))['eisen']


def dekking(alle):
    uit = {}
    for k, r in THEMAS.items():
        if k in VAST:
            uit[k] = VAST[k]
        else:
            uit[k] = [e['id'] for e in alle if re.search(r, f"{e.get('titel','')} {e.get('tekst','')}", vlag(k))]
    return uit


def maak():
    th = json.load(open(os.path.join(HIER, 'themas.json')))
    rt = {x['bron-URL'].rsplit('/', 1)[1]: x for x in csv.DictReader(open(os.path.join(HIER, '..', 'recente-tenders.csv')))}
    alle = eisen()
    dek = dekking(alle)
    n = len(th)
    per_thema = {k: [t for t in th if k in th[t]['themas']] for k in THEMAS}

    with open(os.path.join(HIER, 'tenderdocumenten.csv'), 'w', newline='') as f:
        w = csv.writer(f)
        w.writerow(['tender-id', 'tendersoort-id', 'organisatie', 'titel', 'thema', 'thema-naam', 'treffers', 'fragment'])
        for t in sorted(th):
            for k, v in sorted(th[t]['themas'].items()):
                w.writerow([t, rt[t]['tendersoort-id'], rt[t]['organisatie'], rt[t]['titel'], k, NAMEN[k], v['n'], v['voorbeeld']])

    rijen = []
    for k in THEMAS:
        aandeel = len(per_thema[k]) / n
        status = ('deels' if k in DEELS else 'gedekt') if dek[k] else ('gat' if aandeel >= GAT_DREMPEL else 'zelden, niet gedekt')
        rijen.append({'thema': k, 'naam': NAMEN[k], 'tenders': len(per_thema[k]), 'aandeel': round(aandeel, 2),
                      'status': status, 'onze-eisen': ' '.join(dek[k])})
    rijen.sort(key=lambda r: -r['tenders'])
    with open(os.path.join(HIER, 'dekking.csv'), 'w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=list(rijen[0]))
        w.writeheader(); w.writerows(rijen)

    # Per tendersoort: wat staat in de echte tender van die soort.
    per_soort = {}
    for t, d in th.items():
        s = rt[t]['tendersoort-id']
        per_soort[s] = {'tender': t, 'organisatie': rt[t]['organisatie'], 'titel': rt[t]['titel'], 'datum': rt[t]['datum'],
                        'url': rt[t]['bron-URL'], 'themas': sorted(d['themas'])}
    js = ('/* Gegenereerd door database/tenders/tenderdocumenten/maak_aanbevelingen.py. Niet met de hand wijzigen. */\n'
          'window.CS = window.CS || {};\n'
          'CS.tenderDocumenten = ' + json.dumps({
              'meta': {'tenders': n, 'documenten': sum(len(d['docs']) for d in th.values()), 'soorten': len(per_soort),
                       'methode': 'vaste zoekpatronen in PvE, leidraad en conceptovereenkomst; geen taalmodel'},
              'namen': NAMEN, 'dekking': rijen, 'perSoort': per_soort}, ensure_ascii=False, indent=1) + ';\n')
    open(os.path.join(REPO, 'sites/demo/js/tenderdocumenten.js'), 'w').write(js)

    gaten = [r for r in rijen if r['status'] in ('gat', 'deels')]
    eigen = [r for r in rijen if r['status'] == 'gedekt' and r['aandeel'] < 0.2]
    L = ['# Wat staat er in echte tenders? Aanbevelingen voor onze eisen', '',
         f'Gelezen: {sum(len(d["docs"]) for d in th.values())} documenten (programma van eisen, leidraad, conceptovereenkomst, '
         f'verwerkersovereenkomst) van {n} recente TenderNed-tenders, één per tendersoort, voor {len(per_soort)} van de 81 tendersoorten die de demo laat kiezen. '
         'Herkenning met vaste zoekpatronen (lees_documenten.py), geen taalmodel. Een treffer betekent dat het onderwerp in het '
         'document voorkomt, niet dat het een harde eis is. De documenten staan in documenten/ (zie de README daar); de gevonden '
         'fragmenten (max. 260 tekens, zonder e-mail/telefoon/postcode) staan in tenderdocumenten.csv, niet in de tabellen hieronder. Bron per tender in documenten.csv.', '',
         '## 1. Wat bijna elke tender regelt (en wij ook)', '',
         '| Onderwerp | Tenders | Onze eisen |', '|---|---|---|']
    for r in rijen:
        if r['status'] == 'gedekt' and r['aandeel'] >= 0.4:
            L.append(f"| {r['naam']} | {r['tenders']} van {n} | {r['onze-eisen'][:80]} |")
    L += ['', '## 2. Gaten: staat in veel tenders, bij ons niet of maar deels', '',
          'Stand vóór de zes concept-eisen van hoofdstuk 4: "niet" of "deels gedekt" beschrijft de bibliotheek zonder die eisen.', '',
          '| Onderwerp | Tenders | Aanbeveling |', '|---|---|---|']
    ADV = {
     'verzekering': 'Voeg toe aan eis aansprakelijkheid: verzekering met minimumbedrag per gebeurtenis (staat nu alleen als woord).',
     'opleiding': 'Nieuwe eis "Kennisoverdracht en opleiding" voor ICT-soorten (beheer, maatwerk, werkplek): leverancier draagt kennis over bij start en exit.',
     'boete': 'Koppel boetes uitdrukkelijk aan beschikbaarheid en reactietijden (service level), zoals in de PvE\'s; nu alleen bij geheimhouding/sancties.',
     'licentie': 'Nieuwe eis voor standaardsoftware (ict-m365, ict-werkplek): licentievorm, overdraagbaarheid en geen eenzijdige wijziging.',
     'dpia': 'Nieuwe eis: leverancier werkt mee aan een DPIA (art. 35 AVG) vóór ingebruikname; nu alleen bij AI en IoT.',
     'iso_overig': 'Geen eis nodig; ISO 9001/14001 hoort bij geschiktheid/MVI, niet bij data.',
     'bio': 'Nieuwe eis voor alle overheidsklanten: leverancier voldoet aan de BIO (verplicht voor gemeenten/Rijk); nu alleen ISO 27001.',
     'reactietijd_oplostijd': 'Werk helpdesk uit met reactie- en oplostijden per prioriteit (staat in de meeste PvE\'s).',
     'intellectueel_eigendom': 'Nieuwe eis voor maatwerk: intellectueel eigendom of gebruiksrecht op maatwerk en data bij de organisatie.',
     'zeggenschap': 'Al gedekt door eis zeggenschap.',
    }
    for r in gaten:
        pre = 'Deels gedekt (' + DEELS[r['thema']] + '). ' if r['status'] == 'deels' else 'Niet gedekt. '
        L.append(f"| {r['naam']} | {r['tenders']} van {n} | {pre}{ADV.get(r['thema'], 'Beoordelen door jurist.')} |")
    L += ['', '## 3. Wat wij toevoegen dat tenders (nog) zelden regelen', '',
          'Onderwerpen die in minder dan een vijfde van de tenders staan, maar wel in onze eisen. Vooral soevereiniteit, lock-in, buitenlandse autoriteiten en uitschakeling op afstand (0 tot 3 van de gelezen tenders) zijn ons onderscheid.', '',
          '| Onderwerp | Tenders | Onze eisen |', '|---|---|---|']
    for r in eigen:
        L.append(f"| {r['naam']} | {r['tenders']} van {n} | {r['onze-eisen'][:80]} |")
    L += ['', 'Niet gemeten (geen zoekpatroon): percelen per datacompartiment en groeipad SEAL.', '',
          '## 4. Opgenomen als concept-eis (10 dec 2026, jurist toetst)', '',
          'Op verzoek van Octavian staan de gaten nu als concept-eis in `contracten/regels/eisen.yaml`, in eigen woorden, '
          'met per eis de tender(s) als bron (TenderNed-nummer, document in `documenten/`) en status "jurist toetst":', '',
          '| Eis | Gat | Bron (TenderNed) |', '|---|---|---|',
          '| tender-servicelevels | Reactie- en oplostijden per prioriteit | 439893, 441747, 441494 |',
          '| tender-verzekering | Verzekering met minimumbedrag | 362386, 315420, 337426 |',
          '| tender-kennisoverdracht | Opleiding en kennisoverdracht bij de start (ICT) | 438451, 439914, 441450 |',
          '| tender-dpia | Medewerking aan een DPIA | 374545, 409746, 337426 + AVG art. 35 |',
          '| tender-bio | Informatiebeveiliging volgens de BIO | 409746, 374545, 417534 + BIO2 |',
          '| tender-regie-maatwerk | Regie over gegevens, inrichting en maatwerk (soevereiniteit) | 439893, 436081, 441450 |', '',
          'Gevolg: de bibliotheek heeft 147 eisen; de voorbeelden in de demo krijgen 1 tot 6 eisen meer.', '',
          '## 5. Blik op de toekomst: soevereiniteit', '',
          '- **Wat de markt nu vraagt.** Slechts 3 van de 42 tenders noemen digitale soevereiniteit (Rucphen, Werkzaak Rivierenland, Heemstede), '
          '2 noemen lock-in of ketenafhankelijkheid (Werkzaak Rivierenland, De Stichtse Rijnlanden) en geen enkele de CLOUD Act, buitenlandse bevelen '
          'of uitschakeling op afstand. Wel noemen 27 van de 42 de EU/EER (meestal: verwerking buiten de EER alleen onder voorwaarden): locatie is gemeengoed, zeggenschap nog niet.',
          '- **De trend.** De tenders die het wel noemen zijn van augustus en september 2026 en gaan over kernsystemen (zaaksysteem, website, VTH). '
          'Ze vragen regie over data, open standaarden en overdraagbaar maatwerk: de eerste stap. De volgende stap is zeggenschap: wie kan de dienst '
          'afsluiten of gegevens opvragen. Dat dekken onze eisen al (buitenlandse-bevelen, ict-geen-uitschakeling, sanctiebestendigheid, '
          'ketenafhankelijkheid-laag, gunning-soevereiniteit, groeipad-seal).',
          '- **Aanbeveling.** (1) Vraag regie over data en maatwerk standaard bij elke ICT-inkoop vanaf SEAL-2. De concept-eis tender-regie-maatwerk geldt nu voor 21 tendersoorten; uitbreiden naar alle ICT-inkoop is een besluit. '
          '(2) Gebruik het streefniveau en gunning-soevereiniteit om de markt te belonen voor meer dan het minimum, nu vrijwel niemand erom vraagt. '
          '(3) Laat het groeipad (groeipad-seal) de brug zijn: start op het haalbare niveau, met een datum voor het doelniveau. '
          '(4) Herhaal deze lezing elk kwartaal met dezelfde zoekpatronen: stijgt het aandeel tenders met soevereiniteit, dan kan de vloer omhoog.', '',
          '## 6. Hoe dit de nieuwe tender voedt', '',
          '- `sites/demo/js/tenderdocumenten.js` (CS.tenderDocumenten) geeft per tendersoort de echte tender en de onderwerpen die daarin staan, '
          'plus per onderwerp welke van onze eisen het dekken. De demo kan bij "Zo deden anderen het" tonen welke onderwerpen in de '
          'vergelijkbare tender stonden en of ons sjabloon die ook regelt.',
          '- De concept-eisen uit hoofdstuk 4 zitten in de selectie; een jurist toetst ze (status in eisen.yaml).', '',
          f'Status per onderwerp: dekking.csv. Per tender en onderwerp met fragment: tenderdocumenten.csv.']
    open(os.path.join(HIER, 'AANBEVELINGEN.md'), 'w').write('\n'.join(L) + '\n')
    return rijen


if __name__ == '__main__':
    for r in maak():
        print(r['tenders'], r['status'], r['naam'], '|', r['onze-eisen'][:60])
