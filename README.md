# Casa Pinardi - Sistema de Gestión

Sistema completo de gestión para la casa de acogida "Casa Pinardi" para el control de destinatarios (niños y adolescentes).

## 🚀 Características

- **📊 Dashboard**: Estadísticas visuales con gráficos de condición de riesgo, distribución por edad, procedencia e ingresos por año
- **👤 Gestión de Destinatarios**: Formulario completo para agregar, editar y eliminar fichas de destinatarios
- **📸 Registro Fotográfico**: Grid visual con fotos de los destinatarios y filtros por estado
- **🔍 Búsqueda y Filtrado**: Búsqueda por nombre, apellido o código y filtros por estado
- **📄 Exportación PDF**: Generación de fichas individuales en formato PDF con el diseño oficial
- **🔐 Autenticación**: Sistema de login seguro con credenciales de administrador
- **💾 Backup**: Sistema de backup y restauración de la base de datos
- **☁️ Despliegue en la nube**: Configurado para despliegue en Render con PostgreSQL

## 🔐 Credenciales de Acceso

**Usuario:** `casapinardi`  
**Contraseña:** `casapinardi 2026`

## 📋 Requisitos Previos

- Node.js (v24.19.0 o superior)
- npm (incluido con Node.js)
- PostgreSQL (para desarrollo local) O usar Render para despliegue en la nube

## 🛠️ Instalación

### Opción 1: Desarrollo Local con PostgreSQL

1. **Instalar Node.js** (si no está instalado):
   ```bash
   winget install OpenJS.NodeJS.LTS
   ```

2. **Instalar PostgreSQL** (si no está instalado):
   - Descarga desde [postgresql.org](https://postgresql.org/download)
   - O usa Docker: `docker run --name casa-pinardi-db -e POSTGRES_PASSWORD=casapinardi -p 5432:5432 -d postgres`

3. **Navegar al directorio del proyecto**:
   ```bash
   cd "C:\Users\ceped\OneDrive\Desktop\Casa Pinardi ACTUALIZACIÓN"
   ```

4. **Instalar dependencias del backend**:
   ```bash
   cd backend
   npm install
   ```

5. **Configurar base de datos local**:
   - Crea una base de datos PostgreSQL llamada `casapinardi`
   - Configura la variable de entorno en `backend/.env`:
     ```
     DATABASE_URL=postgresql://usuario:password@localhost:5432/casapinardi
     ```

6. **Instalar dependencias del frontend**:
   ```bash
   cd ../frontend
   npm install
   ```

7. **Construir el frontend**:
   ```bash
   npm run build
   ```

### Opción 2: Despliegue en Render (Recomendado)

Sigue la guía completa en [DESPLIEGUE_RENDER.md](DESPLIEGUE_RENDER.md) para desplegar la aplicación en la nube con PostgreSQL gratuito.

## 🚀 Ejecución

### Desarrollo Local

```bash
cd backend
node server.js
```

El servidor se iniciará en `http://localhost:3000`

### En la Nube (Render)

Sigue las instrucciones en [DESPLIEGUE_RENDER.md](DESPLIEGUE_RENDER.md) para desplegar y acceder a tu aplicación en la nube.

## 📁 Estructura del Proyecto

```
Casa Pinardi ACTUALIZACIÓN/
├── backend/
│   ├── database/
│   │   └── casapinardi.db (Base de datos SQLite)
│   ├── node_modules/
│   ├── package.json
│   └── server.js (Servidor Express)
├── frontend/
│   ├── dist/ (Archivos de producción)
│   ├── node_modules/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Backup.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── DestinatarioForm.jsx
│   │   │   ├── Login.jsx
│   │   │   └── RegistroFotografico.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## 🎯 Funcionalidades Principales

### 1. Dashboard
- Visualización de estadísticas en tiempo real
- Gráficos de condición de riesgo, distribución por edad, procedencia e ingresos
- Resumen visual de la situación actual de la casa

### 2. Agregar/Editar Destinatario
- Formulario completo con todas las secciones:
  - Datos Personales (código, nombre, apellido, foto, etc.)
  - Datos Académicos (nivel académico, estado de estudios, lectura/escritura)
  - Datos de Origen (nacionalidad, idioma natal, procedencia)
  - Contacto y Ubicación (dirección, teléfono, familia/tutor)
  - Salud y Riesgos (condiciones de salud, condición de riesgo)
  - Religión y Sacramentos
  - Estatus y Fechas (estado, fecha de ingreso, notas)
  - Familia en el Centro

### 3. Registro Fotográfico
- Grid visual con fotos de todos los destinatarios
- Filtros por estado: Activo, Todos, Salida no consentida, Entregado a la familia, etc.
- Búsqueda por nombre, apellido o código
- Selección múltiple para exportación en lote
- Acciones rápidas: Editar, Exportar PDF, Eliminar

### 4. Exportación PDF
- Generación de fichas individuales en formato PDF
- Diseño oficial con el formato "salesianos CASA PINARDI"
- Incluye foto, estado y todos los datos del destinatario
- Exportación individual o en lote

### 5. Sistema de Backup
- Descarga de backup completo de la base de datos
- Restauración de backups previos
- Acceso restringido solo para administradores
- Archivos en formato SQLite

## 🔒 Seguridad

- Autenticación requerida para acceder al sistema
- Credenciales de administrador únicas
- Sistema de backup restringido
- Datos sensibles protegidos
- Base de datos local con SQLite

## 📊 Base de Datos

El sistema utiliza SQLite como base de datos, que se crea automáticamente en:
```
backend/database/casapinardi.db
```

La base de datos incluye:
- Tabla `destinatarios` con todos los campos del formulario
- Índices para optimizar búsquedas por estado, código, nombre y apellido
- Almacenamiento de fotos en formato BLOB
- Campos JSON para arrays (salud, sacramentos)

## 🎨 Diseño

- Interfaz moderna y responsiva
- Colores institucionales (gradiente púrpura/azul)
- Diseño limpio y profesional
- Adaptable a diferentes tamaños de pantalla
- Iconos y elementos visuales intuitivos

## 📝 Notas Importantes

1. **Primera Ejecución**: La base de datos se crea automáticamente al iniciar el servidor
2. **Backup Regular**: Se recomienda crear backups regularmente (al menos una vez por semana)
3. **Fotos**: Las fotos se almacenan en la base de datos en formato BLOB
4. **PDF Export**: Los PDFs se generan en el navegador usando jsPDF
5. **Selección Múltiple**: Puedes seleccionar múltiples destinatarios para exportar sus PDFs en lote

## 🐛 Solución de Problemas

### El servidor no inicia
- Verifica que Node.js esté instalado correctamente
- Asegúrate de que el puerto 3000 no esté en uso
- Revisa que las dependencias estén instaladas

### Error de conexión a la base de datos
- Verifica que la carpeta `backend/database` exista
- Asegúrate de tener permisos de escritura en la carpeta del proyecto

### Las fotos no se muestran
- Verifica que el formato de la imagen sea compatible (JPG, PNG)
- Revisa el tamaño del archivo (máximo recomendado: 5MB)

### El PDF no se genera correctamente
- Verifica que los datos del destinatario estén completos
- Revisa que el navegador tenga permisos para descargar archivos

## 📞 Soporte

Para cualquier problema o consulta técnica, contacta al administrador del sistema.

---

**Desarrollado para Casa Pinardi**  
© 2026 - Sistema de Gestión de Destinatarios