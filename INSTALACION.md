# 🚀 Guía Rápida de Instalación - MOVIZILLA

## Requisitos Previos

- Node.js 18+ instalado
- Cuenta de Firebase creada
- Para Mobile: Expo CLI (`npm install -g expo-cli`) y Expo Go en tu teléfono

## Paso 1: Configurar Firebase

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Crea un nuevo proyecto
3. Habilita **Authentication** → Método: Email/Password
4. Crea una base de datos **Firestore** en modo de prueba
5. Copia los archivos de ejemplo y configura tus credenciales:
   ```bash
   cp firebase/firebase-config.example.js firebase/firebase-config.js
   cp web/firebase-config.example.js web/firebase-config.js
   cp mobile/firebase-config.example.js mobile/firebase-config.js
   ```
6. Edita cada archivo `firebase-config.js` con tus credenciales reales
7. Configura las reglas de seguridad de Firestore (ver README.md)

## Paso 2: Instalar Aplicación Web

```bash
cd web
npm install
npm run dev
```

Abre [http://localhost:5173](http://localhost:5173)

## Paso 3: Instalar Aplicación Mobile

```bash
cd mobile
npm install
npx expo start
```

Escanea el QR con Expo Go (iOS/Android)

## Paso 4: Crear Usuarios de Prueba

### Opción 1: Automática (Recomendada)

1. Descarga el archivo de credenciales de servicio desde Firebase Console
2. Guárdalo como `firebase/serviceAccountKey.json`
3. Ejecuta:
   ```bash
   npm run create-users
   ```

### Opción 2: Manual desde Firebase Console

1. **Authentication** → Agregar usuario manualmente
2. **Firestore** → Crear colección `users` con documentos

Ver `firebase/CREAR_USUARIOS.md` para más detalles.

## Paso 5: Estructura de Firestore

Las siguientes colecciones se crearán automáticamente al usar la aplicación:

- `users` - Usuarios del sistema
- `empleados` - Datos de empleados
- `conductores` - Datos de conductores
- `vehiculos` - Flota de vehículos
- `solicitudes` - Solicitudes de viaje
- `viajes` - Viajes asignados
- `mantenimiento` - Registro de mantenimientos

## Notas Importantes

- Asegúrate de configurar las reglas de seguridad de Firestore (ver README.md)
- Los usuarios deben tener un documento en `users` con su rol correspondiente
- La primera vez que uses la app, algunas colecciones estarán vacías

## Solución de Problemas

### Error: "Firebase: Error (auth/invalid-api-key)"
- Verifica que las credenciales en `firebase-config.js` sean correctas

### Error: "Permission denied" en Firestore
- Revisa las reglas de seguridad en Firebase Console
- Asegúrate de estar autenticado

### La app mobile no se conecta
- Verifica que `firebase-config.js` en `/mobile` esté configurado
- Asegúrate de tener conexión a internet

