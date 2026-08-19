# 🚀 Despliegue en Netlify - Casa Pinardi

Guía paso a paso para desplegar el sistema de Casa Pinardi en Netlify con Supabase.

## 📋 Requisitos Previos

1. **Cuenta en GitHub** - Con el código ya subido
2. **Cuenta en Netlify** - Regístrate en [netlify.com](https://netlify.com)
3. **Cuenta en Supabase** - Regístrate en [supabase.com](https://supabase.com) (gratuito)

## 🎯 Paso 1: Configurar Supabase (Base de datos PostgreSQL)

### 1.1 Crear proyecto en Supabase
1. Ve a [supabase.com](https://supabase.com) e inicia sesión
2. Haz clic en "New Project"
3. **Nombre:** `casa-pinardi`
4. **Database Password:** Elige una contraseña segura (guárdala)
5. **Region:** Selecciona la región más cercana a ti
6. Haz clic en "Create new project"

### 1.2 Obtener la URL de conexión
1. En tu proyecto de Supabase, ve a "Settings" → "Database"
2. Copia la "Connection string" que tiene este formato:
   ```
   postgresql://postgres:[TU-PASSWORD]@db.[TU-PROYECTO].supabase.co:5432/postgres
   ```

### 1.3 Crear la tabla de destinatarios
1. En Supabase, ve a "SQL Editor" → "New Query"
2. Ejecuta este script SQL:

```sql
CREATE TABLE destinatarios (
  id SERIAL PRIMARY KEY,
  codigo TEXT UNIQUE NOT NULL,
  nombre TEXT NOT NULL,
  apellido TEXT NOT NULL,
  apodo TEXT,
  fechaNacimiento TEXT,
  foto TEXT,
  nivelAcademico TEXT,
  estudiandoActualmente TEXT,
  sabeLeerEscribir TEXT,
  nacionalidad TEXT,
  nacionalidadOtra TEXT,
  idiomaNatal TEXT,
  idiomaNatalOtro TEXT,
  procedencia TEXT,
  direccionActual TEXT,
  telefono TEXT,
  familiaTutor TEXT,
  familiaTutorOtro TEXT,
  salud TEXT,
  condicionRiesgo TEXT,
  religion TEXT,
  religionOtra TEXT,
  sacramentos TEXT,
  estado TEXT DEFAULT 'Activo',
  fechaIngreso TEXT,
  notaIngreso TEXT,
  tieneFamiliaCentro TEXT,
  nombresRelacion TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_estado ON destinatarios(estado);
CREATE INDEX idx_codigo ON destinatarios(codigo);
CREATE INDEX idx_nombre ON destinatarios(nombre);
CREATE INDEX idx_apellido ON destinatarios(apellido);
```

## 🌐 Paso 2: Desplegar en Netlify

### 2.1 Conectar repositorio a Netlify
1. Ve a [netlify.com](https://netlify.com) e inicia sesión
2. Haz clic en "Add new site" → "Import an existing project"
3. Conecta tu cuenta de GitHub
4. Selecciona el repositorio `casapinardi`

### 2.2 Configurar build settings
Netlify detectará automáticamente que es un proyecto Vite. Configura:

**Build settings:**
- **Build command:** `npm run build`
- **Publish directory:** `dist`

### 2.3 Configurar variables de entorno
1. En "Site settings" → "Environment variables"
2. Agrega estas variables:

**DATABASE_URL:**
```
postgresql://postgres:[TU-PASSWORD]@db.[TU-PROYECTO].supabase.co:5432/postgres
```
(Reemplaza con tu connection string de Supabase)

### 2.4 Desplegar
1. Haz clic en "Deploy site"
2. Netlify construirá y desplegará tu aplicación
3. Espera unos minutos (puede tardar 5-10 minutos la primera vez)

## 🎉 Paso 3: Verificar despliegue

1. Cuando termine el despliegue, Netlify te dará una URL como:
   `https://tu-sitio.netlify.app`

2. Accede a tu URL y prueba:
   - Login con: `casapinardi` / `casapinardi 2026`
   - Dashboard
   - Agregar destinatario
   - Registro fotográfico

## 🔄 Actualizaciones futuras

Cuando hagas cambios en el código:

1. Haz commit y push a GitHub:
   ```bash
   git add .
   git commit -m "Descripción de cambios"
   git push
   ```

2. Netlify detectará los cambios automáticamente y desplegará

## 🛠️ Solución de problemas

### Error de conexión a la base de datos
- Verifica que la variable `DATABASE_URL` sea correcta
- Asegúrate de que el proyecto de Supabase esté activo
- Revisa que la contraseña sea correcta

### Las funciones no responden
- Revisa los logs en Netlify (Functions → Logs)
- Verifica que las dependencias estén instaladas
- Asegúrate de que la ruta de las funciones sea correcta

### El frontend no se carga
- Verifica que el build se haya completado correctamente
- Revisa que el directorio de publicación sea `dist`
- Limpia el caché del navegador

### Error de CORS
- Las funciones ya tienen configuración CORS
- Verifica que los headers estén correctos en las respuestas

## 💡 Consejos adicionales

1. **Monitoreo:** Usa los logs de Netlify para monitorear la aplicación
2. **Dominio personalizado:** Puedes conectar un dominio propio en Netlify
3. **Formas:** Puedes agregar formularios de contacto con Netlify Forms
4. **Analytics:** Netlify ofrece analytics gratuito
5. **HTTPS:** Netlify proporciona SSL gratuito automáticamente

## 📞 Soporte

- Documentación de Netlify: [netlify.com/docs](https://netlify.com/docs)
- Documentación de Supabase: [supabase.com/docs](https://supabase.com/docs)
- Soporte de Netlify: [netlify.com/support](https://netlify.com/support)

---

**¡Tu aplicación de Casa Pinardi estará funcionando en Netlify!** 🎉