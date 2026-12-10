# -*- coding: utf-8 -*-
import itertools, os, sys, yaml
import pytest
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import selecteer as S

EISEN, REGELS = S.laad()
CASUS = yaml.safe_load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'casussen.yaml'), encoding='utf-8'))
PUR, AMS, GGD = CASUS['bag-purmerend'], CASUS['amsterdam-hent'], CASUS['ggd-hn']
TENDERS = sorted({t for e in EISEN for t in (e['tendersoorten'] or [])})
SCOPES = [{'omvang': [s]} for s in REGELS['scopes']] + [{'omvang': ['hosting', 'beheer'], 'datasoorten': ['bijzonder']}]


GEEN_TOEGANG = {'toegang_leverancier': 'geen', 'toegang_bevestiging': 'Opdrachtgever bevestigt in bijlage E: geen toegang, ook niet via telemetrie of updates.'}
KERN = S.kern_eisen()
DATA = [{}, {'datasoorten': ['openbaar']}, {'datasoorten': ['persoonsgegevens']}, {'datasoorten': ['bijzonder']},
        {'datasoorten': ['openbaar'], 'gebruikers_natuurlijke_personen': False, 'geen_persoonsgegevens_motivering': 'Alleen machine-data (dossier 3)'}]
SCHAAL = [{}, {'schaal': {'applicaties': 1}}, {'schaal': {'applicaties': 5}}, {'schaal': {'applicaties': 50}}]


def ids(lijst): return {x['id'] for x in lijst}


@pytest.mark.parametrize('niveau', [2, 3])
def test_zelfde_seal_andere_scope_andere_eisenset(niveau):
    a, _ = S.selecteer(niveau, PUR['tendersoort'], PUR['scope'])
    b, _ = S.selecteer(niveau, AMS['tendersoort'], AMS['scope'])
    assert ids(a) != ids(b)
    assert ids(a) - ids(b) and ids(b) - ids(a)


def test_zelfde_seal_en_tendersoort_maar_scope_verschilt():
    # OUD: advies zonder meer liet eisen vervallen. NIEUW (R-SCOPE-FEITELIJK): alleen met bevestigde 'geen toegang'.
    saas, _ = S.selecteer(2, 'ict-saas', {'omvang': ['saas']})
    advies, af = S.selecteer(2, 'ict-saas', dict(GEEN_TOEGANG, omvang=['advies']))
    assert ids(saas) > ids(advies)
    assert any(a['regel'] == 'R-SCOPE' for a in af)


def test_gekozen_en_afvallers_zijn_partitie():
    for niv, t, sc in itertools.product(range(5), ['ict-saas', ['ict-datacenter', 'ict-beheer'], None], SCOPES):
        g, a = S.selecteer(niv, t, sc)
        assert ids(g) | ids(a) == {e['id'] for e in EISEN}
        assert not (ids(g) & ids(a))


def test_elke_afvaller_heeft_reden_en_regel():
    for niv, t, sc in itertools.product(range(5), [None, 'ict-saas', 'ws-scada'], SCOPES):
        _, af = S.selecteer(niv, t, sc)
        for a in af:
            assert a['reden'] and len(a['reden']) > 15, (niv, t, a['id'])
            assert a['regel'] in {r['id'] for r in REGELS['regels']}


def test_wettelijk_altijd_valt_nooit_af_op_scope_datasoort_of_voorwaarde():
    altijd = {e['id'] for e in EISEN if e['wettelijk']['altijd']}
    assert altijd
    for niv, t, sc in itertools.product(range(5), TENDERS + [None], SCOPES):
        _, af = S.selecteer(niv, t, dict(sc, voorwaarden={c: False for c in ('nis2', 'verwerker', 'persoonsgegevens', 'hoog-risico-ai')}))
        for a in af:
            if a['id'] in altijd:
                assert a['regel'] in ('R-NIVEAU', 'R-TENDER'), (niv, t, sc, a)


def test_wettelijk_altijd_blijft_staan_bij_scope_advies():
    altijd = {e['id'] for e in EISEN if e['wettelijk']['altijd'] and not e['tendersoorten'] and 2 in e['niveaus']}
    g, _ = S.selecteer(2, None, {'omvang': ['advies'], 'datasoorten': ['openbaar']})
    assert altijd <= ids(g)


