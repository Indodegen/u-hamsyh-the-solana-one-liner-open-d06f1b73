import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const dir = dirname(fileURLToPath(import.meta.url));
const entryPath = join(dir, "entry.txt");

const raw = readFileSync(entryPath);
let text: string;
try {
  text = new TextDecoder("utf-8", { fatal: true }).decode(raw);
} catch {
  console.error("entry.txt is not valid UTF-8");
  process.exit(1);
}

const codePoints = [...text];
const len = codePoints.length;

if (len < 1 || len > 200) {
  console.error(`entry length ${len} is outside the 1-200 character range`);
  process.exit(1);
}

if (text.trim().length === 0) {
  console.error("entry is whitespace only");
  process.exit(1);
}

if (text !== text.trim()) {
  console.error("entry has leading or trailing whitespace");
  process.exit(1);
}

// GATE 6: the entry must be exactly one line — no newline or carriage return anywhere.
if (text.includes("\n") || text.includes("\r")) {
  console.error("entry must be a single line (no newline or carriage return allowed)");
  process.exit(1);
}

for (const ch of text) {
  const code = ch.codePointAt(0)!;
  if (ch !== "\n" && code < 0x20) {
    console.error("entry contains a control character");
    process.exit(1);
  }
  if (code === 0x7f) {
    console.error("entry contains a control character");
    process.exit(1);
  }
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output/entry.txt";
const outPath = outDir.endsWith("entry.txt")
  ? outDir
  : join(outDir, "entry.txt");
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, text, "utf-8");
console.log(`wrote ${len} characters to ${outPath}`);
