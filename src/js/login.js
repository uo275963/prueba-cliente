// Ejecutar cuando el DOM esté cargado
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
      const response = await API.login(dni, password);

      // Normalizar diferentes formas de respuesta del backend
      const token =
        (response &&
          (response.token || response.accessToken || response.jwt)) ||
        null;
      const usuario =
        (response &&
          (response.usuario ||
            response.user ||
            (response.data && response.data.usuario) ||
            null)) ||
        null;

      // Aceptar respuestas donde no exista token pero sí el usuario
      if (!usuario) {
        console.warn("Respuesta de login inesperada:", response);
        showError("Error en la respuesta del servidor");
        submitButton.disabled = false;
        submitButton.textContent = "Iniciar Sesión";
        return;
      }

      // Guardar sesión usando la función del módulo de sesión
      Session.setSession(token, usuario);

      // Redirigir según el rol
      redirectByRole();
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

  // Función para mostrar errores
  function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove("d-none");
  }

  // Función para ocultar errores
  function hideError() {
    errorMessage.textContent = "";
    errorMessage.classList.add("d-none");
  }

  // Validar formato DNI
  function validateDNI(dni) {
    const dniRegex = /^\d{8}[A-Z]$/;
    return dniRegex.test(dni);
  }

  // Redirigir según el rol del usuario
  function redirectByRole() {
    const rol = Session.getRol();
    switch (rol) {
      case "ADMINISTRADOR":
        window.location.href = "views/admin/index.html";
        break;
      case "TECNICO":
        window.location.href = "views/tecnico/index.html";
        break;
      case "USUARIO":
        window.location.href = "views/usuario/index.html";
        break;
      default:
        showError("Rol de usuario no reconocido");
        Session.clearSession();
    }
  }
});
