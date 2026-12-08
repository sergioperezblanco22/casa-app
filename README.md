# CASA — Organización familiar (v2 con Supabase)

App privada para organizar la casa entre Mamá, Papá y tú. Ahora con **base de datos compartida en la nube** (Supabase), **login individual** y **calendario familiar**.

## Qué incluye esta versión
- Login individual con correo y contraseña (Supabase Auth)
- Calendario familiar con eventos citas (FullCalendar)
- Tareas con responsable, fecha y estado
- Lista de la compra compartida
- Gastos del hogar con total en EUR
- Tablón de avisos
- Menú semanal
- Sincronización en tiempo real entre los 3 teléfonos
- PWA instalable (service worker + manifest)

## Cómo ponerla en marcha

### 1. Crear proyecto en Supabase
1. Ve a [supabase.com](https://supabase.com) y crea un proyecto gratuito.
2. En el **SQL Editor**, pega el contenido de `schema.sql` y ejecútalo. Esto crea las tablas y las políticas de seguridad.
3. En **Authentication → Settings**, desactiva **"Enable email confirmations"** (para que no tengan que verificar correos en pruebas familiares).
4. Copia **Project URL** y **anon public key**.

### 2. Configurar credenciales en la app
Edita `app.js` y rellena al principio:

```js
const SUPABASE_URL = 'https://tu-proyecto.supabase.co';
const SUPABASE_ANON_KEY = 'tu-clave-anon-publica';
```

> ⚠️ Como este repositorio es privado, puedes subirlo así para empezar. En producción, mueve estas claves a un archivo `.env` que no se suba a Git.

### 3. Subir a GitHub y desplegar
```powershell
git add .
git commit -m "feat: conexión a Supabase, login, calendario y sincronización"
git push
```

Luego activa **GitHub Pages** en la configuración del repositorio (fuente: rama `main` o carpeta `/docs`). La web estará en HTTPS, necesario para instalarla como PWA.

### 4. Instalar en los teléfonos
En Android, abre la URL HTTPS en Chrome → menú → **Instalar aplicación** / **Añadir a pantalla de inicio**.
En iPhone, Safari → **Compartir** → **Agregar a pantalla de inicio**.

## Privacidad
Solo las cuentas que creéis en la app pueden leer/escribir vuestros datos. No hay analítica de terceros.