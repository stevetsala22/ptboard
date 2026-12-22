# Installation du studio vidéo PT Board sur ce PC Windows 10/11. Tout est gratuit.
# Clic droit sur ce fichier > « Exécuter avec PowerShell ». On peut le relancer sans risque.
$ErrorActionPreference = 'Stop'
$Data    = Join-Path $env:USERPROFILE 'StudioPTBoard'
$Repo    = Join-Path $env:USERPROFILE 'ptboard'
$Branche = 'feature/studio-video'
$Whisper = 'https://github.com/ggml-org/whisper.cpp/releases/download/v1.9.6/whisper-bin-x64.zip'

function Etape($t) { Write-Host "`n== $t" -ForegroundColor Cyan }
function Installer($id) {
  winget list --id $id -e --accept-source-agreements *> $null
  if ($LASTEXITCODE -ne 0) { winget install --id $id -e --silent --accept-package-agreements --accept-source-agreements }
  else { Write-Host "  $id : déjà installé" }
}
function RechargerPath { $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User') }

try {
  if (-not (Get-Command winget -ErrorAction SilentlyContinue)) { throw "winget introuvable : installez « App Installer » depuis le Microsoft Store, puis relancez." }

  Etape '1/5 Logiciels gratuits : Node.js, FFmpeg, Git, Tailscale'
  'OpenJS.NodeJS.LTS', 'Gyan.FFmpeg', 'Git.Git', 'Tailscale.Tailscale' | ForEach-Object { Installer $_ }
  RechargerPath

  Etape '2/5 Code du studio'
  if (Test-Path (Join-Path $Repo '.git')) {
    git -C $Repo fetch origin $Branche; git -C $Repo checkout $Branche; git -C $Repo pull --ff-only origin $Branche
  } else {
    git clone -b $Branche https://github.com/stevetsala22/ptboard.git $Repo
  }
  Push-Location (Join-Path $Repo 'studio-server'); npm ci --omit=dev; Pop-Location

  Etape '3/5 Whisper (sous-titres automatiques)'
  $Outils = Join-Path $Data 'outils\whisper'
  if (-not (Get-ChildItem $Outils -Recurse -Filter whisper-cli.exe -ErrorAction SilentlyContinue)) {
    New-Item -ItemType Directory -Force $Outils | Out-Null
    $zip = Join-Path $env:TEMP 'whisper-bin-x64.zip'
    Invoke-WebRequest $Whisper -OutFile $zip -UseBasicParsing
    Expand-Archive $zip -DestinationPath $Outils -Force
  }
  Write-Host '  Le modèle de transcription (140 Mo) se téléchargera à la première vidéo.'

  Etape '4/5 Raccourci « Studio vidéo » sur le bureau'
  $lnk = Join-Path ([Environment]::GetFolderPath('Desktop')) 'Studio vidéo PT Board.lnk'
  $sh = (New-Object -ComObject WScript.Shell).CreateShortcut($lnk)
  $sh.TargetPath = Join-Path $Repo 'studio-server\windows\demarrer-studio.bat'
  $sh.WorkingDirectory = Join-Path $Repo 'studio-server'
  $sh.IconLocation = Join-Path $Repo 'favicon.ico'
  $sh.Save()

  Etape '5/5 Tailscale (accès depuis votre iPhone)'
  Write-Host '  1. Ouvrez Tailscale (icône près de l''horloge) et connectez-vous avec votre compte Google.'
  Write-Host '  2. Sur l''iPhone : installez l''app Tailscale (App Store) et connectez-vous avec le MÊME compte.'
  Write-Host '  3. Double-cliquez sur « Studio vidéo PT Board » sur le bureau : l''adresse du studio s''affiche.'
  Write-Host "`nInstallation terminée." -ForegroundColor Green
} catch {
  Write-Host "`nErreur : $($_.Exception.Message)" -ForegroundColor Red
  Write-Host 'Copiez ce message et envoyez-le à Claude.'
}
Read-Host "`nAppuyez sur Entrée pour fermer"
