// De enige plek in systeem/ die de kern importeert. Na de integratie van de kern blijft alleen deze regel over:
//   export * from '../../kern/index.js';
// Tot dan rust de voorlopige kern op de scripts uit site/js (dezelfde lijst en volgorde als kern/oude-scripts.js).
// Ze worden als gewone import geladen, zodat dit bestand in Node én in de Worker werkt (geen `node:`).
import '../../site/js/hulp.js';
import '../../site/js/tendersoorten.js';
import '../../site/js/selectieregels.js';
import '../../site/js/selectie.js';
import '../../site/js/herkenning.js';
import '../../site/js/matrix-regels.js';
import '../../site/js/matrix.js';

export * from '../../kern/voorlopig.js';
