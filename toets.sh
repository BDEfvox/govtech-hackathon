#!/bin/sh
# Draait alle tests van de repository en geeft per onderdeel één regel.
#   ./toets.sh              alle tests (ongeveer een halve minuut)
#   ./toets.sh --demo-doorklik  daarna ook de doorkliktest van de demo-site (sites/demo/dist) in headless Chrome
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

stap "systeem" sh -c 'cd systeem && uit=$(node --test 2>&1) && { echo "$uit" | grep -E "^(ℹ|#) (tests|pass|fail)" | tr "\n" " "; echo; } || { echo "$uit" | grep -v "^✔"; exit 1; }'
# sites/demo/ staat los van de rest. Op een kopie getest: een van de tests herschrijft een voorbeeldbestand in tests/uitvoer/.
[ -d sites/demo ] && stap "demo" sh -c 't=$(mktemp -d) && mkdir -p "$t/sites" && cp -R sites/demo "$t/sites/demo" && { [ ! -f database/huisstijlen.json ] || { mkdir -p "$t/database" && cp database/huisstijlen.json "$t/database/"; }; } && cd "$t/sites/demo" && n=0 && for f in tests/test_*.js; do uit=$(node "$f" 2>&1) || { echo "$f"; echo "$uit"; exit 1; }; n=$((n+1)); done && rm -rf "$t" && echo "$n testbestanden geslaagd"'
stap "python" "$PY" -m pytest -q -p no:cacheprovider contracten database seal-formule gezamenlijk wetwacht levensvatbaarheid
# De kern: de eigen tests (Node), de bouwstap van de gegevensbundel (Python) en of bundel en dist/kern.js bij zijn.
stap "kern" sh -c 'uit=$(PYTHON="$0" node --test kern/test/ 2>&1) && { echo "$uit" | grep -E "^(ℹ|#) (tests|pass|fail)" | tr "\n" " "; echo; } || { echo "$uit" | grep -v "^✔"; exit 1; }' "$PY"
stap "kern-bundel" sh -c '"$0" -m pytest -q -p no:cacheprovider kern/test/test_bundel.py kern/test/test_export.py && "$0" kern/bouw_bundel.py --controleer && node kern/bundel.mjs --controleer' "$PY"
# De scenario's (kern/test/scenarios): de kern moet elk meegeteld scenario halen, of er staat bij waarom niet.
stap "scenario's" sh -c 'uit=$(node kern/test/draai-scenarios.mjs --systeem kern --eis kern 2>&1) && echo "$uit" | tail -1 || { echo "$uit" | grep -B1 -A2 "GEFAALD\|MEETLAT\|--eis"; exit 1; }'
for vlag in "$@"; do
  case "$vlag" in
    # De demo-site: alle voorbeelden tot het resultaatscherm, desktop en mobiel, zonder live verkeer.
    --demo-doorklik) stap "demo-doorklik" sh -c 'uit=$(node tools/doorklik-demo.mjs 2>&1); code=$?; if [ $code -eq 0 ]; then echo "$uit" | tail -1; else echo "$uit"; fi; exit $code' ;;
  esac
done
exit $fout
