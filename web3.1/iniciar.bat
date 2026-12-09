@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Instalando dependencias (so na primeira vez)...
python -m pip install -r requirements.txt
echo Abrindo a colmeia...
python enxame_pet.py
pause
