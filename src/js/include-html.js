// Simple HTML include loader.
// Replaces elements that have a `data-include` attribute with the fetched HTML.
document.addEventListener("DOMContentLoaded", function () {
  const includes = document.querySelectorAll("[data-include]");
  includes.forEach(function (el) {
    const url = el.getAttribute("data-include");
    if (!url) return;
    fetch(url, { cache: "no-store", credentials: "same-origin" })
      .then(function (res) {
        if (!res.ok)
          throw new Error("Failed to load " + url + " (" + res.status + ")");
        return res.text();
      })
      .then(function (html) {
        el.innerHTML = html;
      })
      .catch(function (err) {
        console.error(err);
      });
  });
});
