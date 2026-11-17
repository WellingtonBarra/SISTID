/* Tema compartilhado. Salvo no navegador e usado mesmo sem conexão. */
(function () {
  "use strict";
  const STORAGE_KEY = "sistidTheme";
  let mode = "light";
  try { mode = localStorage.getItem(STORAGE_KEY) === "dark" ? "dark" : "light"; } catch (_) {}
  const apply = (next, save) => {
    mode = next === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", mode);
    document.documentElement.style.colorScheme = mode;
    if (save) try { localStorage.setItem(STORAGE_KEY, mode); } catch (_) {}
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = mode === "dark" ? "#0b1020" : "#0b1731";
    document.querySelectorAll("[data-theme-toggle]").forEach(button => {
      button.setAttribute("aria-label", mode === "dark" ? "Ativar modo claro" : "Ativar modo noturno");
      button.setAttribute("title", mode === "dark" ? "Ativar modo claro" : "Ativar modo noturno");
      button.setAttribute("aria-pressed", String(mode === "dark"));
      const label = button.querySelector(".theme-toggle-label");
      const icon = button.querySelector(".theme-toggle-icon");
      if (label) label.textContent = mode === "dark" ? "Modo claro" : "Modo noturno";
      if (icon) icon.textContent = mode === "dark" ? "☀" : "☾";
    });
  };
  apply(mode, false);
  document.addEventListener("click", event => {
    if (!event.target.closest("[data-theme-toggle]")) return;
    apply(mode === "dark" ? "light" : "dark", true);
  });
  document.addEventListener("DOMContentLoaded", () => apply(mode, false));
  window.SISTIDTheme = {get: () => mode, set: next => apply(next, true)};
})();
