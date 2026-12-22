@echo off
chcp 65001 >nul
title Studio vidéo PT Board
rem Démarre le studio sur ce PC. Laissez la fenêtre ouverte pendant l'utilisation.
set "STUDIO_DATA=%USERPROFILE%\StudioPTBoard"
set "WHISPER_BIN="
for /r "%STUDIO_DATA%\outils\whisper" %%f in (whisper-cli.exe) do if exist "%%f" set "WHISPER_BIN=%%f"
if not defined WHISPER_BIN echo Attention : Whisper introuvable, relancez installer.ps1 (sinon pas de sous-titres automatiques).
set "TS=C:\Program Files\Tailscale\tailscale.exe"
if exist "%TS%" (
  "%TS%" serve --bg 8080
) else (
  echo Tailscale introuvable : le studio ne sera accessible que sur ce PC.
)
cd /d "%~dp0.."
node src\index.js
echo.
echo Le studio s'est arrêté.
pause
