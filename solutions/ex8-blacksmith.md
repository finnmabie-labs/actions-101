# Exercise 8 reference · moving actions-101 to Blacksmith

Every `runs-on` changes. Nothing else has to.

| File | Before | After | Why |
|---|---|---|---|
| hello.yml | `ubuntu-latest` | `blacksmith-4vcpu-ubuntu-2404` | This is a public repo, so GitHub gave it 4 vCPU. Check "Set up job" for the image version and pick the matching Blacksmith OS (2404 or 2604). |
| ci.yml test matrix | `os: [ubuntu-latest, ubuntu-24.04-arm]` | `os: [blacksmith-4vcpu-ubuntu-2404, blacksmith-4vcpu-ubuntu-2404-arm]` | The labels live in the matrix values, not on the `runs-on` line. |
| ci.yml build, inspect | `ubuntu-latest` | `blacksmith-2vcpu-ubuntu-2404` | These do almost no CPU work. A deliberate downsize. Say it out loud as a cost choice. |
| cache.yml | `ubuntu-latest` | `blacksmith-2vcpu-ubuntu-2404` | `actions/cache` is untouched. Blacksmith redirects it to its own cache. The first run on Blacksmith is a miss, because GitHub's cache entries don't carry over. |
| services.yml | `ubuntu-latest` | `blacksmith-2vcpu-ubuntu-2404` | The Postgres service needs no change. Watch "Initialize containers" get faster on the second run (container caching). |
| break.yml | `ubuntu-latest` | `blacksmith-2vcpu-ubuntu-2404` | Smallest and cheapest for break-fix practice. `oom` now dies at 8 GB instead of 16 GB, so it's faster. |

## What to notice after you push

- "Set up job" now shows a Blacksmith runner, and "Setup runner" prints an `ssh -p ... runner@....vm.blacksmith.sh` line.
- `nproc` shows the cores you asked for (or more, if you got a free upgrade).
- The first cache run is a miss on Blacksmith. Run it twice before comparing.
- The runs show up in the Blacksmith dashboard under Run History. GitHub-hosted runs never appear there.
