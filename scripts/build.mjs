// Writes dist/ with a build-info file, so a later job has something to download.
import { mkdirSync, writeFileSync, copyFileSync } from "node:fs";

mkdirSync("dist", { recursive: true });
copyFileSync("src/money.js", "dist/money.js");
const info = {
  builtAt: new Date().toISOString(),
  commit: process.env.GITHUB_SHA ?? "local",
  runner: process.env.RUNNER_NAME ?? "local",
};
writeFileSync("dist/build-info.json", JSON.stringify(info, null, 2));
console.log("built dist/", info);
