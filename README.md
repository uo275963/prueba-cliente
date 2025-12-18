<p align="center">
  <img src="https://epigijon.uniovi.es/image/image_gallery?uuid=903ae5c8-b29b-430e-980d-1a19a885c736&groupId=3743853&t=1688576582973" alt="EPI Gijón logo" width="200"/>
</p>

# Práctica 2: Tecnologías de Cliente - Sistema de Gestión de Incidencias

## Equipo TEW2-24

- Diego Garnelo - UO279372@uniovi.es
- Juan Granda - UO283611@uniovi.es
- Unai San Juan - UO275963@uniovi.es

## Contenido

- [Mapa de Navegación](#mapa-de-navegación)
- [Descripción de las acciones asociadas a las transiciones de pantalla](#descripción-de-las-acciones-asociadas-a-las-transiciones-de-pantalla)
- [Decisiones de implementación](#decisiones-de-implementación)

---

## Mapa de Navegación[^1]

A continuación se presenta el mapa de navegación de la aplicación, organizado por roles de usuario:

```mermaid
---
title: Mapa de Navegación - Sistema de Gestión de Incidencias
---
stateDiagram-v2
    [*] --> index.html: Inicio
    index.html --> login.html: Iniciar Sesión
    
    login.html --> usuario/index.html: Login Usuario
    login.html --> tecnico/index.html: Login Técnico
    login.html --> admin/index.html: Login Administrador
    login.html --> login.html: Error credenciales
    
    state "Área Usuario" as UsuarioArea {
        usuario/index.html --> usuario/mis_incidencias.html: Mis Incidencias
        usuario/index.html --> usuario/nueva_incidencia.html: Nueva Incidencia
        usuario/mis_incidencias.html --> common/detalle_incidencia.html: Ver Detalle
        usuario/nueva_incidencia.html --> usuario/mis_incidencias.html: Éxito
    }
    
    state "Área Técnico" as TecnicoArea {
        tecnico/index.html --> tecnico/incidencias_asignadas.html: Incidencias Asignadas
        tecnico/incidencias_asignadas.html --> common/detalle_incidencia.html: Gestionar
    }
    
    state "Área Administrador" as AdminArea {
        admin/index.html --> admin/usuarios.html: Gestión Usuarios
        admin/index.html --> admin/todas_incidencias.html: Todas Incidencias
        admin/index.html --> admin/estadisticas.html: Estadísticas
        admin/index.html --> admin/exportar_importar.html: Exportar/Importar
        admin/usuarios.html --> admin/nuevo_usuario.html: Alta Usuario
        admin/todas_incidencias.html --> common/detalle_incidencia.html: Ver Detalle
    }
    
    common/detalle_incidencia.html --> common/detalle_incidencia.html: Añadir Comentario
    common/detalle_incidencia.html --> common/detalle_incidencia.html: Cambiar Estado
    
    UsuarioArea --> index.html: Cerrar Sesión
    TecnicoArea --> index.html: Cerrar Sesión
    AdminArea --> index.html: Cerrar Sesión
```

### Diagrama simplificado por roles:

```mermaid
flowchart TB
    subgraph Público
        A[index.html] --> B[login.html]
    end
    
    subgraph Usuario
        C[usuario/index.html] --> D[mis-incidencias.html]
        C --> E[nueva-incidencia.html]
        D --> F[detalle-incidencia.html]
    end
    
    subgraph Técnico
        G[tecnico/index.html] --> H[incidencias-asignadas.html]
        H --> F
    end
    
    subgraph Administrador
        I[admin/index.html] --> J[usuarios.html]
        I --> K[todas-incidencias.html]
        I --> L[estadisticas.html]
        I --> M[exportar-importar.html]
        J --> N[nuevo_usuario.html]
        K --> F
    end
    
    B -->|Usuario| C
    B -->|Técnico| G
    B -->|Admin| I
```

---

## Descripción de las acciones asociadas a las transiciones de pantalla[^2]

### Navegación Pública

| Origen | Destino | Acción | Descripción |
|--------|---------|--------|-------------|
| `index.html` | `login.html` | Clic en "Iniciar Sesión" | Redirige al formulario de autenticación |
| `login.html` | `{rol}/index.html` | Submit del formulario con credenciales válidas | Autentica al usuario mediante la API REST, almacena el token JWT en sessionStorage y redirige al área correspondiente según el rol |
| `login.html` | `login.html` | Credenciales inválidas | Muestra mensaje de error y permanece en la página |

### Navegación Usuario

| Origen | Destino | Acción | Descripción |
|--------|---------|--------|-------------|
| `usuario/index.html` | `mis-incidencias.html` | Clic en "Mis Incidencias" | Carga el listado de incidencias propias del usuario mediante `GET /api/incidencias/propias` |
| `usuario/index.html` | `nueva-incidencia.html` | Clic en "Nueva Incidencia" | Muestra el formulario para crear una nueva incidencia |
| `nueva-incidencia.html` | `mis-incidencias.html` | Submit del formulario válido | Envía `POST /api/incidencias` con los datos y redirige al listado |
| `mis-incidencias.html` | `detalle-incidencia.html` | Clic en "Ver detalle" | Carga el detalle completo de la incidencia mediante `GET /api/incidencias/{id}` |
| `detalle-incidencia.html` | `detalle-incidencia.html` | Enviar comentario | Añade comentario mediante `POST /api/incidencias/{id}/comentarios` y recarga la lista de comentarios |

### Navegación Técnico

| Origen | Destino | Acción | Descripción |
|--------|---------|--------|-------------|
| `tecnico/index.html` | `incidencias-asignadas.html` | Clic en "Incidencias Asignadas" | Carga las incidencias asignadas al técnico mediante `GET /api/incidencias/asignadas` |
| `incidencias-asignadas.html` | `detalle-incidencia.html` | Clic en "Gestionar" | Carga el detalle de la incidencia para su gestión |
| `detalle-incidencia.html` | `detalle-incidencia.html` | Cambiar estado | Actualiza el estado mediante `PUT /api/incidencias/{id}/estado` y recarga el historial |
| `detalle-incidencia.html` | `detalle-incidencia.html` | Enviar comentario | Añade comentario técnico y recarga la lista |

### Navegación Administrador

| Origen | Destino | Acción | Descripción |
|--------|---------|--------|-------------|
| `admin/index.html` | `usuarios.html` | Clic en "Usuarios" | Carga el listado de usuarios mediante `GET /api/users` |
| `admin/index.html` | `todas-incidencias.html` | Clic en "Todas las Incidencias" | Carga todas las incidencias del sistema mediante `GET /api/incidencias/todas` |
| `admin/index.html` | `estadisticas.html` | Clic en "Estadísticas" | Carga las estadísticas mediante `GET /api/incidencias/estadisticas` |
| `admin/index.html` | `exportar-importar.html` | Clic en "Exportar/Importar" | Muestra la interfaz de backup |
| `usuarios.html` | `nuevo_usuario.html` | Clic en "Alta usuario" | Muestra el formulario de alta de usuario |
| `nuevo_usuario.html` | `usuarios.html` | Submit del formulario | Crea usuario mediante `POST /api/users` y redirige al listado |
| `todas-incidencias.html` | `todas-incidencias.html` | Aplicar filtros | Filtra las incidencias por empleado y/o estado |
| `exportar-importar.html` | - | Clic en "Exportar JSON" | Descarga backup mediante `GET /api/incidencias/export` |
| `exportar-importar.html` | - | Clic en "Importar JSON" | Restaura backup mediante `POST /api/incidencias/import` |

### Navegación Común (Cerrar Sesión)

| Origen | Destino | Acción | Descripción |
|--------|---------|--------|-------------|
| Cualquier página autenticada | `index.html` | Clic en "Cerrar Sesión" | Limpia el sessionStorage (token y datos de usuario) y redirige a la página principal |

---

## Decisiones de implementación[^3]

### 1. Arquitectura del Cliente

Se ha implementado una arquitectura **SPA-like** (Single Page Application parcial) donde:

- **Separación por roles**: Cada rol tiene su propia carpeta (`usuario/`, `tecnico/`, `admin/`) con sus vistas específicas.
- **Componentes reutilizables**: Los navbars se incluyen dinámicamente mediante `include-html.js` para evitar duplicación de código.
- **Página común**: `detalle-incidencia.html` es compartida por todos los roles, adaptando su funcionalidad según los permisos del usuario.

### 2. Gestión de Sesión y Autenticación

```javascript
// session.js - Almacenamiento en sessionStorage
Session.saveSession(token, usuario);  // Guarda token JWT y datos del usuario
Session.getToken();                    // Recupera el token
Session.getUsuario();                  // Recupera datos del usuario
Session.isAuthenticated();             // Verifica si hay sesión activa
Session.clearSession();                // Cierra sesión
```

- Se utiliza **sessionStorage** en lugar de localStorage para mayor seguridad (la sesión expira al cerrar el navegador).
- El token JWT se envía en cada petición mediante el header `Authorization: Bearer {token}`.
- Las cookies de sesión (`credentials: 'include'`) también se envían para compatibilidad con el backend.

### 3. Comunicación con la API REST

El módulo `api.js` centraliza todas las peticiones al servidor:

```javascript
// Configuración base
const API_BASE_URL = 'http://localhost:8090/prac1';

// Método principal con autenticación
API.fetchWithAuth(url, options);  // Añade automáticamente el token JWT

// Métodos específicos
API.crearIncidencia(titulo, descripcion, categoria);
API.obtenerIncidenciasPropias();
API.obtenerIncidenciasAsignadas();
API.cambiarEstadoIncidencia(id, nuevoEstado);
API.agregarComentario(id, mensaje);
API.obtenerEstadisticas();
// ... etc
```

### 4. Validación de Formularios

Se implementó validación en dos niveles:

1. **Validación HTML5**: Uso de atributos `required`, `maxlength`, `pattern`.
2. **Validación JavaScript**: Verificación adicional antes del envío con feedback visual usando clases de Bootstrap (`is-valid`, `is-invalid`).

```javascript
form.addEventListener("submit", async function (e) {
    e.preventDefault();
    if (!form.checkValidity()) {
        form.classList.add("was-validated");
        return;
    }
    // Procesar envío...
});
```

### 5. Estructura HTML Semántica

Todas las páginas siguen la estructura requerida:

```html
<body>
    <header>...</header>      <!-- Cabecera con título -->
    <nav>...</nav>            <!-- Menú de navegación -->
    <main>
        <section>
            <article>...</article>
        </section>
    </main>
    <aside>...</aside>        <!-- Panel informativo -->
    <footer>...</footer>      <!-- Pie de página -->
</body>
```

### 6. Funcionalidades del Administrador

#### 6.1 Estadísticas
- Gráficos interactivos con **Chart.js** (donut para estados, barras para categorías).
- Tarjetas de resumen con totales y tiempo medio de resolución.
- Identificación de la incidencia más antigua no resuelta.

#### 6.2 Exportar/Importar (Backup)
- **Exportación**: Descarga JSON con usuarios, incidencias e historial de estados.
- **Importación**: Restauración de backup con control de duplicados (omite registros existentes).
- Vista previa del JSON antes de importar.

### 7. Gestión de Estados de Incidencias

Los estados siguen el flujo definido:

```
Abierta → En progreso → Pendiente de usuario → Cerrada
```

- Solo los **técnicos asignados** pueden cambiar el estado.
- Las incidencias **cerradas** no permiten más cambios ni comentarios.
- Cada cambio de estado se registra en el historial.

### 8. Sistema de Comentarios

- **Usuarios**: Solo pueden comentar en sus propias incidencias.
- **Técnicos**: Solo pueden comentar en incidencias asignadas a ellos.
- **Administradores**: No pueden comentar (solo visualización).
- Los comentarios se distinguen visualmente según el autor (colores diferentes).

### 9. Manejo de Errores

Se implementó un sistema consistente de alertas:

```javascript
function showAlert(type, message) {
    alertContainer.innerHTML = `
        <div class="alert alert-${type} alert-dismissible fade show">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
}
```

- **success**: Operaciones exitosas (verde)
- **danger**: Errores (rojo)
- **warning**: Advertencias (amarillo)
- **info**: Información general (azul)

### 10. Tecnologías Utilizadas

| Tecnología | Uso |
|------------|-----|
| **HTML5** | Estructura semántica de las páginas |
| **CSS3 + Bootstrap 5** | Estilos y diseño responsive |
| **JavaScript ES6+** | Lógica del cliente, async/await para peticiones |
| **Chart.js** | Gráficos en la página de estadísticas |
| **Bootstrap Icons** | Iconografía de la interfaz |
| **Fetch API** | Comunicación con el servidor REST |
| **SessionStorage** | Almacenamiento de sesión |

---

## Estructura del Proyecto

```
src/
├── index.html                    # Página principal
├── login.html                    # Formulario de login
├── css/
│   └── styles.css               # Estilos personalizados
├── js/
│   ├── api.js                   # Comunicación con API REST
│   ├── auth.js                  # Funciones de autenticación
│   ├── session.js               # Gestión de sesión
│   ├── login.js                 # Lógica del login
│   ├── include-html.js          # Inclusión dinámica de HTML
│   └── status.js                # Comprobación estado API
└── views/
    ├── admin/
    │   ├── index.html           # Dashboard admin
    │   ├── navbar.html          # Menú admin
    │   ├── usuarios.html        # Listado usuarios
    │   ├── nuevo_usuario.html   # Alta usuario
    │   ├── todas-incidencias.html # Todas las incidencias
    │   ├── estadisticas.html    # Panel de estadísticas
    │   └── exportar-importar.html # Backup del sistema
    ├── tecnico/
    │   ├── index.html           # Dashboard técnico
    │   ├── navbar.html          # Menú técnico
    │   └── incidencias-asignadas.html # Incidencias asignadas
    ├── usuario/
    │   ├── index.html           # Dashboard usuario
    │   ├── navbar.html          # Menú usuario
    │   ├── mis-incidencias.html # Incidencias propias
    │   └── nueva-incidencia.html # Crear incidencia
    └── common/
        ├── detalle-incidencia.html # Detalle (compartido)
        └── status.html          # Estado de la API
```

---

[^1]: Mapa de navegación de la aplicación.

[^2]: Descripción textual de cada una de las acciones asociadas a transiciones en el mapa de pantallas.

[^3]: Descripción de las decisiones de implementación tomadas en cada una de las funcionalidades.
