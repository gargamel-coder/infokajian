#!/usr/bin/env bash
# Membangun ulang vendor/tilawa/tilawa-web-<versi>.min.js (fitur Setoran di halaman surat).
# Mesin: @tilawa/core (MIT, github.com/yazinsai/tilawa) + onnxruntime-web versi WASM saja (MIT).
# - "onnxruntime-web/all" dialihkan ke "onnxruntime-web/wasm" supaya tidak membawa WebGPU (Tilawa juga hanya memakai wasm).
# - Berkas .wasm onnxruntime dimuat dari jsDelivr (lihat IK_SETOR_WASM di index.html), model & referensi dari tilawa.dev/v3.
# Pemakaian: bash scripts/build-tilawa.sh [versi-tilawa] [versi-onnxruntime-web]
set -euo pipefail
TV="${1:-2.5.1}"; OV="${2:-1.30.0}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
cd "$TMP"
npm init -y >/dev/null
npm i --silent "@tilawa/core@$TV" "onnxruntime-web@$OV" esbuild
cat > entry.mjs <<'EOF'
export { createTilawa, prepareMicrophone } from "@tilawa/core/web";
export { MicrophoneError, SDK_VERSION } from "@tilawa/core";
EOF
npx esbuild entry.mjs --bundle --format=esm --minify --target=es2020 \
  --alias:onnxruntime-web/all=onnxruntime-web/wasm --legal-comments=eof \
  --outfile="$ROOT/vendor/tilawa/tilawa-web-$TV.min.js"
cp node_modules/@tilawa/core/LICENSE node_modules/@tilawa/core/NOTICE.md "$ROOT/vendor/tilawa/"
echo "OK: vendor/tilawa/tilawa-web-$TV.min.js (ganti IK_SETOR_JS di index.html bila versinya berubah)"
