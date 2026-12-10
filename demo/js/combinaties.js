(function (root) {
  var CS = root.CS = root.CS || {};

  // Voorlopige regels. Elk onderdeel van "soorten" is een lijst met catalogus-id's (een ervan volstaat).
  // De definitieve lijst komt van het zakelijke team in hetzelfde formaat.
  var contact = ['a-identiteit-email', 'a-identiteit-telefoon', 'a-identiteit-mobiel'];
  var bsn = ['a-identiteit-bsn', 'g-burgerzaken-bsn', 'r-bzk-identiteit-brp-bsn'];
  var geboorte = ['a-identiteit-geboortedatum', 'g-burgerzaken-geboortedatum'];
  var naam = ['a-identiteit-naam', 'a-identiteit-achternaam'];
  var adres = ['a-identiteit-adres', 'g-burgerzaken-adres'];
  var idDoc = ['g-overig-gemeentelijk-identiteitsbewijs-kopie', 'a-identiteit-rijbewijs', 'g-burgerzaken-rijbewijs'];
  var foto = ['a-identiteit-pasfoto', 'g-burgerzaken-reisdoc-pasfoto'];
  var inlog = ['a-ict-gebruikersnaam', 'a-ict-gebruikersaccount'];

  function m(grondslag, feiten, afweging, conclusie) {
    return { grondslag: grondslag, feiten: feiten, afweging: afweging, conclusie: conclusie };
  }

  CS.combinaties = [
    {
      id: 'c-bsn-geboorte-contact', naam: 'BSN, geboortedatum en contactgegeven',
      soorten: [bsn, geboorte, contact], minNiveau: 'seal3',
      motivering: m('Dreigingsbeeld identiteitsfraude (voorlopig, nog niet vastgesteld).',
        'Deze gegevens samen zijn genoeg om zich als de betrokkene voor te doen.',
        'Een kwaadwillende kan met BSN, geboortedatum en contactgegeven een account overnemen, een abonnement of krediet afsluiten of een wijziging aanvragen. Los van elkaar is dit veel minder bruikbaar.',
        'Deze gegevens blijven samen in het hoogste compartiment, onder Europese zeggenschap.'),
      bron: 'Voorlopige regel, nog te bevestigen door het zakelijke team.', status: 'voorlopig'
    },
    {
      id: 'c-naam-adres-geboorte', naam: 'Naam, adres en geboortedatum',
      soorten: [naam, adres, geboorte], minNiveau: 'seal3',
      motivering: m('Dreigingsbeeld identiteitsfraude en gerichte oplichting (voorlopig, nog niet vastgesteld).',
        'Naam, woonadres en geboortedatum van een persoon staan samen in deze aanlevering.',
        'Een kwaadwillende kan hiermee een geloofwaardige aanvraag doen of iemand gericht benaderen als bekende organisatie.',
        'Deze gegevens blijven samen in het hoogste compartiment.'),
      bron: 'Voorlopige regel, nog te bevestigen door het zakelijke team.', status: 'voorlopig'
    },
    {
      id: 'c-identiteitsdocument-pasfoto', naam: 'Identiteitsdocument en pasfoto',
      soorten: [idDoc, foto], minNiveau: 'seal3',
      motivering: m('Dreigingsbeeld identiteitsfraude (voorlopig, nog niet vastgesteld).',
        'Een identiteitsdocument en een pasfoto van dezelfde personen staan samen in deze aanlevering.',
        'Een kwaadwillende kan hiermee een valse of nagemaakte identificatie opbouwen, of een identiteitscontrole op afstand doorstaan.',
        'Deze gegevens blijven samen in het hoogste compartiment.'),
      bron: 'Voorlopige regel, nog te bevestigen door het zakelijke team.', status: 'voorlopig'
    },
    {
      id: 'c-bank-naam-adres', naam: 'Bankrekening, naam en adres',
      soorten: [['a-identiteit-iban'], naam, adres], minNiveau: 'seal3',
      motivering: m('Dreigingsbeeld betalingsfraude en gerichte oplichting (voorlopig, nog niet vastgesteld).',
        'Een bankrekeningnummer, de naam en het adres van dezelfde personen staan samen in deze aanlevering.',
        'Een kwaadwillende kan hiermee onterechte incasso\'s laten uitvoeren of zich als de bank of de organisatie voordoen bij een gerichte oplichting.',
        'Deze gegevens blijven samen in het hoogste compartiment.'),
      bron: 'Voorlopige regel, nog te bevestigen door het zakelijke team.', status: 'voorlopig'
    },
    {
      id: 'c-inlog-contact', naam: 'Inloggegeven en contactgegeven',
      soorten: [inlog, contact], minNiveau: 'seal3',
      motivering: m('Dreigingsbeeld accountovername (voorlopig, nog niet vastgesteld).',
        'Een inloggegeven en een contactgegeven van dezelfde personen staan samen in deze aanlevering.',
        'Een kwaadwillende kan hiermee een wachtwoordherstel aanvragen of de gebruiker gericht misleiden en zo het account overnemen.',
        'Deze gegevens blijven samen in het hoogste compartiment.'),
      bron: 'Voorlopige regel, nog te bevestigen door het zakelijke team.', status: 'voorlopig'
    }
  ];
})(typeof globalThis !== 'undefined' ? globalThis : this);
