// Het Kantoor: de wachtrij, het besluit, de laag over de bibliotheek, en besluiten terug in het dossier.
//
// Naast goedkeuren, aanpassen en afwijzen kan een jurist een zaak terugsturen met een vraag
// (uitkomst 'terug-met-vraag'). De zaak blijft dan open en zonder besluit; de vraag staat in
// `zaak.vragen`. `verwerkBesluiten` zet haar in `dossier.kantoorvragen` (houdt de poort dicht) en de
// indiener antwoordt met `stuurNaarKantoor(kantoor, {dossier, door, antwoorden: [{zaakId, antwoord}]})`.
// Concept, opgesteld met hulp van AI; geen juridisch advies.

import { KernFout } from './fout.js';
import { tekstVan, eigen, kopie, controleerDoor, controleerReden, nietDefinitief, log } from './poort.js';
import { herbereken, canoniek, controleerNieuweEis } from './dossier.js';

const leegKantoor = () => ({ vorm: 1, zaken: [], bibliotheek: {} });
const openVraag = (zaak) => (zaak.status === 'open' ? (zaak.vragen || []).find((v) => !v.antwoord) : undefined);

function nieuweZaak(kantoor, soort, herkomst, voorstel) {
  const zaak = { id: 'z' + (kantoor.zaken.length + 1), soort, herkomst, voorstel, status: 'open', besluit: null, gevolg: null };
  kantoor.zaken.push(zaak);
  return zaak;
}
const voorstelVan = (delen) => ({ eisIds: [], eis: null, van: null, naar: null, ...delen });

// Wat de jurist nodig heeft om de zaak te lezen zonder het dossier te openen: voor welke tender, op welk niveau,
// en de tekst waar het over gaat zoals zij nu luidt, met de versie van de bibliotheek.
function contextVan(bundel, dossier, eisIds, bibliotheek) {
  const soort = dossier?.invoer.tendersoort ?? null;
  const tekstVanEis = (id) => {
    const inDossier = dossier?.eisen.find((e) => e.id === id), inBundel = bundel.eisen.find((e) => e.id === id), vastgesteld = bibliotheek?.[id]?.eis;
    const e = inDossier || vastgesteld || inBundel;
    return e ? { id, titel: e.titel, tekst: [...e.tekst] } : null;
  };
  return { tendersoort: soort, tendersoortNaam: soort ? bundel.soorten[soort]?.naam || '' : '', aankoop: dossier?.invoer.naam ?? '',
    organisatie: dossier?.invoer.organisatie ?? '', niveau: dossier?.niveau.geldend ?? null, tekstversie: dossier?.bundel ?? bundel.versie,
    eisen: eisIds.map(tekstVanEis).filter(Boolean) };
}

// ------------------------------------------------------------------------------------- insturen

// Eén zaak per geraakte eis: een jurist stelt per eis een nieuwe tekst vast.
function stuurSignalen(bundel, kantoor, signalen, wanneer) {
  if (!tekstVan(wanneer)) throw new KernFout('door-ongeldig', 'Geef het tijdstip mee (zending.wanneer).');
  const uit = kantoor ? kopie(kantoor) : leegKantoor();
  const bekend = new Set(bundel.eisen.map((e) => e.id).concat(Object.keys(uit.bibliotheek)));
  let nieuw = 0;
  signalen.forEach((s) => {
    if (!s || !['id', 'titel', 'vindplaats', 'datum', 'samenvatting'].every((k) => tekstVan(s[k])) || !Array.isArray(s.eisIds)) {
      throw new KernFout('zending-ongeldig', 'Een signaal heeft id, titel, vindplaats, datum, samenvatting en eisIds nodig.');
    }
    const onbekend = s.eisIds.find((id) => !bekend.has(id));
    if (onbekend !== undefined) throw new KernFout('eis-onbekend', 'Signaal ' + s.id + ' noemt een eis die niet bestaat: ' + onbekend);
    const perEis = s.eisIds.length ? [...new Set(s.eisIds)].map((id) => [id]) : [[]];
    perEis.forEach((eisIds) => {
      if (uit.zaken.some((z) => z.herkomst.signaalId === s.id && canoniek(z.voorstel.eisIds) === canoniek(eisIds))) return;
      const zaak = nieuweZaak(uit, 'eis-wijzigen', { van: 'wetwacht', dossierId: null, wijzigingId: null, signaalId: s.id, wie: 'Wetwacht', wanneer,
        signaal: { id: s.id, titel: s.titel, vindplaats: s.vindplaats, datum: s.datum, samenvatting: s.samenvatting } },
      voorstelVan({ eisIds, redenSoort: 'nieuwe-wet', reden: s.titel + ' (' + s.vindplaats + ', ' + s.datum + '): ' + s.samenvatting }));
      zaak.context = contextVan(bundel, null, eisIds, uit.bibliotheek);
      nieuw++;
    });
  });
  return { kantoor: nieuw || !kantoor ? uit : kantoor, dossier: null };
}

