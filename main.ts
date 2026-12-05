// news-image-20261205 — "The World in One Day, Saturday 5 December 2026".
// Node 22, standard library only. The entry image is rendered in advance and
// shipped beside this file as entry.png; this program copies it to the output
// directory the grader provides. It never touches the network, never reads
// anything outside its own directory except the output path, and never
// changes permissions or removes anything.
//
// Run locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoDir = dirname(fileURLToPath(import.meta.url));
const source = join(repoDir, 'entry.png');
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const target = join(outDir, 'entry.png');

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);
if (statSync(target).size !== statSync(source).size) {
  throw new Error('main.ts: copied entry.png does not match the shipped file');
}

// Local sanity report: the gate refuses a picture past 1 MiB or 1024x1024,
// so say so on stderr when the shipped file is past either limit.
const bytes = statSync(target).size;
const head = readFileSync(target).subarray(0, 32);
const pngSig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const isPng = pngSig.every((v, i) => head[i] === v);
let sizeNote = 'not a PNG';
if (isPng) {
  const w = head.readUInt32BE(16);
  const h = head.readUInt32BE(20);
  sizeNote = `${w}x${h} pixels`;
  if (w > 1024 || h > 1024) console.error(`main.ts: entry.png is ${sizeNote} (max 1024x1024)`);
}
if (bytes > 1048576) console.error(`main.ts: entry.png is ${bytes} bytes (max 1048576)`);
console.log(`main.ts: wrote ${target} (${bytes} bytes, ${sizeNote})`);
