# Aanbestedingen (voorbeelden)

In deze map staan openbare aanbestedingsstukken van TenderNed, als voorbeeld. Ze zijn opgehaald op 9 december 2026. De samenvattingen in de README's zijn van het team en niet getoetst door een jurist. De stukken zelf zijn van de aanbestedende diensten.

| Map | Inhoud |
|---|---|
| [aanbesteding-hent/](aanbesteding-hent/README.md) | Gemeente Amsterdam, Dienst HenT (hosting en technisch applicatiebeheer): publicaties, en de gunning Public Cloud |
| [aanbesteding-hilversum-esb/](aanbesteding-hilversum-esb/README.md) | Gemeente Hilversum, Enterprise Service Bus: leidraad, bijlagen, nota's van inlichtingen en aankondigingen |

## Gebruik in de repository

- [docs/challenge-brief.md](../docs/challenge-brief.md) gebruikt Hilversum als voorbeeld.
- [systeem/scripts/bouw-bronnen.mjs](../systeem/scripts/bouw-bronnen.mjs) leest de leidraad van Hilversum als bron (`hilversum-esb-leidraad`, zie [systeem/bronnen/bronnen.json](../systeem/bronnen/bronnen.json)).
- De casussen [systeem/casussen/hilversum-esb.json](../systeem/casussen/hilversum-esb.json) en [systeem/casussen/amsterdam-hent.json](../systeem/casussen/amsterdam-hent.json) zijn op deze aanbestedingen gebaseerd; een deel van de waarden (bij HenT ook SEAL-3) koos het team zelf, zie het veld `toelichting`.
