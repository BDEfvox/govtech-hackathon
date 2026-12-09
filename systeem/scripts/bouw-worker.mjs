// Prepares the Cloudflare Worker deploy: copies site/ to dist-site/ (with the test UI at /systeem/)
// and bundles the demo cases into data/casussen.json (the Worker cannot read directories).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SYSTEEM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = path.resolve(SYSTEEM, '..');
const DOEL = path.join(SYSTEEM, 'dist-site');

fs.rmSync(DOEL, { recursive: true, force: true });
fs.cpSync(path.join(REPO, 'site'), DOEL, {
  recursive: true,
  filter: (bron) => !bron.includes(`${path.sep}tests`) && !bron.endsWith('.py'),
});
fs.cpSync(path.join(SYSTEEM, 'ui'), path.join(DOEL, 'systeem'), { recursive: true });

const map = path.join(SYSTEEM, 'casussen');
const casussen = fs.readdirSync(map).filter((n) => n.endsWith('.json')).sort().map((n) => ({
  id: n.replace(/\.json$/, ''),
  ...JSON.parse(fs.readFileSync(path.join(map, n), 'utf8')),
}));
fs.writeFileSync(path.join(SYSTEEM, 'data', 'casussen.json'), JSON.stringify(casussen, null, 1));
console.log(`dist-site klaar (${fs.readdirSync(DOEL).length} items), ${casussen.length} casussen gebundeld.`);
