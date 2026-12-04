/**
 * The Headline From Crypto's Last Day — make.fun bounty entry.
 *
 * Reads the single-line newspaper headline from entry.txt (shipped
 * beside this program) and writes it, exactly, to /output/entry.txt.
 *
 * Node 22, standard library only. Deterministic, no network, no input
 * beyond the shipped entry.txt: the headline is a constant in that
 * file, guarded by a 1–200 character length gate and verified by
 * reading the file back after writing.
 */
import { mkdirSync, readFileSync, writeFileSync, chmodSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ENTRY_FILE = join(HERE, "entry.txt");
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const OUTPUT_FILE = join(OUTPUT_DIR, "entry.txt");

let raw = readFileSync(ENTRY_FILE, "utf8");
// A UTF-8 byte-order mark is an encoding artifact, not part of the
// headline: strip one leading BOM so the entry starts with its first word.
if (raw.charCodeAt(0) === 0xfeff) raw = raw.slice(1);
// entry.txt is one line; drop only the file's own trailing newline.
const ENTRY = raw.replace(/[\r\n]+$/, "");

if (ENTRY.trim().length === 0) {
  throw new Error("Entry must not be empty or whitespace only");
}
if (/[\r\n]/.test(ENTRY)) {
  throw new Error("Entry must be a single line with no newline characters");
}

const MIN_LENGTH = 1;
const MAX_LENGTH = 200;
if (ENTRY.length < MIN_LENGTH || ENTRY.length > MAX_LENGTH) {
  throw new Error(
    `Entry must be ${MIN_LENGTH}-${MAX_LENGTH} characters, got ${ENTRY.length}: ${JSON.stringify(ENTRY)}`,
  );
}

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(OUTPUT_FILE, ENTRY, "utf8");
// The grader reads /output as a different user: make it world-readable.
chmodSync(OUTPUT_FILE, 0o644);

const readBack = readFileSync(OUTPUT_FILE, "utf8");
if (readBack !== ENTRY) {
  throw new Error(
    `Read-back mismatch: expected ${JSON.stringify(ENTRY)}, got ${JSON.stringify(readBack)}`,
  );
}
if (readBack.length !== ENTRY.length) {
  throw new Error(
    `Read-back length mismatch: expected ${ENTRY.length} characters, got ${readBack.length}`,
  );
}

console.log(
  `Wrote ${ENTRY.length} characters (${Buffer.byteLength(ENTRY, "utf8")} bytes UTF-8) to ${OUTPUT_FILE}`,
);
