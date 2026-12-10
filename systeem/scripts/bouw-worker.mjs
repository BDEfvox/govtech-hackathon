#!/usr/bin/env node
// Zet de statische bestanden van de Worker klaar in dist-site/, met dezelfde paden als de lokale server: de schermen
// (zonder tests, schermfoto's en documentatie), de kern en de lettertypen.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SYSTEEM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = path.resolve(SYSTEEM, '..');
const DOEL = path.join(SYSTEEM, 'dist-site');
const NIET = /(\.md|\.mjs|\.test\.[a-z]+|maat\.json)$|^(schermfotos|niet-gekozen)$/;

fs.rmSync(DOEL, { recursive: true, force: true });
for (const map of ['schermen', 'kern/dist', 'site/lettertypen']) {
  fs.cpSync(path.join(REPO, map), path.join(DOEL, map), { recursive: true, filter: (bron) => !NIET.test(path.basename(bron)) });
}
fs.writeFileSync(path.join(DOEL, 'index.html'), '<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=schermen/index.html">\n');
console.log('dist-site/ klaar');
