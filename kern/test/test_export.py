"""Het Word-bestand van de kern opent met python-docx. Draaien: pytest kern/test/test_export.py"""
import pathlib
import subprocess

import docx

KERN = pathlib.Path(__file__).resolve().parents[1]

MAAK = """
import fs from 'node:fs';
import { maakDocument } from './document.js';
import { BUNDEL } from './gegevens/bundel.js';
import { exporteer } from './export/index.js';
import { dossiers } from './test/document-hulp.js';
const doc = maakDocument(BUNDEL, (await dossiers())['zaak, concept']);
fs.writeFileSync(process.argv[1], exporteer(doc, 'docx').inhoud);
console.log(doc.tellingen.gekozen);
"""


def test_word_opent_en_telt_gelijk(tmp_path):
    pad = tmp_path / 'proef.docx'
    gekozen = int(subprocess.run(['node', '--input-type=module', '-e', MAAK, str(pad)],
                                 cwd=KERN, check=True, capture_output=True, text=True).stdout)
    document = docx.Document(str(pad))
    assert sum(p.style.name == 'Artikel' for p in document.paragraphs) == gekozen
    assert document.sections[0].header.paragraphs[0].text == 'CONCEPT'
    geel = [r.text for p in document.paragraphs for r in p.runs
            if r.font.highlight_color == docx.enum.text.WD_COLOR_INDEX.YELLOW]
    assert geel and all(t.startswith('[INVULLEN') for t in geel)
    assert document.tables and all(len(rij.cells) == len(t.columns) for t in document.tables for rij in t.rows)
