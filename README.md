# API propia con Laravel + PostgreSQL y consumo desde React Native/Expo

Tarea de la guía **Aplicaciones Móviles Híbridas | Unidad 3 | Tema 3.2**, desarrollada en macOS (la guía describe Windows/XAMPP; aquí se usó Homebrew).

## Estructura

| Carpeta | Contenido |
|---|---|
| `api-productos/` | Backend Laravel (API REST de productos) conectado a PostgreSQL |
| `consumo-api-propia/` | App móvil Expo/React Native que consume la API |

## Entorno instalado

- PHP 8.5.8 (con extensiones `pdo_pgsql` y `pgsql` activas)
- Composer 2.10.2
- PostgreSQL 16.14 (Homebrew, servicio `postgresql@16`)
- Node v26 / npm 11
- Laravel 13 (creado con `composer create-project laravel/laravel api-productos`)

Verificación rápida:

```bash
php -v
composer -V
psql --version
node -v
npm -v
php -m | grep pgsql
```

## Base de datos

- Base: `api_productos` | Host: `127.0.0.1` | Puerto: `5432`
- Usuario: `postgres` | Contraseña: `postgres` (rol creado localmente para la práctica)
- Configurada en `api-productos/.env` (`DB_CONNECTION=pgsql`)

## Levantar el backend

```bash
cd api-productos
php artisan serve --host=0.0.0.0 --port=8001
```

> Nota: se usó el puerto **8001** porque el 8000 estaba ocupado en esta máquina. Si el 8000 está libre, puede usarse como indica la guía (recordar actualizar `BASE_URL` en la app).

## Endpoints (probados con curl, equivalente a Postman)

| Acción | Método | URL | Body JSON |
|---|---|---|---|
| Listar productos | GET | `http://localhost:8001/api/productos` | — |
| Crear producto | POST | `http://localhost:8001/api/productos` | `{ "nombre": "Mouse", "precio": 8.50, "stock": 10 }` |
| Ver producto | GET | `http://localhost:8001/api/productos/1` | — |
| Actualizar producto | PUT/PATCH | `http://localhost:8001/api/productos/1` | `{ "stock": 15 }` |
| Eliminar producto | DELETE | `http://localhost:8001/api/productos/1` | — |

Encabezados recomendados para POST/PUT: `Content-Type: application/json` y `Accept: application/json`.

## Actividad autónoma incluida

- La tabla `productos` incluye los campos extra **`categoria`** y **`descripcion`** (opcionales).
- Validaciones adicionales: `precio >= 0` y `stock <= 999` (probado: devuelve **422** si se incumplen).
- La app móvil tiene botón **“Actualizar lista”** además del formulario de registro.

### ¿Qué es un token Bearer?

Es un token de acceso que el cliente envía en el encabezado `Authorization: Bearer <token>` de cada petición HTTP. La API lo valida para saber quién hace la petición y si tiene permiso, sin reenviar usuario y contraseña cada vez. En una app móvil se obtiene al iniciar sesión (por ejemplo con **Laravel Sanctum**, ya instalado por `php artisan install:api`), se guarda de forma segura en el dispositivo (SecureStore) y se adjunta a las peticiones protegidas. Es la base de la autenticación de APIs móviles.

## Levantar la app móvil

```bash
cd consumo-api-propia
npx expo start
```

En `App.js` ajustar `BASE_URL` según el dispositivo:

- Navegador en la misma PC: `http://localhost:8001/api`
- Android Emulator: `http://10.0.2.2:8001/api`
- Celular físico con Expo Go: IP local de la Mac, ej. `http://192.168.100.133:8001/api` (misma red WiFi y Laravel corriendo con `--host=0.0.0.0`)

## Flujo App → API → Base de datos

1. La app (React Native) hace `fetch` a `BASE_URL/productos` (GET para listar, POST para crear).
2. Laravel recibe la petición en `routes/api.php` (`Route::apiResource('productos', ...)`) y la enruta a `ProductoController`.
3. El controlador valida los datos (`$request->validate(...)`) y usa el modelo Eloquent `Producto`.
4. Eloquent traduce la operación a SQL y la ejecuta en PostgreSQL (tabla `productos`).
5. El controlador devuelve JSON (200/201, o 422 si la validación falla) y la app actualiza la `FlatList`.

## Bitácora de errores encontrados y solución

| Error | Causa | Solución |
|---|---|---|
| `command not found: php/composer` | PHP y Composer no estaban instalados en la Mac | `brew install php composer postgresql@16` |
| `Failed to listen on 0.0.0.0:8000 (Address already in use)` | El puerto 8000 estaba ocupado por otro proceso (túnel ssh) | Levantar Laravel en el puerto 8001 y ajustar `BASE_URL` |
| Rol `postgres` inexistente | Homebrew crea el clúster con el usuario del sistema, no con `postgres` como en Windows | `CREATE ROLE postgres LOGIN SUPERUSER PASSWORD 'postgres'` y `ALTER DATABASE api_productos OWNER TO postgres` |

## Pruebas realizadas (evidencia)

- `php artisan migrate` ejecutado correctamente contra PostgreSQL.
- GET `/api/productos` → 200 (lista JSON).
- POST `/api/productos` → 201 (producto creado, verificado en la tabla con `psql`).
- PUT `/api/productos/1` con `{ "stock": 15 }` → 200.
- DELETE `/api/productos/2` → 200 (`{"mensaje":"Producto eliminado correctamente"}`).
- POST con `precio: -5` y `stock: 1500` → 422 con mensajes de validación.
