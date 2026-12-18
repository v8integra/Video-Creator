<#
  One-time setup: creates the Python environment in envs\qwen and installs everything narrate.ps1 needs.

  .\setup.ps1                 # CUDA 12.8 build of PyTorch (RTX 20xx/30xx/40xx/50xx)
  .\setup.ps1 -Cuda cu126     # a different PyTorch CUDA build, if your driver is older

  Uses uv (https://docs.astral.sh/uv/) if it is installed, which also downloads Python 3.12 for you.
  Otherwise it uses the Windows "py" launcher, which needs Python 3.12 installed from python.org.
  Model weights (Qwen3-TTS, Whisper) are downloaded on the first real run, not here.
#>
param(
  [string]$Cuda = "cu128",
  [string]$TorchVersion = "2.11.0"
)
$ErrorActionPreference = "Stop"
$root = $PSScriptRoot
$envDir = Join-Path $root "envs\qwen"
$py = Join-Path $envDir "Scripts\python.exe"

# PyTorch's DLLs fail to load from deep Windows paths. Warn before spending time on a 5 GB install.
if ($root.Length -gt 40) {
  Write-Warning "This folder's path is $($root.Length) characters long: $root"
  Write-Warning "PyTorch often fails to load from long paths. Move the folder somewhere short, such as C:\voice-bench, and run setup again."
  $answer = Read-Host "Continue here anyway? (y/N)"
  if ($answer -notmatch '^[yY]') { exit 1 }
}

$uv = Get-Command uv -ErrorAction SilentlyContinue
if (-not (Test-Path $py)) {
  Write-Host "Creating Python 3.12 environment in envs\qwen ..."
  if ($uv) {
    & uv venv --python 3.12 $envDir
  } else {
    & py -3.12 -m venv $envDir
  }
  if ($LASTEXITCODE -ne 0 -or -not (Test-Path $py)) { throw "Could not create the Python 3.12 environment." }
}

function Install-Packages([string[]]$pipArgs) {
  if ($uv) { & uv pip install --python $py @pipArgs } else { & $py -m pip install @pipArgs }
  if ($LASTEXITCODE -ne 0) { throw "Package install failed: $pipArgs" }
}

if (-not $uv) { & $py -m pip install --upgrade pip }
Write-Host "Installing PyTorch $TorchVersion ($Cuda) ..."
Install-Packages @("torch==$TorchVersion", "torchaudio==$TorchVersion", "--index-url", "https://download.pytorch.org/whl/$Cuda")
Write-Host "Installing Qwen3-TTS, Whisper and audio tools ..."
Install-Packages @("-r", (Join-Path $root "requirements.txt"))

& $py -c "import torch; ok = torch.cuda.is_available(); print('CUDA available:', ok, '|', torch.cuda.get_device_name(0) if ok else 'no NVIDIA GPU found')"

Write-Host ""
Write-Host "Setup done. Next:"
Write-Host "  1. Put your voice reference in refs\ (see refs\README.md)."
Write-Host "  2. .\narrate.ps1 -Script scripts_in\sample.txt -Voice <yourname> -Preview"
