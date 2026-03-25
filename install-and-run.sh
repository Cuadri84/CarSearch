#!/usr/bin/env bash
# ============================================================
#  CarImport Analyzer — Script de instalación
#  Instala dependencias y arranca el servidor de desarrollo
# ============================================================
set -e

echo "🚗  CarImport Analyzer — Setup"
echo "================================"

# Verificar Node >= 18
NODE_VERSION=$(node -v 2>/dev/null | cut -d'v' -f2 | cut -d'.' -f1)
if [ -z "$NODE_VERSION" ] || [ "$NODE_VERSION" -lt 18 ]; then
  echo "❌ Se requiere Node.js >= 18. Versión actual: $(node -v 2>/dev/null || echo 'no instalado')"
  exit 1
fi
echo "✅ Node.js $(node -v)"

# Instalar dependencias
echo ""
echo "📦 Instalando dependencias..."
npm install

echo ""
echo "✅ Dependencias instaladas correctamente"
echo ""
echo "🚀 Iniciando servidor de desarrollo..."
echo "   La app estará disponible en: http://localhost:9000"
echo ""

npm run dev
