# NotaVista — proyecto completo

Resumen rápido
- Frontend: React + Vite en `frontend/notavista-frontend` (interfaz para subir Excel y consultar notas).
- Backend (principal): FastAPI app en `backend/notavista_backend/app.py` (API consolidada para desarrollo/hosting tradicional).
- Backend (serverless): Handlers Flask en `api/*.py` (adaptados para desplegar en Vercel como funciones Python). Estos usan SQLAlchemy y leen `DATABASE_URL` para Postgres en producción; caen a SQLite en `/tmp/app.db` para pruebas locales.

Este README explica cómo ejecutar y probar localmente, qué archivos importantes hay, cómo desplegar en Vercel y recomendaciones de producción (usar Postgres gestionado). Incluye comandos PowerShell listos para copiar.

## Estructura principal

- `frontend/notavista-frontend/` — código React + Vite. Ejecutar `pnpm install` o `npm install`, `pnpm dev` / `npm run dev` para desarrollo y `pnpm build` / `npm run build` para generar `dist`.
- `backend/notavista_backend/` — FastAPI app (archivo principal: `app.py`) pensado para ejecutarse con `uvicorn` (útil si prefieres un servidor dedicado como Render/Railway).
- `api/` — Handlers serverless (Flask) listos para Vercel: `universidades.py`, `cursos.py`, `nota.py`, `stats.py`, `upload.py`. También contiene `db.py` y `models.py` (SQLAlchemy). `api/requirements.txt` especifica paquetes para Vercel.
- `scripts/smoke_test_api.py` — script para pruebas locales rápidas (usa Flask test client para verificar handlers).

## Requisitos
- Windows / PowerShell (las instrucciones a continuación están en PowerShell). 
- Python 3.11+ (recomendado). En el repo se usó 3.12/3.13 en desarrollo, pero para compatibilidad con pandas/os debería usarse 3.10–3.11 en producción si te preocupa estabilidad.
- Node.js 16+ y pnpm or npm para el frontend.

## Variables de entorno críticas
- `DATABASE_URL` — URL de la base de datos en producción (Postgres). Ejemplo: `postgresql://user:pass@host:5432/dbname`.
- `VITE_API_URL` — URL pública del API que usa el frontend (por ejemplo `https://api.midominio.com` o `https://<tu-proyecto>.vercel.app`).

Nota: Si `DATABASE_URL` no está presente, los handlers serverless caerán a `sqlite:/// /tmp/app.db` (solo para pruebas locales). No uses SQLite en producción.

## Instalación y ejecución local (paso a paso)

1) Configurar Python virtualenv y dependencias backend (FastAPI) — recomendado para desarrollo del backend dedicado

```powershell
cd "D:\Mis aplicaciones\notavista\backend\notavista_backend"
python -m venv .venv
. .venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
# Si usas el alternate list (requirements_new.txt) revisa su contenido
```

Arrancar el FastAPI (desarrollo):

```powershell
# desde backend/notavista_backend
uvicorn app:app --host 0.0.0.0 --port 5000 --reload
```

2) Ejecutar los handlers serverless localmente (sin desplegar) — útil para tests y para ver cómo funcionarán en Vercel

```powershell
cd "D:\Mis aplicaciones\notavista"
# instala dependencias mínimas para los handlers
python -m pip install --user -r api/requirements.txt
# Ejecutar el script de smoke-test (usa Flask test client)
python scripts\smoke_test_api.py
# Resultado esperado: status 200 y JSON con universidades (vacío si la DB está vacía)
```

3) Ejecutar frontend en modo desarrollo

```powershell
cd "D:\Mis aplicaciones\notavista\frontend\notavista-frontend"
# Si usas pnpm:
pnpm install
pnpm dev
# o con npm
npm install
npm run dev
```

Si quieres probar la integración local (frontend → API), ajusta `VITE_API_URL` en `.env.local` del frontend a `http://localhost:5000` (si usas FastAPI) o al URL donde sirvas los handlers.

## Deploy a Vercel (Frontend + serverless API)

Resumen recomendado (rápido):

1. Provisión de base de datos Postgres (Railway / Supabase / PlanetScale): crear proyecto y obtener `DATABASE_URL`.
2. En Vercel: crear un nuevo proyecto y conectar el repo. En Settings > Environment Variables, añadir `DATABASE_URL` con el valor de Postgres. Añadir `VITE_API_URL` apuntando a la URL de tu despliegue Vercel (ej. `https://<tu-proyecto>.vercel.app`).
3. El `vercel.json` que ya está en el repo está configurado para:
	 - Construir `frontend/notavista-frontend` como `@vercel/static-build`.
	 - Construir `api/*.py` usando `@vercel/python` (cada `api/<name>.py` se convierte en un endpoint serverless).

Notas importantes sobre Vercel y DB:
- No uses SQLite en Vercel (ephemeral filesystem). Configura `DATABASE_URL` con tu Postgres gestionado.
- Si usas PlanetScale, revisa la documentación sobre conexiones directas y/o proxies (PlanetScale tiene recomendaciones específicas para serverless). Railway y Supabase son compatibles directamente con `psycopg2`/SQLAlchemy.

