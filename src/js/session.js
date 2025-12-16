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
    return this.token !== null && this.usuario !== null;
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
