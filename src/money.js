// Formats integer cents as a dollar string, e.g. 123456 -> "$1,234.56"
export function formatCents(cents) {
  if (!Number.isInteger(cents)) throw new TypeError("cents must be an integer");
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  const dollars = Math.floor(abs / 100).toLocaleString("en-US");
  const rest = String(abs % 100).padStart(2, "0");
  return `${sign}$${dollars}.${rest}`;
}

// Splits a bill into n parts that always add back up to the total.
export function splitCents(total, n) {
  if (!Number.isInteger(total) || !Number.isInteger(n) || n <= 0) {
    throw new TypeError("total and n must be integers, n > 0");
  }
  const base = Math.floor(total / n);
  const remainder = total - base * n;
  return Array.from({ length: n }, (_, i) => base + (i < remainder ? 1 : 0));
}
