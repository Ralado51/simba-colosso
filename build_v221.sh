#!/bin/bash
# Gera a V22.1 a partir da V22 (que NÃO é alterada). Caminhos relativos ao local deste script.
# Variáveis: SIMBA_ROOT (raiz), BASE (padrão simba_colosso_v22.html), OUT (padrão simba_colosso_v221.html)
set -e
ROOT="${SIMBA_ROOT:-$(cd "$(dirname "$0")" && pwd)}"
BASE="${BASE:-simba_colosso_v22.html}"; OUT="${OUT:-simba_colosso_v221.html}"
cd "$ROOT"
[ -f "$BASE" ] || { echo "base não encontrada: $BASE"; exit 1; }
python3 v221_patch.py "$BASE" "$OUT"
TMP="$(mktemp -d)"
python3 - "$OUT" "$TMP/all.js" <<'PY'
import re, sys
s = open(sys.argv[1], encoding='utf-8').read()
open(sys.argv[2], 'w', encoding='utf-8').write('\n;\n'.join(re.findall(r'<script(?: id="[^"]*")?>(.*?)</script>', s, re.S)))
PY
node --check "$TMP/all.js" && echo BUILD_OK
