# actions-101

Learn GitHub Actions by writing the workflows yourself. This repo has a tiny Node project and **no workflows yet**. You add them one exercise at a time, push, and read what happens in the Actions tab.

Eight exercises, about 10 minutes each. Do 1 to 4 on Saturday and 5 to 8 on Sunday morning. Type the YAML rather than pasting it, at least for the first three. Your fingers learn the shape of the file.

Reference answers are in `solutions/`. Look only after you've tried, or when you're stuck for more than five minutes.

Run locally any time with `npm test`, `npm run lint` and `npm run build`.

---

## 1 · Your first workflow

**Goal** A workflow runs when you push, and you can find the machine it ran on.

Create `.github/workflows/hello.yml` with this, typed out.

```yaml
name: Hello

on:
  push:
  workflow_dispatch:

jobs:
  hello:
    runs-on: ubuntu-latest
    steps:
      - name: Say hello
        run: echo "Hello from $RUNNER_NAME on $RUNNER_OS ($RUNNER_ARCH)"
      - name: What machine is this?
        run: |
          uname -a
          echo "cores: $(nproc)"
          free -h
          df -h /
      - name: What's in the working directory?
        run: |
          pwd
          ls -la
```

Commit, push, then open the repo on GitHub, go to the **Actions** tab and click into the run, then the `hello` job.

