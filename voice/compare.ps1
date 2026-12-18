<#
  Voice-clone bench: runs Qwen3-TTS and Chatterbox on every voice in refs\
  and builds outputs\compare.html for side-by-side listening.

  Usage:
    .\compare.ps1                      # all voices in refs\, all engines
    .\compare.ps1 -Voice myvoice       # one voice (refs\myvoice.wav)
    .\compare.ps1 -Engines qwen        # subset of engines: qwen, chatterbox

  Each voice = refs\<name>.wav (10-30 s, clean, one speaker)
             + refs\<name>.txt (exact transcript of that wav; Qwen3-TTS uses it for better cloning)
#>
param(
  [string]$Voice = "",
  [string[]]$Engines = @("qwen", "chatterbox"),
  [string]$Lines = "$PSScriptRoot\test_lines.txt"
)
$ErrorActionPreference = "Stop"
$root = $PSScriptRoot
$out = "$root\outputs"
$scripts = "$root\scripts"
$envsDir = $env:VOICE_BENCH_ENVS
if (-not $envsDir) {
  $settings = Join-Path $root "settings.json"
  $envsDir = if (Test-Path $settings) { (Get-Content $settings -Raw | ConvertFrom-Json).envsDir } else { "$root\envs" }
}
$envsDir = [Environment]::ExpandEnvironmentVariables($envsDir)
$qwenPy = "$envsDir\qwen\Scripts\python.exe"   # also has Whisper, used for transcripts and accuracy checks
$env:PYTHONIOENCODING = "utf-8"

$voices = if ($Voice) { Get-Item "$root\refs\$Voice.wav" } else { Get-ChildItem "$root\refs\*.wav" }
if (-not $voices) { Write-Host "No .wav files in refs\. Add a reference voice first." -ForegroundColor Yellow; exit 1 }

$ErrorActionPreference = "Continue"  # Python writes warnings to stderr; don't treat them as fatal

$untranscribed = $voices | Where-Object { -not (Test-Path ([IO.Path]::ChangeExtension($_.FullName, ".txt"))) }
if ($untranscribed) {
  Write-Host "Transcribing references with Whisper (check the .txt files afterwards)..." -ForegroundColor Cyan
  & $qwenPy "$scripts\transcribe.py" @($untranscribed.FullName)
}

foreach ($v in $voices) {
  Write-Host "`n=== Voice: $($v.BaseName) ===" -ForegroundColor Cyan
  # One engine at a time so each gets the whole 8 GB GPU.
  if ($Engines -contains "qwen") {
    & $qwenPy "$scripts\run_qwen.py" --voice $v.FullName --lines $Lines --out $out
  }
  if ($Engines -contains "chatterbox") {
    & "$envsDir\chatterbox\Scripts\python.exe" "$scripts\run_chatterbox.py" --voice $v.FullName --lines $Lines --out $out
  }
}

Write-Host "`nChecking accuracy with Whisper (word error rate vs. the script)..." -ForegroundColor Cyan
foreach ($v in $voices) {
  & $qwenPy "$scripts\score_wer.py" "$out\$($v.BaseName)"
}

& $qwenPy "$scripts\build_report.py" $out
Write-Host "`nOpen: $out\compare.html" -ForegroundColor Green
