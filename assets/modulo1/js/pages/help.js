/* Interações pequenas da central de ajuda. */
(function () {
    "use strict";
    document.querySelectorAll("[data-toast]").forEach(button => button.addEventListener("click", () => window.SISTID.toast(button.dataset.toast)));
})();
