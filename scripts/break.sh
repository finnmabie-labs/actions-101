#!/usr/bin/env bash
# Fails in different ways on purpose so you can learn to read failures.
#   pass     exits 0
#   fail     prints an error and exits 1 (an ordinary failed command)
#   oom      eats memory until the kernel's out-of-memory killer stops it (exit 137)
#   timeout  hangs, so the step's timeout-minutes cancels it
set -uo pipefail
mode="${1:-pass}"
echo "Mode is $mode"
case "$mode" in
  pass)
    echo "All good."
    ;;
  fail)
    echo "ERROR could not connect to payments-db at 10.0.0.12:5432 (connection refused)" >&2
    exit 1
    ;;
  oom)
    echo "Allocating memory in 512 MB chunks until something gives..."
    python3 - <<'PY'
chunks = []
while True:
    chunks.append(b"\x01" * (512 * 1024 * 1024))
    print(f"holding {len(chunks) * 512} MB", flush=True)
PY
    ;;
  timeout)
    echo "Waiting on a service that never answers..."
    sleep 600
    ;;
  *)
    echo "Unknown mode $mode" >&2
    exit 2
    ;;
esac
