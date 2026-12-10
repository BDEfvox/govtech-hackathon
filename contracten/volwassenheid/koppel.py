# -*- coding: utf-8 -*-
"""Koppelt de uitkomst van het DACC Volwassenheidsmodel (per primair proces) aan de eisensets van de systemen
die dat proces ondersteunen. Deterministisch, geen taalmodel. Verandert NOOIT het SEAL-niveau of de selectie:
het geeft alleen signalen en aandachtspunten, elk met reden en eis-id.

    python3 koppel.py                      # alle voorbeeldprocessen naar uitvoer/*.md en *.json
    from koppel import koppel; r = koppel(proces)
"""
import json, os, sys, yaml

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HIER, '..', 'regels'))
import selecteer as S  # noqa: E402

MODEL = yaml.safe_load(open(os.path.join(HIER, 'domeinen.yaml'), encoding='utf-8'))
CASUS = yaml.safe_load(open(os.path.join(HIER, '..', 'regels', 'casussen.yaml'), encoding='utf-8'))
VOLGORDE = ['laag', 'midden', 'hoog']


def klasse(score, maximum):
    if not maximum or maximum <= 0 or score < 0 or score > maximum:
        raise ValueError('score %r moet tussen 0 en maximum %r liggen' % (score, maximum))
    f = score / maximum
    k = 'laag'
    for naam in VOLGORDE:
        if f >= MODEL['klassen'][naam]:
            k = naam
    return k, round(f, 2)


def systeeminvoer(s):
    """Een systeem verwijst naar een casus in regels/casussen.yaml, of geeft zelf niveau, tendersoort en scope."""
    if 'casus' in s:
        c = CASUS[s['casus']]
        return dict(naam=s.get('naam', c['titel']), niveau=c['niveau'], niveau_herkomst=c['niveau_aanname'],
                    tendersoort=c['tendersoort'], scope=c['scope'], rol=s.get('rol', 'onmisbaar'))
    return dict(naam=s['naam'], niveau=s['niveau'], niveau_herkomst=s.get('niveau_herkomst', 'opgegeven'),
                tendersoort=s['tendersoort'], scope=s['scope'], rol=s.get('rol', 'onmisbaar'))


def koppel(proces):
    systemen = [systeeminvoer(s) for s in proces['systemen']]
    onmisbaar = [s for s in systemen if s['rol'] == 'onmisbaar'] or systemen
    # Afvallers op niveau of tendersoort horen niet bij dit systeem; alleen scope-afvallers mogen terug, met onderbouwing.
    # Bottom-up: het proces leunt minstens op het hoogste SEAL-niveau van een onmisbaar systeem.
    proces_seal = max(s['niveau'] for s in onmisbaar)
    leidend = [s['naam'] for s in onmisbaar if s['niveau'] == proces_seal]
    verwacht = MODEL['verwacht_per_seal'][proces_seal]

    domeinen = []
    for d in MODEL['domeinen']:
        inv = proces['volwassenheid'][d['id']]
        k, f = klasse(inv['score'], inv['maximum'])
        gat = VOLGORDE.index(k) < VOLGORDE.index(verwacht)
        domeinen.append(dict(id=d['id'], naam=d['naam'], score=inv['score'], maximum=inv['maximum'], fractie=f,
                             klasse=k, verwacht=verwacht, gat=gat,
                             reden=('Het proces leunt op SEAL-%d (%s); daarbij past minstens "%s" (aanname), gemeten is "%s".'
                                    % (proces_seal, ', '.join(leidend), verwacht, k))))

    per_systeem = []
    for s in systemen:
        gekozen, afvallers = S.selecteer(s['niveau'], s['tendersoort'], s['scope'])
        gid = {e['id']: e for e in gekozen}
        aid = {a['id']: a for a in afvallers}
        punten = []
        for d, dm in zip(MODEL['domeinen'], domeinen):
            if not dm['gat']:
                continue
            beheer = [dict(id=i, titel=gid[i]['titel']) for i in d['eisen'] if i in gid]
            overweeg = [dict(id=i, titel=aid[i]['titel'], regel=aid[i]['regel'], reden=aid[i]['reden'])
                        for i in d['eisen'] if i in aid and aid[i]['regel'] not in ('R-NIVEAU', 'R-TENDER')]
            punten.append(dict(domein=d['id'], naam=d['naam'], advies=d['advies'],
                               actief_beheren=beheer, overweeg_met_onderbouwing=overweeg))
        per_systeem.append(dict(naam=s['naam'], rol=s['rol'], seal=s['niveau'], niveau_herkomst=s['niveau_herkomst'],
                                aantal_eisen=len(gekozen), aantal_afvallers=len(afvallers), aandachtspunten=punten))

    return dict(proces=proces['naam'], organisatie=proces.get('organisatie', ''),
                bron_score=proces.get('bron_score', ''), proces_seal=proces_seal, leidend=leidend,
                domeinen=domeinen, systemen=per_systeem)


