// A deliberately tiny "linter". It fails if any source file has trailing whitespace.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

let problems = 0;
for (const dir of ["src", "test", "scripts"]) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    readFileSync(path, "utf8").split("\n").forEach((line, i) => {
      if (/\s+$/.test(line)) {
        console.error(`${path}:${i + 1} trailing whitespace`);
        problems++;
      }
    });
  }
}
if (problems) process.exit(1);
console.log("lint ok");
