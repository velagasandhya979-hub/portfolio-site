#!/usr/bin/env bash
# Builds the whole site into dist/. See README.md for what has to be installed.
set -euo pipefail
cd "$(dirname "$0")"

rm -rf dist
cp -r static dist
# The compiler writes folder names into the program, and a home folder often carries its owner's name.
home=$(cygpath -w "$HOME" 2>/dev/null || echo "$HOME")
CARGO_ENCODED_RUSTFLAGS="--remap-path-prefix=$home=~" cargo build --release --package site-web --target wasm32-unknown-unknown
wasm-bindgen target/wasm32-unknown-unknown/release/site_web.wasm --target web --no-typescript --out-name site --out-dir dist/pkg
if grep -aqF "$home" dist/pkg/*; then
  echo "Stopped: the program mentions your home folder ($home)." >&2
  exit 1
fi
[ -d node_modules ] || npm ci --ignore-scripts --no-audit --no-fund
npx tailwindcss --input styles/site.css --output dist/site.css --minify
# Last, because the pages carry a fingerprint of the files above.
cargo run --release --package site-gen -- build dist
