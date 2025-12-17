// Gestión de sesión con persistencia en sessionStorage
const Session = {
  token: null,
  usuario: null,
  STORAGE_KEY: "app_session",

  // Cargar sesión desde sessionStorage (si existe)
  load() {
    try {
      const raw = sessionStorage.getItem(this.STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      this.token = parsed.token || null;
      this.usuario = parsed.usuario || null;
      // Normalizar rol si hace falta
      if (this.usuario) {
        if (!this.usuario.rol && this.usuario.role)
          this.usuario.rol = this.usuario.role;
        if (this.usuario.rol && typeof this.usuario.rol === "string") {
          this.usuario.rol = this.usuario.rol.toUpperCase();
        }
      }
      console.log("Sesión cargada desde sessionStorage:", this.usuario);
    } catch (e) {
      console.warn("Error cargando sesión desde storage", e);
    }
  },

  // Guardar sesión en sessionStorage
  save() {
    try {
      sessionStorage.setItem(
        this.STORAGE_KEY,
        JSON.stringify({ token: this.token, usuario: this.usuario })
      );
    } catch (e) {
      console.warn("No se pudo guardar la sesión en sessionStorage", e);
    }
  },

  // Establecer sesión después del login
  setSession(token, usuario) {
    // Normalizar nombre de la propiedad y valor del rol que venga del backend
    if (usuario) {
      if (!usuario.rol && usuario.role) usuario.rol = usuario.role;
      if (usuario.rol && typeof usuario.rol === "string") {
        usuario.rol = usuario.rol.toUpperCase();
      }
    }

    this.token = token;
    this.usuario = usuario;
    this.save();
    console.log("Sesión iniciada:", usuario);
  },

  // Limpiar sesión al hacer logout
  clearSession() {
    this.token = null;
    this.usuario = null;
    try {
      sessionStorage.removeItem(this.STORAGE_KEY);
    } catch (e) {
      console.warn("No se pudo eliminar la sesión de sessionStorage", e);
    }
    console.log("Sesión cerrada");
  },

  // Verificar si hay sesión activa
  isAuthenticated() {
    // Soportar sesiones basadas en cookies: considerar autenticado
    // si existe el objeto `usuario` incluso cuando `token` sea null.
    return this.usuario !== null;
  },

  // Obtener el token para las peticiones
  getToken() {
    return this.token;
  },

  // Obtener datos del usuario actual
  getUsuario() {
    return this.usuario;
  },

  // Obtener el rol del usuario
  getRol() {
    return this.usuario ? this.usuario.rol : null;
  },

  // Obtener el nombre completo del usuario
  getNombreCompleto() {
    if (!this.usuario) return "";
    return `${this.usuario.nombre} ${this.usuario.apellidos}`;
  },
};

// Inicializar leyendo sessionStorage al cargar el script
Session.load();

(function () {
  // Logout global usado por el enlace en [src/index.html](src/index.html)
  async function logout() {
    try {
      // Intentar notificar al backend (si implementado)
      if (typeof API !== "undefined" && typeof API.logout === "function") {
        await API.logout();
      }
    } catch (e) {
      console.warn("Error notifying backend during logout:", e);
    } finally {
      // Limpiar sesión
      if (
        typeof Session !== "undefined" &&
        typeof Session.clearSession === "function"
      ) {
        Session.clearSession();
      }

      // Determinar URL correcta del login dentro de la carpeta /src/
      const path = window.location.pathname || "";
      let loginUrl = "/login.html"; // fallback

      const srcIndex = path.indexOf("/src/");
      if (srcIndex !== -1) {
        // Si la ruta contiene /src/, reconstruir hasta el prefijo y apuntar a /src/login.html
        const base = path.substring(0, srcIndex);
        loginUrl = base + "/src/login.html";
      } else if (path.includes("/views/")) {
        // Si estamos en /.../views/... intentar reemplazar la parte /views/... por /src/login.html
        loginUrl = path.replace(/\/views\/.*$/, "/src/login.html");
      }

      window.location.href = loginUrl;
    }
  }

  // Exponer la función globalmente para el onclick en el HTML
  window.logout = logout;
  // Delegated listener: captura clicks en botones `#logoutBtn` aunque
  // la barra de navegación se haya incluido dinámicamente después.
  document.addEventListener("click", function (e) {
    try {
      const closest =
        e.target && e.target.closest ? e.target.closest("#logoutBtn") : null;
      const isLogout = closest || (e.target && e.target.id === "logoutBtn");
      if (!isLogout) return;

      if (typeof window.logout === "function") {
        window.logout();
      } else if (
        typeof Session !== "undefined" &&
        typeof Session.clearSession === "function"
      ) {
        Session.clearSession();
        window.location.href = "/login.html";
      }
    } catch (err) {
      console.warn("Error handling delegated logout click:", err);
    }
  });
})();
