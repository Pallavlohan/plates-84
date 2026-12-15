#!/usr/bin/env bash
# Build the web app and run the engine tests. Exits non-zero on any failure.
set -euo pipefail
cd "$(dirname "$0")/.."
python3 tools/build.py
out="$(node test/engine.test.js)"
echo "$out" | tail -n 3
echo "$out" | grep -q "^ALL OK" || { echo "FAIL: engine tests did not end with ALL OK" >&2; exit 1; }
python3 tools/ui_check.py --no-build
echo "check passed"
