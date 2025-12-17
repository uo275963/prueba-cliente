// Lógica para consultar y mostrar el endpoint /api/status
document.addEventListener("DOMContentLoaded", function () {
  const checkBtn = document.getElementById("checkBtn");
  const refreshBtn = document.getElementById("refreshBtn");
  const out = document.getElementById("apiResponse");
  const statusBadge = document.getElementById("statusBadge");
  const statusTime = document.getElementById("statusTime");
  const errorDetail = document.getElementById("errorDetail");

  async function fetchStatus() {
    if (!out) return;
    out.textContent = "Consultando...";
    try {
      // Usar API_BASE_URL definido en src/js/api.js
      const url =
        typeof API_BASE_URL !== "undefined"
          ? `${API_BASE_URL}/api/status`
          : "/prac1/api/status";

      const res = await fetch(url, {
        cache: "no-store",
        credentials: "include",
      });

      // Intentar parsear JSON aunque la respuesta sea una error HTTP
      let data = null;
      try {
        data = await res.json();
      } catch (e) {
        data = null;
      }

      // Si no es OK, mostrar el JSON de error si existe, o el texto de estado HTTP
      if (!res.ok) {
        if (data) {
          out.textContent = JSON.stringify(data, null, 2);
        } else {
          out.textContent = `Error ${res.status}: ${res.statusText}`;
        }

        // Si viene campo status/time/error en el JSON, pintarlos también
        const s =
          data && data.status
            ? String(data.status).toUpperCase()
            : `HTTP ${res.status}`;
        if (statusBadge) {
          statusBadge.textContent = s;
          statusBadge.className = "badge ";
          if (s === "OK" || s === "UP") statusBadge.classList.add("bg-success");
          else if (s === "DOWN" || res.status >= 500)
            statusBadge.classList.add("bg-danger");
          else statusBadge.classList.add("bg-warning");
        }

        if (statusTime)
          statusTime.textContent = data && data.time ? data.time : "";
        if (errorDetail)
          errorDetail.textContent = data && data.error ? data.error : "";

        return;
      }

      // Respuesta OK (200..299)
      if (data) {
        out.textContent = JSON.stringify(data, null, 2);

        const s =
          data && data.status ? String(data.status).toUpperCase() : "--";
        if (statusBadge) {
          statusBadge.textContent = s;
          statusBadge.className = "badge ";
          if (s === "OK" || s === "UP") statusBadge.classList.add("bg-success");
          else if (s === "DOWN") statusBadge.classList.add("bg-danger");
          else statusBadge.classList.add("bg-warning");
        }

        if (statusTime)
          statusTime.textContent = data && data.time ? data.time : "";
        if (errorDetail)
          errorDetail.textContent = data && data.error ? data.error : "";
      } else {
        // OK pero sin JSON
        out.textContent = `OK ${res.status}`;
        if (statusBadge) {
          statusBadge.textContent = "OK";
          statusBadge.className = "badge bg-success";
        }
        if (statusTime) statusTime.textContent = "";
        if (errorDetail) errorDetail.textContent = "";
      }
    } catch (err) {
      out.textContent = `Error de red u otra excepción: ${err.message}`;
    }
  }

  if (checkBtn) checkBtn.addEventListener("click", fetchStatus);
  if (refreshBtn) refreshBtn.addEventListener("click", fetchStatus);

  // Consulta inicial
  fetchStatus();
});
