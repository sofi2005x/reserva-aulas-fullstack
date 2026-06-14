<!-- GUÍA DE PRUEBA DE POSTMAN -->

<h1 align="center">GUÍA DE PRUEBA DE POSTMAN</h1>

<p align="center">
  <strong>TP-DDS-3K1</strong><br>
  Guía completa para configurar y probar los endpoints de la API utilizando Postman
</p>

<hr>

<h2>1° Paso: Importar la colección</h2>

La colección ya fue proporcionada anteriormente. Para importarla:

1. Click en <strong>Import</strong> → <strong>Upload Files</strong>
2. Seleccionar el archivo <code>g_21_dds.json</code>
3. La colección aparecerá en la pestaña <strong>Collections</strong>

<hr>

<h2>2° Paso: Configurar el entorno</h2>

Crear variables de forma manual para el entorno de trabajo:

1. Click en <strong>Environments</strong> (ícono de ojo/engranaje) → <strong>Create Environment</strong>
2. Nombrarlo: <code>TP-DDS-3K1</code>
3. Agregar las siguientes variables:

<table>
  <tr>
    <th>Variable</th>
    <th>Valor</th>
    <th>Descripción</th>
  </tr>
  <tr>
    <td><code>baseUrl</code></td>
    <td><code>http://localhost:3000/api</code></td>
    <td>URL base de la API</td>
  </tr>
  <tr>
    <td><code>accessToken</code></td>
    <td><code>(dejar vacío)</code></td>
    <td>Se llenará automáticamente</td>
  </tr>
</table>

> **Guardar el entorno** - Asegúrate de seleccionar este entorno activo antes de hacer las pruebas.

<hr>

<h2>3° Paso: Configurar backend (.env)</h2>

> **⚠️ IMPORTANTE:** En el backend se debe crear un archivo <code>.env</code>. Este archivo es necesario para configurar el entorno, seguridad, KeyCloack y flexibilidad.  
> **Si este archivo no se encuentra en el backend, este va a iniciar con un error y los test que dependen de las variables van a fallar.**

<strong>Ubicación del archivo:</strong> <code>backend/.env</code> (a la altura del <code>package.json</code>)

<strong>Contenido del archivo <code>.env</code>:</strong>

```env
NODE_ENV=dev
PORT=3000
KEYCLOAK_REALM=dds-materia
KEYCLOAK_AUTH_SERVER_URL=https://labsys.frc.utn.edu.ar/aim
KEYCLOAK_CLIENT_ID=tpi-dds-client
KEYCLOAK_PUBLIC_CLIENT=true
KEYCLOAK_ADMIN_USER=Dds-admin
KEYCLOAK_ADMIN_PASSWORD=dds12345
```

<hr>

## 4° Paso: Obtener el token

La colección ya incluye un script que guarda el token de forma automática. Solo debes:

1. Ejecutar el request **POST /api/v1/auth/login**
2. El cuerpo de la request debe contener:

```json
{
    "email": "admin_dos_uno@gmail.com",
    "password": "clave1234"
}
```

¡Importante! Este script guarda automáticamente el token en la variable de entorno `accessToken`.

<b>Endpoint:</b> `POST {{baseUrl}}/v1/auth/login`

---

## 5° Paso: Usuarios de prueba

Credenciales disponibles para pruebas:

| Rol | Email | Contraseña |
|-----|-------|------------|
| **Admin** | `admin_dos_uno@gmail.com` | `clave1234` |
| **Usuario** | `user_dos_uno@gmail.com` | `clave1234` |

> <b>Nota:</b> El usuario admin tiene permisos especiales para crear, modificar y eliminar recursos.

---

## 6° Paso: Probar los endpoints

Los endpoints están organizados según cada regla de negocio. Para probarlos:

1. Asegúrate de tener el token guardado (Paso 4)
2. Ejecuta las requests en el orden definido por cada flujo
3. Verifica las respuestas esperadas

