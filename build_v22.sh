#!/bin/bash
# Reconstrói a v22 a partir da v21 aplicando os patches em ordem (reproduzível).
set -e
ROOT="${SIMBA_ROOT:-$(cd "$(dirname "$0")" && pwd)}"
cd "$ROOT"
TMP="$(mktemp -d)"
if [ -f simba_colosso_v22.html ] && [ "$FORCE" != "1" ]; then echo "simba_colosso_v22.html já existe (versão entregue). Use FORCE=1 para reconstruir."; exit 1; fi
cp simba_colosso_v21.html simba_colosso_v22.html
python3 ai_patch.py && python3 econ_patch.py && python3 goals_patch.py && python3 boss_patch.py
for p in ui_patch.py; do [ -f $p ] && python3 $p; done
python3 - "$TMP/all.js" <<'PY'
import re, sys
s=open('simba_colosso_v22.html').read()
open(sys.argv[1],'w').write('\n;\n'.join(re.findall(r'<script(?: id="[^"]*")?>(.*?)</script>',s,re.S)))
PY
node --check "$TMP/all.js" && echo BUILD_OK
