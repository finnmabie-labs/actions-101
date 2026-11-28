import { test } from "node:test";
import assert from "node:assert/strict";
import { formatCents, splitCents } from "../src/money.js";

test("formats cents as dollars", () => {
  assert.equal(formatCents(123456), "$1,234.56");
  assert.equal(formatCents(5), "$0.05");
  assert.equal(formatCents(-250), "-$2.50");
});

test("rejects non-integers", () => {
  assert.throws(() => formatCents(1.5), TypeError);
});

test("splits a bill without losing a cent", () => {
  const parts = splitCents(1000, 3);
  assert.deepEqual(parts, [334, 333, 333]);
  assert.equal(parts.reduce((a, b) => a + b, 0), 1000);
});
