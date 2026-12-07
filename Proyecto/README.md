# API REST de sodas

API REST desarrollada con **Express 5**, **Zod 4** y **Supabase** para consultar y administrar una colección de sodas y sus marcas.

## Instalación y ejecución

Requisitos: **Node.js 22.9 o superior**.

```bash
npm install
npm run dev
```

La API estará disponible en `http://localhost:3001` y la documentación interactiva en `http://localhost:3001/docs`.

Para ejecutar las pruebas:

```bash
npm run test
```

## Integración con Supabase

1. Crea un proyecto en [Supabase](https://supabase.com/).
2. En el **SQL Editor** de Supabase, ejecuta en orden:
   - [`supabase/schema.sql`](./supabase/schema.sql) (crea las tablas `marcas` y `sodas`, índices, triggers y políticas RLS).
   - [`supabase/seed.sql`](./supabase/seed.sql) (inserta 16 marcas y 44 sodas variadas, nacionales e internacionales).
3. Copia `.env.example` a `.env` y configura tus credenciales:

```env
PORT=3001
SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_SECRET_KEY=sb_secret_...
```

> Si `SUPABASE_URL` y `SUPABASE_SECRET_KEY` no están definidas, la API utiliza automáticamente el repositorio en memoria con el mismo catálogo inicial de sodas.

## Endpoints

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/` | Información de la API |
| GET | `/docs` | Documentación OpenAPI / Scalar |
| GET | `/openapi.json` | Especificación OpenAPI en formato JSON |
| GET | `/test` | Comprobar el funcionamiento |
| GET | `/marcas` | Obtener todas las marcas |
| GET | `/sodas` | Obtener todas las sodas |
| GET | `/sodas?tipo=normal` | Filtrar sodas por tipo (`normal`, `de-sabor`) |
| GET | `/sodas?sin_azucar=true` | Filtrar sodas sin azúcar |
| GET | `/sodas?sabor=mandarina` | Filtrar sodas por sabor |
| GET | `/sodas?buscar=japonesa` | Buscar en nombre, sabor o descripción |
| GET | `/sodas?marca_id=4` | Filtrar sodas por marca |
| GET | `/sodas/:id` | Obtener una soda por ID |
| POST | `/sodas` | Registrar una soda |
| PUT | `/sodas/:id` | Reemplazar una soda |
| PATCH | `/sodas/:id` | Actualizar una soda |
| DELETE | `/sodas/:id` | Eliminar una soda |

### Tipos disponibles

- `normal`
- `de-sabor`

### Ejemplo de respuesta

```json
{
  "id": 1,
  "nombre": "Coca Cola",
  "tipo": "normal",
  "marca_id": 1,
  "sabor": "Cola",
  "presentacion_ml": 355,
  "sin_azucar": false,
  "descripcion": "Refresco de cola clásico original.",
  "marca": {
    "id": 1,
    "nombre": "The Coca-Cola Company",
    "pais_origen": "Estados Unidos"
  }
}
```

Para registrar o actualizar una soda, se debe enviar un cuerpo JSON con `nombre` y `tipo` (y opcionalmente `marca_id`, `sabor`, `presentacion_ml`, `sin_azucar`, `descripcion`). El identificador es asignado automáticamente por la base de datos.

## HTTPS

Actualmente, el proyecto utiliza **HTTP por defecto**. Si se desea habilitar HTTPS de manera local, define `TLS_KEY_PATH` y `TLS_CERT_PATH` en `.env`.

## Despliegue en Vercel

El proyecto incluye [`vercel.json`](./vercel.json) y el punto de entrada serverless [`api/index.js`](./api/index.js).

1. Importa el repositorio en Vercel y configura **Root Directory** como `Proyecto`.
2. En **Project Settings → Environment Variables**, agrega:
   - `SUPABASE_URL`
   - `SUPABASE_SECRET_KEY`
3. Despliega. Vercel gestionará HTTPS automáticamente (no definas `TLS_KEY_PATH` ni `TLS_CERT_PATH` en Vercel).

> Si no configuras Supabase en Vercel, la API funcionará con datos en memoria, los cuales se reinician entre invocaciones serverless.