// Welke zaak hoort bij een wijziging? null als zij niet naar het Kantoor hoeft.
// Een eis die alleen voor deze tender is weggehaald, valt direct af en gaat ter kennisname naar het
// Kantoor (docs/workflow/README.md stap 7 en 8): het Kantoor ziet het patroon en kan de eis voor
// iedereen laten vervallen. Zo'n zaak houdt de poort niet dicht.
function zaakVoor(dossier, w) {
  const basis = { redenSoort: w.redenSoort, reden: w.reden };
  if (w.soort === 'weghalen' && w.status === 'geldt' && w.redenSoort === 'tenderspecifiek') {
    return { soort: 'ter-kennisname', voorstel: voorstelVan({ ...basis, eisIds: [w.eisId] }) };
  }
  const moet = w.status === 'wacht-op-kantoor' || (w.soort === 'weghalen' && w.status === 'geldt' && w.redenSoort === 'fout-in-systeem');
  if (!moet) return null;
  if (w.soort === 'toevoegen') return { soort: 'eis-toevoegen', voorstel: voorstelVan({ ...basis, eis: kopie(w.eis) }) };
  if (w.soort === 'weghalen') return { soort: 'eis-weghalen', voorstel: voorstelVan({ ...basis, eisIds: [w.eisId] }) };
  return { soort: 'niveau-verlagen', voorstel: voorstelVan({ ...basis, van: dossier.niveau.eis, naar: w.naar }) };
}

