#!/bin/sh
# Usage : ./bump.sh v24  -> met le même numéro dans index.html, sw.js et version.json
set -e; V="$1"; N="${V#v}"
sed -i "s/const VERSION=\"v[0-9]*\"/const VERSION=\"$V\"/" index.html
sed -i "s/ddf-v[0-9]*/ddf-v$N/" sw.js
echo "{\"v\":\"$V\"}" > version.json
