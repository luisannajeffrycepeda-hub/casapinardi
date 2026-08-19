# 🚀 Despliegue en Render - Casa Pinardi

Guía paso a paso para desplegar el sistema de Casa Pinardi en Render.

## 📋 Requisitos Previos

1. **Cuenta en GitHub** - Necesitas una cuenta de GitHub
2. **Cuenta en Render** - Regístrate en [render.com](https://render.com)
3. **Código del proyecto** - Asegúrate de tener todo el código listo

## 🔄 Paso 1: Subir el código a GitHub

### 1.1 Crear un nuevo repositorio en GitHub
1. Ve a [github.com](https://github.com) e inicia sesión
2. Haz clic en el botón "+" y selecciona "New repository"
3. Nombre del repositorio: `casa-pinardi` (o el que prefieras)
4. Selecciona "Public" o "Private" según tu preferencia
5. Haz clic en "Create repository"

### 1.2 Subir el código a GitHub

Abre una terminal en tu computadora y navega al proyecto:

```bash
cd "C:\Users\ceped\OneDrive\Desktop\Casa Pinardi ACTUALIZACIÓN"
```

Inicializa git y sube el código:

```bash
git init
git add .
git commit -m "Initial commit - Casa Pinardi Sistema de Gestión"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/casa-pinardi.git
git push -u origin main
```

**Importante:** Reemplaza `TU_USUARIO` con tu nombre de usuario de GitHub.

## 🎯 Paso 2: Configurar Render

### 2.1 Crear cuenta en Render
1. Ve a [render.com](https://render.com)
2. Haz clic en "Sign Up"
3. Conecta tu cuenta de GitHub
4. Completa el registro

### 2.2 Crear el servicio web
1. En el dashboard de Render, haz clic en "New +"
2. Selecciona "Web Service"
3. Conecta tu repositorio de GitHub (`casa-pinardi`)
4. Render detectará automáticamente que es un proyecto Node.js

### 2.3 Configurar el servicio web

**Configuración básica:**
- **Name:** `casa-pinardi` (o el nombre que prefieras)
- **Region:** Selecciona la región más cercana a ti
- **Branch:** `main`
- **Runtime:** `Node`
- **Build Command:** `cd backend && npm install`
- **Start Command:** `cd backend && node server.js`

**Configuración avanzada:**
1. Haz clic en "Advanced"
2. En "Environment Variables", agrega:
   - `NODE_VERSION`: `18` (o la versión que estés usando)
   - `PORT`: `10000` (Render usa este puerto por defecto)

### 2.4 Crear la base de datos PostgreSQL

1. En el dashboard de Render, haz clic en "New +"
2. Selecciona "PostgreSQL"
3. **Name:** `casa-pinardi-db`
4. **Database:** `casapinardi`
5. **User:** `casapinardi`
6. **Region:** La misma región que el servicio web
7. **Plan:** Selecciona "Free" (gratis hasta 90 días)

### 2.5 Conectar la base de datos al servicio web

1. Ve a tu servicio web `casa-pinardi`
2. Haz clic en "Environment"
3. Agrega una nueva variable de entorno:
   - **Key:** `DATABASE_URL`
   - **Value:** (esta se llenará automáticamente desde la base de datos)
4. O usa el archivo `render.yaml` que ya está configurado

## 🚀 Paso 3: Desplegar

### 3.1 Despliegue automático
Una vez que hayas conectado el repositorio y configurado todo:

1. Render comenzará el despliegue automáticamente
2. Puedes ver el progreso en la pestaña "Events"
3. El despliegue tomará unos minutos

### 3.2 Verificar el despliegue
1. Cuando el despliegue esté completo, verás un mensaje "Deploy successful"
2. Haz clic en la URL proporcionada (ej: `https://casa-pinardi.onrender.com`)
3. ¡Tu aplicación debería estar funcionando!

## 🔧 Paso 4: Configurar el frontend

El servidor ya está configurado para servir el frontend automáticamente desde la carpeta `dist/`. Asegúrate de:

1. El frontend esté construido: `cd frontend && npm run build`
2. La carpeta `frontend/dist` exista
3. Los archivos estén en el repositorio de GitHub

## 📝 Paso 5: Probar la aplicación

1. Accede a tu URL de Render
2. Inicia sesión con las credenciales:
   - **Usuario:** `casapinardi`
   - **Contraseña:** `casapinardi 2026`
3. Prueba las funcionalidades:
   - Dashboard
   - Agregar destinatario
   - Registro fotográfico
   - Exportación PDF
   - Backup

## 🔄 Actualizaciones futuras

Cuando hagas cambios en el código:

1. Haz commit y push a GitHub:
   ```bash
   git add .
   git commit -m "Descripción de los cambios"
   git push
   ```

2. Render detectará los cambios automáticamente y desplegará la nueva versión

## 🛠️ Solución de problemas

### El despliegue falla
- Revisa los logs en la pestaña "Events" de Render
- Verifica que el build command y start command sean correctos
- Asegúrate de que todas las dependencias estén en package.json

### Error de conexión a la base de datos
- Verifica que la variable de entorno `DATABASE_URL` esté configurada
- Asegúrate de que la base de datos PostgreSQL esté corriendo
- Revisa que la base de datos esté en la misma región que el servicio web

### El frontend no se carga
- Verifica que la carpeta `frontend/dist` exista
- Asegúrate de que el build se haya completado correctamente
- Revisa que los archivos estáticos estén en el lugar correcto

### La aplicación responde lentamente
- Render Free tiene limitaciones de rendimiento
- Considera actualizar a un plan de pago para mejor rendimiento
- Optimiza las consultas a la base de datos

## 💡 Consejos adicionales

1. **Monitoreo:** Usa los logs de Render para monitorear la aplicación
2. **Backup:** Configura backups automáticos en PostgreSQL
3. **Dominio personalizado:** Puedes conectar un dominio propio en Render
4. **SSL:** Render proporciona SSL gratuito automáticamente
5. **Variables de entorno:** Usa variables de entorno para configuración sensible

## 📞 Soporte

- Documentación de Render: [render.com/docs](https://render.com/docs)
- Soporte de Render: [render.com/support](https://render.com/support)

---

**¡Tu aplicación de Casa Pinardi estará funcionando en la nube!** 🎉