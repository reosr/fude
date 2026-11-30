# Fude audio tools

These scripts prepare an inventory of the audio used by Fude and generate MP3 files through the local MioTTS REST API.

## 1. Build the manifest

Run from the Fude repository root:

```powershell
py -3.12 scripts/audio/build_manifest.py --summary-only
py -3.12 scripts/audio/build_manifest.py
```

The full manifest is written to `audio-manifest.json` in the repository root. It is generated locally and is not meant to be committed.

The manifest includes:
- Japanese text from currently wired Fude content.
- Relative output paths under `public/`, matching the URLs used by the app.
- Speaker and voice-role metadata for narration and dialogue.

## 2. Configure MioTTS presets

Edit `scripts/audio/voice-presets.json` to map Fude roles to preset IDs returned by MioTTS at `GET /v1/presets`.

The current MioTTS built-in Japanese presets are `jp_female` and `jp_male`. For now, all female age roles point to `jp_female`, and all male age roles point to `jp_male`. This keeps the Fude role labels ready, but **does not create distinct child, teen, adult, and elderly voices yet**. To make age distinctions real, register separate reference-audio presets and map each role to its own preset ID.

The default Fude role remains `teen_female`, currently mapped to `jp_female`. The generator deliberately leaves LLM sampling parameters to the MioTTS server defaults, matching the working `generate_manifest.py` script supplied for comparison.

## 3. Preview a batch

The generator is a dry-run by default. It does not contact MioTTS or write audio unless `--execute` is provided.

From PowerShell:

```powershell
.\scripts\audio\generate-audio.bat --category vocab --limit 3 --force --show-items
```

Review the three output paths. To actually generate and replace those sample files:

```powershell
.\scripts\audio\generate-audio.bat --execute --category vocab --limit 3 --force --show-items
```

The launcher uses the Python 3.12 path previously configured on the Fude workstation. If that path is unavailable, it falls back to `py -3.12`.

The API default is `http://127.0.0.1:8001`. Start the MioTTS API server first. The generator checks `GET /health` and `GET /v1/presets` before synthesis.

The manifest removes the Japanese grammar placeholder marks `〜` / `～` from speech text (for example, `〜かどうか` is sent as `かどうか`). Template items with multiple blank slots are excluded from automatic speech because they need an example sentence.

## 4. Batch options

Examples:

```powershell
# Preview the entire manifest; no audio or API calls
.\scripts\audio\generate-audio.bat

# Generate only missing audio in one category
.\scripts\audio\generate-audio.bat --execute --category stories

# Generate multiple categories
.\scripts\audio\generate-audio.bat --execute --category vocab --category kana

# Explicitly regenerate/overwrite matching legacy audio
.\scripts\audio\generate-audio.bat --execute --force

# Stop safely with Ctrl+C; rerun the same command to resume
```

Available manifest categories: `vocab`, `kana`, `stories`, `jlpt-listening`, `irodori`, `practical-phrases`, and `practical-dialogue`.

## 5. Skip, update, retry, and resume behavior

- Existing MP3 files without a generator state record are treated as legacy files and are skipped by default. Use `--force` when you intentionally want to replace them.
- After an item is generated, its text, voice preset, generation settings, and output path are fingerprinted in `audio-generation-state.json`.
- If a Fude text or voice mapping changes later, the fingerprint changes and that generated item is queued again.
- Failed items are not marked complete; running the same command again retries them.
- The generator checks each WAV duration before writing MP3. Suspiciously long output for a short input is rejected instead of being saved.
- Progress is saved after every successful output. Pressing Ctrl+C stops the batch safely; run the command again to continue with the remaining items.
- Dialogues are synthesized one line at a time using each line's mapped speaker preset, then combined into one MP3 with the configured pauses.
- A summary and any failures are written to `audio-generation-report.json`.

The generator requires FFmpeg with MP3 encoding support. It does not delete audio files.

## 6. Important voice and license notes

