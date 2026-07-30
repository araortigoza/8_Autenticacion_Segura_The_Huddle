# 🔐 Autenticación Segura

API en Node.js/Express que implementa dos esquemas de autenticación en paralelo (**JWT** y **sesiones por cookie**), con protección CSRF, límite de reintentos de login, hasheo de contraseñas y control de acceso por roles (`admin` / `user`).

## 📋 Descripción

El proyecto expone endpoints de registro, login, logout y un dashboard protegido, y soporta que el usuario elija en el login si quiere autenticarse con un **token JWT** o con una **cookie de sesión** persistida en base de datos.

### Endpoints

| Método | Ruta | Protección | Descripción |
|--------|------|------------|-------------|
| `POST` | `/logging/signUp` | - | Registra un nuevo usuario (hashea la contraseña con `bcrypt`). |
| `POST` | `/logging/logIn` | Rate limit (3 intentos / 30s) | Inicia sesión. Según el campo `tipoSesion` (`"jwt"` o `"cookie"`) devuelve un token JWT o setea una cookie `session_id`. |
| `POST` | `/logging/logout` | - | Cierra la sesión por cookie (la elimina de la base de datos y del navegador). |
| `GET` | `/dashboard/getData` | JWT o cookie + CSRF | Devuelve los datos del dashboard: todos los usuarios si es `admin`, o solo los propios si es `user`. |
| `DELETE` | `/dashboard/delete` | JWT o cookie + CSRF | Elimina un usuario (y su sesión). Solo permitido para `admin`. |
| `GET` | `/csrf-token` | - | Genera y devuelve un token anti-CSRF para usar en las peticiones autenticadas por cookie. |

### Autenticación: JWT vs. Cookie

- **JWT**: el token se firma con una clave secreta y expira a los 15 minutos. Se envía en cada petición protegida con el header `Authorization: Bearer <token>`.
- **Cookie**: se genera un `session_id` aleatorio (`crypto.randomUUID()`), se guarda en la tabla `sesiones` con su fecha de expiración (1 hora) y se entrega como cookie `httpOnly`, `secure` y `sameSite: strict`. Las peticiones autenticadas por cookie además requieren un header `x-csrf-token` válido, obtenido previamente desde `/csrf-token`.

El middleware `authenticate` decide automáticamente cuál de los dos métodos usar: primero revisa si hay un header `Authorization: Bearer`, y si no lo hay, intenta validar por cookie + token CSRF.

### Seguridad adicional

- **Helmet**: cabeceras de seguridad HTTP por defecto, más una política de seguridad de contenido (CSP) personalizada que solo permite scripts, estilos e imágenes del propio origen, y bloquea que la página sea embebida en un `<iframe>` (protección contra clickjacking).
- **express-rate-limit**: limita a 3 los intentos de login cada 30 segundos por IP, para mitigar ataques de fuerza bruta.
- **bcrypt**: las contraseñas nunca se guardan en texto plano, siempre hasheadas.

## ⚙️ Requisitos

- Node.js
- Dependencias del proyecto (ya listadas en `package.json`):
  - `express`
  - `bcrypt`
  - `jsonwebtoken`
  - `cookie-parser`
  - `csrf`
  - `express-rate-limit`
  - `helmet`
  - `sqlite3`

Instalación de dependencias:

```bash
npm install
```

## 🚀 Cómo ejecutar

1. Instalar las dependencias:

```bash
npm install
```

2. Iniciar el servidor (crea automáticamente `basededatos.sqlite` con las tablas `usuarios` y `sesiones` si no existen, a través de `modelos/inicio_db.js`):

```bash
npm start
```

El servidor queda escuchando en `http://localhost:5000`.

3. Opcionalmente, se puede correr el script `crear-admin.js` para insertar un usuario administrador de prueba directamente en la base de datos:

```bash
node crear-admin.js
```

> ⚠️ El email y la contraseña del administrador están hardcodeados dentro de `crear-admin.js`; conviene editarlos antes de correr el script en cualquier entorno que no sea local/de pruebas.

## 🧠 Detalles técnicos

- La clave secreta usada para firmar los JWT (`SECRETO_JWT`) está hardcodeada tanto en `controladores/controlador.js` como en `middlewares/authenticate.js`; en un entorno real convendría moverla a una variable de entorno y mantenerla igual en ambos archivos (o centralizarla en un único módulo).
- El middleware `csrf.js` genera un secreto CSRF único por cada arranque del servidor (`secretSync()`), por lo que todos los tokens CSRF emitidos dejan de ser válidos si el servidor se reinicia.
- Los roles se controlan a nivel de controlador (`if (rolUsuario === "admin")`), no a nivel de middleware, por lo que cada acción sensible valida explícitamente el rol antes de ejecutarse.
- Al cerrar sesión o eliminar un usuario, se elimina también su fila correspondiente en la tabla `sesiones`, evitando dejar sesiones "huérfanas" en la base de datos.
