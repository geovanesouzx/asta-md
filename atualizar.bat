@echo off
chcp 65001 >nul
title Atualizador do bot
setlocal EnableExtensions
cd /d "%~dp0"
set "BOT=%cd%"

echo ============================================
echo        ATUALIZADOR DO  ASTA MD
echo ============================================
echo.
echo Como usar: arraste o zip da versao nova em cima deste arquivo.
echo (ou deixe o zip na pasta Downloads e de dois cliques aqui)
echo.

if not exist "%BOT%\dados\src\index.js" (
  echo [ERRO] Este arquivo precisa ficar na pasta principal do bot ^(onde esta o package.json^).
  pause & exit /b 1
)

rem ---------- 1) acha o zip ----------
set "ZIP=%~1"
if "%ZIP%"=="" (
  for /f "delims=" %%F in ('powershell -NoProfile -Command "Get-ChildItem -Path ([Environment]::GetFolderPath('UserProfile') + '\Downloads') -Filter 'asta-md*.zip' -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 1 -ExpandProperty FullName"') do set "ZIP=%%F"
)
if "%ZIP%"=="" (
  echo [ERRO] Nao achei nenhum asta-md*.zip na pasta Downloads.
  echo Arraste o zip em cima do atualizar.bat.
  pause & exit /b 1
)
if not exist "%ZIP%" (
  echo [ERRO] O arquivo "%ZIP%" nao existe.
  pause & exit /b 1
)
echo Zip escolhido: %ZIP%
echo.
choice /c SN /m "Atualizar o bot com este zip? (S = sim, N = nao)"
if errorlevel 2 exit /b 0

rem ---------- 2) desliga o bot ----------
echo.
echo [1/5] Desligando o bot...
taskkill /FI "WINDOWTITLE eq ASTA MD*" /T /F >nul 2>&1
powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | Where-Object { $_.CommandLine -match 'dados[\\/]+src[\\/]+(\.scripts[\\/]+start\.js|connect\.js)' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"
timeout /t 3 >nul

rem ---------- 3) extrai ----------
echo [2/5] Extraindo o zip...
set "TMPX=%TEMP%\asta-md-atualizacao"
if exist "%TMPX%" rmdir /s /q "%TMPX%"
powershell -NoProfile -Command "Expand-Archive -LiteralPath $env:ZIP -DestinationPath $env:TMPX -Force"
if errorlevel 1 (
  echo [ERRO] Nao consegui extrair o zip. Ele pode estar corrompido, baixe de novo.
  pause & exit /b 1
)
set "NOVO="
for /f "delims=" %%P in ('powershell -NoProfile -Command "Get-ChildItem -Path $env:TMPX -Recurse -Filter package.json | Where-Object { Test-Path (Join-Path $_.DirectoryName 'dados\src\index.js') } | Sort-Object { $_.FullName.Length } | Select-Object -First 1 -ExpandProperty DirectoryName"') do set "NOVO=%%P"
if "%NOVO%"=="" (
  echo [ERRO] Esse zip nao parece ser do bot ^(nao achei o dados\src\index.js^).
  pause & exit /b 1
)

rem ---------- 4) guarda a versao atual e copia a nova ----------
echo [3/5] Guardando a versao atual em %TEMP%\asta-md-versao-anterior ...
set "ANT=%TEMP%\asta-md-versao-anterior"
if exist "%ANT%" rmdir /s /q "%ANT%"
robocopy "%BOT%\dados\src" "%ANT%\dados\src" /E /NFL /NDL /NJH /NJS /NP >nul
copy /y "%BOT%\package.json" "%ANT%\package.json" >nul 2>&1

echo [4/5] Copiando a versao nova ^(seus dados, a sessao e o config.json NAO sao mexidos^)...
fc /b "%BOT%\package.json" "%NOVO%\package.json" >nul 2>&1
set "MUDOU_PACOTES=%errorlevel%"
robocopy "%NOVO%" "%BOT%" /E /NFL /NDL /NJH /NJS /NP /XD "%NOVO%\dados\database" "%NOVO%\node_modules" "%NOVO%\.git" /XF config.json atualizar.bat >nul
if %errorlevel% GEQ 8 (
  echo [ERRO] Falha ao copiar os arquivos. Feche o que estiver usando a pasta do bot e tente de novo.
  pause & exit /b 1
)
if exist "%NOVO%\atualizar.bat" copy /y "%NOVO%\atualizar.bat" "%BOT%\atualizar.novo.bat" >nul

if not "%MUDOU_PACOTES%"=="0" (
  echo      As dependencias mudaram, instalando ^(pode demorar^)...
  call npm install
)

rem ---------- 5) testa e liga ----------
echo [5/5] Testando a versao nova...
call npm run testar
if errorlevel 1 (
  echo.
  echo [AVISO] O teste achou problema. O bot vai ligar mesmo assim
  echo         ^(se o index.js estiver quebrado, ele usa a ultima versao boa sozinho^).
  echo         A versao antiga ficou guardada em: %ANT%
  echo.
  pause
)
rmdir /s /q "%TMPX%" >nul 2>&1

echo.
echo Atualizado! Ligando o bot...
start "ASTA MD" cmd /c "%BOT%\iniciar.bat"
if exist "%BOT%\atualizar.novo.bat" (
  start "" /b cmd /c "timeout /t 2 >nul & move /y "%BOT%\atualizar.novo.bat" "%BOT%\atualizar.bat" >nul"
)
timeout /t 3 >nul
exit /b 0
