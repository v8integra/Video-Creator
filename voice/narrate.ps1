<#
  Turn a script into finished narration with your cloned voice (Qwen3-TTS).

  .\narrate.ps1 -Script scripts_in\episode01.txt -Voice myvoice
  .\narrate.ps1 -Script scripts_in\episode01.txt -Voice myvoice -Preview      # check chunking / number reading first
  .\narrate.ps1 -Script scripts_in\episode01.txt -Voice myvoice -Redo 4,9     # new takes for chunks 4 and 9
  .\narrate.ps1 -Script scripts_in\episode01.txt -Voice myvoice -Stems        # also one WAV per paragraph

  Output: projects\<script name>\<script name>.wav (+ .srt, review.txt)
  Re-running after editing the script only regenerates the chunks you changed.
  Any other option of scripts\narrate.py can be passed after the named ones, e.g.  --max-wer 0.05
#>
param(
  [Parameter(Mandatory = $true)][string]$Script,
  [Parameter(Mandatory = $true)][string]$Voice,
  [string]$Name = "",
  [string]$Redo = "",
  [ValidateSet("1.7B", "0.6B")][string]$Model = "1.7B",
  [switch]$Stems,
  [switch]$Preview,
  [Parameter(ValueFromRemainingArguments = $true)][string[]]$Extra
)
$ErrorActionPreference = "Stop"
$env:PYTHONIOENCODING = "utf-8"
$env:HF_HUB_DISABLE_SYMLINKS_WARNING = "1"
# The Python environment lives at a short path (see settings.json), not in this folder.
$envsDir = $env:VOICE_BENCH_ENVS
if (-not $envsDir) {
  $settings = Join-Path $PSScriptRoot "settings.json"
  $envsDir = if (Test-Path $settings) { (Get-Content $settings -Raw | ConvertFrom-Json).envsDir } else { "$PSScriptRoot\envs" }
}
$envsDir = [Environment]::ExpandEnvironmentVariables($envsDir)
$py = Join-Path $envsDir "qwen\Scripts\python.exe"
if (-not (Test-Path $py)) { throw "Python environment not found at $envsDir\qwen. Check envsDir in settings.json, or run .\setup.ps1." }

$a = @("$PSScriptRoot\scripts\narrate.py", "--script", (Resolve-Path $Script).Path, "--voice", $Voice, "--model", $Model)
if ($Name)    { $a += @("--name", $Name) }
if ($Redo)    { $a += @("--redo", $Redo) }
if ($Stems)   { $a += "--stems" }
if ($Preview) { $a += "--preview" }
if ($Extra)   { $a += $Extra }

$ErrorActionPreference = "Continue"  # Python writes warnings to stderr; don't treat them as fatal
# Hide library warnings and progress bars; keep our own output and real errors.
& $py @a 2>&1 | ForEach-Object {
  $line = if ($_ -is [System.Management.Automation.ErrorRecord]) { $_.Exception.Message } else { "$_" }
  if ($line -match "Warning|warn\(|flash-attn|^\*+$|SoX|sox\.sourceforge|operable program|path variables|is not recognized|pad_token_id|\d+%\||it/s\]|s/it\]|iB/s\]|^\s*$") { return }
  $line
}
exit $LASTEXITCODE
