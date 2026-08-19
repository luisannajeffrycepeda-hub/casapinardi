# 🚀 SUBIR A NETLIFY - 3 PASOS

## PASO 1: Entra a Netlify
1. Ve a [netlify.com](https://netlify.com)
2. "Add new site" → "Import an existing project"
3. Conecta tu GitHub
4. Selecciona `casapinardi`

## PASO 2: Configura FaunaDB
1. En Netlify, ve a "Site settings" → "Integration" → "FaunaDB"
2. Haz clic en "Install FaunaDB"
3. "Create new database" → Nombre: `casa-pinardi`
4. Copia el "Fauna Secret Key"

## PASO 3: Variable de entorno
1. En Netlify, ve a "Site settings" → "Environment variables"
2. Agrega: `FAUNA_SECRET` = (pega el key que copiaste)
3. Haz clic en "Deploy site"

## ¡LISTO!
Tu aplicación estará en: `https://tu-sitio.netlify.app`

## Primera vez: Configurar base de datos
1. Entra a: `https://tu-sitio.netlify.app/.netlify/functions/setup-fauna`
2. Esto creará la colección automáticamente

## Credenciales
- Usuario: `casapinardi`
- Contraseña: `casapinardi 2026`