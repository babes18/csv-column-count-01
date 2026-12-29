// CSV column count: for each input line, write how many CSV fields it holds.
// Scanner per the brief: a double-quote toggles the in-quotes flag, except a
// double-quote immediately followed by another double-quote while inside
// quotes consumes both as one literal quote and leaves the flag on. A comma
// while the flag is off ends the current field. Field count of a line is one
// more than its outside-quote commas; an empty line has one field.
// Lines end at LF only; the flag resets at each new line.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

const inputDir = "/input";
const outputDir = "/output";
const name = readdirSync(inputDir).find((f) => f.endsWith(".in"));
if (!name) process.exit(0);
const id = name.slice(0, -3);
const data = readFileSync(`${inputDir}/${name}`);

// Single byte-level pass: only LF (0x0a), comma (0x2c) and double-quote
// (0x22) mean anything; every other byte (UTF-8 continuation bytes, BOM,
// NUL, look-alike commas/quotes of other scripts) is ordinary content.
const out: string[] = [];
let fields = 1;
let inQuotes = false;
let lineHasBytes = false;
for (let i = 0; i < data.length; i++) {
  const b = data[i];
  if (b === 0x0a) {
    out.push(String(fields));
    fields = 1;
    inQuotes = false;
    lineHasBytes = false;
  } else if (b === 0x22) {
    lineHasBytes = true;
    if (inQuotes && data[i + 1] === 0x22) {
      i++; // doubled quote inside quotes: one literal quote, flag stays on
    } else {
      inQuotes = !inQuotes;
    }
  } else {
    lineHasBytes = true;
    if (b === 0x2c && !inQuotes) fields++;
  }
}
// The brief guarantees a trailing LF, so a pending line only exists if the
// file somehow lacks one; emit it rather than lose it.
if (lineHasBytes) out.push(String(fields));

mkdirSync(outputDir, { recursive: true });
writeFileSync(`${outputDir}/${id}.out`, out.length ? out.join("\n") + "\n" : "");
