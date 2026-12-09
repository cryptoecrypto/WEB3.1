#!/usr/bin/env bash
cd "$(dirname "$0")"
echo "Instalando dependencias (so na primeira vez)..."
python3 -m pip install -r requirements.txt
echo "Abrindo a colmeia..."
python3 enxame_pet.py
