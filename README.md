# 🚗 MOVIZILLA

Sistema completo de gestión de viajes y vehículos con roles de usuario, desarrollado con React, React Native y Firebase.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-18.2.0-61dafb)
![React Native](https://img.shields.io/badge/React%20Native-0.72.6-61dafb)
![Firebase](https://img.shields.io/badge/Firebase-10.7.1-ffca28)

## 📋 Descripción

MOVIZILLA es un sistema completo para gestionar solicitudes de viajes, asignación de conductores y vehículos, con diferentes roles de usuario que permiten un control granular del sistema.

### Características principales

- 🔐 **Autenticación segura** con Firebase Authentication
- 👥 **Gestión de usuarios** con roles diferenciados
- 🚗 **Gestión de vehículos** y flota
- 📝 **Solicitudes de viaje** desde la app mobile
- ✅ **Asignación de viajes** desde la web
- 📊 **Reportes y métricas** en tiempo real
- 🔧 **Gestión de mantenimiento** de vehículos
- 📱 **Aplicación mobile** para empleados y conductores
- 🖥️ **Panel web** para administradores

## 🏗️ Arquitectura

El proyecto está dividido en dos aplicaciones principales:

- **Web** (`/web`): Panel de administración para superadmins y administrativos
- **Mobile** (`/mobile`): Aplicación para empleados y conductores

Ambas aplicaciones comparten la misma base de datos Firebase.

## 🚀 Inicio Rápido

### Prerrequisitos

- Node.js 18+ 
- npm o yarn
- Cuenta de Firebase
- Para mobile: Expo CLI y Expo Go app

### Instalación

1. **Clonar el repositorio**
```bash
git clone https://github.com/tu-usuario/movizilla.git
cd movizilla
```

2. **Configurar Firebase**

   - Crea un proyecto en [Firebase Console](https://console.firebase.google.com/)
   - Habilita **Authentication** con Email/Password
   - Crea una base de datos **Firestore**
   - Copia los archivos de ejemplo y configura tus credenciales:
     ```bash
     # Copiar archivos de ejemplo
     cp firebase/firebase-config.example.js firebase/firebase-config.js
     cp web/firebase-config.example.js web/firebase-config.js
     cp mobile/firebase-config.example.js mobile/firebase-config.js
     ```
   - Edita cada archivo `firebase-config.js` y reemplaza con tus credenciales reales de Firebase
   - **IMPORTANTE**: Los archivos `firebase-config.js` NO se suben a GitHub (están en .gitignore)

3. **Instalar dependencias**

```bash
# Web
cd web
npm install

# Mobile
cd ../mobile
npm install

# Raíz (para scripts)
cd ..
npm install
```

4. **Configurar Firestore**

   - Configura las reglas de seguridad (ver sección de configuración)
   - Ejecuta el script de inicialización:
   ```bash
   npm run init-firestore
   # o directamente:
   node firebase/init-firestore.js
   ```

5. **Crear usuarios de prueba**

   - Descarga el archivo de credenciales de servicio desde Firebase Console
   - Guárdalo como `firebase/serviceAccountKey.json`
   - **IMPORTANTE**: Este archivo NO se sube a GitHub
   - Ejecuta:
   ```bash
   npm run create-users
   # o directamente:
   node firebase/create-users.js
   ```

### Ejecutar la aplicación

**Web:**
```bash
cd web
npm run dev
```
Abre [http://localhost:5173](http://localhost:5173)

**Mobile:**
```bash
cd mobile
npx expo start
```
Escanea el QR con Expo Go o presiona `a` para Android / `i` para iOS

## 👥 Roles y Permisos

### superadmin
- ✅ Acceso completo a la aplicación web
- ✅ Todas las funcionalidades administrativas
- ❌ No tiene acceso a la app mobile

### administrativo
- ✅ Acceso a la aplicación web
- ✅ Gestión de empleados, conductores, vehículos
- ✅ Asignación de viajes
- ✅ Ver reportes
- ❌ No tiene acceso a la app mobile

### empleado
- ✅ Acceso solo a la app mobile
- ✅ Solicitar viajes
- ✅ Ver sus propias solicitudes
- ✅ Ver estado de solicitudes
- ❌ No tiene acceso a la web

### conductor
- ✅ Acceso solo a la app mobile
- ✅ Ver viajes asignados
- ✅ Gestionar estado de viajes
- ✅ Registrar kilómetros
- ❌ No tiene acceso a la web

## 📊 Estructura de Firestore

### Colecciones

#### `users`
```typescript
{
  uid: string,
  nombre: string,
  apellido: string,
  email: string,
  rol: 'superadmin' | 'administrativo' | 'empleado' | 'conductor',
  sector?: string
}
```

#### `vehiculos`
```typescript
{
  patente: string,
  marca: string,
  modelo: string,
  estado: 'disponible' | 'en_uso' | 'mantenimiento',
  km_actual: number
}
```

#### `empleados`
```typescript
{
  userId: string, // referencia a users.uid
  sector: string
}
```

#### `conductores`
```typescript
{
  userId: string, // referencia a users.uid
  licencia: string,
  vencimiento: string
}
```

#### `solicitudes`
```typescript
{
  empleado_id: string,
  origen: string,
  destino: string,
  motivo: string,
  estado: 'pendiente' | 'aprobado' | 'rechazado' | 'asignado',
  fecha_creado: timestamp
}
```

#### `viajes`
```typescript
{
  solicitud_id: string,
  conductor_id: string,
  vehiculo_id: string,
  estado: 'asignado' | 'en_progreso' | 'finalizado',
  km_inicio?: number,
  km_fin?: number,
  fecha_asignado: timestamp
}
```

#### `mantenimiento`
```typescript
{
  vehiculo_id: string,
  descripcion: string,
  fecha: timestamp
}
```

## 🔒 Configuración de Seguridad

### Reglas de Firestore

Configura estas reglas en Firebase Console → Firestore → Reglas:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Usuarios: solo lectura propia o admin
    match /users/{userId} {
      allow read: if request.auth != null && (request.auth.uid == userId || 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.rol in ['superadmin', 'administrativo']);
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.rol in ['superadmin', 'administrativo'];
    }
    
    // Empleados: solo admin
    match /empleados/{docId} {
      allow read, write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.rol in ['superadmin', 'administrativo'];
    }
    
    // Conductores: solo admin
    match /conductores/{docId} {
      allow read, write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.rol in ['superadmin', 'administrativo'];
    }
    
    // Vehículos: solo admin
    match /vehiculos/{docId} {
      allow read, write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.rol in ['superadmin', 'administrativo'];
    }
    
    // Solicitudes: empleados pueden crear/leer propias, admin puede leer todas
    match /solicitudes/{docId} {
      allow create: if request.auth != null;
      allow read: if request.auth != null && (
        resource.data.empleado_id == request.auth.uid ||
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.rol in ['superadmin', 'administrativo']
      );
      allow update: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.rol in ['superadmin', 'administrativo'];
    }
    
    // Viajes: conductores pueden leer/actualizar sus viajes, admin puede todo
    match /viajes/{docId} {
      allow read: if request.auth != null && (
        resource.data.conductor_id == request.auth.uid ||
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.rol in ['superadmin', 'administrativo']
      );
      allow update: if request.auth != null && (
        resource.data.conductor_id == request.auth.uid ||
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.rol in ['superadmin', 'administrativo']
      );
      allow create: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.rol in ['superadmin', 'administrativo'];
    }
    
    // Mantenimiento: solo admin
    match /mantenimiento/{docId} {
      allow read, write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.rol in ['superadmin', 'administrativo'];
    }
  }
}
```

## 🛠️ Tecnologías Utilizadas

### Web
- **React 18.2.0** - Biblioteca de UI
- **Vite** - Build tool y dev server
- **Tailwind CSS** - Framework de CSS
- **React Router** - Navegación
- **Firebase** - Backend (Auth + Firestore)

### Mobile
- **React Native 0.72.6** - Framework mobile
- **Expo 49** - Plataforma de desarrollo
- **React Navigation** - Navegación
- **Firebase** - Backend (Auth + Firestore)
- **AsyncStorage** - Persistencia local

### Backend
- **Firebase Authentication** - Autenticación
- **Cloud Firestore** - Base de datos NoSQL
- **Firebase Admin SDK** - Scripts de administración

## 📁 Estructura del Proyecto

```
movizilla/
├── web/                    # Aplicación web
│   ├── src/
│   │   ├── components/    # Componentes reutilizables
│   │   ├── context/       # Context API (Auth)
│   │   ├── pages/         # Páginas principales
│   │   └── firebase.js    # Configuración Firebase
│   ├── package.json
│   └── vite.config.js
│
├── mobile/                 # Aplicación mobile
│   ├── screens/           # Pantallas
│   │   ├── Empleado/      # Flujo empleado
│   │   └── Conductor/     # Flujo conductor
│   ├── context/           # Context API (Auth)
│   ├── firebase.js        # Configuración Firebase
│   └── package.json
│
├── firebase/              # Configuración y scripts de Firebase
│   ├── firebase-config.js # Configuración (NO subir a GitHub)
│   ├── firebase-config.example.js # Template
│   ├── init-firestore.js  # Script de inicialización
│   ├── create-users.js    # Script de creación de usuarios
│   ├── CREAR_USUARIOS.md  # Documentación
│   └── INICIALIZAR_FIRESTORE.md # Documentación
│
└── README.md
```

## 🧪 Usuarios de Prueba

Después de ejecutar `create-users.js`, tendrás estos usuarios:

| Email | Contraseña | Rol |
|-------|------------|-----|
| superadmin@movizilla.com | superadmin123 | superadmin |
| admin@movizilla.com | admin123 | administrativo |
| empleado@movizilla.com | empleado123 | empleado |
| conductor@movizilla.com | conductor123 | conductor |

## 📝 Scripts Disponibles

### Raíz del proyecto
```bash
npm run init-firestore    # Inicializar colecciones en Firestore
npm run create-users      # Crear usuarios de prueba
```

### Web
```bash
npm run dev              # Servidor de desarrollo
npm run build            # Build para producción
npm run preview          # Preview del build
```

### Mobile
```bash
npm start                # Iniciar Expo
npm run android          # Abrir en Android
npm run ios              # Abrir en iOS
npm run web              # Abrir en navegador
```

## 🐛 Solución de Problemas

### Error: "Firebase: Error (auth/invalid-api-key)"
- Verifica que las credenciales en `firebase-config.js` sean correctas
- Asegúrate de que el proyecto Firebase esté activo

### Error: "Permission denied" en Firestore
- Revisa las reglas de seguridad en Firebase Console
- Asegúrate de estar autenticado
- Verifica que el usuario tenga el rol correcto

### La app mobile no se conecta
- Verifica que `firebase-config.js` en `/mobile` esté configurado
- Asegúrate de tener conexión a internet
- Revisa los logs en la consola de Expo

### El login no funciona en mobile
- Verifica que estés usando una cuenta de empleado o conductor
- Los administradores deben usar la aplicación web
- Revisa los logs en la consola para ver errores específicos

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📧 Contacto

Para preguntas o sugerencias, abre un issue en el repositorio.

## 🙏 Agradecimientos

- Firebase por la plataforma backend
- React y React Native por los frameworks
- Expo por simplificar el desarrollo mobile

---

⭐ Si este proyecto te fue útil, ¡dale una estrella!
