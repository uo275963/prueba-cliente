// Configuración de la API
const API_BASE_URL = "http://localhost:8090/prac1"; // Ajustar según tu configuración

const API = {
  // Realizar login
  async login(dni, password) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ dni, password }),
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("DNI o contraseña incorrectos");
        }
        throw new Error("Error al iniciar sesión");
      }

      const data = await response.json();
      return data; // { token, usuario: { dni, nombre, apellidos, rol } }
    } catch (error) {
      console.error("Error en login:", error);
      throw error;
    }
  },

  // Realizar logout (opcional, si el backend lo implementa)
  async logout() {
    try {
      const token = Session.getToken();
      if (!token) return;

      await fetch(`${API_BASE_URL}/api/auth/logout`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    } catch (error) {
      console.error("Error en logout:", error);
    }
  },

  // Método auxiliar para hacer peticiones autenticadas
  async fetchWithAuth(url, options = {}) {
    const token = Session.getToken();

    if (!token) {
      throw new Error("No hay sesión activa");
    }

    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    };

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (response.status === 401) {
      // Token inválido o expirado
      Session.clearSession();
      window.location.href = "login.html";
      throw new Error("Sesión expirada");
    }

    return response;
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
    console.log("Sesión iniciada:", usuario);
  },
};
