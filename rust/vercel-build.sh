#!/usr/bin/env bash
# Used by Vercel only: its build machines don't come with Rust.
set -euo pipefail
cd "$(dirname "$0")"
command -v cc >/dev/null || dnf install -y gcc
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y --profile minimal
. "$HOME/.cargo/env"
rustup target add wasm32-unknown-unknown
cargo install wasm-bindgen-cli --version 0.2.104 --locked
bash build.sh
