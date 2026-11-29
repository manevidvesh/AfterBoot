@echo off
title The Tara & Dhruv Project - KeepsakeOS
cd /d "%~dp0"
echo Starting KeepsakeOS server with custom 404 support on http://127.0.0.1:4173 ...
start "" "http://127.0.0.1:4173"
python server.py 4173
pause