def test_voorwaarde_nee_laat_eis_vervallen_open_blijft_staan():
    g, _ = S.selecteer(3, 'ict-saas', {'omvang': ['saas'], 'datasoorten': ['bijzonder']})
    open_ = {x['id'] for x in g if x['open_vraag']}
    assert 'ict-beschikbaarheid' in open_
    # R-VOORWAARDE: "nee" telt alleen met motivering (nieuw); zonder motivering blijft de eis staan met open vraag
    g2, a2 = S.selecteer(3, 'ict-saas', {'omvang': ['saas'], 'datasoorten': ['bijzonder'], 'voorwaarden': {'nis2': False}})
    assert not any(a['regel'] == 'R-VOORWAARDE' for a in a2)
    g3, a3 = S.selecteer(3, 'ict-saas', {'omvang': ['saas'], 'datasoorten': ['bijzonder'], 'voorwaarden': {'nis2': False}, 'voorwaarden_motivering': {'nis2': 'Aanbesteder valt niet onder NIS2 (dossier 12)'}})
    assert any(a['regel'] == 'R-VOORWAARDE' for a in a3)


def test_selectie_valideert_tegen_eisen():
    assert S.valideer()


def test_zonder_taalmodel_deterministisch():
    assert S.selecteer(3, 'ict-saas', PUR['scope']) == S.selecteer(3, 'ict-saas', PUR['scope'])


def test_ggd_hn_zelfde_niveau_als_bag_met_afvallers_door_scope():
    assert GGD['niveau'] == PUR['niveau']
    _, af = S.selecteer(GGD['niveau'], GGD['tendersoort'], GGD['scope'])
    assert sum(1 for a in af if a['regel'] == 'R-SCOPE') > 0
    g, _ = S.selecteer(GGD['niveau'], GGD['tendersoort'], GGD['scope'])
    b, _ = S.selecteer(PUR['niveau'], PUR['tendersoort'], PUR['scope'])
    assert ids(g) != ids(b)


def test_omvang_bag_krijgt_minder_eisen_dan_hosting_126_applicaties():
    bag = dict(PUR['scope'])
    hosting = dict(AMS['scope'], omvang=PUR['scope']['omvang'])   # zelfde omvang-as, alleen schaal verschilt
    g1, a1 = S.selecteer(3, 'ict-saas', dict(bag))
    g2, a2 = S.selecteer(3, 'ict-saas', hosting)
    assert len(g1) < len(g2)
    verschil = [a for a in a1 if a['regel'] == 'R-OMVANG']
    assert verschil and all('1 applicatie' in a['reden'] and 'klein' in a['reden'] for a in verschil)
    assert not [a for a in a2 if a['regel'] == 'R-OMVANG']


def test_omvang_onbekend_laat_eisen_staan():
    g, a = S.selecteer(3, 'ict-saas', {'omvang': ['saas'], 'datasoorten': ['persoonsgegevens']})
    assert not [x for x in a if x['regel'] == 'R-OMVANG']
    assert 'percelen-datacompartiment' in ids(g)


def test_omvang_raakt_wettelijk_altijd_niet():
    altijd = {e['id'] for e in EISEN if e['wettelijk']['altijd']}
    for g in REGELS['omvang_groepen']:
        assert not (set(g['eisen']) & altijd), g['id']


def test_wettelijk_altijd_alleen_met_wettelijke_grondslag():
    wet = ('AVG', 'UAVG', 'Wet', 'wet', 'Burgerlijk', 'Algemene', 'Archiefwet', 'Awb', 'Verordening', 'Data Act', 'Gemeentewet',
           'Provinciewet', 'Invorderingswet', 'Waterschapswet', 'Sanctiewet', 'Paspoortwet', 'Stelselcatalogus')
    for e in EISEN:
        if e['wettelijk']['altijd']:
            assert e['ondergrens'] and any(w in e['ondergrens'] for w in wet), e['id']
    for i in ('versleuteling-2', 'beveiliging-0', 'beveiliging-1'):
        assert not {e['id']: e for e in EISEN}[i]['wettelijk']['altijd'], i
    d = {e['id']: e for e in EISEN}
    assert d['backup']['wettelijk']['voorwaarde'] == 'persoonsgegevens' and not d['backup']['wettelijk']['altijd']


