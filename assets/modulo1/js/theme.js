(function () {
  "use strict";
  document.documentElement.setAttribute("data-theme", "light");
  document.documentElement.style.colorScheme = "light";
  try { localStorage.setItem("sistidTheme", "light"); } catch (_) {}
  window.SISTIDTheme = {get: () => "light", set: () => "light"};
})();
