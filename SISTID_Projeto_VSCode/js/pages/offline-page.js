/* Exportação/importação demonstrativa de cadastros sem enviar nada pela rede. */
(function () {
    "use strict";
    const S = window.SISTID;
    const backup = document.getElementById("offlineBackup");
    const importInput = document.getElementById("offlineImport");
    const importLabel = document.getElementById("offlineImportLabel");
    const message = document.getElementById("offlineMessage");
    function notify(text) { message.textContent = text; S.toast(text); }
    function showCounts() {
        document.getElementById("offlineInstitutions").textContent = S.db.institutions.length;
        document.getElementById("offlineCommunities").textContent = S.db.communities.length;
    }
    const mayRead = S.hasPermission("institutions:read") && S.hasPermission("communities:read") && S.hasPermission("export:data");
    const mayImport = S.hasPermission("institutions:write") && S.hasPermission("communities:write");
    if (!mayRead) { backup.disabled = true; backup.title = "Somente perfis autorizados a exportar dados"; }
    if (!mayImport) { importInput.disabled = true; importLabel.classList.add("offline-disabled"); importLabel.title = "Somente o gestor autorizado pode importar cadastros"; }
    showCounts();
    backup.addEventListener("click", () => {
        if (!mayRead) return;
        const data = {
            format:"sistid-cadastros-offline", version:1, createdAt:new Date().toISOString(),
            contents:{institutions:S.db.institutions, communities:S.db.communities}
        };
        const url = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)], {type:"application/json"}));
        const a = document.createElement("a"); a.href = url;
        a.download = `sistid_cadastros_${new Date().toISOString().slice(0,10)}.json`;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 3000);
        notify("Cópia local exportada. Guarde o arquivo em local protegido.");
    });
    const clean = (value,max=200) => String(value ?? "").slice(0,max).trim();
    function validateRecord(kind, record) {
        if (!record || typeof record !== "object" || Array.isArray(record)) return null;
        if (kind === "institutions") {
            const name = clean(record.name), type = clean(record.type), contact = clean(record.contact);
            if (!name || !type) return null;
            return {name,type,contact,status:["Ativo","Inativo","Em análise"].includes(record.status)?record.status:"Em análise"};
        }
        const name = clean(record.name), region = clean(record.region), representative = clean(record.representative);
        if (!name || !region || !representative) return null;
        return {name,region,representative,representativeEmail:clean(record.representativeEmail,150),correction:clean(record.correction,500),status:["Ativo","Inativo","Em análise"].includes(record.status)?record.status:"Em análise"};
    }
    importInput.addEventListener("change", async () => {
        if (!mayImport || !importInput.files?.length) return;
        const file = importInput.files[0];
        try {
            if (file.size > 5*1024*1024) throw new Error("O arquivo precisa ter no máximo 5 MB.");
            const data = JSON.parse(await file.text());
            if (data?.format !== "sistid-cadastros-offline" || data.version !== 1 || !Array.isArray(data.contents?.institutions) || !Array.isArray(data.contents?.communities)) throw new Error("Arquivo não é uma cópia de cadastros válida do SISTID.");
            if (data.contents.institutions.length + data.contents.communities.length > 10000) throw new Error("Quantidade de registros acima do limite aceito.");
            if (!window.confirm("Importar cadastros deste arquivo? Registros novos serão adicionados; os atuais serão preservados.")) return;
            let added=0, ignored=0;
            for (const kind of ["institutions","communities"]) {
                const incoming = data.contents[kind];
                const existing = S.db[kind];
                const key = x => kind === "institutions" ? clean(x.name).toLowerCase() : `${clean(x.name).toLowerCase()}|${clean(x.region).toLowerCase()}`;
                const keys = new Set(existing.map(key));
                let id = Math.max(0,...existing.map(x=>Number(x.id)||0));
                for (const input of incoming) {
                    const record = validateRecord(kind,input);
                    if (!record || keys.has(key(record))) { ignored++; continue; }
                    id += 1; existing.push({id,...record}); keys.add(key(record)); added++;
                }
            }
            S.addAudit(`Cópia de cadastros importada: ${added} novos, ${ignored} ignorados`, S.getCurrentProfile()?.name || "Gestor", "Importação local");
            S.save(); showCounts(); notify(`${added} novo(s) registro(s) importado(s); ${ignored} repetido(s) ou inválido(s) ignorado(s).`);
        } catch (error) { notify(`Importação não concluída: ${error.message}`); }
        finally { importInput.value = ""; }
    });
})();