> <b>Solución de problemas con Keycloak</b>

El realm de Keycloak es compartido por todos los equipos. Si los usuarios proporcionados no funcionan, puedes registrar uno nuevo (siempre tendrá el rol de `usuario`).

Si necesitas un usuario con rol **admin** y no funciona ninguno, créalo manualmente en:

**🔗 URL:** `https://labsys.frc.utn.edu.ar/aim/admin/dds-materia/console/#/`

**Credenciales de administrador de Keycloak:**
- Username: `dds-admin`
- Password: `dds12345`

**Pasos para crear un admin manualmente:**
1. Iniciar sesión en la consola de Keycloak
2. Ir a **Users** → **Add user**
3. Completar los datos del usuario
4. Guardar y luego ir a la pestaña **Role Mappings**
5. Asignar el rol de **admin**
6. Click en **Save**

---

## Variables de entorno disponibles

Una vez configurado el entorno, estas variables estarán disponibles:

| Variable | Descripción | Cómo usarla |
|----------|-------------|--------------|
| `baseUrl` | URL base de la API | `{{baseUrl}}/v1/endpoint` |
| `accessToken` | Token JWT de autenticación | Se usa automáticamente en Authorization |

---

## Estructura de Endpoints

<b>Autenticación</b>
- `POST /api/v1/auth/login` - Iniciar sesión
- `POST /api/v1/auth/logout` - Cerrar sesión
- `POST /api/v1/auth/refresh` - Refrescar token

<b> Usuarios</b>
- `GET /api/v1/users` - Obtener todos los usuarios (admin)
- `GET /api/v1/users/:id` - Obtener usuario por ID

<b> Aula</b>
GET /api/v1/aulas - Listar todas las aulas (requiere token)
GET /api/v1/aulas/:id - Obtener aula por ID (requiere token)
POST /api/v1/aulas - Crear aula (solo admin)
PUT /api/v1/aulas/:id - Actualizar aula (solo admin)
DELETE /api/v1/aulas/:id - Eliminar aula (solo admin)


<b>Reservas</b>
GET /api/v1/reservas - Listar reservas (requiere token)
GET /api/v1/reservas/:id - Obtener reserva por ID (requiere token)
POST /api/v1/reservas - Crear nueva reserva (requiere token)
PUT /api/v1/reservas/:id - Editar reserva (dueño o admin)
PATCH /api/v1/reservas/:id/cancelar - Cancelar reserva (dueño o admin)
PATCH /api/v1/reservas/:id/aprobar - Aprobar reserva (solo admin)
PATCH /api/v1/reservas/:id/rechazar - Rechazar reserva (solo admin)

<b>Historial</b>

GET /api/v1/historial-reservas - Listar historial completo (requiere token)
GET /api/v1/historial-reservas/:id - Historial de una reserva específica (requiere token)

---

## Posibles errores y soluciones

| Error | Causa | Solución |
|-------|-------|----------|
| `401 Unauthorized` | Token no válido o expirado | Ejecutar nuevamente el login |
| `403 Forbidden` | Rol insuficiente para el endpoint | Usar usuario con rol admin |
| `ECONNREFUSED` | Backend no está corriendo | Verificar que el backend esté en `localhost:3000` |
| Variable `accessToken` vacía | El script no guardó el token | Verificar respuesta del login y el script en Post-response |

---

## Flujo rápido para empezar a probar

La ubicación del archivo es en backend/docs/g_21_dds.json

1. Importar la colección en Postman
2. Crear el entorno `TP-DDS-3K1` con las variables
3. Crear el archivo `.env` en el backend
4. Iniciar el backend (`npm start` o `npm run dev`)
5. Ejecutar **POST /auth/login** con credenciales válidas
6. Probar cualquier otro endpoint (el token se usará automáticamente)

---



<p align="center">
  <strong>¡Listo para probar! Cualquier duda, revisar la documentación o contactar al equipo.</strong>
</p># reserva-aulas-fullstack
