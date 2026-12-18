param([string]$Dir, [string]$Pattern = 'Raven', [string]$Out)
# Used by scripts/mask-chat.mjs. Windows only (Windows.Media.Ocr).
# OCRs every PNG in $Dir with Windows' built-in OCR and writes the boxes of lines matching $Pattern as JSON.
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
$null = [Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType = WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics, ContentType = WindowsRuntime]
$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
function Await($op, [Type]$t) { $task = $asTask.MakeGenericMethod($t).Invoke($null, @($op)); $task.Wait(-1) | Out-Null; $task.Result }
$engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
$results = @()
foreach ($f in Get-ChildItem $Dir -Filter *.png | Sort-Object Name) {
  $file = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync($f.FullName)) ([Windows.Storage.StorageFile])
  $stream = Await ($file.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
  $decoder = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
  $bmp = Await ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
  $ocr = Await ($engine.RecognizeAsync($bmp)) ([Windows.Media.Ocr.OcrResult])
  foreach ($line in $ocr.Lines) {
    if ($line.Text -match $Pattern) {
      $xs = $line.Words | ForEach-Object { $_.BoundingRect.X }; $ys = $line.Words | ForEach-Object { $_.BoundingRect.Y }
      $x2 = $line.Words | ForEach-Object { $_.BoundingRect.X + $_.BoundingRect.Width }; $y2 = $line.Words | ForEach-Object { $_.BoundingRect.Y + $_.BoundingRect.Height }
      $results += [pscustomobject]@{ file = $f.Name; x = [int]($xs | Measure-Object -Minimum).Minimum; y = [int]($ys | Measure-Object -Minimum).Minimum; x2 = [int]($x2 | Measure-Object -Maximum).Maximum; y2 = [int]($y2 | Measure-Object -Maximum).Maximum; text = $line.Text }
    }
  }
  $stream.Dispose()
}
$results | ConvertTo-Json -Depth 3 | Set-Content -Encoding utf8 $Out
"$($results.Count) matches"
