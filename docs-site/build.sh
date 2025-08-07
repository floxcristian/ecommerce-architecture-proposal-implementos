#!/bin/bash

# Script para construir y desplegar la documentación
# Este script construye el sitio estático de Astro Starlight

echo "🚀 Iniciando build de la documentación..."

# Verificar que estamos en el directorio correcto
if [ ! -f "astro.config.mjs" ]; then
    echo "❌ Error: No se encontró astro.config.mjs. Ejecuta este script desde el directorio docs-site/"
    exit 1
fi

# Limpiar build anterior
echo "🧹 Limpiando build anterior..."
rm -rf dist/

# Instalar dependencias si es necesario
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependencias..."
    npm install
fi

# Construir el sitio
echo "🔨 Construyendo el sitio..."
npm run build

# Verificar que el build fue exitoso
if [ $? -eq 0 ]; then
    echo "✅ Build completado exitosamente!"
    echo "📁 Los archivos están en el directorio: dist/"
    echo ""
    echo "Para probar localmente:"
    echo "  npm run preview"
    echo ""
    echo "Para desplegar en GitHub Pages:"
    echo "  1. Sube los cambios a GitHub"
    echo "  2. Ve a Settings > Pages"
    echo "  3. Configura source como GitHub Actions"
    echo "  4. El workflow automático desplegará el sitio"
else
    echo "❌ Error durante el build"
    exit 1
fi
