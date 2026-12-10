"""Leest tenderdocumenten (PvE, leidraad, conceptovereenkomst) en telt per tender welke
contractthema's erin voorkomen. Draait op de map met gedownloade TenderNed-documenten
(td_<tenderid>_<documentid>.pdf/.docx, via pdftotext of word/document.xml omgezet naar .txt).

Gebruik: python3 lees_documenten.py <map-met-txt> <uitvoer.json>
Geen persoonsgegevens: e-mail, telefoon en postcode worden in fragmenten vervangen.
Herkenning is met vaste zoekpatronen (geen taalmodel)."""
import re, glob, os, json, sys

THEMAS = {
'verwerkersovereenkomst': r'verwerkersovereenkomst',
'bio': r'\bBIO\b|baseline informatiebeveiliging',
'iso27001': r'ISO[ /-]?(IEC )?27001|NEN[- ]?7510',
'iso_overig': r'ISO[ /-]?9001|ISO[ /-]?14001|ISO[ /-]?27701|ISO[ /-]?22301',
'certificaat_audit': r'ISAE[ -]?3402|ISAE[ -]?3000|SOC ?2|third party mededeling|TPM\b|assurance',
'auditrecht': r'\baudit|controle (laten )?(uit)?voeren',
'datalocatie_eu': r'(binnen|in) de (EU|EER|Europese (Unie|Economische Ruimte))|buiten de (EU|EER)|derde land',
'buitenlandse_autoriteit': r'CLOUD ?Act|buitenlandse (overheid|autoriteit)|FISA',
'subverwerkers': r'sub-?verwerker',
'meldplicht_datalek': r'datalek|inbreuk in verband met persoonsgegevens',
'incidentmelding_termijn': r'binnen \d+ ?(uur|werkuren)',
'beschikbaarheid_sla': r'beschikbaarheid van (minimaal |ten minste )?\d{2}[.,]?\d*\s?%|\d{2}[.,]\d+ ?%|service ?level|SLA\b|dienstverleningsovereenkomst',
'reactietijd_oplostijd': r'(reactie|respons|oplos|hersteltijd)',
'backup_herstel': r'back-?up|RPO\b|RTO\b|herstelpunt|uitwijk',
'continuiteit_escrow': r'escrow|continu.teitsregeling|faillissement',
'exit_overdracht': r'exit|overdracht van (de )?(gegevens|data)|exitplan|terugleveren|retourneren van',
'vernietiging': r'vernietig|verwijder.{0,20}(gegevens|data)',
'versleuteling': r'versleutel|encrypt',
'sleutelbeheer': r'sleutelbeheer|HSM|bring your own key|BYOK',
'mfa_toegang': r'(multi|twee)[- ]?factor|MFA|2FA|autorisatie|toegangsbeheer|rollen ?en ?rechten',
'logging': r'logging|logbestand|audittrail|audit trail',
'pentest': r'pen(etratie)?test|kwetsbaarhedenscan|vulnerability',
'patch_updates': r'patch|beveiligingsupdate|updates? (en|of) upgrades?',
'vog_screening': r'\bVOG\b|verklaring omtrent het gedrag|screening',
'geheimhouding': r'geheimhouding',
'open_standaarden': r'open standaard|pas[- ]toe[- ]of[- ]leg[- ]uit|Common Ground|StUF|ZGW|API',
'toegankelijkheid': r'WCAG|digitale toegankelijkheid|toegankelijkheidsverklaring',
'digid_eherkenning': r'DigiD|eHerkenning|eIDAS',
'archief': r'Archiefwet|bewaartermijn|duurzaam toegankelijk|e-depot|TMLO|MDTO',
'ai': r'\bAI\b|kunstmatige intelligentie|algoritme',
'mvi_duurzaam': r'MVI|maatschappelijk verantwoord|CO2|duurzaam',
'social_return': r'social return|SROI',
'aansprakelijkheid': r'aansprakelijkheid',
'verzekering': r'verzekering',
'boete': r'boete',
'algemene_voorwaarden': r'GIBIT|ARBIT|ARVODI|ARIV|Inkoopvoorwaarden|algemene inkoopvoorwaarden',
'intellectueel_eigendom': r'intellectuele? eigendom|broncode',
'licentie': r'licentie',
'telemetrie': r'telemetrie|diagnostische gegevens|servicegegevens',
'dpia': r'DPIA|gegevensbeschermingseffectbeoordeling',
'bsn': r'\bBSN\b|burgerservicenummer',
'zeggenschap': r'wijziging (van|in) (de )?zeggenschap|overname|change of control',
'nis2_bbn': r'NIS ?2|Cyberbeveiligingswet|BBN ?\d',
'sancties_rusland': r'Rusland|sanctie',
'opleiding': r'opleiding|training|kennisoverdracht',
'uitschakeling_afstand': r'op afstand (uit|onklaar|blokk)|kill ?switch|eenzijdig (op ?schorten|uitschakelen|blokkeren)',
'vendor_lock_in': r'vendor ?lock|leveranciersafhankelijk|afhankelijkheid van (één|een) (enkele )?leverancier|ketenafhankelijk',
'soevereiniteit': r'soevereinitei|soeverein|digitale autonomie|strategische autonomie',
}
HOOFDLETTERGEVOELIG = {'bio', 'ai', 'bsn'}


def vlag(k):
    return 0 if k in HOOFDLETTERGEVOELIG else re.I


def schoon(s):
    s = re.sub(r'\S+@\S+', '[e-mail]', s)
    s = re.sub(r'(\+31|0)[\d\s-]{8,13}\d', '[tel]', s)
    s = re.sub(r'\b\d{4}\s?[A-Z]{2}\b', '[postcode]', s)
    return re.sub(r'\s+', ' ', s).strip()


def lees(map_txt):
    uit = {}
    for f in sorted(glob.glob(os.path.join(map_txt, 'td_*.txt'))):
        tid, did = os.path.basename(f)[3:-4].split('_')
        x = open(f, errors='ignore').read()
        d = uit.setdefault(tid, {'docs': [], 'themas': {}})
        d['docs'].append(did)
        for k, r in THEMAS.items():
            m = list(re.finditer(r, x, vlag(k)))
            if not m:
                continue
            t = d['themas'].setdefault(k, {'n': 0, 'voorbeeld': ''})
            t['n'] += len(m)
            if not t['voorbeeld']:
                i = m[0].start()
                t['voorbeeld'] = schoon(x[max(0, i - 120):i + 160])[:260]
    return uit


if __name__ == '__main__':
    json.dump(lees(sys.argv[1]), open(sys.argv[2], 'w'), ensure_ascii=False, indent=0)
