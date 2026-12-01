# Rebuilding JLPT Listening

This branch rebuilds the four N5/N4 listening practice sets in an isolated path. The existing `public/audio/jlpt/n5` and `public/audio/jlpt/n4` files are left untouched.

## Practice-set target

| Level | Part 1 | Part 2 | Part 3 | Part 4 | Total |
|---|---:|---:|---:|---:|---:|
| N5 | 7 | 6 | 5 | 6 | 24 |
| N4 | 8 | 7 | 5 | 8 | 28 |

These are common practice-workbook targets based on official listening-part structure, not a guarantee of the exact number of questions in every live JLPT administration. Official section times remain N5 30 minutes and N4 35 minutes.

## Data and output paths

- Question data and full per-item spoken scripts: `data/jlpt.json`
- New N5 audio: `public/audio/jlpt-rebuild/n5/`
- New N4 audio: `public/audio/jlpt-rebuild/n4/`
- Picture prompts for Part 3: `public/images/jlpt/n5/` and `public/images/jlpt/n4/`
- Dedicated voice assignments: `audio-production-logs/voice-assignments-jlpt-listening.json`
- Dedicated generator state: `audio-production-logs/audio-state-jlpt-listening.json`
- Dedicated report: `audio-production-logs/audio-report-jlpt-listening.json`

The JLPT-specific voice config uses a fixed narrator voice (`fude_default_female`) for instructions, scene prompts, and question prompts. Dialogue and spoken answer choices use the rotating character pools (child, teen, adult, and elderly voices), with no voice reused until its pool is exhausted. The manifest builder extracts the complete `audioScript`, including these separately assigned narrator and character segments.

## Safe local workflow (PowerShell)

Run from the repository root. Start the local Qwen TTS API server at `http://127.0.0.1:8765` first.

### 1. Build the manifest

```powershell
$python = "D:\Qwen3-TTS\.venv\Scripts\python.exe"
& $python -X utf8 -u ".\scripts\audio\build_manifest.py" --output ".\audio-production-logs\jlpt-listening-manifest.json"
if ($LASTEXITCODE -ne 0) { throw "Manifest build failed." }
```

### 2. Dry-run only

```powershell
& $python -X utf8 -u ".\scripts\audio\generate_audio_qwen_conversation_qc_v2.py" `
  --manifest ".\audio-production-logs\jlpt-listening-manifest.json" `
  --config ".\scripts\audio\voice-presets-qwen-jlpt-listening.json" `
  --state ".\audio-production-logs\audio-state-jlpt-listening.json" `
  --report ".\audio-production-logs\audio-report-jlpt-listening.json" `
  --output-root ".\public" `
  --category jlpt-listening `
  --show-items
```

Confirm the dry-run shows 104 items, with outputs exclusively under `audio/jlpt-rebuild/`. Do not use `--force`.

### 3. Execute after reviewing the dry-run

Run the same command again with `--execute` added. The generator resumes from its dedicated state file and keeps the existing JLPT audio untouched.

```powershell
& $python -X utf8 -u ".\scripts\audio\generate_audio_qwen_conversation_qc_v2.py" `
  --manifest ".\audio-production-logs\jlpt-listening-manifest.json" `
  --config ".\scripts\audio\voice-presets-qwen-jlpt-listening.json" `
  --state ".\audio-production-logs\audio-state-jlpt-listening.json" `
  --report ".\audio-production-logs\audio-report-jlpt-listening.json" `
  --output-root ".\public" `
  --category jlpt-listening `
  --execute
```

Listen to samples from all four parts of both levels before treating the new package as production-ready. In particular, verify speaker transitions, natural pauses, spoken option order, and that the Part 3 illustration matches its scene.
