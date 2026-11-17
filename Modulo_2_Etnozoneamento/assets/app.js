
        // Data State Management
        const charts = {};

        const SUBDATA_DEMO = {
            m21: [
                { id: 1, date: "22/10/2026", location: "TI Xikrin do Cateté", title: "Foco de Calor / Queimada", risk: "Crítico", status: "Em investigação" },
                { id: 2, date: "19/10/2026", location: "TI Arara do Maia", title: "Desmatamento Ilegal", risk: "Médio", status: "Em vistoria" },
                { id: 3, date: "15/10/2026", location: "TI Trincheira Bacajá", title: "Assoreamento de Igarapé", risk: "Baixo", status: "Resolvido" }
            ],
            m22: [
                { id: 1, community: "Aldeia Itaquy", product: "Castanha-do-Pará", volume: "12 Toneladas", destination: "PAA / Mercado Local", status: "Registrado" },
                { id: 2, community: "Aldeia Paraíso", product: "Manejo de Açaí Nativo", volume: "850 Latas", destination: "Cooperativa Regional", status: "Registrado" },
                { id: 3, community: "Aldeia Pykarraker", product: "Artesanato e Biojoias", volume: "320 Peças", destination: "Feiras Socioeconomia", status: "Registrado" }
            ],
            m23: [
                { id: 1, community: "Aldeia Central", equipment: "Escola Estadual Indígena", capacity: "210 Alunos", status: "Necessita Manutenção" },
                { id: 2, community: "Aldeia Nova", equipment: "Polo Base de Saúde (DSEI)", capacity: "450 Atendimentos", status: "Em reforma" },
                { id: 3, community: "Aldeia Rio Vermelho", equipment: "Poço Artesiano com Filtro Solar", capacity: "180 Pessoas", status: "Resolvido" }
            ],
            m24: [
                { id: 1, date: "18/10/2026", team: "Brigada Indígena Xikrin", objective: "Checagem de marcos territoriais", tech: "Drones & GPS", status: "Em Campo" },
                { id: 2, date: "10/10/2026", team: "Guardiões da Floresta Arara", objective: "Varredura anti-invasão fluvial", tech: "Barco de Vigilância", status: "Em Campo" }
            ],
            m25: [
                { id: 1, instance: "Conselho de Caciques", leader: "Cacique Raoni Xikrin", pauta: "Protocolo de Uso de Imagens e Dados", status: "Em Votação" },
                { id: 2, instance: "Comitê Gestor Paritário", leader: "Liderança Maria Arara", pauta: "Cronograma de Desintrusão Territorial", status: "Em Votação" }
            ],
            m26: [
                { id: 1, program: "PNAE Indígena", agency: "FNDE / MEC", villages: "14 Aldeias", families: "420 Famílias", status: "Em Expansão" },
                { id: 2, program: "Luz Para Todos Solar", agency: "MME / Eletrobras", villages: "8 Aldeias", families: "210 Famílias", status: "Em Expansão" }
            ],
            m27: [
                { id: 1, community: "Aldeia Central", demand: "Manutenção urgente de poço artesiano", oit: "Não", urgency: "Alta", status: "Em análise" },
                { id: 2, community: "Aldeia Kahy", demand: "Material didático bilíngue", oit: "Sim", urgency: "Média", status: "Resolvido" }
            ]
        };
        const AREAS_DEMO = [
            { id: 1, nome: 'Zona de Preservação Rio Metare', tipo: 'Preservação Permanente', territorio: 'TI Sete de Setembro', extensao: '2.400', uso: 'Proteção de nascentes e fauna', status: 'Ativa' },
            { id: 2, nome: 'Área de Uso Sustentável Castanhal', tipo: 'Uso Sustentável', territorio: 'TI Sete de Setembro', extensao: '850', uso: 'Extrativismo de castanha', status: 'Ativa' },
            { id: 3, nome: 'Sítio Sagrado Serra do Sol', tipo: 'Área Sagrada', territorio: 'TI Sete de Setembro', extensao: '120', uso: 'Ritual e memória territorial', status: 'Protegida' }
        ];
        const CONSULTAS_DEMO = [
            { id: 1, tema: 'Linha de Transmissão Solar Perimetral', tipo: 'Consulta Prévia (OIT 169)', comunidade: 'Aldeias Lapetanha e Linha 9', data: '2026-01-15', etapa: 'Deliberação autônoma', status: 'Em andamento' },
            { id: 2, tema: 'Ampliação do Polo Base de Saúde', tipo: 'Assembleia Comunitária', comunidade: 'Aldeia Nabekob', data: '2026-09-20', etapa: 'Reuniões informativas', status: 'Em andamento' }
        ];

        function lerJSON(chave, fallback) {
            try {
                const bruto = localStorage.getItem(chave);
                if (bruto === null || bruto === undefined || bruto === '' || bruto === 'null') return fallback;
                const parsed = JSON.parse(bruto);
                if (parsed === null || parsed === undefined) return fallback;
                return parsed;
            } catch (e) {
                console.warn('Falha ao ler', chave, e);
                return fallback;
            }
        }

        function garantirSubData(raw) {
            const base = JSON.parse(JSON.stringify(SUBDATA_DEMO));
            // demos nunca são editáveis
            Object.keys(base).forEach(k => {
                if (Array.isArray(base[k])) base[k].forEach(it => { it.editavel = false; });
            });
            if (!raw || typeof raw !== 'object') return base;
            ['m21','m22','m23','m24','m25','m26','m27'].forEach(k => {
                if (Array.isArray(raw[k]) && raw[k].length > 0) {
                    // preserva flag editavel só quando explicitamente true (criado pelo usuário)
                    base[k] = raw[k].map(it => ({
                        ...it,
                        editavel: it && it.editavel === true
                    }));
                }
            });
            return base;
        }

        // Migração: o feedback agora é a ÚLTIMA etapa (somente após Resolvido, por outro usuário)
        function migrarStatusFeedback(dados) {
            const inicial = { m21: 'Registrada', m23: 'Registrado', m25: 'Registrada', m27: 'Registrada' };
            Object.keys(dados).forEach(k => {
                if (!Array.isArray(dados[k])) return;
                dados[k].forEach(it => {
                    if (!it || typeof it !== 'object') return;
                    if (it.feedbackResultado && !Array.isArray(it.feedbacks)) {
                        it.feedbacks = [{ autor: 'Não identificado', resultado: it.feedbackResultado, comentario: it.feedbackComentario || '', data: new Date().toISOString() }];
                        delete it.feedbackResultado; delete it.feedbackComentario;
                    }
                    if (Array.isArray(it.feedbacks) && it.feedbacks.length) { it.status = 'Feedback recebido'; return; }
                    if (it.status === 'Aguardando feedback') {
                        const demo = (SUBDATA_DEMO[k] || []).find(d => Number(d.id) === Number(it.id));
                        it.status = (!it.editavel && demo) ? demo.status : (inicial[k] || 'Registrada');
                    }
                });
            });
            return dados;
        }
        let subData = migrarStatusFeedback(garantirSubData(lerJSON('sistid_sub_data_v2', null)));
        // Persiste estrutura válida para próximas aberturas
        try { localStorage.setItem('sistid_sub_data_v2', JSON.stringify(subData)); } catch (e) {}

        // Áreas ambientais (2.1) e Consultas/Participações (2.7)
        let areasRaw = lerJSON('sistid_areas_ambientais_v1', null);
        let areasAmbientais = (Array.isArray(areasRaw) && areasRaw.length)
            ? areasRaw.map(it => ({ ...it, editavel: it && it.editavel === true }))
            : AREAS_DEMO.map(it => ({ ...it, editavel: false }));
        try { localStorage.setItem('sistid_areas_ambientais_v1', JSON.stringify(areasAmbientais)); } catch (e) {}

        let consultasRaw = lerJSON('sistid_consultas_v1', null);
        let consultasParticipacao = (Array.isArray(consultasRaw) && consultasRaw.length)
            ? consultasRaw.map(it => ({ ...it, editavel: it && it.editavel === true }))
            : CONSULTAS_DEMO.map(it => ({ ...it, editavel: false }));
        try { localStorage.setItem('sistid_consultas_v1', JSON.stringify(consultasParticipacao)); } catch (e) {}

        function escaparHTML(v) {
            return String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
        }


        // Padroniza demonstrativos: módulos com feedback já nascem prontos para avaliação
        const statusDemoPadrao = {
            m21: 'Registrada', m22: 'Registrado', m23: 'Registrado',
            m24: 'Em Campo', m25: 'Em Votação', m26: 'Em Expansão', m27: 'Registrada'
        };
        Object.entries(subData).forEach(([key, lista]) => {
            if (!Array.isArray(lista)) return;
            lista.forEach(item => {
                if (!item || typeof item !== 'object') return;
                if (Number(item.id) > 0 && Number(item.id) <= 3) {
                    delete item.conclusaoFeedbackId;
                    // não apaga feedback já enviado pelo usuário
                    if (!item.status) item.status = statusDemoPadrao[key] || 'Registrado';
                }
            });
        });

        // Conectividade automática. A conexão é testada pela internet; navigator.onLine
        // sozinho pode indicar rede local mesmo sem acesso externo.
        const SISTID_API_URL = ''; // Preencher com a URL do endpoint do banco para habilitar envio real.
        let isOfflineMode = !navigator.onLine;
        let offlineQueue = JSON.parse(localStorage.getItem('sistid_offline_queue') || '[]');
        let internetReachable = false;
        let checkingConnection = false;
        function atualizarIndicadorRede() {
            const dot=document.getElementById('network-status-dot');
            const label=document.getElementById('network-status-text');
            const count=document.getElementById('queue-count');
            const sync=document.getElementById('sync-btn');
            const offline=!internetReachable;
            if(dot) dot.classList.toggle('offline',offline);
            if(label) label.textContent=offline ? 'Offline — alterações salvas neste dispositivo' : (offlineQueue.length ? 'Online — aguardando sincronização com o servidor' : 'Online — conectado à internet');
            if(count) count.textContent=offlineQueue.length;
            if(sync) sync.disabled=offline || offlineQueue.length===0;
        }
        async function verificarConexaoInternet() {
            if(checkingConnection) return;
            checkingConnection=true;
            const estavaOnline=internetReachable;
            try {
                if(!navigator.onLine) throw new Error('Sem rede');
                const controller=new AbortController();
                const timeout=setTimeout(()=>controller.abort(),5000);
                await fetch('https://www.gstatic.com/generate_204?ts='+Date.now(),{method:'GET',mode:'no-cors',cache:'no-store',signal:controller.signal});
                clearTimeout(timeout);
                internetReachable=true;
            } catch(e) { internetReachable=false; }
            checkingConnection=false;
            atualizarIndicadorRede();
            if(!estavaOnline && internetReachable) {
                showToast('Internet restabelecida. Verificando alterações pendentes…');
                if(offlineQueue.length) sincronizarFilaOffline();
            } else if(estavaOnline && !internetReachable) showToast('Sem acesso à internet. O SISTID continuará salvando neste dispositivo.');
        }
        function registrarPendenteSincronizacao(tipo) {
            const snapshot={id:(window.crypto&&crypto.randomUUID)?crypto.randomUUID():String(Date.now())+'-'+Math.random().toString(16).slice(2),tipo:tipo||'atualizacao',data:new Date().toISOString(),subData:JSON.parse(JSON.stringify(subData)),atividades:obterAtividades()};
            offlineQueue=[snapshot]; // Um snapshot completo mais recente evita duplicar grandes filas.
            localStorage.setItem('sistid_offline_queue',JSON.stringify(offlineQueue));
            atualizarIndicadorRede();
        }
        async function sincronizarFilaOffline() {
            await verificarConexaoInternet();
            if(!internetReachable) { showToast('Sem internet. As alterações continuam guardadas neste dispositivo.'); return; }
            if(!offlineQueue.length) { atualizarIndicadorRede(); return; }
            if(!SISTID_API_URL) {
                atualizarIndicadorRede();
                showToast('Internet disponível, mas o banco de dados ainda não está conectado. '+offlineQueue.length+' alteração(ões) permanecem guardadas neste dispositivo.');
                return;
            }
            try {
                const resposta=await fetch(SISTID_API_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sistema:'SISTID',alteracoes:offlineQueue})});
                if(!resposta.ok) throw new Error('Servidor respondeu '+resposta.status);
                offlineQueue=[];
                localStorage.setItem('sistid_offline_queue','[]');
                atualizarIndicadorRede();
                showToast('Sincronização com o banco de dados concluída.');
            } catch(e) {
                atualizarIndicadorRede();
                showToast('Não foi possível sincronizar. As alterações foram preservadas neste dispositivo.');
            }
        }
        window.addEventListener('online',verificarConexaoInternet);
        window.addEventListener('offline',()=>{internetReachable=false;atualizarIndicadorRede();showToast('Offline — alterações serão guardadas neste dispositivo.');});
        setInterval(verificarConexaoInternet,20000);
        verificarConexaoInternet();

        // Custom Helper Chart Constructor with Separator ":"
        function initFormattedChart(canvasId, type, labels, data, colors, opts) {
            opts = opts || {};
            const canvas = document.getElementById(canvasId);
            if (!canvas) return;

            const isBar = type === 'bar' || type === 'line';
            const unit = opts.unit || (isBar ? '' : '');
            const legendSuffix = opts.legendSuffix; // undefined = auto

            // Recria se tipo mudou (evita pizza virar barra sem destroy)
            if (charts[canvasId] && charts[canvasId].config && charts[canvasId].config.type !== type) {
                charts[canvasId].destroy();
                delete charts[canvasId];
            }

            if (charts[canvasId]) {
                charts[canvasId].data.labels = labels;
                charts[canvasId].data.datasets[0].data = data;
                charts[canvasId].data.datasets[0].backgroundColor = colors;
                charts[canvasId].update();
                return;
            }

            const dataset = {
                label: opts.datasetLabel || 'Quantidade',
                data: data,
                backgroundColor: colors,
                borderWidth: isBar ? 0 : 2,
                borderColor: isBar ? colors : '#ffffff',
                borderRadius: isBar ? 6 : 0,
                maxBarThickness: isBar ? 36 : undefined
            };

            charts[canvasId] = new Chart(canvas.getContext('2d'), {
                type: type,
                data: { labels: labels, datasets: [dataset] },
                options: {
                    indexAxis: opts.horizontal ? 'y' : 'x',
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: !isBar || !!opts.showLegend,
                            position: 'bottom',
                            labels: {
                                font: { family: 'Inter', size: 11 },
                                generateLabels: function(chart) {
                                    const d = chart.data;
                                    if (!d.labels.length || !d.datasets.length) return [];
                                    return d.labels.map((label, i) => {
                                        const val = d.datasets[0].data[i];
                                        let text = label + ' : ' + val;
                                        if (legendSuffix === '%') text = label + ' : ' + val + '%';
                                        else if (legendSuffix) text = label + ' : ' + val + legendSuffix;
                                        return {
                                            text: text,
                                            fillStyle: Array.isArray(d.datasets[0].backgroundColor)
                                                ? d.datasets[0].backgroundColor[i]
                                                : d.datasets[0].backgroundColor,
                                            hidden: false,
                                            index: i
                                        };
                                    });
                                }
                            }
                        },
                        tooltip: {
                            callbacks: {
                                label: function(ctx) {
                                    const v = ctx.raw;
                                    if (legendSuffix === '%') return ` ${ctx.label}: ${v}%`;
                                    if (opts.tooltipUnit) return ` ${ctx.label}: ${v} ${opts.tooltipUnit}`;
                                    return ` ${ctx.label}: ${v}`;
                                }
                            }
                        }
                    },
                    scales: isBar ? {
                        x: {
                            beginAtZero: true,
                            ticks: { precision: 0, font: { size: 11 } },
                            grid: { color: 'rgba(0,0,0,0.06)' }
                        },
                        y: {
                            ticks: { font: { size: 11 } },
                            grid: { display: !!opts.horizontal }
                        }
                    } : undefined
                }
            });
        }

        function contarPor(lista, campo) {
            const map = {};
            (lista || []).forEach(item => {
                const k = String(item[campo] || 'Não informado');
                map[k] = (map[k] || 0) + 1;
            });
            return map;
        }

        function coresPara(n) {
            const base = ['#1b4d3e', '#d97706', '#0284c7', '#dc2626', '#8b5cf6', '#16a34a', '#eab308', '#6b7280', '#0d9488', '#c2410c'];
            const out = [];
            for (let i = 0; i < n; i++) out.push(base[i % base.length]);
            return out;
        }


        // Custom Dynamic Form Renderer by Submodule Code
        function openCustomModal(subCode) {
            if (!window.SISTIDPodeCadastrar(subCode)) { showToast('Este perfil não possui permissão para este cadastro.'); return; }
            document.getElementById('form-sub-code').value = subCode;
            document.getElementById('modal-custom-title').innerText = `Novo Registro — Submódulo ${subCode}`;
            
            const container = document.getElementById('form-fields-container');
            container.innerHTML = '';

            if (subCode === '2.1') {
                container.innerHTML = `
                    <div class="form-group"><label>Território Indígena</label><input type="text" id="field-1" required placeholder="Ex: TI Xikrin do Cateté"></div>
                    <div class="form-group"><label>Tipo de Alerta Ambiental</label>
                        <select id="field-2"><option value="Foco de Calor / Queimada">Foco de Calor / Queimada</option><option value="Desmatamento Ilegal">Desmatamento Ilegal</option><option value="Assoreamento de Igarapé">Assoreamento de Igarapé</option></select>
                    </div>
                    <div class="form-group"><label>Nível de Risco</label>
                        <select id="field-3"><option value="Crítico">Crítico</option><option value="Médio">Médio</option><option value="Baixo">Baixo</option></select>
                    </div>
                `;
            } else if (subCode === '2.2') {
                container.innerHTML = `
                    <div class="form-group"><label>Comunidade / Aldeia</label><input type="text" id="field-1" required placeholder="Ex: Aldeia Paraíso"></div>
                    <div class="form-group"><label>Nome do Produto (Bioeconomia)</label><input type="text" id="field-2" required placeholder="Ex: Manejo de Açaí Nativo"></div>
                    <div class="form-group"><label>Safra Estimada / Volume</label><input type="text" id="field-3" required placeholder="Ex: 850 Latas / 15 Ton."></div>
                    <div class="form-group"><label>Destino Comercial</label>
                        <select id="field-4"><option value="PAA / Mercado Local">PAA / Mercado Local</option><option value="Cooperativa Regional">Cooperativa Regional</option><option value="Feiras de Socioeconomia">Feiras de Socioeconomia</option></select>
                    </div>
                `;
            } else if (subCode === '2.3') {
                container.innerHTML = `
                    <div class="form-group"><label>Aldeia / Polo Base</label><input type="text" id="field-1" required placeholder="Ex: Aldeia Central"></div>
                    <div class="form-group"><label>Nome do Equipamento Social</label><input type="text" id="field-2" required placeholder="Ex: Escola Indígena / Polo DSEI"></div>
                    <div class="form-group"><label>Capacidade / Cobertura</label><input type="text" id="field-3" required placeholder="Ex: 250 Alunos / 500 Pessoas"></div>
                `;
            } else if (subCode === '2.4') {
                container.innerHTML = `
                    <div class="form-group"><label>Patrulha / Equipe Responsável</label><input type="text" id="field-1" required placeholder="Ex: Guardiões da Floresta"></div>
                    <div class="form-group"><label>Objetivo do PGTA</label><input type="text" id="field-2" required placeholder="Ex: Varredura anti-invasão fluvial"></div>
                    <div class="form-group"><label>Tecnologia Utilizada</label><input type="text" id="field-3" required placeholder="Ex: Drones aerolevantamento / GPS"></div>
                `;
            } else if (subCode === '2.5') {
                container.innerHTML = `
                    <div class="form-group"><label>Instância Decisória</label><input type="text" id="field-1" required placeholder="Ex: Conselho de Caciques"></div>
                    <div class="form-group"><label>Liderança Responsável</label><input type="text" id="field-2" required placeholder="Ex: Cacique Raoni"></div>
                    <div class="form-group"><label>Pauta da Reunião</label><input type="text" id="field-3" required placeholder="Ex: Protocolo de Consulta"></div>
                `;
            } else if (subCode === '2.6') {
                container.innerHTML = `
                    <div class="form-group"><label>Nome do Programa Governamental</label><input type="text" id="field-1" required placeholder="Ex: PNAE Indígena"></div>
                    <div class="form-group"><label>Órgão Gestor</label><input type="text" id="field-2" required placeholder="Ex: FNDE / MEC"></div>
                    <div class="form-group"><label>Aldeias Cobertas</label><input type="text" id="field-3" required placeholder="Ex: 12 Aldeias"></div>
                    <div class="form-group"><label>Famílias Atendidas</label><input type="text" id="field-4" required placeholder="Ex: 350 Famílias"></div>
                `;
            } else if (subCode === '2.7') {
                container.innerHTML = `
                    <div class="form-group"><label>Nome da Comunidade</label><input type="text" id="field-1" required placeholder="Ex: Aldeia Central"></div>
                    <div class="form-group"><label>Descrição da Demanda</label><input type="text" id="field-2" required placeholder="Ex: Manutenção de poço artesiano"></div>
                    <div class="form-group"><label>Protocolo Convenção 169 OIT?</label>
                        <select id="field-3"><option value="Sim">Sim (Consulta Prévia)</option><option value="Não">Não (Solicitação Direta)</option></select>
                    </div>
                    <div class="form-group"><label>Urgência</label>
                        <select id="field-4"><option value="Alta">Alta</option><option value="Média">Média</option><option value="Baixa">Baixa</option></select>
                    </div>
                `;
            }

            document.getElementById('modal-custom').classList.add('active');
        }

        function handleCustomSubmit(e) {
            e.preventDefault();
            if (!window.SISTIDPodeCadastrar(document.getElementById('form-sub-code').value)) {showToast('Ação não permitida para este perfil.');return;}
            const subCode = document.getElementById('form-sub-code').value;
            const subKey = 'm' + subCode.replace('.', '');

            // Status inicial por submódulo (o feedback só existe depois de Resolvido)
            const statusInicialMap = {
                m21: 'Registrada', m22: 'Registrado', m23: 'Registrado',
                m24: 'Registrado', m25: 'Registrada', m26: 'Registrado', m27: 'Registrada'
            };
            const statusInicial = statusInicialMap[subKey] || 'Registrado';
            let item = { id: Date.now(), status: statusInicial, editavel: true, autorPerfil: window.SISTIDPerfilAtual, autorId: window.SISTIDUsuarioAtual };

            if (subCode === '2.1') {
                item.date = new Date().toLocaleDateString('pt-BR');
                item.location = document.getElementById('field-1').value;
                item.title = document.getElementById('field-2').value;
                item.risk = document.getElementById('field-3').value;
            } else if (subCode === '2.2') {
                item.community = document.getElementById('field-1').value;
                item.product = document.getElementById('field-2').value;
                item.volume = document.getElementById('field-3').value;
                item.destination = document.getElementById('field-4').value;
            } else if (subCode === '2.3') {
                item.community = document.getElementById('field-1').value;
                item.equipment = document.getElementById('field-2').value;
                item.capacity = document.getElementById('field-3').value;
            } else if (subCode === '2.4') {
                item.date = new Date().toLocaleDateString('pt-BR');
                item.team = document.getElementById('field-1').value;
                item.objective = document.getElementById('field-2').value;
                item.tech = document.getElementById('field-3').value;
            } else if (subCode === '2.5') {
                item.instance = document.getElementById('field-1').value;
                item.leader = document.getElementById('field-2').value;
                item.pauta = document.getElementById('field-3').value;
            } else if (subCode === '2.6') {
                item.program = document.getElementById('field-1').value;
                item.agency = document.getElementById('field-2').value;
                item.villages = document.getElementById('field-3').value;
                item.families = document.getElementById('field-4').value;
            } else if (subCode === '2.7') {
                item.community = document.getElementById('field-1').value;
                item.demand = document.getElementById('field-2').value;
                item.oit = document.getElementById('field-3').value;
                item.urgency = document.getElementById('field-4').value;
            }

            if (!subData[subKey] || !Array.isArray(subData[subKey])) subData[subKey] = [];
            subData[subKey].unshift(item);
            try {
                localStorage.setItem('sistid_sub_data_v2', JSON.stringify(subData));
            } catch (err) {
                showToast('Não foi possível salvar no navegador (armazenamento bloqueado ou cheio).');
                console.error(err);
                return;
            }
            try { registrarPendenteSincronizacao('novo-registro'); } catch (e) {}
            try { renderAllTables(); } catch (e) { console.error(e); }
            showToast('Registro salvo com sucesso.');
            closeModal('modal-custom');
        }


        // Módulos que usam feedback comunitário (sem etapa "concluir")
        const MODULOS_COM_FEEDBACK = ['m21', 'm23', 'm27'];

        // Feedback = etapa final do registro, em formato de comentários (vários por registro).
        // Só existe depois de Resolvido e apenas outros usuários (não o autor) podem comentar.
        function listaFeedbacks(reg) { return Array.isArray(reg && reg.feedbacks) ? reg.feedbacks : []; }
        function aceitaFeedback(reg) { return !!reg && ['Resolvido', 'Feedback recebido'].includes(reg.status); }
        function podeEnviarFeedback(reg) { return aceitaFeedback(reg) && !registroEditavel(reg); }

        function acaoDemanda(subKey, reg) {
            if (!MODULOS_COM_FEEDBACK.includes(subKey)) return '—';
            if (!aceitaFeedback(reg)) return '<span class="feedback-awaiting">Disponível após a resolução</span>';
            const n = listaFeedbacks(reg).length;
            if (registroEditavel(reg)) {
                return n
                    ? `<button class="btn-fluxo feedback" onclick="abrirFluxoDemanda('${subKey}','${reg.id}')">Ver feedbacks (${n})</button>`
                    : '<span class="feedback-awaiting">Aguardando feedback de outros usuários</span>';
            }
            return `<button class="btn-fluxo feedback" onclick="abrirFluxoDemanda('${subKey}','${reg.id}')">${n ? 'Feedbacks (' + n + ')' : 'Enviar feedback'}</button>`;
        }

        function fecharModalFluxo() {
            document.getElementById('modal-demanda-fluxo').style.display = 'none';
        }

        function abrirFluxoDemanda(k, id) {
            if (!MODULOS_COM_FEEDBACK.includes(k)) return;
            const reg = (subData[k] || []).find(x => String(x.id) === String(id));
            if (!reg) return;
            if (!aceitaFeedback(reg)) { showToast('O feedback só fica disponível quando o registro está Resolvido.'); return; }
            const fbs = listaFeedbacks(reg).slice().reverse();
            const lista = fbs.length ? fbs.map(f => `
                <div class="feedback-detail">
                    <strong>${escaparHTML(f.autor || 'Não identificado')}</strong>
                    <span style="color:#64748b"> · ${escaparHTML(f.resultado)} · ${escaparHTML(new Date(f.data).toLocaleString('pt-BR'))}</span>
                    <p>${escaparHTML(f.comentario)}</p>
                </div>`).join('') : '<p class="feedback-awaiting">Ainda não há feedbacks para este registro.</p>';
            const form = podeEnviarFeedback(reg) ? `
                <form class="eval-form" onsubmit="feedbackPeloModal(event,'${k}','${id}')" style="margin-top:14px">
                    <div class="eval-field"><label>Nome ou identificação (opcional)</label>
                        <input id="fluxo-autor" maxlength="100" placeholder="Pode deixar em branco"></div>
                    <div class="eval-field"><label>Como avalia o resultado? *</label>
                        <select id="fluxo-resultado" required>
                            <option value="">Selecione...</option>
                            <option>Atendeu ao esperado</option><option>Atendeu parcialmente</option>
                            <option>Precisa de ajustes</option><option>Não atendeu ao esperado</option>
                        </select></div>
                    <div class="eval-field"><label>Comentário / sugestão *</label>
                        <textarea id="fluxo-comentario" maxlength="1500" required placeholder="Adicione um comentário público"></textarea></div>
                    <button class="btn-action" type="submit">Enviar feedback</button>
                </form>` : '<p class="feedback-help">Você criou este registro, por isso só pode acompanhar os feedbacks de outros usuários.</p>';
            document.getElementById('fluxo-modal-titulo').textContent = `Feedbacks da comunidade (${fbs.length})`;
            document.getElementById('fluxo-modal-conteudo').innerHTML = `
                <p style="font-size:13px;margin-bottom:8px;color:#374151;">${escaparHTML(tituloRegistro(k, reg))}</p>
                <div style="max-height:260px;overflow:auto">${lista}</div>${form}`;
            document.getElementById('modal-demanda-fluxo').style.display = 'flex';
        }

        function feedbackPeloModal(e, k, id) {
            e.preventDefault();
            if (!MODULOS_COM_FEEDBACK.includes(k)) return;
            const reg = (subData[k] || []).find(x => String(x.id) === String(id));
            if (!podeEnviarFeedback(reg)) {
                showToast('Feedback indisponível: o registro precisa estar Resolvido e ser de outro usuário.');
                fecharModalFluxo();
                return;
            }
            const f = {
                autor: document.getElementById('fluxo-autor').value.trim() || 'Não identificado',
                resultado: document.getElementById('fluxo-resultado').value,
                comentario: document.getElementById('fluxo-comentario').value.trim(),
                data: new Date().toISOString()
            };
            if (!f.resultado || !f.comentario) return;
            if (!Array.isArray(reg.feedbacks)) reg.feedbacks = [];
            reg.feedbacks.push(f);
            reg.status = 'Feedback recebido'; // etapa final; continua aceitando novos comentários
            const lista = obterAtividades();
            lista.unshift({
                id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()),
                subKey: k, registroId: reg.id, titulo: tituloRegistro(k, reg),
                status: 'Feedback recebido', feedback: f, data: new Date().toLocaleDateString('pt-BR')
            });
            salvarAtividades(lista);
            localStorage.setItem('sistid_sub_data_v2', JSON.stringify(subData));
            registrarPendenteSincronizacao('feedback-demanda');
            try { renderAllTables(); } catch (err) { console.error(err); }
            abrirFluxoDemanda(k, id); // reabre mostrando o novo comentário no topo da lista
            showToast('Feedback registrado.');
        }

        // Status possíveis por submódulo (alinhados ao tipo de registro)
        const STATUS_POR_MODULO = {
            m21: ['Registrada', 'Em investigação', 'Em vistoria', 'Resolvido'],
            m22: ['Registrado', 'Em produção', 'Comercializado', 'Encerrado'],
            m23: ['Registrado', 'Necessita Manutenção', 'Em reforma', 'Operacional', 'Resolvido'],
            m24: ['Registrado', 'Em Campo', 'Concluída', 'Cancelada'],
            m25: ['Registrada', 'Em Votação', 'Homologada'],
            m26: ['Registrado', 'Em Expansão', 'Execução Regular', 'Suspenso', 'Encerrado'],
            m27: ['Registrada', 'Em análise', 'Em atendimento', 'Resolvido'],
            areas: ['Ativa', 'Em monitoramento', 'Protegida', 'Em recuperação'],
            consultas: ['Em andamento', 'Suspensa', 'Concluída', 'Cancelada']
        };

        // Status finais: não podem mais ser alterados nem excluídos
        const STATUS_FINAIS = new Set([
            'Resolvido', 'Feedback recebido', 'Homologada', 'Concluída', 'Cancelada',
            'Comercializado', 'Encerrado', 'Execução Regular', 'Protegida'
        ]);

        function estaFinalizado(status) {
            return STATUS_FINAIS.has(String(status || ''));
        }

        function statusBadgeClass(status) {
            const s = String(status || '').toLowerCase();
            if (['resolvido', 'feedback recebido', 'homologada', 'concluída', 'operacional', 'execução regular', 'comercializado', 'ativa', 'protegida'].some(x => s.includes(x))) return 'success';
            if (['aguardando', 'em votação', 'em campo', 'em expansão', 'em reforma', 'necessita', 'em andamento', 'em produção', 'em monitoramento', 'em recuperação'].some(x => s.includes(x))) return 'warning';
            if (['arquivado', 'arquivada', 'cancelada', 'suspenso', 'desativada', 'encerrado'].some(x => s.includes(x))) return 'alert';
            return 'info';
        }

        function seletorStatus(tipo, id, statusAtual, editavel) {
            const opcoes = STATUS_POR_MODULO[tipo] || [];
            const atual = opcoes.includes(statusAtual) ? statusAtual : (statusAtual || opcoes[0] || '');
            const finalizado = estaFinalizado(atual);

            // Demonstrativo ou já finalizado: só visualização (sem rótulos extras)
            if (!editavel || finalizado) {
                const dica = !editavel
                    ? 'Registro demonstrativo — status fixo'
                    : 'Status final — não pode ser alterado nem excluído';
                return `<span class="badge ${statusBadgeClass(atual)}" title="${dica}">${escaparHTML(atual)}</span>`;
            }

            const opts = opcoes.map(o => `<option value="${escaparHTML(o)}" ${o === atual ? 'selected' : ''}>${escaparHTML(o)}</option>`).join('');
            const onchange = tipo === 'areas'
                ? `alterarStatusArea('${id}', this.value)`
                : (tipo === 'consultas'
                    ? `alterarStatusConsulta('${id}', this.value)`
                    : `alterarStatusRegistro('${tipo}', '${id}', this.value)`);
            const ondelete = tipo === 'areas'
                ? `excluirArea('${id}')`
                : (tipo === 'consultas'
                    ? `excluirConsulta('${id}')`
                    : `excluirRegistro('${tipo}', '${id}')`);

            return `<div style="display:flex;flex-direction:column;gap:4px;min-width:150px;">
                <span class="badge ${statusBadgeClass(atual)}">${escaparHTML(atual)}</span>
                <select onchange="${onchange}" style="font-size:11px;padding:4px 6px;border:1px solid #d1d5db;border-radius:6px;background:#fff;color:#374151;max-width:160px;">
                    ${opts}
                </select>
                <button type="button" onclick="${ondelete}" class="btn-secondary" style="font-size:10px;padding:3px 8px;color:#991b1b;border-color:#fecaca;">
                    <i class="fa-solid fa-trash"></i> Excluir
                </button>
            </div>`;
        }

        function registroEditavel(item) {
            return !!(item && item.editavel === true && item.autorPerfil === window.SISTIDPerfilAtual && item.autorId === window.SISTIDUsuarioAtual);
        }

        function alterarStatusRegistro(subKey, id, novoStatus) {
            if (window.SISTIDPerfilAtual !== 'A02') {showToast('Apenas agentes de campo podem atualizar status.'); renderAllTables();return;}
            const lista = subData[subKey] || [];
            const reg = lista.find(x => String(x.id) === String(id));
            if (!reg) return;
            if (!registroEditavel(reg)) { showToast('Só é possível alterar o status de registros criados por você.'); renderAllTables(); return; }
            if (estaFinalizado(reg.status)) { showToast('Registro finalizado — status bloqueado.'); renderAllTables(); return; }
            const anterior = reg.status;
            if (anterior === novoStatus) return;
            reg.status = novoStatus;
            localStorage.setItem('sistid_sub_data_v2', JSON.stringify(subData));
            registrarPendenteSincronizacao('status-' + subKey);
            renderAllTables();
            showToast(estaFinalizado(novoStatus)
                ? `Status final: ${novoStatus} (não poderá mais alterar nem excluir)`
                : `Status atualizado: ${anterior} → ${novoStatus}`);
        }

        function alterarStatusArea(id, novoStatus) {
            if (window.SISTIDPerfilAtual !== 'A02') {showToast('Apenas agentes de campo podem atualizar status.');renderAreasAmbientais();return;}
            const reg = areasAmbientais.find(x => String(x.id) === String(id));
            if (!reg || reg.status === novoStatus) return;
            if (!registroEditavel(reg)) { showToast('Só é possível alterar o status de áreas criadas por você.'); renderAreasAmbientais(); return; }
            if (estaFinalizado(reg.status)) { showToast('Área finalizada — status bloqueado.'); renderAreasAmbientais(); return; }
            const anterior = reg.status;
            reg.status = novoStatus;
            localStorage.setItem('sistid_areas_ambientais_v1', JSON.stringify(areasAmbientais));
            registrarPendenteSincronizacao('status-area');
            renderAreasAmbientais();
            showToast(`Área: ${anterior} → ${novoStatus}`);
        }

        function alterarStatusConsulta(id, novoStatus) {
            if (window.SISTIDPerfilAtual !== 'A02') {showToast('Apenas agentes de campo podem atualizar status.');renderConsultasParticipacao();return;}
            const reg = consultasParticipacao.find(x => String(x.id) === String(id));
            if (!reg || reg.status === novoStatus) return;
            if (!registroEditavel(reg)) { showToast('Só é possível alterar o status de consultas criadas por você.'); renderConsultasParticipacao(); return; }
            if (estaFinalizado(reg.status)) { showToast('Consulta finalizada — status bloqueado.'); renderConsultasParticipacao(); return; }
            const anterior = reg.status;
            reg.status = novoStatus;
            localStorage.setItem('sistid_consultas_v1', JSON.stringify(consultasParticipacao));
            registrarPendenteSincronizacao('status-consulta');
            renderConsultasParticipacao();
            showToast(`Consulta: ${anterior} → ${novoStatus}`);
        }

        function excluirRegistro(subKey, id) {
            const lista = subData[subKey] || [];
            const reg = lista.find(x => String(x.id) === String(id));
            if (!reg || !registroEditavel(reg)) { showToast('Só é possível excluir registros criados por você.'); return; }
            if (estaFinalizado(reg.status)) { showToast('Não é possível excluir um registro já finalizado.'); return; }
            if (!confirm('Excluir este registro? Esta ação não pode ser desfeita.')) return;
            subData[subKey] = lista.filter(x => String(x.id) !== String(id));
            localStorage.setItem('sistid_sub_data_v2', JSON.stringify(subData));
            registrarPendenteSincronizacao('excluir-' + subKey);
            renderAllTables();
            showToast('Registro excluído.');
        }

        function excluirArea(id) {
            const reg = areasAmbientais.find(x => String(x.id) === String(id));
            if (!reg || !registroEditavel(reg)) { showToast('Só é possível excluir áreas criadas por você.'); return; }
            if (estaFinalizado(reg.status)) { showToast('Não é possível excluir uma área já finalizada.'); return; }
            if (!confirm('Excluir esta área ambiental?')) return;
            areasAmbientais = areasAmbientais.filter(x => String(x.id) !== String(id));
            localStorage.setItem('sistid_areas_ambientais_v1', JSON.stringify(areasAmbientais));
            registrarPendenteSincronizacao('excluir-area');
            renderAreasAmbientais();
            showToast('Área excluída.');
        }

        function excluirConsulta(id) {
            const reg = consultasParticipacao.find(x => String(x.id) === String(id));
            if (!reg || !registroEditavel(reg)) { showToast('Só é possível excluir consultas criadas por você.'); return; }
            if (estaFinalizado(reg.status)) { showToast('Não é possível excluir uma consulta já finalizada.'); return; }
            if (!confirm('Excluir esta consulta/participação?')) return;
            consultasParticipacao = consultasParticipacao.filter(x => String(x.id) !== String(id));
            localStorage.setItem('sistid_consultas_v1', JSON.stringify(consultasParticipacao));
            registrarPendenteSincronizacao('excluir-consulta');
            renderConsultasParticipacao();
            showToast('Consulta excluída.');
        }

        // Render Tables Functionality
        function renderAllTables() {
            // 2.1 Table
            const tb21 = document.getElementById('table-m21-body');
            if (tb21) {
                tb21.innerHTML = subData.m21.map(i => `
                    <tr>
                        <td>${i.date}</td>
                        <td>${i.location}</td>
                        <td>${i.title}</td>
                        <td><span class="badge ${i.risk === 'Crítico' ? 'alert' : 'warning'}">${i.risk}</span></td>
                        <td>${seletorStatus('m21', i.id, i.status, registroEditavel(i))}</td>
                        <td>${acaoDemanda('m21', i)}</td>
                    </tr>
                `).join('');
            }

            // 2.2 Table
            const tb22 = document.getElementById('table-m22-body');
            if (tb22) {
                tb22.innerHTML = subData.m22.map(i => `
                    <tr>
                        <td>${i.community}</td>
                        <td>${i.product}</td>
                        <td>${i.volume}</td>
                        <td>${i.destination}</td>
                        <td>${seletorStatus('m22', i.id, i.status, registroEditavel(i))}</td>
                    </tr>
                `).join('');
            }
            renderAreasAmbientais();
            renderConsultasParticipacao();

            // 2.3 Table
            const tb23 = document.getElementById('table-m23-body');
            if (tb23) {
                tb23.innerHTML = subData.m23.map(i => `
                    <tr>
                        <td>${i.community}</td>
                        <td>${i.equipment}</td>
                        <td>${i.capacity}</td>
                        <td>${seletorStatus('m23', i.id, i.status, registroEditavel(i))}</td>
                        <td>${acaoDemanda('m23', i)}</td>
                    </tr>
                `).join('');
            }

            // 2.4 Table
            const tb24 = document.getElementById('table-m24-body');
            if (tb24) {
                tb24.innerHTML = subData.m24.map(i => `
                    <tr>
                        <td>${i.date}</td>
                        <td>${i.team}</td>
                        <td>${i.objective}</td>
                        <td>${i.tech}</td>
                        <td>${seletorStatus('m24', i.id, i.status, registroEditavel(i))}</td>
                    </tr>
                `).join('');
            }

            // 2.5 Table
            const tb25 = document.getElementById('table-m25-body');
            if (tb25) {
                tb25.innerHTML = subData.m25.map(i => `
                    <tr>
                        <td>${i.instance}</td>
                        <td>${i.leader}</td>
                        <td>${i.pauta}</td>
                        <td>${seletorStatus('m25', i.id, i.status, registroEditavel(i))}</td>
                    </tr>
                `).join('');
            }

            // 2.6 Table
            const tb26 = document.getElementById('table-m26-body');
            if (tb26) {
                tb26.innerHTML = subData.m26.map(i => `
                    <tr>
                        <td>${i.program}</td>
                        <td>${i.agency}</td>
                        <td>${i.villages}</td>
                        <td>${i.families}</td>
                        <td>${seletorStatus('m26', i.id, i.status, registroEditavel(i))}</td>
                    </tr>
                `).join('');
            }

            // 2.7 Table
            const tb27 = document.getElementById('table-m27-body');
            if (tb27) {
                tb27.innerHTML = subData.m27.map(i => `
                    <tr>
                        <td>${i.community}</td>
                        <td>${i.demand}</td>
                        <td><span class="badge ${i.oit === 'Sim' ? 'info' : 'warning'}">${i.oit === 'Sim' ? 'OIT 169' : 'Direta'}</span></td>
                        <td><span class="badge alert">${i.urgency}</span></td>
                        <td>${seletorStatus('m27', i.id, i.status, registroEditavel(i))}</td>
                        <td>${acaoDemanda('m27', i)}</td>
                    </tr>
                `).join('');
            }

            localStorage.setItem('sistid_sub_data_v2', JSON.stringify(subData));
            updateMetrics();
            // Atualiza gráfico do submódulo visível com dados reais
            const ativo = document.querySelector('.tab-content.active');
            if (ativo && ativo.id) renderTabCharts(ativo.id);
        }

        function updateMetrics() {
            const total27 = subData.m27.length;
            const res27 = subData.m27.filter(i => ['Resolvido', 'Feedback recebido'].includes(i.status)).length;
            const pct = total27 > 0 ? Math.round((res27 / total27) * 100) : 100;

            const elem1 = document.getElementById('metric-resolvidas');
            if (elem1) elem1.innerText = pct + '%';

            const elem2 = document.getElementById('m27-resolved');
            if (elem2) elem2.innerText = pct + '% Resolvidas';
        }


        // Mapa demonstrativo: imagem estática, sem dependência externa ou funções de navegação.

        // Fluxo de conclusão e feedback separado por submódulo (2.1 a 2.7).
        const CHAVE_ATIVIDADES = 'sistid_atividades_feedback_v1';
        const CHAVES_SUBMODULOS = ['m21','m22','m23','m24','m25','m26','m27'];
        function obterAtividades() {
            try { const v = JSON.parse(localStorage.getItem(CHAVE_ATIVIDADES) || '[]'); return Array.isArray(v) ? v : []; }
            catch (e) { return []; }
        }
        function salvarAtividades(lista) {
            try { localStorage.setItem(CHAVE_ATIVIDADES, JSON.stringify(lista)); registrarPendenteSincronizacao('conclusao-feedback'); return true; }
            catch (e) { showToast('Não foi possível salvar neste navegador.'); return false; }
        }
        function tituloRegistro(subKey, item) {
            const principal = ({
                m21: item.title,
                m22: item.product,
                m23: item.equipment,
                m24: item.objective,
                m25: item.pauta,
                m26: item.program,
                m27: item.demand
            })[subKey] || 'Registro sem descrição';
            const comunidade = item.community || item.location || item.team || item.instance || item.leader || '';
            return (comunidade ? comunidade + ' — ' : '') + principal;
        }
        function renderAtividades(subKey) { /* painéis legados removidos — feedback via modal nas tabelas */ }

        // Controladores dos modais: fechar pelo X, Cancelar, clique fora ou tecla Escape.
        function openIndicatorsModal() {
            if (window.SISTIDPerfilAtual !== 'A03') {showToast('Apenas o Analista da FUNAI pode editar indicadores.');return;}
            const modal = document.getElementById('modal-indicators');
            if (modal) {
                document.getElementById('ind-eco-input').value = parseInt(document.getElementById('ind-eco-val').textContent) || 85;
                document.getElementById('ind-prod-input').value = parseInt(document.getElementById('ind-prod-val').textContent) || 70;
                document.getElementById('ind-serv-input').value = parseInt(document.getElementById('ind-serv-val').textContent) || 62;
                document.getElementById('ind-veg-input').value = document.getElementById('metric-veg').textContent || '85,4%';
                modal.classList.add('active');
            }
        }
        function closeModal(id) {
            const modal = document.getElementById(id);
            if (!modal) return;
            modal.classList.remove('active');
            const form = modal.querySelector('form');
            if (form) form.reset();
        }
        function handleIndicatorsSubmit(e) {
            e.preventDefault();
            if(window.SISTIDPerfilAtual!=='A03')return;
            const eco = Math.max(0, Math.min(100, Number(document.getElementById('ind-eco-input').value)));
            const prod = Math.max(0, Math.min(100, Number(document.getElementById('ind-prod-input').value)));
            const serv = Math.max(0, Math.min(100, Number(document.getElementById('ind-serv-input').value)));
            const veg = document.getElementById('ind-veg-input').value.trim();
            document.getElementById('ind-eco-val').innerText = eco + '%';
            document.getElementById('ind-eco-bar').style.width = eco + '%';
            document.getElementById('ind-prod-val').innerText = prod + '%';
            document.getElementById('ind-prod-bar').style.width = prod + '%';
            document.getElementById('ind-serv-val').innerText = serv + '%';
            document.getElementById('ind-serv-bar').style.width = serv + '%';
            document.getElementById('metric-veg').innerText = veg;
            initFormattedChart('chart-overview', 'pie', ['Integridade Ecológica', 'Autonomia Produtiva', 'Atendimento Serviços'], [eco, prod, serv], ['#1b4d3e', '#d97706', '#0284c7']);
            closeModal('modal-indicators'); showToast('Indicadores globais atualizados!');
        }

        document.addEventListener('click', function(e) {
            if (e.target.classList && e.target.classList.contains('modal-overlay')) closeModal(e.target.id);
        });
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') document.querySelectorAll('.modal-overlay.active').forEach(m => closeModal(m.id));
        });

        function showToast(msg) {
            const toast = document.createElement('div');
            toast.style.cssText = "position:fixed; bottom:20px; right:20px; background:#1b4d3e; color:white; padding:12px 20px; border-radius:8px; z-index:10000; font-size:13px; box-shadow:0 4px 12px rgba(0,0,0,0.15);";
            toast.textContent = msg;
            document.body.appendChild(toast);
            setTimeout(() => toast.remove(), 3000);
        }

        // Navigation Controller
        function showTab(tabId) {
            const target = document.getElementById(tabId);
            if (!target || !target.classList.contains('tab-content')) {
                // aba de outro módulo (m1, m3...): quem trata é o shell da plataforma
                emitirIntegracao('external-navigate', tabId);
                return;
            }
            document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
            target.classList.add('active');
            if(location.hash !== '#' + tabId) history.pushState({tab:tabId}, '', '#' + tabId);
            emitirIntegracao('tab-changed', tabId);

            setTimeout(() => {
                renderTabCharts(tabId);
                if (CHAVES_SUBMODULOS.includes(tabId)) renderAtividades(tabId);
            }, 100);
        }

        /* ===== Integração com o menu lateral e com o shell da plataforma =====
         * Menu  -> esta página : { source:'sistid-sidebar', type:'navigate', tab:'m21' }
         * Esta página -> menu e shell (window.parent):
         *     { source:'sistid-modulo2', type:'tab-changed' | 'external-navigate', tab:'...' }
         * Também é possível navegar por hash: SISTID_Modulo2.html#m21
         * Abas do Módulo 2: m2-overview, m21, m22, m23, m24, m25, m26, m27.
         * Em produção, troque '*' pela origem real da plataforma.
         */
        function emitirIntegracao(type, tab) {
            const msg = { source: 'sistid-modulo2', type: type, tab: tab };
            const slot = document.getElementById('sidebar-slot');
            try { if (slot && slot.contentWindow) slot.contentWindow.postMessage(msg, '*'); } catch (e) {}
            try { if (window.parent && window.parent !== window) window.parent.postMessage(msg, '*'); } catch (e) {}
        }
        window.addEventListener('message', function (e) {
            const d = e.data;
            if (!d || d.source !== 'sistid-sidebar' || d.type !== 'navigate' || typeof d.tab !== 'string') return;
            showTab(d.tab);
        });
        window.addEventListener('hashchange', function () {
            const id = location.hash.replace('#', '');
            if (id) showTab(id);
        });

        function renderTabCharts(tabId) {
            if (tabId === 'm2-overview') {
                // Visão geral: indicadores compostos (mantém pizza — síntese)
                const eco = Math.min(100, 60 + (areasAmbientais || []).length * 5 + (subData.m21 || []).filter(x => ['Resolvido', 'Feedback recebido'].includes(x.status)).length * 3);
                const prod = Math.min(100, 50 + (subData.m22 || []).length * 8);
                const serv = Math.min(100, 45 + (subData.m23 || []).filter(x => ['Operacional', 'Resolvido', 'Feedback recebido'].includes(x.status)).length * 10);
                initFormattedChart('chart-overview', 'doughnut',
                    ['Integridade Ecológica', 'Autonomia Produtiva', 'Atendimento Serviços'],
                    [eco, prod, serv],
                    ['#1b4d3e', '#d97706', '#0284c7'],
                    { legendSuffix: '%' });
                return;
            }

            if (tabId === 'm21') {
                // Barras: ocorrências por tipo de alerta (dados reais da tabela)
                const mapa = contarPor(subData.m21, 'title');
                const labels = Object.keys(mapa);
                const vals = Object.values(mapa);
                if (!labels.length) {
                    initFormattedChart('chart-m21', 'bar', ['Sem registros'], [0], ['#94a3b8'], { datasetLabel: 'Ocorrências' });
                } else {
                    initFormattedChart('chart-m21', 'bar', labels, vals, coresPara(labels.length), {
                        datasetLabel: 'Ocorrências',
                        tooltipUnit: 'registro(s)'
                    });
                }
                return;
            }

            if (tabId === 'm22') {
                // Barras horizontais: unidades produtivas por produto
                const mapa = contarPor(subData.m22, 'product');
                const labels = Object.keys(mapa);
                const vals = Object.values(mapa);
                initFormattedChart('chart-m22', 'bar',
                    labels.length ? labels : ['Sem registros'],
                    labels.length ? vals : [0],
                    coresPara(Math.max(labels.length, 1)),
                    { horizontal: true, datasetLabel: 'Unidades', tooltipUnit: 'unidade(s)' });
                return;
            }

            if (tabId === 'm23') {
                // Barras: equipamentos por status
                const mapa = contarPor(subData.m23, 'status');
                const labels = Object.keys(mapa);
                const vals = Object.values(mapa);
                initFormattedChart('chart-m23', 'bar',
                    labels.length ? labels : ['Sem registros'],
                    labels.length ? vals : [0],
                    coresPara(Math.max(labels.length, 1)),
                    { datasetLabel: 'Equipamentos', tooltipUnit: 'item(ns)' });
                return;
            }

            if (tabId === 'm24') {
                // Barras: patrulhas / ações por status
                const mapa = contarPor(subData.m24, 'status');
                const labels = Object.keys(mapa);
                const vals = Object.values(mapa);
                initFormattedChart('chart-m24', 'bar',
                    labels.length ? labels : ['Sem registros'],
                    labels.length ? vals : [0],
                    coresPara(Math.max(labels.length, 1)),
                    { datasetLabel: 'Ações territoriais', tooltipUnit: 'ação(ões)' });
                return;
            }

            if (tabId === 'm25') {
                // Barras: deliberações por status de governança
                const mapa = contarPor(subData.m25, 'status');
                const labels = Object.keys(mapa);
                const vals = Object.values(mapa);
                initFormattedChart('chart-m25', 'bar',
                    labels.length ? labels : ['Sem registros'],
                    labels.length ? vals : [0],
                    coresPara(Math.max(labels.length, 1)),
                    { datasetLabel: 'Pautas', tooltipUnit: 'pauta(s)' });
                return;
            }

            if (tabId === 'm26') {
                // Barras horizontais: famílias atendidas por programa (extrai número do campo families)
                const labels = (subData.m26 || []).map(p => p.program || 'Programa');
                const vals = (subData.m26 || []).map(p => {
                    const n = parseInt(String(p.families || '').replace(/\D/g, ''), 10);
                    return isNaN(n) ? 0 : n;
                });
                initFormattedChart('chart-m26', 'bar',
                    labels.length ? labels : ['Sem registros'],
                    labels.length ? vals : [0],
                    coresPara(Math.max(labels.length, 1)),
                    { horizontal: true, datasetLabel: 'Famílias', tooltipUnit: 'famílias' });
                return;
            }

            if (tabId === 'm27') {
                // Doughnut: status das demandas (dados reais) — único pizza justificado (proporção de status)
                const mapa = contarPor(subData.m27, 'status');
                const labels = Object.keys(mapa);
                const vals = Object.values(mapa);
                initFormattedChart('chart-m27', 'doughnut',
                    labels.length ? labels : ['Sem demandas'],
                    labels.length ? vals : [1],
                    labels.length ? coresPara(labels.length) : ['#94a3b8'],
                    { tooltipUnit: 'demanda(s)' });
            }
        }

        // --- SIMULADOR DE MAPA CANVAS SIG (Submódulo 2.4) ---
        let patrolCanvas, patrolCtx;
        let patrolPoints = [
            { x: 60, y: 160 },
            { x: 140, y: 90 },
            { x: 240, y: 200 },
            { x: 340, y: 120 }
        ];

        function initPatrolCanvas() {
            patrolCanvas = document.getElementById('patrol-canvas');
            if (!patrolCanvas) return;
            patrolCtx = patrolCanvas.getContext('2d');
            resizePatrolCanvas();
            window.addEventListener('resize', resizePatrolCanvas);
            patrolCanvas.addEventListener('click', function(e) {
                const rect = patrolCanvas.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                patrolPoints.push({ x, y });
                drawPatrolMap();
                showToast(`Ponto de patrulha registrado: [${Math.round(x)}, ${Math.round(y)}]`);
            });
        }

        function resizePatrolCanvas() {
            if (!patrolCanvas) return;
            const parent = patrolCanvas.parentElement;
            patrolCanvas.width = parent.clientWidth;
            patrolCanvas.height = parent.clientHeight;
            drawPatrolMap();
        }

        function resetPatrolCanvas() {
            patrolPoints = [{ x: 60, y: 160 }];
            drawPatrolMap();
            showToast('Trilha do mapa reiniciada.');
        }

        function drawPatrolMap() {
            if (!patrolCtx || !patrolCanvas) return;
            const w = patrolCanvas.width, h = patrolCanvas.height;
            patrolCtx.clearRect(0, 0, w, h);

            // Grade sutil
            patrolCtx.strokeStyle = 'rgba(255,255,255,0.06)';
            patrolCtx.lineWidth = 1;
            for (let i = 0; i < w; i += 28) {
                patrolCtx.beginPath(); patrolCtx.moveTo(i, 0); patrolCtx.lineTo(i, h); patrolCtx.stroke();
            }
            for (let j = 0; j < h; j += 28) {
                patrolCtx.beginPath(); patrolCtx.moveTo(0, j); patrolCtx.lineTo(w, j); patrolCtx.stroke();
            }

            // Limite TI
            patrolCtx.strokeStyle = '#16a34a';
            patrolCtx.lineWidth = 2;
            patrolCtx.setLineDash([6, 4]);
            patrolCtx.strokeRect(18, 18, w - 36, h - 36);
            patrolCtx.setLineDash([]);

            // Rota
            if (patrolPoints.length > 0) {
                patrolCtx.beginPath();
                patrolCtx.strokeStyle = '#22d3ee';
                patrolCtx.lineWidth = 3;
                patrolCtx.moveTo(patrolPoints[0].x, patrolPoints[0].y);
                for (let i = 1; i < patrolPoints.length; i++) {
                    patrolCtx.lineTo(patrolPoints[i].x, patrolPoints[i].y);
                }
                patrolCtx.stroke();

                patrolPoints.forEach((pt, idx) => {
                    patrolCtx.beginPath();
                    patrolCtx.arc(pt.x, pt.y, 6, 0, Math.PI * 2);
                    patrolCtx.fillStyle = idx === patrolPoints.length - 1 ? '#fbbf24' : '#22d3ee';
                    patrolCtx.fill();
                    patrolCtx.strokeStyle = '#ffffff';
                    patrolCtx.lineWidth = 1.5;
                    patrolCtx.stroke();
                });
            }
        }

        // Atualiza showTab para inicializar canvas quando abrir 2.4
        const originalShowTab = showTab;
        showTab = function(tabId) {
            originalShowTab(tabId);
            if (tabId === 'm24') {
                setTimeout(() => {
                    if (!patrolCanvas) initPatrolCanvas();
                    else resizePatrolCanvas();
                }, 120);
            }
        };

        function openAreaAmbientalModal() {
            if (!window.SISTIDPodeCadastrar('area')) {showToast('Apenas o Agente Ambiental pode cadastrar áreas.');return;}
            document.getElementById('modal-area-ambiental').classList.add('active');
        }
        function openConsultaModal() {
            if (!window.SISTIDPodeCadastrar('consulta')) {showToast('Apenas o Membro da Comunidade pode registrar consultas.');return;}
            document.getElementById('modal-consulta').classList.add('active');
        }
        function renderAreasAmbientais() {
            const tb = document.getElementById('table-m21-areas-body');
            const count = document.getElementById('m21-areas-count');
            if (count) count.textContent = String(areasAmbientais.length);
            if (!tb) return;
            tb.innerHTML = areasAmbientais.map(a => `
                <tr>
                    <td><strong>${escaparHTML(a.nome)}</strong></td>
                    <td>${escaparHTML(a.tipo)}</td>
                    <td>${escaparHTML(a.territorio)}</td>
                    <td>${escaparHTML(a.extensao)}</td>
                    <td>${escaparHTML(a.uso || '—')}</td>
                    <td>${seletorStatus('areas', a.id, a.status, registroEditavel(a))}</td>
                </tr>
            `).join('');
        }
        function renderConsultasParticipacao() {
            const tb = document.getElementById('table-m27-consultas-body');
            const count = document.getElementById('m27-consultas-count');
            if (count) count.textContent = String(consultasParticipacao.length);
            if (!tb) return;
            tb.innerHTML = consultasParticipacao.map(c => {
                return `<tr>
                    <td><strong>${escaparHTML(c.tema)}</strong></td>
                    <td>${escaparHTML(c.tipo)}</td>
                    <td>${escaparHTML(c.comunidade)}</td>
                    <td>${escaparHTML(c.data)}</td>
                    <td>${escaparHTML(c.etapa)}</td>
                    <td>${seletorStatus('consultas', c.id, c.status, registroEditavel(c))}</td>
                </tr>`;
            }).join('');
        }
        function handleSaveAreaAmbiental(e) {
            e.preventDefault();
            const item = {
                id: Date.now(),
                nome: document.getElementById('area-nome').value.trim(),
                tipo: document.getElementById('area-tipo').value,
                territorio: document.getElementById('area-territorio').value.trim(),
                extensao: document.getElementById('area-extensao').value.trim(),
                uso: document.getElementById('area-uso').value.trim(),
                status: 'Ativa',
                editavel: true,
                autorPerfil: window.SISTIDPerfilAtual, autorId: window.SISTIDUsuarioAtual
            };
            if (!item.nome || !item.territorio || !item.extensao) return;
            areasAmbientais.unshift(item);
            localStorage.setItem('sistid_areas_ambientais_v1', JSON.stringify(areasAmbientais));
            registrarPendenteSincronizacao('area-ambiental');
            renderAreasAmbientais();
            closeModal('modal-area-ambiental');
            showToast('Área ambiental cadastrada.');
        }
        function handleSaveConsulta(e) {
            e.preventDefault();
            const item = {
                id: Date.now(),
                tema: document.getElementById('consulta-tema').value.trim(),
                tipo: document.getElementById('consulta-tipo').value,
                comunidade: document.getElementById('consulta-comunidade').value.trim(),
                data: document.getElementById('consulta-data').value,
                etapa: document.getElementById('consulta-etapa').value,
                status: 'Em andamento',
                editavel: true,
                autorPerfil: window.SISTIDPerfilAtual, autorId: window.SISTIDUsuarioAtual
            };
            if (!item.tema || !item.comunidade || !item.data) return;
            consultasParticipacao.unshift(item);
            localStorage.setItem('sistid_consultas_v1', JSON.stringify(consultasParticipacao));
            registrarPendenteSincronizacao('consulta-participacao');
            renderConsultasParticipacao();
            closeModal('modal-consulta');
            showToast('Consulta / participação registrada.');
        }

        window.onload = function() {
            try {
                if (!subData || typeof subData !== 'object') subData = garantirSubData(null);
                ['m21','m22','m23','m24','m25','m26','m27'].forEach(k => {
                    if (!Array.isArray(subData[k])) subData[k] = [];
                });
                renderAllTables();
                renderAreasAmbientais();
                renderConsultasParticipacao();
                atualizarIndicadorRede();
                if (typeof renderAtividades === 'function') renderAtividades();
                const hashInicial = location.hash.replace('#', '');
                showTab(document.getElementById(hashInicial) ? hashInicial : 'm2-overview');
            } catch (err) {
                console.error('Erro na inicialização SISTID:', err);
                alert('Erro ao carregar o SISTID. Abra o console (F12) para detalhes.\n' + err.message);
            }
        };
    
window.addEventListener('popstate', () => { const id=location.hash.slice(1)||'m2-overview'; if(document.getElementById(id))showTab(id); });