**Answer these**
- Open the "Set up job" step. What's the Runner Image and its version? (That's what `ubuntu-latest` really meant today.)
- How many cores and how much memory did you get? This is a public repo. Private repos get less, which matters when you pick Blacksmith sizes.
- The working directory is empty. Why? (Your code isn't on the machine until something puts it there.)
- `workflow_dispatch` added a **Run workflow** button in the Actions tab. Find it and run the workflow by hand once.

**Words to own after this** workflow, event, job, step, runner, `runs-on`.

---

## 2 · Check out the code and test it

**Goal** CI that actually tests the project, and you can find a failing test in a log.

Create `.github/workflows/ci.yml`. One job called `test` on `ubuntu-latest` that
1. lists the working directory (`ls -la`)
2. uses `actions/checkout@v7`
3. lists the working directory again
4. uses `actions/setup-node@v7` with `node-version: 24`
5. runs `npm ci`, then `npm run lint`, then `npm test`

Trigger it on pushes to `main` and on pull requests (look at how `on:` works in the reference if you need to).

Then **break a test on purpose**. Make a branch, change `"$0.05"` in `test/money.test.js` to `"$0.50"`, push the branch and open a pull request.

```bash
git switch -c break-a-test
```

**Answer these**
- On the PR page, where does the red check show up, and how do you get from there to the failing line?
- In the log, is the useful error above or below "Process completed with exit code 1"?
- What's the difference between the two `ls -la` outputs?

Fix the test, push again, watch it go green, merge the PR.

---

## 3 · Jobs don't share disks

**Goal** Feel why every job starts empty, then pass files between jobs the right way.

Add two jobs to `ci.yml`.
- `build` with `needs: test`. It checks out, sets up Node, runs `npm run build` (which writes `dist/`).
- `inspect` with `needs: build`. Its only step is `ls dist && cat dist/build-info.json`.

Push. `inspect` fails. Read the error and say out loud why.

Now fix it. In `build`, add `actions/upload-artifact@v7` with `name: dist` and `path: dist/`. In `inspect`, add `actions/download-artifact@v8` with the same name and `path: dist/` before the `ls`. Push again. (Without that path it unpacks the files straight into the working directory, not into a `dist` folder.)

**Answer these**
- In the run's graph, which jobs ran in parallel and which waited? What made them wait?
- Where on the run page can you download the artifact yourself?
- Cache vs artifact. Which one is a speedup that's allowed to miss, and which one is an output you need?

---

## 4 · One job definition, many jobs (matrix)

**Goal** Fan a job out across versions and machine types.

Turn the `test` job into a matrix of `node: [22, 24]` and `os: [ubuntu-latest, ubuntu-24.04-arm]`, with `runs-on: ${{ matrix.os }}`. Add `fail-fast: false`. Add a last step that writes where it ran into the run summary.

```yaml
      - name: Report where this ran
        run: echo "node $(node -v) on $(node -p process.arch), $(nproc) cores" >> "$GITHUB_STEP_SUMMARY"
```

**Answer these**
- How many test jobs ran? Did `build` wait for all of them?
- Where's the summary text you wrote?
- If you were migrating this file to Blacksmith, which lines would you edit? (Hint, it isn't the `runs-on` line.) This is the most common miss in a real migration.

---

## 5 · Caching, hit and miss

**Goal** See a cache miss cost real time, see a hit save it, then break the key and watch it miss forever.

`scripts/expensive-setup.sh` pretends to download dependencies. It takes about 30 seconds unless `.fake-deps/` already exists.

Create `.github/workflows/cache.yml` with one job that checks out and runs `./scripts/expensive-setup.sh`. Push and note the step time.

**Step A.** Before the setup step, add `actions/cache@v6` with `path: .fake-deps` and `key: fake-deps-${{ runner.os }}-${{ hashFiles('deps.lock') }}`. Push twice (an empty commit works, `git commit --allow-empty -m "rerun"`).
- Run 1 should say "Cache not found", take ~30 s, and save in the post step.
- Run 2 should say "Cache restored", and the setup step should take about a second.

**Step B.** Change the key to `fake-deps-${{ runner.os }}-${{ github.sha }}` and push twice. It misses both times. Why?

**Step C.** Put the good key back, add `restore-keys: fake-deps-${{ runner.os }}-`, then change the version in `deps.lock` and push. Read the restore log. That's a partial hit.

**Answer these**
- When does `actions/cache` save? (Exact hit, miss, failed job?)
- Which cache entries can a feature branch read?
- Where do you see cache entries in GitHub? (Actions tab, Caches in the left sidebar.)

---

## 6 · Services, env vars and secrets

**Goal** A real database next to your job, and a secret that behaves the way it will in a fork.

Create `.github/workflows/services.yml`. One job with a `services:` block running `postgres:16` with a health check, and a step that runs `psql "$DATABASE_URL" -c "select version();"`. The reference shows the exact block.

Then add a secret from your terminal and a step that echoes it.

```bash
gh secret set GREETING --body "hello from a secret"
```

**Answer these**
- What does the "Initialize containers" step do, and how long did it take? Blacksmith caches these images, so note the number.
- What does the log show when you echo the secret?
- A forked copy of this repo wouldn't have `GREETING`. What happens to a step that needs it, and how would you make the step skip itself instead of failing? (The reference does it with `if:`.)

---

## 7 · Break it on purpose

**Goal** Recognize the four failures you'll see most, by their exit codes.

Create `.github/workflows/break.yml` with a `workflow_dispatch` input called `mode` (a choice of `pass`, `fail`, `oom`, `timeout`). One step runs `./scripts/break.sh "${{ inputs.mode }}"` with `timeout-minutes: 1`. Add a step with `if: failure()` and one with `if: always()`.

Run it from the Actions tab four times, once per mode.

**Fill this in from what you saw**

| Mode | Exit code or message | What it means | First thing you'd check |
|---|---|---|---|
| fail | | | |
| oom | | | |
| timeout | | | |

Which runs printed the `if: failure()` step? The `if: always()` step?

---

## 8 · Move it all to Blacksmith

**Goal** Do the migration you'll do on Tuesday, on code you wrote yourself.

You need the Blacksmith app installed on your org with all repositories. Then:

```bash
git switch -c blacksmith
```

Change every `runs-on` to a Blacksmith label. Decide each size on purpose and be able to say why. Leave the cache steps alone. Push, open a PR, run things twice.

**Answer these**
- In "Set up job" and "Setup runner", how can you tell the job ran on Blacksmith?
- Did the cache hit on the first Blacksmith run? Why not?
- How long did "Initialize containers" take on run 2 compared with GitHub?
- Run `break.yml` with `oom` on a 2 vCPU runner. How fast did it die compared with GitHub's 16 GB runner, and why?
- Find these runs in the Blacksmith dashboard under Run History.

Compare with `solutions/ex8-blacksmith.md` when you're done.
