@echo off
cd /d "%~dp0"
if not exist mercacasa-db.json echo.>mercacasa-db.json
start "Merca Casa - Servidor" cmd /c "node server.js"
timeout /t 2 /nobreak >nul
start "" http://localhost:3000
