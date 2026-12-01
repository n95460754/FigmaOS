#!/usr/bin/env bash
# Concatenate src/*.js (in lexical order) into the plugin entry file code.js
set -euo pipefail
cd "$(dirname "$0")"
cat src/*.js > code.js
node --check code.js
echo "Built code.js ($(wc -l < code.js) lines)"
