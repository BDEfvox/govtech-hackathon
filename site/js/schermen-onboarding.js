(function (root) {
  const CS = root.CS = root.CS || {};
  CS.schermen = CS.schermen || [];
  const H = CS.hulp, { esc } = H;
  const ui = { team: '', org: null, naam: '', rol: '', antw: {}, ingeleverd: false, beheer: false, fouten: [], bericht: '', focus: '' };
  const ROLLEN = ['Jurist', 'CISO', 'Privacy-officer', 'Proceseigenaar', 'Inkoper', 'Anders'];
  const UITLEG = {
    B: 'B is beschikbaarheid. 1 betekent dat u uitval nauwelijks merkt. 5 betekent dat uitval direct mensen of de samenleving raakt.',
    I: 'I is integriteit. 1 betekent dat fouten makkelijk te herstellen zijn. 5 betekent dat fouten ernstige schade geven.',
    V: 'V is vertrouwelijkheid. Openbaar mag iedereen zien. Geheim mag alleen een kleine, vaste groep zien.',
    K: 'Kritikaliteit zegt hoe erg uitval van het proces is. Kritiek is niet op te vangen. Kern is tijdelijk op te vangen. ' +
      'Ondersteunend kan langer wachten.'
  };
  const GEEN_ORG = '<p>Vul eerst een organisatie in.</p>';

  const vastVan = (org) => (org.trim() ? CS.consensus.vastgesteld(org) : null);
  const datumVan = (v) => (v ? CS.consensus.datumLang(v.datum) : 'Nog niet vastgesteld');
  const procent = (x) => `${Math.round(x * 100)}%`;
  const knop = (soort, actie, tekst) => `<button type="button" class="knop knop--${soort}" data-onb-actie="${actie}">${tekst}</button>`;
  const knoppenrij = (inhoud) => `<div class="knoppenrij">${inhoud}</div>`;
  const melding = (soort, titel, inhoud, attrs = '') =>
    `<div class="melding melding--${soort}"${attrs}><p class="melding__titel">${titel}</p>${inhoud}</div>`;
  const tabel = (koppen, rijen) => H.tabel('tabel tabel--compact tabel--onb', koppen, rijen);
  const rij = (kop, cellen) => `<tr><th scope="row">${esc(kop)}</th>${cellen.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`;
  const soortenIn = (ids) => (CS.regels.gegevenssoorten || []).filter((s) => ids[s.id]);

  // V en K hebben een eigen volgorde en eigen woorden; B en I zijn de cijfers 1 tot en met 5.
  function schaal(item) {
    const C = CS.consensus.schalen;
    if (item.type === 'V') return { volgorde: C.V, label: C.vLabel };
    return item.type === 'K' ? { volgorde: C.K, label: C.kLabel } : null;
  }
  function waardeTekst(item, w) {
    const s = schaal(item);
    return s ? s.label[w] || w : String(w);
  }
  function verdelingTekst(item, verdeling) {
    const sleutels = Object.keys(verdeling || {});
    if (!sleutels.length) return 'Nog geen beoordelingen';
    const s = schaal(item);
    sleutels.sort(s ? (a, b) => s.volgorde.indexOf(a) - s.volgorde.indexOf(b) : undefined);
    return sleutels.map((k) => `${waardeTekst(item, k)} (${verdeling[k]} keer)`).join(', ');
  }
  function statusTekst(x) {
    if (x.status === 'eens') return 'Eens';
    if (x.status === 'te-weinig') return 'Te weinig beoordelingen';
    return x.eindregel ? 'Strengste waarde' : 'Bespreken';
  }

  const opties = (paren, huidig) => '<option value="">Kies</option>' + paren.map(([waarde, tekst]) =>
    `<option value="${esc(waarde)}"${String(huidig) === String(waarde) ? ' selected' : ''}>${esc(tekst)}</option>`).join('');
  function schaalOpties(item) {
    const s = schaal(item);
    const paren = s ? s.volgorde.map((x) => [x, s.label[x]]) : [1, 2, 3, 4, 5].map((x) => [x, String(x)]);
    return opties(paren, ui.antw[item.id]);
  }

  // Wat deze ronde beoordeeld moet worden: alles, of in ronde 2 alleen de punten zonder overeenstemming.
  function teBeoordelen(org, ronde) {
    const alle = CS.consensus.items();
    if (ronde !== 2) return { lijst: alle, ronde1: {} };
    const ronde1 = {};
    CS.consensus.itemsRonde2(org).forEach((x) => { ronde1[x.id] = x.ronde1 ? x.ronde1.verdeling : {}; });
    return { lijst: alle.filter((i) => i.id in ronde1), ronde1 };
  }
  const rondeVan = (org) => (org.trim() ? CS.consensus.ronde(org) : 1);

  // ---------- deel 1 ----------
  function formulier(org) {
    const ronde = rondeVan(org);
    const { lijst, ronde1 } = teBeoordelen(org, ronde);
    let nr = 0;
    const veld = (item, label) => {
      const id = `onb-v${nr++}`, eerder = ronde1[item.id];
      return `<div class="veld"><label class="veld__label" for="${id}">${esc(label)}</label>` +
        `<select class="keuze" id="${id}" data-onb="${esc(item.id)}">${schaalOpties(item)}</select>` +
        (eerder ? `<p class="veld__hint">Eerste ronde: ${esc(verdelingTekst(item, eerder))}</p>` : '') + '</div>';
    };
    const uitleg = (...letters) => letters.map((l) => `<p class="toelichting">${esc(UITLEG[l])}</p>`).join('');

    let html = '<div class="onb-rij"><div class="veld"><label class="veld__label" for="onb-naam">Uw naam</label>' +
      `<input class="invoer" type="text" id="onb-naam" autocomplete="off" value="${esc(ui.naam)}"></div>` +
      '<div class="veld"><label class="veld__label" for="onb-rol">Uw rol</label><select class="keuze" id="onb-rol">' +
      opties(ROLLEN.map((r) => [r, r]), ui.rol) + '</select></div></div>';
    if (ronde === 2) {
      html += melding('info', 'Ronde 2',
        '<p>Alleen de punten zonder overeenstemming staan hieronder. U ziet hoe de anderen kozen, zonder namen.</p>');
    }
    const soorten = soortenIn(Object.fromEntries(lijst.filter((i) => i.type !== 'K').map((i) => [i.ref, true])));
    if (soorten.length) {
      html += '<h3 class="tussenkop">Soorten gegevens</h3>' + uitleg('B', 'I', 'V');
      soorten.forEach((s) => {
        const velden = ['B', 'I', 'V'].map((type) => {
          const item = lijst.find((x) => x.type === type && x.ref === s.id);
          return item ? veld(item, type) : '';
        }).join('');
        html += `<fieldset class="onb-set"><legend>${esc(s.kort || s.label)}</legend><p class="veld__hint">${esc(s.uitleg || '')}</p>` +
          `<div class="onb-rij onb-rij--drie">${velden}</div></fieldset>`;
      });
    }
    const kritiek = lijst.filter((x) => x.type === 'K');
    if (kritiek.length) {
      html += `<h3 class="tussenkop">Tendergroepen</h3>${uitleg('K')}<div class="onb-rij">` +
        kritiek.map((item) => veld(item, item.ref)).join('') + '</div>';
    }
    return `${html}<div id="onb-fouten" aria-live="polite">${foutenHtml()}</div>` + knoppenrij(knop('primair', 'inleveren', 'Lever in'));
  }
  function foutenHtml() {
    if (!ui.fouten.length) return '';
    const punten = ui.fouten.map((f) => `<li>${esc(f)}</li>`).join('');
    return melding('fout', 'Dit mist nog', `<ul class="lijst">${punten}</ul>`, ' role="alert"');
  }
  const klaarHtml = () =>
    melding('succes', 'Ingeleverd', '<p>Ingeleverd. U kunt dit bestand delen met de beheerder.</p>', ' id="onb-klaar" tabindex="-1"') +
    knoppenrij(knop('secundair', 'download-mijn', 'Download mijn beoordeling') + ' ' +
      knop('secundair', 'volgende-beoordelaar', 'Volgende beoordelaar'));

  // ---------- deel 2 ----------
  function standHtml(org) {
    if (!org.trim()) return GEEN_ORG;
    const s = CS.consensus.stand(org), regels = CS.consensus.regels;
    const rijen = s.items.map((x) => rij(x.label, [verdelingTekst(x, x.verdeling),
      x.uitkomst == null ? 'Nog niet te bepalen' : waardeTekst(x, x.uitkomst), statusTekst(x), x.reden])).join('');
    const kanRonde2 = s.ronde === 1 && s.items.some((x) => x.status === 'bespreken' && !x.eindregel);
    return `<p>Ronde ${s.ronde}. Aantal beoordelaars: <strong>${s.n}</strong>. ` +
      `Overeenstemming: <strong>${procent(s.overeenstemming)}</strong>. ` +
      `Vaste regels (voorbeeld): minstens ${regels.minBeoordelaars} beoordelaars, B en I mogen ${regels.maxSpreiding} verschillen.</p>` +
      tabel(['Onderdeel', 'Verdeling', 'Uitkomst', 'Status', 'Reden'], rijen) +
      knoppenrij('<label class="knop knop--secundair" for="onb-bestanden">Laad beoordelingen van collega\'s</label>' +
        '<input class="verborgen" type="file" id="onb-bestanden" accept=".json,application/json" multiple> ' +
        (kanRonde2 ? knop('secundair', 'ronde2', 'Start ronde 2') : '')) +
      `<div id="onb-import" aria-live="polite">${ui.bericht ? `<p>${esc(ui.bericht)}</p>` : ''}</div>`;
  }

  // ---------- deel 3 ----------
  function vastHtml(org) {
    if (!org.trim()) return GEEN_ORG;
    const v = CS.consensus.vastgesteld(org);
    if (!v) {
      const mist = CS.consensus.stand(org).teWeinig;
      if (!mist) return knoppenrij(knop('primair', 'vaststellen', 'Stel de indeling vast'));
      return `<p>Vaststellen kan pas als elk onderdeel genoeg beoordelingen heeft. Er missen er nog ${mist}.</p>`;
    }
    const C = CS.consensus.schalen;
    const soorten = soortenIn(v.soorten).map((x) => {
      const w = v.soorten[x.id];
      return rij(x.kort || x.label, [w.b, w.i, C.vLabel[w.v] || w.v]);
    }).join('');
    const groepen = Object.entries(v.kritikaliteit).map(([groep, w]) => rij(groep, [C.kLabel[w] || w])).join('');
    const streng = Object.keys(v.redenen || {}).length;
    return melding('succes', 'Vastgesteld',
      `<p>${esc(CS.consensus.motivering(v))} Overeenstemming: ${procent(v.overeenstemming)}. ` +
      'Nieuwe tenders van deze organisatie gebruiken deze waarden.' +
      (streng ? ` Bij ${streng} onderdelen gold de strengste waarde.` : '') + '</p>') +
      tabel(['Soort gegevens', 'B', 'I', 'V'], soorten) +
      tabel(['Tendergroep', 'Kritikaliteit'], groepen) +
      knoppenrij(knop('secundair', 'download-vast', 'Download vastgestelde indeling'));
  }

  const deel = (nr, titel, open, inhoud) =>
    `<details class="onb-deel" id="onb-deel${nr}"${open ? ' open' : ''}><summary class="onb-deel__kop">` +
    `<span class="onb-deel__nr">${nr}</span> ${esc(titel)}</summary><div class="onb-deel__inhoud">${inhoud}</div></details>`;
  function bouw(org) {
    const s = org.trim() ? CS.consensus.stand(org) : null;
    const zicht = ui.ingeleverd || ui.beheer;
    let stap = 1;
    if (zicht) stap = vastVan(org) || (s && !s.teWeinig && !s.teBespreken) ? 3 : 2;
    const eigen = ui.ingeleverd ? '<p>Uw beoordeling is opgeslagen op deze computer.</p>' : formulier(org);
    const verborgen = '<p>U ziet de stand nadat u uw eigen beoordeling heeft ingeleverd.</p>' +
      knoppenrij(knop('link', 'beheer', 'Ik beheer alleen en beoordeel niet zelf'));
    return (ui.ingeleverd ? klaarHtml() : '') +
      deel(1, 'Uw beoordeling', stap === 1, eigen) +
      deel(2, 'Stand', stap === 2, zicht ? standHtml(org) : verborgen) +
      deel(3, 'Vaststellen', stap === 3, zicht ? vastHtml(org) : '<p>Dit volgt na de stand.</p>');
  }

  function standaardHtml(org) {
    const v = vastVan(org);
    const team = ui.team || (v && v.team) || '';
    return '<section class="onb-standaard" id="onb-standaard" aria-labelledby="onb-standaard-kop">' +
      '<h2 class="tussenkop" id="onb-standaard-kop">Standaardinstellingen</h2><div class="onb-rij">' +
      H.orgVeld('onb-org', 'onb-organisaties', 'Organisatie of groep organisaties', org,
        '<p class="veld__hint">Een eigen naam voor een groep mag ook.</p>') +
      '<div class="veld"><label class="veld__label" for="onb-team">Naam van het team</label>' +
      `<input class="invoer" type="text" id="onb-team" autocomplete="off" value="${esc(team)}"></div>` +
      `<div class="veld"><p class="veld__label">Datum</p><p id="onb-datum">${esc(datumVan(v))}</p></div></div></section>`;
  }

  CS.schermen.push({
    id: 'onboarding', volgorde: 0.6, titel: 'Onboarding van uw organisatie', kort: 'Onboarding',
    inVoortgang: false, geenVolgende: true, inhoudBreed: true,
    render(state) {
      const org = H.orgVan(ui, state);
      return `${standaardHtml(org)}<div id="onb-root">${bouw(org)}</div>`;
    },
    koppel(el) {
      function teken() {
        const wortel = el.querySelector('#onb-root');
        if (!wortel) return;
        wortel.innerHTML = bouw(ui.org || '');
        const datum = el.querySelector('#onb-datum');
        if (datum) datum.textContent = datumVan(vastVan(ui.org || ''));
        if (ui.focus) {
          try { el.querySelector(ui.focus)?.focus(); } catch { /* geen focus */ }
          ui.focus = '';
        }
      }
      function lever() {
        const org = (ui.org || '').trim(), fouten = [];
        if (!org) fouten.push('Vul uw organisatie in.');
        if (!ui.naam.trim()) fouten.push('Vul uw naam in.');
        if (!ui.rol) fouten.push('Kies uw rol.');
        const ronde = rondeVan(org);
        const { lijst } = teBeoordelen(org, ronde);
        const mis = lijst.filter((i) => ui.antw[i.id] == null || ui.antw[i.id] === '').length;
        if (mis) fouten.push(`Kies een waarde bij ${H.meervoud(mis, 'onderdeel', 'onderdelen')}.`);
        ui.fouten = fouten;
        if (fouten.length) {
          const vak = el.querySelector('#onb-fouten');
          if (vak) vak.innerHTML = foutenHtml();
          return;
        }
        const antwoorden = Object.fromEntries(lijst.map((i) => [i.id, ui.antw[i.id]]));
        CS.consensus.leverIn(org, { naam: ui.naam, rol: ui.rol, ronde, antwoorden });
        ui.ingeleverd = true;
        ui.focus = '#onb-klaar';
        teken();
      }
      function laadBestanden(bestanden) {
        if (!bestanden.length) return;
        let totaal = 0, fout = 0, laatsteOrg = '';
        Promise.all(bestanden.map((bestand) => H.leesBestand(bestand).then((tekst) => {
          const r = CS.consensus.importeer(tekst);
          if (r.ok) { totaal += r.toegevoegd; laatsteOrg = r.organisatie; } else fout++;
        }, () => { fout++; }))).then(() => {
          if (laatsteOrg && !(ui.org || '').trim()) ui.org = laatsteOrg;
          ui.bericht = `${totaal} beoordelingen toegevoegd.` + (fout ? ` ${fout} bestand(en) waren geen geldige beoordeling.` : '');
          ui.focus = '#onb-import';
          teken();
        });
      }
      // Wat de knoppen doen; org is de ingevulde organisatie zonder spaties eromheen.
      const slug = (s) => H.slug(s, 'organisatie');
      const acties = {
        inleveren: lever,
        'volgende-beoordelaar'() {
          Object.assign(ui, { naam: '', rol: '', antw: {}, ingeleverd: false, fouten: [], focus: '#onb-naam' });
          teken();
        },
        'download-mijn'(org) {
          H.downloadJson(`beoordeling-${slug(org)}-${slug(ui.naam)}.json`, CS.consensus.exporteer(org, { naam: ui.naam }));
        },
        beheer() { ui.beheer = true; teken(); },
        ronde2(org) {
          CS.consensus.volgendeRonde(org);
          Object.assign(ui, { antw: {}, ingeleverd: false, bericht: '', focus: '#onb-naam' });
          teken();
        },
        vaststellen(org) {
          CS.consensus.stelVast(org, ui.naam, ui.team);
          teken();
          el.querySelector('#onb-deel3')?.scrollIntoView?.({ block: 'nearest' });
        },
        'download-vast'(org) { H.downloadJson(`indeling-${slug(org)}.json`, CS.consensus.exporteerVastgesteld(org)); }
      };

      el.addEventListener('input', (e) => {
        if (e.target.id === 'onb-team') ui.team = e.target.value;
        if (e.target.id === 'onb-naam') ui.naam = e.target.value;
      });
      el.addEventListener('change', (e) => {
        const t = e.target;
        if (t.id === 'onb-org') {
          Object.assign(ui, { org: t.value, ingeleverd: false, fouten: [], bericht: '', focus: '#onb-org' });
          teken();
        } else if (t.id === 'onb-rol') ui.rol = t.value;
        else if (t.id === 'onb-naam') ui.naam = t.value;
        else if (t.id === 'onb-bestanden') laadBestanden(Array.from(t.files || []));
        else if (t.getAttribute('data-onb')) {
          const id = t.getAttribute('data-onb'), w = t.value;
          const getal = /^[BI]:/.test(id);
          ui.antw[id] = w === '' ? null : getal ? Number(w) : w;
        }
      });
      el.addEventListener('click', (e) => {
        const b = e.target.closest?.('button[data-onb-actie]');
        if (b) acties[b.getAttribute('data-onb-actie')]?.((ui.org || '').trim());
      });
    },
    valideer: () => []
  });

  if (typeof document === 'undefined') return;
  document.addEventListener('click', (e) => {
    if (!e.target.closest?.('.onboarding-link')) return;
    e.preventDefault();
    Object.assign(ui, { org: null, ingeleverd: false, beheer: false, fouten: [], bericht: '', antw: {} });
    if (CS.app) CS.app.gaNaar('onboarding');
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