## Deploy alternativo (backend FastAPI dedicado)

Si prefieres no usar serverless en Vercel para el backend, despliega `backend/notavista_backend/app.py` en Render / Railway / Fly / Heroku. Allí puedes usar SQLite para desarrollo, pero en producción usa Postgres y configura `DATABASE_URL`.

Ejemplo (local dev):

```powershell
# desde backend folder (con venv activo)
uvicorn app:app --host 0.0.0.0 --port 5000 --reload
```

## Endpoints disponibles (resumen)
- Serverless Flask handlers (`api/*.py`):
	- GET /api/universidades → lista de universidades
	- GET /api/cursos?universidad=... → lista de cursos
	- GET /api/nota?universidad=...&curso=...&codigo=... → obtener nota
	- GET /api/stats → estadísticas (total_records, universidades_count)
	- POST /api/upload → subir `.xlsx` (form field `file`)
- FastAPI consolidated app (`backend/notavista_backend/app.py`) expone rutas equivalentes bajo `/api/*` y un `/health` endpoint.

## Tests y smoke checks
- `scripts/smoke_test_api.py` — test local para los handlers (usa Flask test client). Ejecuta:

```powershell
cd "D:\Mis aplicaciones\notavista"
python scripts\smoke_test_api.py
```

## Seguridad y producción
- Protege el endpoint `/api/upload` con algún mecanismo de autenticación (API key, token) antes de aceptar uploads en producción. Actualmente no hay auth.
- Configura backups para tu Postgres y monitoreo de conexiones.
- Considera usar Alembic para migraciones si el modelo cambia.

## Mantenimiento y próximos pasos sugeridos
- Añadir migraciones Alembic para `api/models.py` / `backend` models.
- Añadir pruebas unitarias para endpoints (pytest + requests / testclient).
- Añadir una política simple de API key para `/api/upload` y para acciones administrativas.
- Crear un workflow de CI (GitHub Actions) que:
	- Ejecute `pnpm build` para el frontend.
	- Ejecute el smoke-test para los handlers.
	- (Opcional) Despliegue automático a Vercel si los checks pasan.

## Problemas conocidos y notas del desarrollador
- Vercel: no persistir archivos locales; usar Postgres gestionado.
- Dependencias: algunas versiones de pandas/numpy pueden ser sensibles a la versión de Python; si ves problemas en 3.13, intenta con 3.11.
- Rutas y archivos duplicados: el repo contiene tanto el backend FastAPI como los handlers serverless. Decide cuál mantener como "primario" para despliegue y limpieza posterior.

## Quién hizo qué / cambios recientes
- Se añadieron handlers serverless en `api/` y `api/requirements.txt` para desplegar en Vercel.
- Se refactorizó `backend/notavista_backend/app.py` (salud `/health` endpoint) y se limpió código de rutas.

## Contacto / ayuda
Si quieres, puedo:
- Añadir protección por API key en `/api/upload` y un ejemplo de cliente que lo use.
- Añadir un pequeño workflow de GitHub Actions para build + smoke-test.
- Guiarte para crear una base de datos gratuita en Railway o Supabase y actualizar `vercel` con `DATABASE_URL`.

---
README generado automáticamente por la herramienta de mantenimiento del proyecto. Si quieres que lo traduzca al inglés o que lo acorte, dímelo y lo hago.

# NotaVista - Sistema de Consulta de Calificaciones

NotaVista es una aplicación web full-stack que permite a administradores subir hojas de cálculo con calificaciones estudiantiles y a estudiantes consultar sus notas mediante universidad, curso y código personal.

## 🚀 Características

- **Interfaz de Administración**: Sube archivos Excel (.xlsx) con calificaciones
- **Consulta de Estudiantes**: Busca calificaciones por universidad, curso y código
- **Diseño Responsive**: Funciona perfectamente en dispositivos móviles y desktop
- **Validación de Datos**: Validación completa de archivos y formularios
- **Interfaz Moderna**: Diseño limpio con Tailwind CSS y componentes shadcn/ui

## 🛠️ Tecnologías

### Frontend
- **React 18** con Vite
- **Tailwind CSS** para estilos
- **shadcn/ui** para componentes
- **Lucide React** para iconos

### Backend
- **FastAPI** (Python)
- **SQLAlchemy** para base de datos
- **Pandas** para procesamiento de Excel
- **Uvicorn** para servidor ASGI

### Base de Datos
- **SQLite** (desarrollo)
- Fácilmente configurable para PostgreSQL/MySQL en producción

## 📋 Requisitos

- Python 3.9+
- Node.js 18+
- npm

## 🚀 Instalación y Uso

### Opción 1: Desarrollo Local

#### Backend
```bash
cd backend/notavista_backend
python -m venv venv
# En Windows: venv\Scripts\activate
source venv/bin/activate
pip install -r requirements.txt
python src/main.py
```

