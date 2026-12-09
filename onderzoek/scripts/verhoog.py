import json,re,subprocess,sys
c=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('/mnt/project-files/contracten/combinatieregels.js')))"]))
G={g['id']:g for g in c['veldgroepen']}
KS=['bsn','naam','geboortedatum','adres','telefoon','email','iban','idDoc','idKopie']
def has(g,t):
    return any(re.search(r'(?<![a-z])'+re.escape(k),t) for k in G[g]['trefwoorden'])
tel={}
for f in ['gemeenten.json','rijk.json']:
    d=json.load(open(f));
    for r in d:
        t=(r.get('voorbeeld_kolomkoppen') or '').lower()
        pres={g for g in G if has(g,t)}
        if re.search(r'kenteken',t): pres.add('kenteken')
        old=str(r.get('seal_voorstel','')).replace('SEAL-','').strip()
        o=int(old) if old.isdigit() else 0
        hits=[x for x in c['combinatieregels'] if set(x['groepen'])<=pres]
        new=o; reden=''
        if hits:
            m=max(int(x['minSeal'][-1]) for x in hits)
            if m>o:
                new=m
                top=[x for x in hits if int(x['minSeal'][-1])==m]
                reden='Verhoogd van SEAL-%d naar SEAL-%d: de kolommen bevatten een kritieke combinatie bij lek (regel %s: %s). Een kwaadwillende kan hiermee schade bij de burger aanrichten, daarom minimaal SEAL-%d.'%(o,m,', '.join(x['id'] for x in top),'; '.join(x['schade'] for x in top[:2]),m)
        r['seal_oud']=old
        r['koppelsleutels']=sorted(g for g in pres if g in KS or g=='kenteken')
        r['regels_van_toepassing']=[x['id'] for x in hits]
        r['seal_verhoging_reden']=reden
        if new>o:
            r['seal_voorstel']=str(new); r['status']='afgeleid'
        tel[(f,o,new)]=tel.get((f,o,new),0)+1
    json.dump(d,open(f,'w'),ensure_ascii=False,indent=1)
for k,v in sorted(tel.items()):print(k,v)
