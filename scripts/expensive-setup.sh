#!/usr/bin/env bash
# Pretends to be a slow dependency download (think a big npm install or a
# toolchain download). If .fake-deps already exists, for example because a cache
# restored it, it finishes instantly. Otherwise it takes about 30 seconds.
set -euo pipefail
if [ -f .fake-deps/READY ]; then
  echo "Dependencies already present. Nothing to download."
  exit 0
fi
echo "Downloading dependencies (this takes ~30s without a cache)..."
mkdir -p .fake-deps
for i in $(seq 1 30); do
  head -c 1048576 /dev/urandom > ".fake-deps/blob-$i.bin"
  sleep 1
done
cp deps.lock .fake-deps/READY
echo "Done."