export function stuurNaarKantoor(bundel, reken, kantoor, zending) {
  const z = zending || {};
  if (Array.isArray(z.signalen)) return stuurSignalen(bundel, kantoor, z.signalen, z.wanneer);
  if (!z.dossier) throw new KernFout('zending-ongeldig', 'Geef een dossier of een lijst signalen mee.');
  nietDefinitief(z.dossier);
  const wie = controleerDoor(z.door), k = kantoor ? kopie(kantoor) : leegKantoor(), d = kopie(z.dossier);
  const antwoorden = z.antwoorden || [];
  let nieuw = 0, gekoppeld = 0, ingetrokken = 0;

  // Een zaak over een wijziging die de indiener heeft ingetrokken, sluit: het Kantoor hoeft er niet meer naar te kijken.
  k.zaken.filter((x) => x.status === 'open' && x.herkomst.dossierId === d.id && x.herkomst.wijzigingId).forEach((x) => {
    const w = d.wijzigingen.find((y) => y.id === x.herkomst.wijzigingId);
    if (!w || w.status !== 'ingetrokken') return;
    x.status = 'ingetrokken';
    ingetrokken++;
  });

  antwoorden.forEach((a) => {
    const zaak = k.zaken.find((x) => x.id === a.zaakId && x.herkomst.dossierId === d.id);
    if (!zaak) throw new KernFout('zaak-onbekend', 'Dit dossier heeft geen zaak ' + a.zaakId + '.');
    const vraag = openVraag(zaak);
    if (!vraag) throw new KernFout('geen-open-vraag', 'Bij zaak ' + zaak.id + ' staat geen vraag open.');
    if (wie.rol === 'kantoor') throw new KernFout('rol-ongeldig', 'De indiener beantwoordt de vraag, niet het Kantoor.');
    vraag.antwoord = { tekst: controleerReden(a.antwoord), door: wie };
    d.kantoorvragen = (d.kantoorvragen || []).filter((v) => v.zaakId !== zaak.id);
    log(d, wie.rol, wie.wie, wie.wanneer, 'naar-kantoor', 'Vraag van het Kantoor bij zaak ' + zaak.id + ' beantwoord.', vraag.antwoord.tekst);
  });

  const herkomst = (wijzigingId) => ({ van: 'dossier', dossierId: d.id, wijzigingId, signaalId: null, wie: wie.wie, wanneer: wie.wanneer });
  d.wijzigingen.filter((w) => !w.zaakId).forEach((w) => {
    const nodig = zaakVoor(d, w);
    if (!nodig) return;
    // Is het dossier van vóór een eerdere zending opnieuw aangeboden, dan hoort de wijziging bij de zaak die er al is.
    const zelfde = (v) => canoniek([v.eisIds, v.eis, v.naar, v.reden]);
    let zaak = k.zaken.find((x) => x.herkomst.dossierId === d.id && x.herkomst.wijzigingId === w.id && x.soort === nodig.soort && zelfde(x.voorstel) === zelfde(nodig.voorstel));
    if (zaak) gekoppeld++;
    else { zaak = nieuweZaak(k, nodig.soort, herkomst(w.id), nodig.voorstel); zaak.context = contextVan(bundel, d, nodig.voorstel.eisIds, k.bibliotheek); nieuw++; }
    w.zaakId = zaak.id;
  });

  // Eén zaak voor de gekozen eisen die het Kantoor nog niet beoordeelde. Ligt een eis al in een open
  // zaak, dan sluit dit dossier daarbij aan; is er al een oordeel, dan haalt verwerkBesluiten dat op.
  const inZaak = new Map();
  k.zaken.filter((x) => x.soort === 'rechtmatigheid' && x.status === 'open').forEach((x) => x.voorstel.eisIds.forEach((id) => inZaak.set(id, x.id)));
  const teBeoordelen = d.eisen.filter((e) => e.status === 'gekozen' && e.herkomst === 'bibliotheek' && e.rechtmatigheid.status === 'niet-beoordeeld' && !eigen(k.bibliotheek, e.id));
  const zonderZaak = teBeoordelen.filter((e) => !inZaak.has(e.id)).map((e) => e.id);
  if (zonderZaak.length) {
    const zaak = nieuweZaak(k, 'rechtmatigheid', herkomst(null), voorstelVan({ eisIds: zonderZaak, redenSoort: 'tenderspecifiek',
      reden: 'Verzoek om ' + (zonderZaak.length === 1 ? '1 eis' : zonderZaak.length + ' eisen') + ' uit de bibliotheek te toetsen; het Kantoor beoordeelde ' + (zonderZaak.length === 1 ? 'haar' : 'ze') + ' niet eerder.' }));
    zaak.context = contextVan(bundel, d, [], k.bibliotheek);   // de teksten staan in de bibliotheek; hier alleen de tender
    zonderZaak.forEach((id) => inZaak.set(id, zaak.id));
    nieuw++;
  }
  teBeoordelen.forEach((e) => {
    e.rechtmatigheid = { status: 'bij-kantoor', zaakId: inZaak.get(e.id), sinds: null, toelichting: 'Deze eis ligt ter beoordeling bij het Kantoor.' };
  });

  if (!nieuw && !gekoppeld && !teBeoordelen.length && !antwoorden.length && !ingetrokken) return { kantoor: kantoor || k, dossier: z.dossier };
  if (nieuw || gekoppeld || teBeoordelen.length) {
    log(d, wie.rol, wie.wie, wie.wanneer, 'naar-kantoor', nieuw + ' nieuwe zaak of zaken naar het Kantoor gestuurd; ' + teBeoordelen.length + ' eisen liggen ter beoordeling.');
  }
  if (ingetrokken) log(d, wie.rol, wie.wie, wie.wanneer, 'naar-kantoor', ingetrokken + ' zaak of zaken bij het Kantoor gesloten: de wijziging is ingetrokken.');
  return { kantoor: k, dossier: herbereken(bundel, reken, d) };
}