The age labels in the manifest are role metadata, not proof that a preset sounds like a person of that age. Distinct age voices require appropriately licensed, separately registered reference voices.

The upstream MioTTS README says its bundled default reference presets were generated using third-party TTS services and **must not be used commercially**. Before distributing audio publicly or using it in a commercial Fude service, review the applicable MioTTS preset and model licenses and use reference audio/presets whose rights permit the intended use.

## Safety

Keep current audio files until replacement files have been generated, listened to, checked, and uploaded successfully. Neither script deletes files.


## Japanese vocabulary synthesis text

- For ordinary vocabulary, the manifest uses the kanji spelling as synthesis input when available, giving Japanese TTS lexical context. The MP3 path is still based on the kana reading expected by Fude.
- For grammar templates containing `〜` / `～`, the placeholder is not spoken; the kana reading is used after removing the placeholder (for example, `〜かどうか` becomes `かどうか`). Template items with multiple blank slots are excluded from automatic speech because they need an example sentence.


## JLPT N5/N4 listening audio (Qwen3-TTS)

JLPT listening questions use ordered `audioScript` segments in `data/jlpt.json`. The manifest builder converts those segments into the Qwen conversation format while keeping question audio separate from the earlier accepted audio paths.

Use the isolated JLPT Qwen config and state/report files below. This keeps JLPT voice assignments and generation state separate from the existing Irodori and general audio work.

From the repository root in PowerShell. Validate the listening data first:

```powershell
py -3.12 scripts/audio/validate_jlpt_listening.py
py -3.12 scripts/audio/build_manifest.py --summary-only
py -3.12 scripts/audio/build_manifest.py

$py = "D:\Qwen3-TTS\.venv\Scripts\python.exe"
$script = "scripts/audio/generate_audio_qwen_conversation.py"
$config = "scripts/audio/voice-presets-qwen-jlpt.json"
$state = "audio-state-jlpt-listening.json"
$report = "audio-report-jlpt-listening.json"

# Preview all 104 JLPT listening items; no audio is generated
& $py -X utf8 -u $script --category jlpt-listening --config $config --state $state --report $report --show-items

# Dry-run one example from each of the four question types.
# Each command should show exactly one pending item before you execute it.
& $py -X utf8 -u $script --category jlpt-listening --config $config --state $state --report $report --match "audio/jlpt-official/n5/set1-q01.mp3" --show-items
& $py -X utf8 -u $script --category jlpt-listening --config $config --state $state --report $report --match "audio/jlpt-official/n5/set1-q08.mp3" --show-items
& $py -X utf8 -u $script --category jlpt-listening --config $config --state $state --report $report --match "audio/jlpt-official/n5/set1-q14.mp3" --show-items
& $py -X utf8 -u $script --category jlpt-listening --config $config --state $state --report $report --match "audio/jlpt-official/n5/set1-q19.mp3" --show-items

# Only after each preview shows exactly one item, generate those four samples.
& $py -X utf8 -u $script --category jlpt-listening --config $config --state $state --report $report --match "audio/jlpt-official/n5/set1-q01.mp3" --execute
& $py -X utf8 -u $script --category jlpt-listening --config $config --state $state --report $report --match "audio/jlpt-official/n5/set1-q08.mp3" --execute
& $py -X utf8 -u $script --category jlpt-listening --config $config --state $state --report $report --match "audio/jlpt-official/n5/set1-q14.mp3" --execute
& $py -X utf8 -u $script --category jlpt-listening --config $config --state $state --report $report --match "audio/jlpt-official/n5/set1-q19.mp3" --execute

# After listening to and approving all four samples, generate the remaining pending audio.
& $py -X utf8 -u $script --category jlpt-listening --config $config --state $state --report $report --execute
```

Do not add `--force`: all new JLPT audio uses the separate `/audio/jlpt-official/` paths. Keep the existing `/audio/jlpt/` MP3s unchanged until the replacement set has been fully reviewed.
