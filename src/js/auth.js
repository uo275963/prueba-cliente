// Verificar autenticación al cargar cualquier página protegida
(function () {
  // Si no hay sesión activa, redirigir al login
  if (!Session.isAuthenticated()) {
    if (window.location.pathname.includes("/views/")) {
      window.location.href = "../../login.html";
    } else {
      window.location.href = "login.html";
    }
    return;
  }

  // Verificar que el usuario tiene el rol adecuado para esta página
  const currentPath = window.location.pathname;
  const rol = Session.getRol();

  // Definir qué roles pueden acceder a qué rutas
  const routePermissions = {
    "/views/admin/": ["ADMINISTRADOR"],
    "/views/tecnico/": ["TECNICO"],
    "/views/usuario/": ["USUARIO"],
  };

  // Verificar permisos
  for (const [path, allowedRoles] of Object.entries(routePermissions)) {
    if (currentPath.includes(path) && !allowedRoles.includes(rol)) {
      alert("No tienes permiso para acceder a esta página");
      if (window.location.pathname.includes("/views/")) {
        window.location.href = "../../login.html";
      } else {
        window.location.href = "login.html";
      }
      return;
    }
  }
})();
