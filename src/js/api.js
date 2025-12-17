// Configuración de la API
const API_BASE_URL = "http://localhost:8090/prac1"; // Ajustar según tu configuración

const API = {
  // Realizar login
  async login(dni, password) {
    try {
      // Enviar como form-urlencoded al endpoint /login y permitir cookies
      const params = new URLSearchParams();
      params.append("dni", dni);
      params.append("passwd", password); // el backend espera 'passwd' según tu curl

      const response = await fetch(`${API_BASE_URL}/login`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params.toString(),
        credentials: "include", // <-- importante: permitir cookies (JSESSIONID)
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("DNI o contraseña incorrectos");
        }
        throw new Error("Error al iniciar sesión");
      }

      const data = await response.json();

      // Si el backend usa sesión por cookie, recuperar info de usuario
      let usuario = null;
      try {
        const usersRes = await fetch(`${API_BASE_URL}/api/users`, {
          credentials: "include",
        });
        if (usersRes.ok) {
          const users = await usersRes.json();
          if (Array.isArray(users)) {
            usuario = users.find((u) => (u.dni || u.DNI) === dni) || null;
          }
        }
      } catch (e) {
        console.warn("No se pudo obtener lista de usuarios tras login:", e);
      }

      // Normalizar respuesta para que login.js siga funcionando
      return {
        token: data.token || data.accessToken || null,
        usuario: usuario || data.usuario || null,
        raw: data,
      };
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
        credentials: "include",
      });
    } catch (error) {
      console.error("Error en logout:", error);
    }
  },

  // Método auxiliar para hacer peticiones autenticadas
  async fetchWithAuth(url, options = {}) {
    const token = Session.getToken();

    if (!token && !options.credentials) {
      // si no hay token, igual enviar cookies si el backend usa sesión por cookie
      options.credentials = "include";
    } else if (!options.credentials) {
      options.credentials = "include";
    }

    // Construir headers sin incluir Authorization si no hay token
    const headers = Object.assign(
      { "Content-Type": "application/json" },
      options.headers || {}
    );
    if (token) headers.Authorization = `Bearer ${token}`;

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
