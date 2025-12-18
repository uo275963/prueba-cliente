// login.js - Manejo del formulario de login
document.addEventListener("DOMContentLoaded", function () {
  // Si ya hay sesión activa, redirigir según el rol
  if (Session.isAuthenticated()) {
      redirectByRole();
      return;
  }

  // Obtener elementos del DOM
  const loginForm = document.getElementById("loginForm");
  const errorMessage = document.getElementById("errorMessage");
  const dniInput = document.getElementById("dni");
  const passwordInput = document.getElementById("password");

  // Manejar el envío del formulario
  loginForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      // Limpiar mensaje de error previo
      hideError();

      // Obtener valores del formulario
      const dni = dniInput.value.trim().toUpperCase();
      const password = passwordInput.value;

      // Validación básica
      if (!dni || !password) {
          showError("Por favor, completa todos los campos");
          return;
      }

      // Validar formato DNI (8 dígitos + letra)
      if (!validateDNI(dni)) {
          showError("El formato del DNI no es válido");
          return;
      }

      // Deshabilitar botón durante la petición
      const submitButton = loginForm.querySelector('button[type="submit"]');
      submitButton.disabled = true;
      submitButton.textContent = "Iniciando sesión...";

      try {
          // Llamar a la API de login
          const result = await API.login(dni, password);

          // Guardar sesión usando la función del módulo de sesión
          Session.setSession(result.token, result.usuario);

          // Redirigir según el rol
          redirectByRole(result.redirect);

      } catch (error) {
          // Mostrar error
          showError(
              error.message || "Error al iniciar sesión. Inténtalo de nuevo."
          );

          // Rehabilitar botón
          submitButton.disabled = false;
          submitButton.textContent = "Iniciar Sesión";
      }
  });

  // ==================== FUNCIONES AUXILIARES ====================

  // Función para mostrar errores
  function showError(message) {
      if (errorMessage) {
          errorMessage.textContent = message;
          errorMessage.classList.remove("d-none");
      } else {
          // Fallback si no hay elemento errorMessage
          alert("Error: " + message);
      }
  }

  // Función para ocultar errores
  function hideError() {
      if (errorMessage) {
          errorMessage.textContent = "";
          errorMessage.classList.add("d-none");
      }
  }

  // Validar formato DNI (8 dígitos + letra)
  function validateDNI(dni) {
      const dniRegex = /^\d{8}[A-Z]$/;
      return dniRegex.test(dni);
  }

  // Redirigir según el rol del usuario
  function redirectByRole(redirectFromServer = null) {
      // Prioridad: 1. Lo que devolvió el servidor, 2. Sesión actual
      let rol;
      
      if (redirectFromServer) {
          // Usar el valor del servidor
          rol = redirectFromServer.toUpperCase();
      } else {
          // Usar rol de la sesión
          rol = Session.getRol();
      }

      console.log("Redirigiendo con rol:", rol);

      switch (rol) {
          case "ADMIN":
          case "ADMINISTRADOR":
              window.location.href = "views/admin/index.html";
              break;
          case "TECNICO":
          case "TÉCNICO":
              window.location.href = "views/tecnico/index.html";
              break;
          case "USUARIO":
          case "USER":
              window.location.href = "views/usuario/index.html";
              break;
          default:
              console.warn("Rol no reconocido:", rol);
              // Intentar inferir del DNI como fallback
              const usuario = Session.getUsuario();
              if (usuario && usuario.dni) {
                  const dni = usuario.dni;
                  if (dni === "12345678Z") {
                      window.location.href = "views/admin/index.html";
                  } else if (dni.startsWith("1000000")) {
                      window.location.href = "views/tecnico/index.html";
                  } else if (dni.startsWith("1000100")) {
                      window.location.href = "views/usuario/index.html";
                  } else {
                      // Redirección por defecto
                      window.location.href = "views/usuario/index.html";
                  }
              } else {
                  // Último recurso
                  showError("Rol de usuario no reconocido");
                  Session.clearSession();
              }
      }
  }

  // ==================== MEJORAS UX ====================

  // Auto-focus en el campo DNI al cargar
  if (dniInput) {
      dniInput.focus();
  }

  // Limpiar error cuando el usuario empieza a escribir
  dniInput.addEventListener("input", hideError);
  passwordInput.addEventListener("input", hideError);

  // Permitir login con Enter en el campo contraseña
  passwordInput.addEventListener("keypress", function (e) {
      if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          loginForm.dispatchEvent(new Event("submit"));
      }
  });

  // ==================== DEPURACIÓN ====================

  // Para debug: mostrar estado actual
  console.log("Login.js cargado");
  console.log("Sesión activa:", Session.isAuthenticated());
  console.log("API_BASE_URL:", typeof API_BASE_URL !== "undefined" ? API_BASE_URL : "no definida");
});