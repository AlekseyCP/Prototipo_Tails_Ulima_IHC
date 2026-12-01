# TailsUlima

Aplicación web para explorar historias ancladas a puntos del campus de la Universidad de Lima.
En esta versión **la ubicación ya no se toma por GPS: cada punto del campus tiene un código QR**.

## Cómo funciona (flujo de lectura con QR)

1. El estudiante escanea el QR de un lugar (con la pestaña **Escanear** o con la cámara del celular).
2. La app muestra **las historias que empiezan en ese lugar** y el estudiante elige una.
3. Se desbloquea la parte 1 y se le indica a qué lugar ir para continuar.
4. Al llegar al siguiente punto escanea su QR y se desbloquea la siguiente parte, y así hasta terminar.
5. En cualquier momento puede tocar **Dejar de leer** y empezar otra historia desde cualquier QR.

Si escanea un lugar que no es el siguiente de su historia, la app se lo indica y le deja seguir
con su historia o dejarla y ver las que empiezan ahí.

> Por recomendación del profesor, la parte de **crear** historias está desactivada para enfocarnos en la
> experiencia básica de explorar. El código sigue en el proyecto: se reactiva con
> `ENABLE_CREATION = true` en `src/config.ts`.

## Ejecutar en local

Requisitos: Node.js 20 o superior.

```bash
npm install
npm run dev
```

Abre http://localhost:3000. El mismo comando levanta el **backend** (Express) y el frontend (Vite).

- `npm run build` y luego `npm start`: modo producción (sirve `dist/` + API).
- `npm run reset-db`: borra la base de datos para volver a los datos de ejemplo (con el servidor apagado).

## Códigos QR

En **Perfil → Códigos QR del campus** está la hoja para imprimir con los 8 QR (uno por punto).
Cada QR contiene la URL `<servidor>/?qr=ULIMA-XXXX`, así que también funciona escaneándolo con la
cámara normal del celular. Si no hay cámara, la pestaña Escanear permite leer el QR desde una foto o
escribir el código impreso debajo (p. ej. `ULIMA-CAFETERIA`).

**Importante:** la cámara del navegador solo funciona en `localhost` o en **HTTPS**. Para probar con
celulares hay que publicar la app con HTTPS (o usar un túnel tipo ngrok) e imprimir los QR desde esa URL.

En **Perfil → Reiniciar datos de prueba** se borra el avance de lectura de todos para empezar limpio
con el siguiente participante.

## Backend (API)

`server/index.ts` + base de datos en `server/data/db.json` (se crea sola con los datos de ejemplo).
Cada dispositivo se identifica con un id anónimo (cabecera `X-Client-Id`); no se guarda ubicación ni datos personales.

| Método | Ruta | Para qué |
| --- | --- | --- |
| GET | `/api/places` | Lugares con QR y cuántas historias tienen |
| GET | `/api/qr/:codigo` | Historias que empiezan en el lugar de ese QR |
| GET | `/api/reading` | Lectura en curso del dispositivo y las historias terminadas |
| POST | `/api/reading/scan` | Procesa un QR escaneado (`{ payload }`): opciones para empezar, siguiente parte, fin, lugar equivocado |
| POST | `/api/reading/start` | Empezar una historia (`{ storyId, payload }`) |
| DELETE | `/api/reading` | Dejar de leer (empezar de cero) |
| GET | `/api/stories`, `/api/stories/:id` | Historias |
| PUT/POST/DELETE | `/api/stories/...` | Crear/editar historias (para cuando se active la creación) |
| GET | `/api/collaborative` | Historia colaborativa |
| POST | `/api/admin/reset` | Restaurar datos de ejemplo |
