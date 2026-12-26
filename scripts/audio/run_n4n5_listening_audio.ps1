# Generate N4/N5 listening audio (rewritten sets) with the local Qwen3-TTS server.
#
# Examples:
#   .\scripts\audio\run_n4n5_listening_audio.ps1                 # dry-run for all target sets
#   .\scripts\audio\run_n4n5_listening_audio.ps1 -Sets n4-set-3 -Execute
#   .\scripts\audio\run_n4n5_listening_audio.ps1 -Execute -Upload
#
# Generation is resumable: rerun the same command after Ctrl+C / failure.

param(
  [switch]$Execute,
  [switch]$Upload,
  [string]$Sets = "n4-set-3,n4-set-4,n4-set-5,n5-set-4,n5-set-5",
  [string]$Level = "",
  [string]$Match = "",
  [int]$Limit = 0,
  [double]$MinDurationRatio = 0,
  [double]$MaxInternalGap = 0,
  [double]$VerifyThreshold = 0,
  [int]$SeedBase = 0
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
Set-Location $root

$python = "D:\Qwen3-TTS\.venv\Scripts\python.exe"
if (-not (Test-Path $python)) { throw "Python Qwen3-TTS tidak ditemukan: $python" }

$manifest = "audio-production-logs/n4n5-listening-manifest.json"
$config = "scripts/audio/voice-presets-n4n5-listening.json"
$state = "audio-production-logs/audio-state-n4n5-listening.json"
$report = "audio-production-logs/audio-report-n4n5-listening.json"
$staging = "audio-staging-n4n5"

# Level untuk compress: ikut -Level, atau infer dari -Sets (semua set harus satu level).
if (-not $Level) {
  $levels = @()
  foreach ($s in ($Sets -split ",")) {
    $t = $s.Trim()
    if ($t -match "^(n[345])-set-") { $levels += $Matches[1] }
  }
  $uniqueLevels = @($levels | Select-Object -Unique)
  if ($uniqueLevels.Count -eq 1) { $Level = [string]$uniqueLevels[0] }
  elseif ($uniqueLevels.Count -gt 1) { $Level = "" }
}

Write-Host "1/3 Membangun manifest dari data/jlpt.json ($Sets)..."
node scripts/audio/build_n4n5_listening_manifest.mjs --sets $Sets --output $manifest
if ($LASTEXITCODE -ne 0) { throw "Gagal membangun manifest." }

function Test-QwenHealth {
  try {
    $r = Invoke-WebRequest -Uri "http://127.0.0.1:8765/health" -TimeoutSec 2 -UseBasicParsing
    return ($r.StatusCode -eq 200)
  } catch { return $false }
}

if (-not (Test-QwenHealth)) {
  Write-Host "Menjalankan server Qwen3-TTS di http://127.0.0.1:8765 ..."
  $logDir = Join-Path $env:TEMP "opencode"
  New-Item -ItemType Directory -Force -Path $logDir | Out-Null
  Start-Process -FilePath $python -ArgumentList "-X","utf8","-m","uvicorn","scripts.qwen_api_server:app","--host","127.0.0.1","--port","8765" `
    -WorkingDirectory "D:\Qwen3-TTS" -WindowStyle Hidden `
    -RedirectStandardOutput (Join-Path $logDir "qwen-server.log") `
    -RedirectStandardError (Join-Path $logDir "qwen-server.err.log") | Out-Null
  $ready = $false
  # Import torch + load model bisa lama tergantung disk; tunggu sampai 10 menit.
  for ($i = 0; $i -lt 200; $i++) {
    Start-Sleep -Seconds 3
    if (Test-QwenHealth) { $ready = $true; break }
  }
  if (-not $ready) {
    throw "Server Qwen3-TTS tidak siap dalam 600 detik. Cek log di $env:TEMP\opencode\qwen-server.log / qwen-server.err.log"
  }
}
Write-Host "Server Qwen3-TTS siap."

$genArgs = @(
  "-X", "utf8", "-u", "scripts/audio/generate_audio_qwen_conversation_qc_v2.py",
  "--manifest", $manifest,
  "--config", $config,
  "--state", $state,
  "--report", $report,
  "--output-root", $staging,
  "--show-items"
)
if ($Match) { $genArgs += @("--match", $Match) }
if ($Limit -gt 0) { $genArgs += @("--limit", "$Limit") }
if ($MinDurationRatio -gt 0) { $genArgs += @("--min-duration-ratio", "$MinDurationRatio") }
if ($MaxInternalGap -gt 0) { $genArgs += @("--max-internal-gap", "$MaxInternalGap") }
if ($VerifyThreshold -gt 0) { $genArgs += @("--verify-threshold", "$VerifyThreshold") }
if ($SeedBase -gt 0) { $genArgs += @("--seed-base", "$SeedBase") }
if ($Execute) { $genArgs += "--execute" }

Write-Host ("2/4 " + ($(if ($Execute) { "Generate audio" } else { "Dry-run" })) + " (output: $staging) ...")
& $python @genArgs
if ($LASTEXITCODE -ne 0) { throw "Generator gagal." }

if ($Execute) {
  Write-Host "3/4 Memendekkan jeda hening yang terlalu panjang..."
  if ($Level) {
    node scripts/audio/compress_n3_pauses.mjs --dir $staging --sets $Sets --level $Level --execute
  } else {
    node scripts/audio/compress_n3_pauses.mjs --dir $staging --sets $Sets --level n4 --execute
    node scripts/audio/compress_n3_pauses.mjs --dir $staging --sets $Sets --level n5 --execute
  }
  if ($LASTEXITCODE -ne 0) { throw "Compress pause gagal." }
}

if ($Upload) {
  if (-not $Execute) { throw "-Upload butuh -Execute." }
  Write-Host "4/4 Upload ke Supabase Storage + pasang audioUrl..."
  node scripts/audio/upload_n3_audio.mjs --execute --apply-data --sets $Sets --dir $staging
  if ($LASTEXITCODE -ne 0) { throw "Upload gagal." }
} else {
  Write-Host "4/4 Selesai generate. Untuk upload: node scripts/audio/upload_n3_audio.mjs --execute --apply-data --sets $Sets --dir $staging"
}