def test_backup_en_versleuteling_blijven_bij_scope_advies():
    # OUD: backup en versleuteling-2 vervielen bij scope advies. NIEUW (R-KERN): kern-eisen, vallen alleen af op niveau.
    g, a = S.selecteer(2, None, {'omvang': ['advies'], 'datasoorten': ['persoonsgegevens']})
    assert 'backup' in ids(g) and 'versleuteling-2' in ids(g)


def test_bsn_is_identificatienummer_en_niet_bijzonder():
    assert REGELS['veldgroepen']['bsn'] == 'identificatienummer'
    assert S._datasoorten({'veldgroepen': ['bsn']}, REGELS) == {'identificatienummer', 'persoonsgegevens'}
    assert 'bijzonder' not in S._datasoorten({'veldgroepen': ['bsn']}, REGELS)
    js = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'site', 'js', 'combinatieregels.js'), encoding='utf-8').read()
    assert 'wettelijk identificatienummer (art. 46 UAVG)' in js


# ---- R-KERN en de overige selectiemazen -------------------------------------------------------------------------

def _alle_scopes():
    for o in [[]] + [[s] for s in REGELS['scopes']] + [['advies', 'standaardsoftware'], ['beheer']]:
        for d in DATA:
            for sch in SCHAAL:
                for t in ({}, GEEN_TOEGANG):
                    yield dict(d, omvang=o, **dict(sch, **t))


def test_kern_is_niet_leeg_en_heeft_reden_per_eis():
    assert len(KERN) >= 30 and all(len(v) > 10 for v in KERN.values())
    for i in ('versleuteling-3', 'verzoeken', 'buitenlandse-bevelen', 'zeggenschap', 'subverwerkers-2', 'exitplan-3', 'audit-2',
              'sanctiebestendigheid', 'locatie-2', 'backup', 'jurisdictie-3'):
        assert i in KERN, i


def test_kern_valt_alleen_af_op_niveau_alle_combinaties():
    for niv, t, sc in itertools.product(range(5), [None, 'ict-saas', 'fys-bouw', 'ws-scada', ['ict-beheer', 'ict-datacenter']], _alle_scopes()):
        for vw in ({}, {c: False for c in ('nis2', 'verwerker', 'persoonsgegevens', 'hoog-risico-ai', 'aanbesteder')}):
            _, af = S.selecteer(niv, t, dict(sc, voorwaarden=vw, voorwaarden_motivering={c: 'x' for c in vw}))
            for a in af:
                if a['id'] in KERN:
                    assert a['regel'] == 'R-NIVEAU' and a['kern'], (niv, t, sc, a)


def test_kern_staat_op_elk_niveau_waar_hij_geldt_altijd_in_de_selectie():
    for e in EISEN:
        if e['id'] in KERN:
            for niv in e['niveaus']:
                g, _ = S.selecteer(niv, 'fys-bouw', {'omvang': ['advies'], 'datasoorten': ['openbaar'], 'schaal': {'applicaties': 1},
                                                    **GEEN_TOEGANG, 'gebruikers_natuurlijke_personen': False, 'geen_persoonsgegevens_motivering': 'x'})
                assert e['id'] in ids(g), (niv, e['id'])


def test_kern_patronen_vangen_nieuwe_eisen_automatisch():
    nieuw = [dict(EISEN[0], id=i, hoofdstuk=h, tendersoorten=None) for i, h in
             (('sleutelrotatie-9', 'Beveiliging en continuiteit'), ('nieuw-in-soevereiniteit', 'Soevereiniteit'), ('nieuw-in-exit', 'Exit'),
              ('onderaannemers-x', 'Gegevens'), ('audit-extra', 'Financieel en juridisch'), ('gewone-eis', 'Algemeen'))]
    k = S.kern_eisen(nieuw, REGELS)
    assert set(k) == {'sleutelrotatie-9', 'nieuw-in-soevereiniteit', 'nieuw-in-exit', 'onderaannemers-x', 'audit-extra'}
    assert all(k.values())


