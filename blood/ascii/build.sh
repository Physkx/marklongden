#!/bin/sh
set -eu
cd "$(dirname "$0")"
out="${1:-../../src/lib/shaders/ascii.wasm}"
blood check .
blood lint .
blood test --engine vm .
blood build ascii --cdylib --target wasm32-unknown-unknown -o "$out"
chmod 644 "$out"
