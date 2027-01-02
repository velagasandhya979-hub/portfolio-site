#!/usr/bin/env bash
# Used by Vercel. Its machine has Rust already; a bare one gets it installed.
set -euo pipefail
cd "$(dirname "$0")"
command -v cc >/dev/null || dnf install -y gcc
if ! command -v rustup >/dev/null; then
  curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y --profile minimal
  . "$HOME/.cargo/env"
fi
rustup toolchain install stable --profile minimal
rustup default stable
rustup target add wasm32-unknown-unknown
cargo install wasm-bindgen-cli --version 0.2.104 --locked
# The current site stays the original, so Google doesn't see two competing copies.
export SITE_URL="${SITE_URL:-https://pixel-studios-site.vercel.app}"
bash build.sh
