@echo off
setlocal
cd /d "%~dp0"
node scripts/publish-latest.mjs
set "publishResult=%errorlevel%"
echo.
if not "%publishResult%"=="0" echo A publicacao nao foi concluida. Leia a mensagem acima.
pause
exit /b %publishResult%