def test_kern_uitzondering_heeft_reden_en_alleen_dataketen_eisen_zijn_kern():
    assert 'bouw-ketenaansprakelijkheid' not in KERN
    assert all(REGELS['kern']['uitzonderingen'].values())
    for i in KERN:
        assert not i.startswith(('bouw-', 'inhuur-', 'cao-', 'social-', 'wagen-'))


def test_kern_regel_staat_in_regels():
    assert 'R-KERN' in {r['id'] for r in REGELS['regels']}


def test_elke_afvaller_heeft_reden_in_alle_combinaties():
    for niv, t, sc in itertools.product(range(5), [None, 'ict-saas'], _alle_scopes()):
        _, af = S.selecteer(niv, t, sc)
        for a in af:
            assert a['reden'] and len(a['reden']) > 15 and a['regel'] in {r['id'] for r in REGELS['regels']}, (niv, sc, a)


def test_casussen_draaien_en_kern_blijft():
    for c, verwacht_gekozen in ((PUR, 66), (AMS, 73), (GGD, 62)):  # was 47, 51, 42 bij 119 eisen; nu 141 eisen
        g, af = S.selecteer(c['niveau'], c['tendersoort'], c['scope'])
        assert len(g) == verwacht_gekozen, (c['titel'], len(g))
        assert len(g) + len(af) == len(EISEN)
        kern_op_niveau = {i for i in KERN if c['niveau'] in {e['id']: e for e in EISEN}[i]['niveaus']}
        assert kern_op_niveau <= ids(g)


def test_scope_zonder_bevestigde_toegang_laat_niet_kern_eisen_staan():
    # OUD: scope advies/standaardsoftware liet de groepen vervallen op de naam alleen. NIEUW (R-SCOPE-FEITELIJK): open vraag.
    g, a = S.selecteer(2, None, {'omvang': ['standaardsoftware'], 'datasoorten': ['persoonsgegevens']})
    assert 'incidenten' in ids(g) and not [x for x in a if x['regel'] == 'R-SCOPE' and x['id'] == 'incidenten']
    assert {x['id']: x for x in g}['incidenten']['open_vraag'] == 'scope-toegang'
    # bevestiging zonder tekst of met toegang 'ja'/'beperkt' telt niet
    for s in ({'toegang_leverancier': 'geen'}, {'toegang_leverancier': 'geen', 'toegang_bevestiging': '  '},
              {'toegang_leverancier': 'beperkt', 'toegang_bevestiging': 'telemetrie aan'}):
        g, _ = S.selecteer(2, None, dict(s, omvang=['standaardsoftware'], datasoorten=['persoonsgegevens']))
        assert 'incidenten' in ids(g)
    g, a = S.selecteer(2, None, dict(GEEN_TOEGANG, omvang=['standaardsoftware'], datasoorten=['persoonsgegevens']))
    assert 'incidenten' not in ids(g) and any(x['regel'] == 'R-SCOPE' for x in a)


def test_lege_scope_laat_niets_afvallen_op_scope():
    _, a = S.selecteer(3, 'ict-saas', {})
    assert not [x for x in a if x['regel'] == 'R-SCOPE']


def test_openbaar_met_gebruikers_is_toch_persoonsgegevens():
    # OUD: 'openbaar' gaf datasoort {openbaar} en liet verwerkersrelatie/bijlage-b vervallen. NIEUW: R-DATASOORT-STANDAARD.
    assert 'persoonsgegevens' in S._datasoorten({'datasoorten': ['openbaar']}, REGELS)
    assert 'persoonsgegevens' in S._datasoorten({}, REGELS)
    assert 'persoonsgegevens' in S._datasoorten({'gebruikers_natuurlijke_personen': False}, REGELS)   # zonder motivering geldt het toch
    assert S._datasoorten({'datasoorten': ['openbaar'], 'gebruikers_natuurlijke_personen': False, 'geen_persoonsgegevens_motivering': 'machine-data'}, REGELS) == {'openbaar'}
    assert REGELS['veldgroepen']['technisch'] == 'persoonsgegevens'
    assert 'persoonsgegevens' in S._datasoorten({'veldgroepen': ['technisch'], 'gebruikers_natuurlijke_personen': False, 'geen_persoonsgegevens_motivering': 'x'}, REGELS)