// ------------------------------------------------------------------------------------- besluiten

const UITKOMSTEN = ['goedgekeurd', 'afgewezen', 'aangepast', 'terug-met-vraag'];

// Een uitkomst die niets zou doen, wordt geweigerd in plaats van stil aangenomen.
function controleerUitkomst(zaak, uitkomst) {
  if (!UITKOMSTEN.includes(uitkomst)) throw new KernFout('besluit-ongeldig', 'Het besluit moet een van deze zijn: ' + UITKOMSTEN.join(', ') + '.');
  if (zaak.soort === 'ter-kennisname' && uitkomst !== 'goedgekeurd') {
    throw new KernFout('besluit-ongeldig', 'Deze eis is alleen voor één tender weggehaald en ligt hier ter kennisname. Neem er kennis van (goedgekeurd); met bereik "bibliotheek" vervalt de eis voor iedereen.');
  }
  if (uitkomst === 'terug-met-vraag') {
    if (zaak.herkomst.van !== 'dossier') throw new KernFout('besluit-ongeldig', 'Een signaal van Wetwacht heeft geen indiener die een vraag kan beantwoorden.');
    // Bij een rechtmatigheidszaak sluiten ook andere dossiers aan; één indiener kan niet voor allen antwoorden.
    if (zaak.soort === 'rechtmatigheid') throw new KernFout('besluit-ongeldig', 'Een vraag kan alleen bij een wijziging uit één dossier, niet bij een rechtmatigheidszaak.');
    if (openVraag(zaak)) throw new KernFout('vraag-staat-open', 'Bij deze zaak staat al een vraag open.');
  }
  const kanAanpassen = zaak.soort === 'eis-toevoegen' || zaak.soort === 'eis-wijzigen' || (zaak.soort === 'rechtmatigheid' && zaak.voorstel.eisIds.length === 1);
  if (uitkomst === 'aangepast' && !kanAanpassen) throw new KernFout('besluit-ongeldig', 'Bij deze zaak is er geen ene eistekst om aan te passen.');
  if (uitkomst === 'goedgekeurd' && zaak.soort === 'eis-wijzigen') {
    throw new KernFout('tekst-verplicht', 'Stel de nieuwe tekst vast (aangepast) of wijs het signaal af; goedkeuren zonder tekst verandert niets.');
  }
}

// De verandering in de bibliotheeklaag. Werkt `k.bibliotheek` bij en geeft de acties terug.
function werkBibliotheekBij(k, zaak) {
  const { uitkomst, eis, bereik, door } = zaak.besluit, akkoord = uitkomst !== 'afgewezen', acties = [];
  const zet = (eisId, status, tekst, actie) => {
    k.bibliotheek[eisId] = { status, zaakId: zaak.id, sinds: door.wanneer, eis: tekst || null };
    acties.push({ eisId, actie });
  };
  const ids = zaak.voorstel.eisIds;
  if (zaak.soort === 'rechtmatigheid') {
    if (uitkomst === 'aangepast') zet(ids[0], 'rechtmatig', eis, 'tekst-wijzigen');
    // Een verzamelbesluit overschrijft geen eis waarover intussen al apart is besloten (bijvoorbeeld een nieuwe tekst).
    else ids.filter((id) => !eigen(k.bibliotheek, id)).forEach((id) => zet(id, akkoord ? 'rechtmatig' : 'afgewezen', null, akkoord ? 'rechtmatig' : 'onrechtmatig'));
  } else if (!akkoord || bereik !== 'bibliotheek') {
    return acties;
  } else if (zaak.soort === 'eis-toevoegen') {
    zet('kantoor-' + zaak.id, 'rechtmatig', eis || zaak.voorstel.eis, 'toevoegen');
  } else if (zaak.soort === 'eis-weghalen' || zaak.soort === 'ter-kennisname') {
    ids.forEach((id) => zet(id, 'vervallen', null, 'vervallen'));
  } else if (zaak.soort === 'eis-wijzigen') {
    if (ids.length) zet(ids[0], 'rechtmatig', eis, 'tekst-wijzigen');
    else zet('kantoor-' + zaak.id, 'rechtmatig', eis, 'toevoegen');   // een nieuwe wet die een nieuwe eis vraagt
  }
  return acties;
}

