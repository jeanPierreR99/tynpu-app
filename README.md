# TynpuAllocations - Gestión de Asignaciones

Proyecto de aplicación móvil para la gestión de consultores y su asignación a proyectos.

## 🚀 Funcionalidades actuales

- **Inicio de Sesión**: Acceso al panel principal.
- **Visualización**: Listado de proyectos y consultores activos.
- **Gestión (CRUD)**:
    - Crear, editar y eliminar consultores.
    - Crear, editar y eliminar proyectos.
- **Asignaciones**: Formulario para asignar un consultor a un proyecto con horario de inicio y fin.
- **Filtros y Paginación**: Carga progresiva de datos y actualización por arrastre (pull-to-refresh).
- **Detalles**: Ver información extendida de cada recurso.

## 🛠️ Tecnologías

- **Expo** & **React Native**.
- **Zustand**: Para el manejo del estado global.
- **NativeWind**: Para los estilos.
- **React Hook Form**: Para la validación de formularios.

## ⚙️ Configuración

1. Clonar e instalar:
   ```bash
   git clone https://github.com/jeanPierreR99/tynpu-app.git
   cd tynpu-app
   npm install
   ```
2. Configurar la URL de la API en `store/useAppStore.ts`:
   ```typescript
   const API_BASE_URL = 'http://tu-ip-local:3000/api';
   ```
3. Ejecutar:
   ```bash
   npx expo start
   ```

## 📂 Directorios

- `app/`: Pantallas y rutas.
- `components/`: Componentes de UI y formularios.
- `store/`: Estado de la app y llamadas al servidor.