#### Frontend
```bash
cd frontend/notavista-frontend
npm install --legacy-peer-deps
npm run dev
```

La aplicación estará disponible en:
- Frontend: http://localhost:5173
- Backend API: http://localhost:8000

### Opción 2: Despliegue en Producción

#### Frontend en Vercel
1. Sube el código a GitHub
2. Conecta el repo a Vercel
3. Configura la variable de entorno `VITE_API_URL` con la URL del backend
4. Despliega

#### Backend en Railway
1. Sube el código del backend a GitHub
2. Conecta a Railway
3. Railway detectará automáticamente el requirements.txt y desplegará
4. Obtén la URL del backend y configúrala en el frontend
```bash
cd frontend/notavista-frontend
pnpm install
pnpm run dev
```

La aplicación estará disponible en:
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

### Opción 2: Docker Compose

```bash
# Desde el directorio raíz del proyecto
docker-compose up --build
```

La aplicación estará disponible en:
- Frontend: http://localhost
- Backend API: http://localhost:5000

## 📊 Formato del Archivo Excel

El archivo Excel debe contener las siguientes columnas:

| Columna | Tipo | Requerido | Descripción |
|---------|------|-----------|-------------|
| `universidad` | Texto | ✅ | Nombre de la universidad |
| `curso` | Texto | ✅ | Nombre del curso |
| `codigo` | Texto | ✅ | Código único del estudiante |
| `nota` | Número | ✅ | Calificación numérica |
| `nombre` | Texto | ❌ | Nombre del estudiante (opcional) |

### Ejemplo de archivo Excel:

| universidad | curso | codigo | nombre | nota |
|-------------|-------|--------|--------|------|
| Universidad Nacional | Matemáticas I | EST001 | Juan Pérez | 8.5 |
| Universidad Nacional | Física I | EST002 | María García | 9.2 |
| Universidad Tecnológica | Programación I | EST003 | Carlos López | 7.8 |

## 🎯 Uso de la Aplicación

### Para Administradores

1. Accede al **Panel de Administración**
2. Selecciona un archivo Excel (.xlsx) con el formato correcto
3. Haz clic en **Subir Archivo**
4. Revisa el resumen de registros procesados y errores (si los hay)

### Para Estudiantes

1. Accede a **Consultar Calificaciones**
2. Selecciona tu **Universidad** de la lista
3. Selecciona tu **Curso** (se carga automáticamente según la universidad)
4. Ingresa tu **Código de Estudiante**
5. Haz clic en **Consultar Nota**

## 🔧 Configuración

### Variables de Entorno

#### Backend
- `FLASK_ENV`: Entorno de Flask (development/production)
- `SECRET_KEY`: Clave secreta para Flask
- `DATABASE_URL`: URL de la base de datos (opcional)

#### Frontend
- Las configuraciones se manejan a través de `vite.config.js`

### Personalización

#### Colores del Tema
Los colores principales se pueden modificar en `src/App.css`:
- Azul principal: `#1e40af`
- Fondo: `#ffffff`
- Acentos: `#dbeafe`

#### Límites de Archivo
- Tamaño máximo: 16MB
- Formatos permitidos: .xlsx

## 🐳 Despliegue

### Docker
```bash
# Construir y ejecutar
docker-compose up --build -d

# Ver logs
docker-compose logs -f

# Detener
docker-compose down
```

### Producción
Para producción, considera:
- Usar PostgreSQL en lugar de SQLite
- Configurar un servidor web (nginx/Apache) como proxy reverso
- Implementar HTTPS
- Configurar variables de entorno apropiadas

## 📁 Estructura del Proyecto

```
notavista/
├── backend/
│   └── notavista_backend/
│       ├── src/
│       │   ├── models/          # Modelos de datos
│       │   ├── routes/          # Rutas de la API
│       │   ├── static/          # Archivos estáticos
│       │   └── main.py          # Punto de entrada
│       ├── requirements.txt
│       └── Dockerfile
├── frontend/
│   └── notavista-frontend/
│       ├── src/
│       │   ├── components/      # Componentes React
│       │   ├── lib/            # Utilidades
│       │   └── App.jsx         # Componente principal
│       ├── package.json
│       ├── Dockerfile
│       └── nginx.conf
├── docker-compose.yml
├── ejemplo_calificaciones.xlsx  # Archivo de ejemplo
└── README.md
```

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📝 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 🆘 Soporte

Si encuentras algún problema o tienes preguntas:

1. Revisa la documentación
2. Busca en los issues existentes
3. Crea un nuevo issue con detalles del problema

## 🎉 Características Futuras

- [ ] Autenticación de usuarios
- [ ] Exportación de reportes en PDF
- [ ] Dashboard con estadísticas
- [ ] Notificaciones por email
- [ ] API REST completa
- [ ] Soporte para múltiples formatos de archivo
- [ ] Historial de calificaciones
- [ ] Integración con sistemas universitarios

---

Desarrollado con ❤️ para facilitar la gestión de calificaciones universitarias.

