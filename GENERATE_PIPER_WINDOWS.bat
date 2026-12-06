@echo off
cd /d "%~dp0"
py -m venv .piper-env
if errorlevel 1 goto fail
.piper-env\Scripts\python.exe -m pip install piper-tts
if errorlevel 1 goto fail
.piper-env\Scripts\python.exe generate_piper.py
if errorlevel 1 goto fail
echo Done. Open WESTHAVEN_OFFLINE.html.
pause
exit /b 0
:fail
echo Piper setup failed. The game still works with subtitles.
pause
exit /b 1