export function besluitKantoor(kantoor, zaakId, besluit) {
  if (!kantoor) throw new KernFout('zaak-onbekend', 'Er is geen Kantoor met zaken.');
  const k = kopie(kantoor), zaak = k.zaken.find((x) => x.id === zaakId), b = besluit || {};
  if (!zaak) throw new KernFout('zaak-onbekend', 'Deze zaak bestaat niet: ' + zaakId);
  if (zaak.status === 'besloten') throw new KernFout('al-besloten', 'Over deze zaak is al besloten.');
  if (zaak.status === 'ingetrokken') throw new KernFout('zaak-ingetrokken', 'De indiener heeft deze wijziging ingetrokken; er valt niets meer te besluiten.');
  const wie = controleerDoor(b.door);
  if (wie.rol !== 'kantoor') throw new KernFout('rol-ongeldig', 'Alleen een jurist van het Kantoor kan besluiten.');
  controleerUitkomst(zaak, b.uitkomst);
  const reden = controleerReden(b.reden);

  if (b.uitkomst === 'terug-met-vraag') {
    zaak.vragen = (zaak.vragen || []).concat({ vraag: reden, door: wie, antwoord: null });
    return k;
  }
  const eis = b.uitkomst === 'aangepast' ? controleerNieuweEis(b.eis, 'tekst-verplicht', 'Bij "aangepast" hoort de vastgestelde tekst van de eis.') : null;
  // Een verlaging van het niveau geldt altijd alleen voor die tender; rechtmatigheid en Wetwacht altijd voor de bibliotheek.
  let bereik = b.bereik === 'bibliotheek' ? 'bibliotheek' : 'alleen-deze-tender';
  if (zaak.soort === 'niveau-verlagen') bereik = 'alleen-deze-tender';
  if (zaak.soort === 'rechtmatigheid' || zaak.soort === 'eis-wijzigen') bereik = 'bibliotheek';
  zaak.status = 'besloten';
  zaak.besluit = { uitkomst: b.uitkomst, reden, door: wie, eis, bereik };
  zaak.gevolg = { dossierId: zaak.herkomst.dossierId, bibliotheek: werkBibliotheekBij(k, zaak) };
  return k;
}

// ------------------------------------------------------------------------------------- voorbeeld-Kantoor

/**
 * Een Kantoor voor een demo of een proef: één zaak waarin een als voorbeeld gemerkte jurist de hele
 * bibliotheek rechtmatig verklaart. Geen echt besluit; de naam van de jurist en de reden zeggen dat, en
 * het Kantoor draagt `voorbeeld: true`. Zo is de beginstand een zichtbaar gegeven en geen ingebakken status.
 */
export function voorbeeldKantoor(bundel, wanneer) {
  if (!tekstVan(wanneer)) throw new KernFout('door-ongeldig', 'Geef het tijdstip mee.');
  const t = bundel.teksten.voorbeeldkantoor, k = { ...leegKantoor(), voorbeeld: true };
  const door = { wie: t.jurist, rol: 'kantoor', wanneer, functie: t.functie };
  const zaak = nieuweZaak(k, 'rechtmatigheid', { van: 'voorbeeld', dossierId: null, wijzigingId: null, signaalId: null, wie: t.indiener, wanneer },
    voorstelVan({ eisIds: bundel.eisen.map((e) => e.id), redenSoort: 'tenderspecifiek', reden: t.voorstel }));
  zaak.status = 'besloten';
  zaak.besluit = { uitkomst: 'goedgekeurd', reden: t.reden, door, eis: null, bereik: 'bibliotheek' };
  zaak.gevolg = { dossierId: null, bibliotheek: werkBibliotheekBij(k, zaak) };
  return k;
}

