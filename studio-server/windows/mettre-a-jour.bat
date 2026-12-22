@echo off
chcp 65001 >nul
title Mise à jour du studio vidéo
cd /d "%~dp0..\.."
git pull --ff-only
cd studio-server
call npm ci --omit=dev
echo.
echo Mise à jour terminée. Relancez « Studio vidéo PT Board ».
pause
