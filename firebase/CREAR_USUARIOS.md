# 👥 Crear Usuarios de Prueba

## Opción 1: Automática (con Admin SDK) - RECOMENDADA

### Paso 1: Obtener Credenciales de Servicio

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Selecciona tu proyecto: **movi-935b0**
3. Ve a **Configuración del proyecto** (ícono de engranaje)
4. Ve a la pestaña **"Cuentas de servicio"**
5. Haz clic en **"Generar nueva clave privada"**
6. Se descargará un archivo JSON
7. **Renombra el archivo** a `serviceAccountKey.json`
8. **Muévelo a la raíz del proyecto** (`Z:\github\movizilla\serviceAccountKey.json`)

### Paso 2: Ejecutar el Script

```bash
node create-users.js
```

Esto creará automáticamente:
- ✅ 4 usuarios en Authentication
- ✅ 4 documentos en la colección `users`
- ✅ 1 documento en `empleados` (para el empleado)
- ✅ 1 documento en `conductores` (para el conductor)

### Usuarios que se crearán:

| Email | Contraseña | Rol |
|------|------------|-----|
| superadmin@movizilla.com | superadmin123 | superadmin |
| admin@movizilla.com | admin123 | administrativo |
| empleado@movizilla.com | empleado123 | empleado |
| conductor@movizilla.com | conductor123 | conductor |

---

## Opción 2: Manual (desde Firebase Console)

### Crear Usuarios en Authentication:

1. Ve a **Firebase Console** → **Authentication**
2. Haz clic en **"Agregar usuario"**
3. Crea los siguientes usuarios:

**Superadmin:**
- Email: `superadmin@movizilla.com`
- Contraseña: `superadmin123`

**Admin:**
- Email: `admin@movizilla.com`
- Contraseña: `admin123`

**Empleado:**
- Email: `empleado@movizilla.com`
- Contraseña: `empleado123`

**Conductor:**
- Email: `conductor@movizilla.com`
- Contraseña: `conductor123`

### Crear Documentos en Firestore:

Para cada usuario creado, ve a **Firestore Database** → **users** y crea un documento con el **UID** del usuario:

**Superadmin:**
```json
{
  "nombre": "Super",
  "apellido": "Admin",
  "email": "superadmin@movizilla.com",
  "rol": "superadmin"
}
```

**Admin:**
```json
{
  "nombre": "Admin",
  "apellido": "Sistema",
  "email": "admin@movizilla.com",
  "rol": "administrativo"
}
```

**Empleado:**
```json
{
  "nombre": "Juan",
  "apellido": "Pérez",
  "email": "empleado@movizilla.com",
  "rol": "empleado"
}
```

Y luego crea un documento en **empleados**:
```json
{
  "userId": "UID_DEL_EMPLEADO",
  "sector": "Ventas"
}
```

**Conductor:**
```json
{
  "nombre": "Carlos",
  "apellido": "García",
  "email": "conductor@movizilla.com",
  "rol": "conductor"
}
```

Y luego crea un documento en **conductores**:
```json
{
  "userId": "UID_DEL_CONDUCTOR",
  "licencia": "12345678",
  "vencimiento": "2025-12-31"
}
```

---

## ⚠️ Importante

- El archivo `serviceAccountKey.json` contiene credenciales sensibles
- **NO lo subas a Git** (ya está en .gitignore)
- Solo úsalo en tu máquina local
- No lo compartas públicamente

