@echo off
echo.
echo  CarImport Analyzer - Setup de Windows
echo =========================================
echo.

node --version >nul 2>&1
IF ERRORLEVEL 1 (
  echo ERROR: Node.js no esta instalado. Descargalo desde https://nodejs.org
  pause
  exit /b 1
)

echo Instalando dependencias...
call npm install

echo.
echo Dependencias instaladas. Iniciando servidor...
echo La app estara disponible en: http://localhost:9000
echo.

call npm run dev
