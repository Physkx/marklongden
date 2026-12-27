#!/bin/sh
set -eu
cd "$(dirname "$0")"
out="${1:-../../src/lib/oldest-machine.wasm}"
blood check .
blood lint .
blood test .
blood build machine --cdylib --target wasm32-unknown-unknown -o "$out"
chmod 644 "$out"
