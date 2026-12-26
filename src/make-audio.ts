// Makes the recordings for the listening exercises with the voices of this computer: npm run audio
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { openDb } from './db.ts';
import { createApp } from './app.ts';

const out = path.join(import.meta.dirname, '..', 'public', 'listening'); fs.mkdirSync(out, { recursive: true });
const WINDOWS = `$ErrorActionPreference='Stop'; Add-Type -AssemblyName System.Speech
$j = Get-Content -Raw -Encoding UTF8 $env:LISTENING_JOB | ConvertFrom-Json
$s = New-Object System.Speech.Synthesis.SpeechSynthesizer
$f = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(16000,[System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen,[System.Speech.AudioFormat.AudioChannel]::Mono)
$s.SetOutputToWaveFile($j.out,$f); $s.Rate = -1
foreach($l in $j.lines){ $s.SelectVoiceByHints($l.voice); $s.Speak($l.text); $p = New-Object System.Speech.Synthesis.PromptBuilder; $p.AppendBreak([TimeSpan]::FromMilliseconds(450)); $s.Speak($p) }
$s.Dispose()`;

const db = openDb(), all = process.argv.includes('--all');
for (const x of createApp(db).internals.exercises().filter(e => e.script)) {
  const file = path.join(out, x.id + '.wav'); if (fs.existsSync(file) && !all) { console.log(`${x.id}: already there`); continue; }
  const lines = x.script!.map(([who, text]) => ({ text, voice: x.voices?.[who] ?? (who === 'A' ? 'Female' : 'Male') })), spoken = lines.map(l => l.text).join('\n\n');
  let r;
  if (process.platform === 'win32') { const job = path.join(os.tmpdir(), `listening-${process.pid}.json`); fs.writeFileSync(job, JSON.stringify({ out: file, lines })); r = spawnSync('powershell', ['-NoProfile', '-Command', WINDOWS], { env: { ...process.env, LISTENING_JOB: job }, encoding: 'utf8' }); fs.rmSync(job); }
  else if (process.platform === 'darwin') r = spawnSync('say', ['--data-format=LEI16@16000', '-r', '160', '-o', file], { input: spoken, encoding: 'utf8' });
  else r = spawnSync('espeak-ng', ['-v', 'en-gb', '-s', '145', '-w', file], { input: spoken, encoding: 'utf8' });
  if (r.status === 0) console.log(`${x.id}: ready`); else { console.error(`${x.id}: ${r.error?.message ?? r.stderr}`); process.exitCode = 1; }
}
db.close();