// ------------------------------------------------------------------------------------- terug in het dossier

export function verwerkBesluiten(bundel, reken, dossier, kantoor, wanneer) {
  if (!kantoor) return dossier;
  nietDefinitief(dossier);
  if (!tekstVan(wanneer)) throw new KernFout('door-ongeldig', 'Geef het tijdstip mee.');
  const uit = kopie(dossier), oud = dossier.bibliotheekstand, stand = kopie(kantoor.bibliotheek);
  const standNieuw = canoniek(oud) !== canoniek(stand);
  uit.bibliotheekstand = stand;
  const andereTekst = new Set(Object.keys({ ...oud, ...stand }).filter((id) => canoniek(oud[id]?.eis ?? null) !== canoniek(stand[id]?.eis ?? null)));

  let besluiten = 0;
  uit.wijzigingen.filter((w) => w.zaakId && (w.status === 'wacht-op-kantoor' || w.status === 'geldt')).forEach((w) => {
    const zaak = kantoor.zaken.find((x) => x.id === w.zaakId && x.herkomst.dossierId === uit.id && x.herkomst.wijzigingId === w.id);
    if (!zaak || zaak.status !== 'besloten') return;
    const b = zaak.besluit;
    w.status = b.uitkomst === 'afgewezen' ? 'afgewezen' : 'goedgekeurd';
    if (w.soort === 'niveau') w.van = zaak.voorstel.van;   // het akkoord geldt voor wat de jurist zag
    if (w.soort === 'toevoegen' && b.uitkomst === 'aangepast') {
      w.eis = kopie(b.eis);
      andereTekst.add('eigen-' + w.id.slice(1));
    }
    besluiten++;
    log(uit, 'kantoor', b.door.wie, wanneer, 'besluit-verwerkt', zaak.soort === 'ter-kennisname'
      ? 'Het Kantoor heeft kennisgenomen van wijziging ' + w.id + ' (zaak ' + zaak.id + ').'
      : 'Het Kantoor heeft wijziging ' + w.id + ' ' + b.uitkomst + ' (zaak ' + zaak.id + ').', b.reden);
  });

  const vragen = kantoor.zaken
    .filter((z) => z.herkomst.dossierId === uit.id && openVraag(z)
      && !uit.wijzigingen.some((w) => w.id === z.herkomst.wijzigingId && w.status === 'ingetrokken'))
    .map((z) => ({ zaakId: z.id, wijzigingId: z.herkomst.wijzigingId, vraag: openVraag(z).vraag, door: openVraag(z).door }));
  const eerder = dossier.kantoorvragen || [];
  const vragenNieuw = canoniek(vragen) !== canoniek(eerder);
  if (!standNieuw && !besluiten && !vragenNieuw) return dossier;

  vragen.filter((v) => !eerder.some((x) => canoniek(x) === canoniek(v))).forEach((v) => {
    log(uit, 'kantoor', v.door.wie, wanneer, 'vraag-van-kantoor', 'Het Kantoor stuurde zaak ' + v.zaakId + ' terug met een vraag.', v.vraag);
  });
  uit.kantoorvragen = vragen;
  if (standNieuw && !besluiten) {
    const zaken = [...new Set(Object.keys(stand).filter((id) => canoniek(stand[id]) !== canoniek(oud[id] ?? null)).map((id) => stand[id].zaakId))];
    log(uit, 'regel', '', wanneer, 'besluit-verwerkt', 'De stand van het Kantoor is overgenomen in het dossier' + (zaken.length ? ' (zaak ' + zaken.join(', ') + ').' : '.'));
  }
  // Een oordeel over een open plek hoort bij de tekst die de ambtenaar zag; bij een nieuwe tekst begint zij opnieuw.
  uit.eisen.filter((e) => andereTekst.has(e.id)).forEach((e) => { e.plekken = []; e.signalen = []; });
  return herbereken(bundel, reken, uit);
}
