# Mallow for DVHE updater (Windows).
# Installs the newest Mallow-for-DVHE.zip (Better-Portal-DVHE-Alpha.zip before 2.0) (or one of the builds inside it) from your Downloads folder into this folder.
# The extension notices the new version and restarts by itself (keep a portal tab open, or open one).
$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
function Stop-With($msg) { Write-Host ''; Write-Host $msg -ForegroundColor Yellow; Read-Host 'Press Enter to close'; exit 1 }
Write-Host 'Mallow for DVHE updater' -ForegroundColor Cyan

$mine = Join-Path $here 'manifest.json'
if (-not (Test-Path -LiteralPath $mine)) { Stop-With 'This script has to stay inside the extension folder (next to manifest.json).' }
$mineJson = Get-Content -LiteralPath $mine -Raw -Encoding UTF8 | ConvertFrom-Json
$cur = $mineJson.version
# Firefox installs use the -firefox.zip build; Chrome, Edge, Opera, Brave and Comet use the plain one
$isFirefox = [bool]$mineJson.browser_specific_settings

try { $dl = (New-Object -ComObject Shell.Application).NameSpace('shell:Downloads').Self.Path } catch { $dl = $null }
if (-not $dl -or -not (Test-Path -LiteralPath $dl)) { $dl = Join-Path $env:USERPROFILE 'Downloads' }
# from 2.0.1 the download only has the Chromium build: Firefox and Zen get Mallow from addons.mozilla.org
if ($isFirefox -and -not (Get-ChildItem -LiteralPath $dl -Filter '*firefox*.zip' -File -ErrorAction SilentlyContinue)) { Stop-With 'Firefox and Zen now get Mallow for DVHE from addons.mozilla.org, which installs it for good and updates it by itself: https://addons.mozilla.org/firefox/addon/mallow-for-dvhe/' }
# the all-in-one Mallow-for-DVHE.zip, or Better-Portal-DVHE-Alpha.zip before 2.0 (its builds are signed; single builds
# and older zips are refused below). Only files named like these: other zips in Downloads (another Better Portal
# project, for example Better-Portal-DVHE-App.zip) are ignored instead of blocking the update
$zip = Get-ChildItem -LiteralPath $dl -Filter '*.zip' -File -ErrorAction SilentlyContinue | Where-Object { $_.Name -like 'Mallow*for*DVHE*.zip' -or $_.Name -like 'Better*Portal*DVHE*Alpha*.zip' } | Where-Object {
  if ($isFirefox) { $_.Name -notlike '*chrome*' -and $_.Name -notmatch '^(Better-Portal-DVHE|Mallow-for-DVHE)-\d' -or $_.Name -like '*firefox*' } else { $_.Name -notlike '*firefox*' }
} | Sort-Object LastWriteTime -Descending | Select-Object -First 1
if (-not $zip) { Stop-With "No Mallow-for-DVHE.zip found in $dl. Download the new version first, then run this again." }

# Only official builds are installed: each build inside the zip comes with a signature
# (.sig) made with the developer's private key. This public key checks it, so a zip made by anyone else,
# or changed after it was made, is refused before anything is copied.
$PUB_MODULUS = '+lRo6vJD4mWf9RjwTMf0Sm2lqYNHaKZUtO0vgE1SAU1FfeYH1pHmSJj1DWWma2NmfsgKeBEZ3CtvpQ1jGfEtNZnU55qsixt/1HpH8eHd6YRjxee54wbK+ojtLpay2moIRE/h2VFwyYytNP9be/l4M7uEfImTUCDHh6HICx528Cv6T/q6LJpRP8miWfiirxGpT0W3ehRVTjkJUjClvUf7Yz+3sUgez1W2s6MRW/IUZFKykuQs0kA2+xcITaW/tfHgwQLY4h/ENc0NHOCWnozzEqCOAxyfkUZVHYx8XaNuChphqsFgaKTcM3nN0pD+PKdA1W8S6AuRKsZfmsKxLPfzNd6K2OF3m4UlauZn4g4eUrHyNqXxn3GCH3FzUuU+z80B0fFgIDhOA7LhR/XlQLLvdgttiU7ySHbjwJ90f4cPqROjxhO91hugrufu01S5vW6TqAsnWrSk3Idq8PmjYDQEn8YbUwt6eZ8WGnA71ynV1NSzO6Ri+/mw8loC0CYLcT0J'
$PUB_EXPONENT = 'AQAB'
function Test-Signature($file, $sigFile) {
  $p = New-Object System.Security.Cryptography.RSAParameters
  $p.Modulus = [Convert]::FromBase64String($PUB_MODULUS)
  $p.Exponent = [Convert]::FromBase64String($PUB_EXPONENT)
  $rsa = New-Object System.Security.Cryptography.RSACryptoServiceProvider (New-Object System.Security.Cryptography.CspParameters 24)
  try {
    $rsa.ImportParameters($p)
    $sig = [Convert]::FromBase64String(((Get-Content -LiteralPath $sigFile -Raw) -replace '\s', ''))
    $sha = New-Object System.Security.Cryptography.SHA256CryptoServiceProvider
    return $rsa.VerifyData([IO.File]::ReadAllBytes($file), $sha, $sig)
  } finally { $rsa.Dispose() }
}
# what an update may contain; anything else in the zip is left out
$ALLOWED = @('.js', '.json', '.html', '.css', '.md', '.txt', '.cmd', '.ps1', '.command', '.png', '.svg', '.ico', '.woff', '.woff2')

