/* Inicialização offline comum a todas as telas, sem rede, backend ou dependências externas. */
(function () {
    "use strict";
    const appIndicator = document.getElementById("appOfflineStatus");
    const appText = document.getElementById("appOfflineText");
    const loginIndicator = document.getElementById("loginOfflineStatus");
    function refreshConnection() {
        const offline = !navigator.onLine;
        if (appIndicator && appText) {
            appIndicator.classList.toggle("is-offline", offline);
            appText.textContent = offline ? "Sem conexão • dados locais" : "Conectado • dados locais";
        }
        if (loginIndicator) {
            loginIndicator.classList.toggle("is-offline", offline);
            loginIndicator.textContent = offline ? "● Modo offline" : "● Conectado";
        }
        const field = document.getElementById("offlineConnectionText");
        if (field) field.textContent = offline ? "Sem conexão com a rede" : "Conexão detectada";
    }
    window.addEventListener("online", refreshConnection);
    window.addEventListener("offline", refreshConnection);
    refreshConnection();

    const pageScript = document.currentScript;
    if (!("serviceWorker" in navigator) || !pageScript || !/^https?:$/.test(location.protocol)) {
        if (location.protocol === "file:") console.warn("Para instalar o cache offline, abra o SISTID por localhost ou HTTPS. file:// não suporta Service Worker.");
        return;
    }
    const workerUrl = new URL("../../../sw.js", pageScript.src);
    window.addEventListener("load", () => {
        navigator.serviceWorker.register(workerUrl.href).then(registration => {
            const offlineState = document.getElementById("offlineInstallText");
            if (offlineState) offlineState.textContent = registration.active || navigator.serviceWorker.controller
                ? "Arquivos do aplicativo disponíveis para uso offline."
                : "Preparando arquivos para uso offline...";
            navigator.serviceWorker.ready.then(() => {
                if (offlineState) offlineState.textContent = "Arquivos do aplicativo disponíveis para uso offline.";
            });
        }).catch(err => {
            console.warn("Falha ao preparar cache offline:", err);
            const offlineState = document.getElementById("offlineInstallText");
            if (offlineState) offlineState.textContent = "Não foi possível instalar o cache; abra em localhost/HTTPS e recarregue conectado.";
        });
    });
})();
