// api.js - Versión actualizada con endpoints de incidencias

// Configuración de la API
const API_BASE_URL = "http://localhost:8090/prac1"; // Ajustar según tu configuración

const API = {
  // ==================== AUTHENTICATION ====================
  
  // Realizar login
  async login(dni, password) {
    try {
        console.log('[API] Login para:', dni);
        
        const params = new URLSearchParams();
        params.append("dni", dni);
        params.append("passwd", password);

        const response = await fetch(`${API_BASE_URL}/login`, {
            method: "POST",
            headers: {
                "Accept": "application/json",
                "Content-Type": "application/x-www-form-urlencoded",
                // Añadir header para que el servidor sepa que es AJAX
                "X-Requested-With": "XMLHttpRequest"
            },
            body: params.toString(),
            credentials: "include",
        });

        console.log('[API] Response status:', response.status);
        
        // Leer respuesta
        const data = await response.json();
        console.log('[API] Response data:', data);
        
        if (!response.ok) {
            // Error HTTP (400, 401, etc.)
            throw new Error(data.error || `Error ${response.status}`);
        }
        
        if (!data.success) {
            // Error del servidor (success: false)
            throw new Error(data.error || "Login fallido");
        }
        
        // Login exitoso
        const usuario = data.usuario;
        
        if (!usuario) {
            throw new Error('No se recibió información del usuario');
        }
        
        // Normalizar rol a mayúsculas
        if (usuario.rol && typeof usuario.rol === 'string') {
            usuario.rol = usuario.rol.toUpperCase();
        }
        
        console.log('[API] Login exitoso:', usuario.dni, usuario.rol);
        
        // Devolver datos (no redirigir aquí, el frontend lo hará)
        return { 
            token: null, // No hay token JWT, solo sesión
            usuario: usuario,
            redirect: data.redirect // admin, tecnico, usuario
        };
        
    } catch (error) {
        console.error('[API] Error en login:', error);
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

  // ==================== INCIDENCIAS ====================
  
  // Crear nueva incidencia
  async crearIncidencia(titulo, descripcion, categoria) {
    try {
      const response = await this.fetchWithAuth(`${API_BASE_URL}/api/incidencias`, {
        method: "POST",
        body: JSON.stringify({
          titulo: titulo,
          descripcion: descripcion,
          categoria: categoria
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al crear incidencia');
      }

      return await response.json();
    } catch (error) {
      console.error('Error creando incidencia:', error);
      throw error;
    }
  },

  // Obtener incidencias propias (usuario)
  async obtenerIncidenciasPropias() {
    try {
      const response = await this.fetchWithAuth(`${API_BASE_URL}/api/incidencias/propias`);
      
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error obteniendo incidencias propias:', error);
      throw error;
    }
  },

  // Obtener incidencias asignadas (técnico)
  async obtenerIncidenciasAsignadas() {
    try {
      const response = await this.fetchWithAuth(`${API_BASE_URL}/api/incidencias/asignadas`);
      
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error obteniendo incidencias asignadas:', error);
      throw error;
    }
  },

  // Obtener todas las incidencias (admin)
  async obtenerTodasIncidencias() {
    try {
      const response = await this.fetchWithAuth(`${API_BASE_URL}/api/incidencias/todas`);
      
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error obteniendo todas las incidencias:', error);
      throw error;
    }
  },

  // Obtener incidencias con filtros (admin)
  async obtenerIncidenciasFiltradas(solicitante, estado) {
    try {
      let url = `${API_BASE_URL}/api/incidencias/filtradas`;
      const params = new URLSearchParams();
      
      if (solicitante) params.append('solicitante', solicitante);
      if (estado) params.append('estado', estado);
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }
      
      const response = await this.fetchWithAuth(url);
      
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error obteniendo incidencias filtradas:', error);
      throw error;
    }
  },

  // Obtener detalle de incidencia
  async obtenerDetalleIncidencia(id) {
    try {
      const response = await this.fetchWithAuth(`${API_BASE_URL}/api/incidencias/${id}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Incidencia no encontrada');
        }
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error obteniendo detalle de incidencia:', error);
      throw error;
    }
  },

  // Añadir comentario a incidencia
  async agregarComentario(id, mensaje) {
    try {
      const response = await this.fetchWithAuth(`${API_BASE_URL}/api/incidencias/${id}/comentarios`, {
        method: "POST",
        body: JSON.stringify({ mensaje: mensaje })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al agregar comentario');
      }

      return await response.json();
    } catch (error) {
      console.error('Error agregando comentario:', error);
      throw error;
    }
  },

  // Cambiar estado de incidencia (técnico)
  async cambiarEstadoIncidencia(id, nuevoEstado) {
    try {
      const response = await this.fetchWithAuth(`${API_BASE_URL}/api/incidencias/${id}/estado`, {
        method: "PUT",
        body: JSON.stringify({ estado: nuevoEstado })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al cambiar estado');
      }

      return await response.json();
    } catch (error) {
      console.error('Error cambiando estado:', error);
      throw error;
    }
  },

  // Obtener comentarios de incidencia
  async obtenerComentariosIncidencia(id) {
    try {
      const response = await this.fetchWithAuth(`${API_BASE_URL}/api/incidencias/${id}/comentarios`);
      
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error obteniendo comentarios:', error);
      throw error;
    }
  },

  // Obtener historial de estados
  async obtenerHistorialIncidencia(id) {
    try {
      const response = await this.fetchWithAuth(`${API_BASE_URL}/api/incidencias/${id}/historial`);
      
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error obteniendo historial:', error);
      throw error;
    }
  },

  // Obtener estadísticas (admin)
  async obtenerEstadisticas() {
    try {
      const response = await this.fetchWithAuth(`${API_BASE_URL}/api/incidencias/estadisticas`);
      
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error obteniendo estadísticas:', error);
      throw error;
    }
  },

  // ==================== USUARIOS ====================
  
  // Listar usuarios (admin)
  async listarUsuarios() {
    try {
      const response = await this.fetchWithAuth(`${API_BASE_URL}/api/users`);
      
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error obteniendo usuarios:', error);
      throw error;
    }
  },

  // Crear usuario (admin)
  async crearUsuario(usuarioData) {
    try {
      const response = await this.fetchWithAuth(`${API_BASE_URL}/api/users`, {
        method: "POST",
        body: JSON.stringify(usuarioData)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Error al crear usuario');
      }

      return await response.json();
    } catch (error) {
      console.error('Error creando usuario:', error);
      throw error;
    }
  },

  // ==================== UTILIDADES ====================
  
  // Método auxiliar para hacer peticiones autenticadas
  async fetchWithAuth(url, options = {}) {
    // Siempre incluir credenciales (cookies) para mantener la sesión
    options.credentials = 'include';
    
    // Si hay token, añadirlo también
    const token = Session.getToken();
    if (token) {
      options.headers = {
        ...options.headers,
        'Authorization': `Bearer ${token}`
      };
    }

    // Asegurar que Content-Type sea JSON para peticiones con body
    if (options.body && !options.headers?.['Content-Type']) {
      options.headers = {
        ...options.headers,
        'Content-Type': 'application/json'
      };
    }

    const response = await fetch(url, options);

    if (response.status === 401) {
      // Sesión expirada
      Session.clearSession();
      window.location.href = "login.html";
      throw new Error("Sesión expirada");
    }

    return response;
  },


  // Formatear fecha
  formatFecha(fechaInput) {
    if (!fechaInput) return "N/A";
    
    // Convertir a string
    const fechaStr = String(fechaInput);
    
    // Limpiar el formato extraño
    const fechaLimpia = fechaStr.replace(/\[UTC\]/g, '').replace(/"/g, '');
    
    // Crear fecha
    const fecha = new Date(fechaLimpia);
    
    // Si es válida, formatear
    if (!isNaN(fecha.getTime())) {
        const dia = fecha.getDate().toString().padStart(2, '0');
        const mes = (fecha.getMonth() + 1).toString().padStart(2, '0');
        const año = fecha.getFullYear();
        const horas = fecha.getHours().toString().padStart(2, '0');
        const minutos = fecha.getMinutes().toString().padStart(2, '0');
        
        return `${dia}/${mes}/${año} ${horas}:${minutos}`;
    }
    
    // Si falla, intentar extraer manualmente
    try {
        // Formato: 2025-11-03T18:04:45.613Z[UTC]
        const match = fechaStr.match(/(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):/);
        if (match) {
            const [_, year, month, day, hour, minute] = match;
            return `${day}/${month}/${year} ${hour}:${minute}`;
        }
    } catch (e) {
        // Ignorar error
    }
    
    return "N/A";
},

  // Obtener clase CSS para estado
  getEstadoClass(estado) {
    const clases = {
      'Abierta': 'badge bg-warning',
      'En progreso': 'badge bg-primary',
      'Pendiente de usuario': 'badge bg-info',
      'Cerrada': 'badge bg-success'
    };
    return clases[estado] || 'badge bg-secondary';
  }
};