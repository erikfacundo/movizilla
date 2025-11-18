# 🔥 Inicializar Colecciones en Firestore

## Opción 1: Configurar Reglas Temporales (Recomendado para desarrollo)

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Selecciona tu proyecto: **movi-935b0**
3. Ve a **Firestore Database** → **Reglas**
4. Temporalmente, cambia las reglas a modo de prueba:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.time < timestamp.date(2025, 12, 31);
    }
  }
}
```

⚠️ **IMPORTANTE:** Estas reglas permiten lectura/escritura a cualquiera. Solo úsalas para desarrollo.

5. Ejecuta el script de inicialización:
```bash
node init-firestore.js
```

6. Después de inicializar, vuelve a cambiar las reglas a las reglas de seguridad (ver README.md)

## Opción 2: Crear Colecciones Manualmente desde Firebase Console

1. Ve a **Firestore Database** → **Datos**
2. Haz clic en **"Iniciar colección"**
3. Crea las siguientes colecciones (se crearán automáticamente al agregar documentos):

### Colecciones necesarias:

- ✅ **users** - Se crea al agregar usuarios desde Authentication + documento en Firestore
- ✅ **vehiculos** - Se crea al agregar vehículos desde la web
- ✅ **empleados** - Se crea al agregar empleados desde la web
- ✅ **conductores** - Se crea al agregar conductores desde la web
- ✅ **solicitudes** - Se crea cuando un empleado solicita un viaje
- ✅ **viajes** - Se crea cuando se asigna un viaje desde la web
- ✅ **mantenimiento** - Se crea al registrar mantenimientos desde la web

## Opción 3: Usar la Aplicación Web

Las colecciones se crearán automáticamente cuando:
- Agregues un vehículo desde la web
- Agregues un empleado desde la web
- Un empleado solicite un viaje desde la app mobile
- Asignes un viaje desde la web

## Estructura de Documentos

### users/{uid}
```json
{
  "nombre": "Juan",
  "apellido": "Pérez",
  "email": "juan@example.com",
  "rol": "superadmin" // o "administrativo", "empleado", "conductor"
}
```

### vehiculos/{id}
```json
{
  "patente": "ABC123",
  "marca": "Toyota",
  "modelo": "Corolla",
  "estado": "disponible", // o "en_uso", "mantenimiento"
  "km_actual": 50000
}
```

### empleados/{id}
```json
{
  "userId": "uid_del_usuario",
  "sector": "Ventas"
}
```

### conductores/{id}
```json
{
  "userId": "uid_del_usuario",
  "licencia": "12345678",
  "vencimiento": "2025-12-31"
}
```

### solicitudes/{id}
```json
{
  "empleado_id": "uid_del_empleado",
  "origen": "Oficina Central",
  "destino": "Cliente XYZ",
  "motivo": "Reunión de ventas",
  "estado": "pendiente", // o "aprobado", "rechazado", "asignado"
  "fecha_creado": "timestamp"
}
```

### viajes/{id}
```json
{
  "solicitud_id": "id_de_solicitud",
  "conductor_id": "uid_del_conductor",
  "vehiculo_id": "id_del_vehiculo",
  "estado": "asignado", // o "en_progreso", "finalizado"
  "km_inicio": 50000,
  "km_fin": 50150,
  "fecha_asignado": "timestamp"
}
```

### mantenimiento/{id}
```json
{
  "vehiculo_id": "id_del_vehiculo",
  "descripcion": "Cambio de aceite",
  "fecha": "timestamp"
}
```

## Pasos Recomendados

1. **Configura reglas temporales** (Opción 1)
2. **Ejecuta el script** de inicialización
3. **Crea usuarios de prueba** en Authentication
4. **Crea documentos en "users"** con los roles correspondientes
5. **Restaura las reglas de seguridad** (ver README.md)
6. **Usa la aplicación** para crear el resto de datos

