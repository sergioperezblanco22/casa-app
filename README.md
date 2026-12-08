# CASA — primera versión funcional

## Qué incluye
- Inicio con resumen de tareas y próximos eventos.
- Selector de persona (Mamá, Papá, Yo).
- Agenda básica.
- Tareas con responsable y fecha.
- Lista de la compra.
- Registro de gastos y resumen.
- Tablón familiar.
- Menú semanal.
- Guardado local en el navegador.
- Base para instalar como PWA y abrir sin conexión después de la primera carga.

## Importante: límite de esta primera entrega
Esta versión guarda los datos en el almacenamiento local del navegador (`localStorage`). **No sincroniza entre los tres teléfonos** y no envía notificaciones push. Es un prototipo funcional para probar pantallas y flujos, no todavía la versión familiar compartida.

Para conseguir una cuenta compartida real y notificaciones entre dispositivos hay que publicar la aplicación en un alojamiento HTTPS y conectar una base de datos/autenticación y un servicio de notificaciones. Eso requiere crear y proteger credenciales de un servicio externo; no se puede activar de forma segura sin una cuenta/permiso del propietario. No introduzcas contraseñas privadas en el código.

## Cómo probarla
1. Descomprime el ZIP.
2. Abre `index.html` en un navegador para probar la interfaz básica.
3. Para instalarla como PWA, súbela a un alojamiento HTTPS estático. El service worker no funciona desde `file://`.
4. En Android, abre la dirección HTTPS en Chrome y usa **Instalar aplicación** o **Añadir a pantalla de inicio**.

## Próximo paso para la versión compartida
- Crear proyecto de backend (por ejemplo Supabase).
- Activar autenticación segura para el hogar.
- Crear tablas para tareas, eventos, compra, gastos, avisos y menú.
- Configurar políticas de acceso para que solo la familia pueda leer/escribir.
- Publicar la PWA en HTTPS.
- Añadir suscripciones push y preferencias de notificación por dispositivo.

## Privacidad
La información de esta versión permanece en el navegador/dispositivo donde se introdujo. No contiene analítica ni transmite datos a terceros.