def test_omvang_klein_laat_niets_vervallen_bij_gevoelige_gegevens():
    for ds in (['bijzonder'], ['identificatienummer']):
        _, a = S.selecteer(3, 'ict-saas', {'omvang': ['saas'], 'schaal': {'applicaties': 1}, 'datasoorten': ds})
        assert not [x for x in a if x['regel'] == 'R-OMVANG'], ds
    _, a = S.selecteer(3, 'ict-saas', {'omvang': ['saas'], 'schaal': {'applicaties': 1}, 'datasoorten': ['persoonsgegevens']})
    assert [x for x in a if x['regel'] == 'R-OMVANG']   # niet-kern omvangeisen blijven wel mogelijk


def test_splitsing_telt_als_een_inkoop():
    k, n = S.omvangklasse({'schaal': {'applicaties': 1, 'applicaties_totaal_inkoop': 126}}, REGELS)
    assert (k, n) == ('groot', 126)
    _, a = S.selecteer(3, 'ict-saas', {'omvang': ['saas'], 'schaal': {'applicaties': 1, 'applicaties_totaal_inkoop': 126}, 'datasoorten': ['persoonsgegevens']})
    assert not [x for x in a if x['regel'] == 'R-OMVANG']


def test_voorwaarde_nee_zonder_motivering_telt_niet():
    sc = {'omvang': ['saas'], 'datasoorten': ['bijzonder'], 'voorwaarden': {'nis2': False}}
    _, a = S.selecteer(3, 'ict-saas', sc)
    assert not [x for x in a if x['regel'] == 'R-VOORWAARDE' and 'nis2' in x['reden']]
    _, a = S.selecteer(3, 'ict-saas', dict(sc, voorwaarden_motivering={'nis2': '  '}))
    assert not [x for x in a if x['regel'] == 'R-VOORWAARDE' and 'nis2' in x['reden']]


def test_valideer_vangt_kapotte_kern():
    r = dict(REGELS, kern=dict(REGELS['kern'], eisen=dict(REGELS['kern']['eisen'], bestaat_niet='x')))
    S._cache['regels'] = r
    try:
        with pytest.raises(AssertionError):
            S.valideer()
    finally:
        S._cache['regels'] = REGELS


def test_elke_eis_heeft_vorm_verband_letop():
    assert len(EISEN) == 141
    for e in EISEN:
        assert e['vorm'] in ('contract', 'pve', 'gunning', 'geschiktheid'), e['id']
        assert len(e['verband']) > 20, e['id']
        assert e['letop'] in ('kan-markt-beperken', 'alleen-verwerker', 'alleen-nis2', 'geen'), e['id']


def test_markt_beperkende_geschiktheidseis_op_seal_3_4_nooit_knockout_zonder_motivering(monkeypatch):
    eis = next(e for e in EISEN if e['id'] == 'personeel' and 3 in e['niveaus'])
    zonder = dict(eis, vorm='geschiktheid', letop='kan-markt-beperken', motivering_knockout=None)
    met = dict(eis, vorm='geschiktheid', letop='kan-markt-beperken', motivering_knockout='Reden.')
    for niv in (3, 4):
        for variant, verwacht in ((zonder, 'pve'), (met, 'geschiktheid')):
            monkeypatch.setitem(S._cache, 'eisen', [variant])
            g, _ = S.selecteer(niv, None, {'omvang': ['saas']})
            assert [x['vorm'] for x in g] == [verwacht]


def test_geen_eis_in_bibliotheek_is_ongemotiveerde_knockout():
    for e in EISEN:
        if e['vorm'] == 'geschiktheid' and e['letop'] == 'kan-markt-beperken' and max(e['niveaus']) >= 3:
            assert e.get('motivering_knockout'), e['id']