def markdown(r):
    L = ['# Proces en systemen: %s' % r['proces'], '',
         'Concept, opgesteld met behulp van AI. Niet getoetst door een jurist. Geen juridisch advies. '
         'Gegenereerd door `contracten/volwassenheid/koppel.py` zonder taalmodel; SEAL-niveau en eisenselectie worden niet gewijzigd.', '',
         '- **Organisatie:** %s' % r['organisatie'],
         '- **Herkomst scores:** %s' % r['bron_score'],
         '- **Proces leunt op:** SEAL-%d, door %s (hoogste niveau van een onmisbaar systeem).' % (r['proces_seal'], ', '.join(r['leidend'])),
         '', '## Volwassenheid van het proces (DACC-domeinen)', '',
         '| Domein | Score | Klasse | Nodig bij SEAL-%d (aanname) | Gat |' % r['proces_seal'], '|---|---|---|---|---|']
    for d in r['domeinen']:
        L.append('| %s | %s/%s | %s | %s | %s |' % (d['naam'], d['score'], d['maximum'], d['klasse'], d['verwacht'], 'ja' if d['gat'] else 'nee'))
    L += ['', '## Per systeem', '']
    for s in r['systemen']:
        L += ['### %s' % s['naam'], '',
              '- SEAL-%d (%s); %s; %d eisen gekozen, %d afgevallen.' % (s['seal'], s['niveau_herkomst'], s['rol'], s['aantal_eisen'], s['aantal_afvallers'])]
        if not s['aandachtspunten']:
            L += ['- Geen gat tussen proces en systeem: de eisenset volstaat zoals gekozen.', '']
            continue
        for p in s['aandachtspunten']:
            L += ['', '**%s is zwakker dan dit systeem vraagt.** %s' % (p['naam'], p['advies']), '']
            if p['actief_beheren']:
                L.append('- Zit in de eisenset, na gunning actief beheren: ' + ', '.join('`%s` %s' % (e['id'], e['titel']) for e in p['actief_beheren']))
            for e in p['overweeg_met_onderbouwing']:
                L.append('- Viel af (%s: %s). Overweeg toevoegen met onderbouwing: `%s` %s' % (e['regel'], e['reden'], e['id'], e['titel']))
        L.append('')
    return '\n'.join(L)


def main():
    processen = yaml.safe_load(open(os.path.join(HIER, 'voorbeeld-processen.yaml'), encoding='utf-8'))
    uit = os.path.join(HIER, 'uitvoer')
    os.makedirs(uit, exist_ok=True)
    for pid, p in processen.items():
        r = koppel(p)
        open(os.path.join(uit, pid + '.md'), 'w', encoding='utf-8').write(markdown(r) + '\n')
        json.dump(r, open(os.path.join(uit, pid + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print(pid, 'SEAL-%d' % r['proces_seal'], 'gaten:', [d['id'] for d in r['domeinen'] if d['gat']])


if __name__ == '__main__':
    main()
