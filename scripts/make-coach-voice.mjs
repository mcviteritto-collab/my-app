#!/usr/bin/env node
/**
 * Makes the voice coach's recordings with ElevenLabs, once, on your computer.
 *
 *   ELEVENLABS_API_KEY=your-key ELEVENLABS_VOICE_ID=voice-id node scripts/make-coach-voice.mjs
 *
 * - Reads every line from scripts/coach-lines.json.
 * - Saves each one to assets/coach/<line id>.mp3 and skips lines already saved, so running it
 *   again only makes what's missing (and only uses credits for those).
 * - Rewrites src/data/coach-clips.ts so the app plays the recordings. Lines without a recording
 *   are read by the phone's voice.
 *
 * Options:
 *   --dry-run        Show how many lines and characters would be made. Calls nothing.
 *   --only a,b,c     Remake just these line ids (for a retake you didn't like).
 *   --redo           Remake every line.
 *   --list           Only rewrite src/data/coach-clips.ts from the files already in assets/coach.
 *
 * Optional settings: ELEVENLABS_MODEL (default eleven_multilingual_v2),
 * ELEVENLABS_FORMAT (default mp3_44100_64, small files that sound fine on a phone speaker).
 * Your key stays on your computer: it's read from the environment and never written anywhere.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const linesFile = path.join(root, 'scripts', 'coach-lines.json');
const audioDir = path.join(root, 'assets', 'coach');
const manifest = path.join(root, 'src', 'data', 'coach-clips.ts');

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const onlyArg = args.find((a, i) => args[i - 1] === '--only');
const only = onlyArg ? new Set(onlyArg.split(',').map((s) => s.trim())) : null;

const { lines } = JSON.parse(readFileSync(linesFile, 'utf8'));
mkdirSync(audioDir, { recursive: true });

function writeManifest() {
  const ids = readdirSync(audioDir)
    .filter((f) => f.endsWith('.mp3'))
    .map((f) => f.slice(0, -4))
    .filter((id) => id in lines)
    .sort();
  const body = ids.map((id) => `  '${id}': require('../../assets/coach/${id}.mp3'),`).join('\n');
  writeFileSync(
    manifest,
    `// Made by scripts/make-coach-voice.mjs. Don't edit by hand: run the script again instead.
// Maps a coach line id to its recording. Lines without a recording are read by the phone's voice.
export const COACH_CLIPS: Record<string, number> = {${ids.length ? `\n${body}\n` : ''}};
`,
  );
  console.log(`Updated src/data/coach-clips.ts: ${ids.length} of ${Object.keys(lines).length} lines have a recording.`);
}

if (flag('--list')) {
  writeManifest();
  process.exit(0);
}

const todo = Object.entries(lines).filter(([id]) => {
  if (only) return only.has(id);
  if (flag('--redo')) return true;
  return !existsSync(path.join(audioDir, `${id}.mp3`));
});
const characters = todo.reduce((n, [, text]) => n + text.length, 0);
console.log(`${todo.length} lines to make, ${characters} characters.`);
if (only) for (const id of only) if (!(id in lines)) console.log(`  No line called "${id}" in coach-lines.json.`);

if (flag('--dry-run') || todo.length === 0) {
  if (!flag('--dry-run')) writeManifest();
  process.exit(0);
}

const key = process.env.ELEVENLABS_API_KEY;
const voice = process.env.ELEVENLABS_VOICE_ID;
if (!key || !voice) {
  console.error('Set ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID first. Pick a voice in ElevenLabs and copy its voice ID.');
  process.exit(1);
}
const model = process.env.ELEVENLABS_MODEL || 'eleven_multilingual_v2';
let format = process.env.ELEVENLABS_FORMAT || 'mp3_44100_64';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function speak(text) {
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voice)}?output_format=${format}`,
      {
        method: 'POST',
        headers: { 'xi-api-key': key, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
        body: JSON.stringify({ text, model_id: model }),
      },
    );
    if (res.ok) return Buffer.from(await res.arrayBuffer());
    const detail = (await res.text()).slice(0, 300);
    if (res.status === 401 || res.status === 403) throw new Error(`ElevenLabs refused the key or plan (${res.status}): ${detail}`);
    if (res.status === 422 && /format/i.test(detail) && format !== 'mp3_44100_128') {
      console.log(`Format ${format} not accepted, using mp3_44100_128.`);
      format = 'mp3_44100_128';
      continue;
    }
    if (res.status === 429 || res.status >= 500) {
      const wait = 2000 * attempt;
      console.log(`  Busy (${res.status}), trying again in ${wait / 1000}s...`);
      await sleep(wait);
      continue;
    }
    throw new Error(`ElevenLabs error ${res.status}: ${detail}`);
  }
  throw new Error('ElevenLabs stayed busy. Run the script again later; finished lines are kept.');
}

let made = 0;
try {
  for (const [id, text] of todo) {
    process.stdout.write(`  ${id}: ${text}\n`);
    const audio = await speak(text);
    writeFileSync(path.join(audioDir, `${id}.mp3`), audio);
    made++;
  }
} catch (err) {
  console.error(`\nStopped: ${err.message}`);
  process.exitCode = 1;
} finally {
  console.log(`Made ${made} recordings.`);
  writeManifest();
}
