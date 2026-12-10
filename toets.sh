#!/bin/sh
# Draait alle tests van de repository en geeft per onderdeel één regel.
#   ./toets.sh              alle tests (ongeveer een halve minuut)
#   ./toets.sh --doorklik   daarna ook de doorkliktest van de site in headless Chrome (ongeveer tien seconden)
# Nodig: Node 20+, en Python 3.10+ met pytest, pyyaml, python-docx en openpyxl.
# Een andere Python kiezen: PYTHON=/pad/naar/python ./toets.sh
cd "$(dirname "$0")" || exit 2
PY="${PYTHON:-python3}"
export PYTHONDONTWRITEBYTECODE=1
fout=0

stap() {
  naam="$1"; shift
  if uit=$("$@" 2>&1); then
    echo "ok    $naam: $(echo "$uit" | tail -1)"
  else
    echo "FOUT  $naam"; echo "$uit" | tail -40; fout=1
  fi
}

stap "systeem" sh -c 'cd systeem && uit=$(node --test 2>&1) && { echo "$uit" | grep -E "^ℹ (tests|pass|fail)" | tr "\n" " "; echo; } || { echo "$uit" | grep -v "^✔"; exit 1; }'
stap "site" node site/tests/alles.js
# demo/ staat los van de rest. Op een kopie getest: een van de tests herschrijft een voorbeeldbestand in tests/uitvoer/.
[ -d demo ] && stap "demo" sh -c 't=$(mktemp -d) && cp -R demo "$t/demo" && { [ ! -f site/js/eisendatabase.js ] || { mkdir -p "$t/site/js" && cp site/js/eisendatabase.js "$t/site/js/"; }; } && { [ ! -f database/huisstijlen.json ] || { mkdir -p "$t/database" && cp database/huisstijlen.json "$t/database/"; }; } && cd "$t/demo" && n=0 && for f in tests/test_*.js; do uit=$(node "$f" 2>&1) || { echo "$f"; echo "$uit"; exit 1; }; n=$((n+1)); done && rm -rf "$t" && echo "$n testbestanden geslaagd"'
stap "python" "$PY" -m pytest -q -p no:cacheprovider contracten database seal-formule gezamenlijk wetwacht levensvatbaarheid
[ "$1" = "--doorklik" ] && stap "doorklik" sh -c 'cd systeem && node scripts/doorklik-site.mjs | tail -3'
exit $fout
