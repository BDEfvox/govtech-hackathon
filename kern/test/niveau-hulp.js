// Gedeeld door de tests van naslag, niveau en eisen: de bundel, de oude site (om naast te leggen) en twee hulpjes.
import { BUNDEL } from '../gegevens/bundel.js';
import { CS } from './oude-site.js';

export { BUNDEL, CS };

// Alle gegevenssoorten met 'nee', behalve de opgegeven antwoorden.
export const gegevens = (antwoorden = {}) => ({ ...Object.fromEntries(BUNDEL.gegevenssoorten.map((g) => [g.id, 'nee'])), ...antwoorden });

// Staat de tendersoort in correcties.yaml? Alleen dan mag zij anders uitkomen dan in de oude site.
export const gecorrigeerd = (id) => BUNDEL.correcties.some((c) => c.pad.startsWith('soorten.' + id + '.'));