$tmp = Join-Path $env:TEMP ('bpdvhe-' + [guid]::NewGuid().ToString('N'))
try {
  Expand-Archive -LiteralPath $zip.FullName -DestinationPath $tmp -Force
  $inner = Get-ChildItem -LiteralPath $tmp -Filter '*.zip' -Recurse -File | Where-Object { ($_.Name -like '*firefox*') -eq $isFirefox } | Select-Object -First 1
  if (-not $inner) { Stop-With "$($zip.Name) isn't the official Mallow-for-DVHE.zip (it has no build for your browser inside). Download Mallow-for-DVHE.zip again." }
  $sigFile = $inner.FullName + '.sig'
  if (-not (Test-Path -LiteralPath $sigFile)) { Stop-With "$($zip.Name) isn't signed, so it can't be checked. Only official versions are installed: download Mallow-for-DVHE.zip from the developer." }
  $valid = $false
  try { $valid = Test-Signature $inner.FullName $sigFile } catch { Stop-With "The signature couldn't be checked on this computer ($($_.Exception.Message)). Update by hand instead (see README)." }
  if (-not $valid) { Stop-With "The signature of $($zip.Name) doesn't match: it isn't an official build or it was changed. Nothing was installed." }
  Write-Host 'Signature checked: official build.' -ForegroundColor Green
  $tmp2 = Join-Path $tmp 'build'
  Expand-Archive -LiteralPath $inner.FullName -DestinationPath $tmp2 -Force
  $man = Get-ChildItem -LiteralPath $tmp2 -Filter 'manifest.json' -Recurse -File | Sort-Object { $_.FullName.Length } | Select-Object -First 1
  if (-not $man) { Stop-With "$($zip.Name) doesn't contain the extension (no manifest.json)." }
  $new = Get-Content -LiteralPath $man.FullName -Raw -Encoding UTF8 | ConvertFrom-Json
  if ($new.name -notlike 'Mallow for DVHE*' -and $new.name -notlike 'Better Portal DVHE*') { Stop-With "$($zip.Name) isn't a version of Mallow for DVHE." }
  Write-Host "Installing version $($new.version) (you have $cur) from $($zip.Name)..."
  $src = $man.DirectoryName
  foreach ($f in Get-ChildItem -LiteralPath $src -Recurse -File) {
    if ($ALLOWED -notcontains $f.Extension.ToLower()) { Write-Host "Skipped unexpected file: $($f.Name)" -ForegroundColor Yellow; continue }
    $rel = $f.FullName.Substring($src.Length).TrimStart('\', '/')
    $dest = Join-Path $here $rel
    $dir = Split-Path -Parent $dest
    if (-not (Test-Path -LiteralPath $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
    Copy-Item -LiteralPath $f.FullName -Destination $dest -Force
  }
} finally {
  if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp -Recurse -Force -ErrorAction SilentlyContinue }
}

# a desktop shortcut, so next time there's no need to open this folder
try {
  $lnk = Join-Path ([Environment]::GetFolderPath('Desktop')) 'Update Better Portal DVHE.lnk'
  if (-not (Test-Path -LiteralPath $lnk)) {
    $s = (New-Object -ComObject WScript.Shell).CreateShortcut($lnk)
    $s.TargetPath = Join-Path $here 'Update Better Portal DVHE.cmd'; $s.WorkingDirectory = $here; $s.Save()
    Write-Host "Added an 'Update Better Portal DVHE' shortcut to your desktop for next time."
  }
} catch { }

Write-Host ''
Write-Host "Done: version $($new.version) is installed." -ForegroundColor Green
Write-Host 'The extension restarts by itself within a few seconds when the portal is open (open my.devinci.fr if it is not).'
Start-Sleep -Seconds 6
