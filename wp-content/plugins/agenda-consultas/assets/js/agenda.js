let calendar;
let procedimentosAgenda = [];
let fisioterapeutasAgenda = [];

//Funcao fechar modal
function fecharModal() {
    document.getElementById('modalConsulta').style.display = 'none';
}

function escapeHtmlAgenda(valor) {
    return String(valor)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function renderizarFisioterapeutasConsulta() {
    let select = document.getElementById('selectFisioterapeutaConsulta');
    if (!select) return;

    select.innerHTML = '<option value="">Selecione</option>';

    fisioterapeutasAgenda.forEach(f => {
        let option = document.createElement('option');
        option.value = f.id;
        option.textContent = `${f.posto_grad || ''} ${f.nome || ''}`.trim();
        select.appendChild(option);
    });
}

function carregarFisioterapeutasConsulta() {
    return fetch(API_URL + '/fisioterapeutas')
    .then(r => r.json())
    .then(data => {
        fisioterapeutasAgenda = Array.isArray(data) ? data : [];
        renderizarFisioterapeutasConsulta();
    })
    .catch(() => {
        fisioterapeutasAgenda = [];
        renderizarFisioterapeutasConsulta();
    });
}

function renderizarProcedimentosConsulta() {
    let lista = document.getElementById('listaProcedimentosConsulta');
    if (!lista) return;

    if (procedimentosAgenda.length === 0) {
        lista.innerHTML = '<em>Nenhum procedimento cadastrado.</em>';
        return;
    }

    lista.innerHTML = procedimentosAgenda.map(p => `
        <label style="display:block; width:100%; margin-bottom:4px;">
            <input type="checkbox" class="checkProcedimentoConsulta" value="${p.id}">
            ${escapeHtmlAgenda(p.nome || '')}
        </label>
    `).join('');
}

function carregarProcedimentosConsulta() {
    return fetch(API_URL + '/procedimentos')
    .then(r => r.json())
    .then(data => {
        procedimentosAgenda = Array.isArray(data) ? data : [];
        renderizarProcedimentosConsulta();
    })
    .catch(() => {
        procedimentosAgenda = [];
        renderizarProcedimentosConsulta();
    });
}

function limparProcedimentosSelecionadosConsulta() {
    document.querySelectorAll('.checkProcedimentoConsulta')
    .forEach(c => {
        c.checked = false;
    });
}

function limparFisioterapeutaSelecionadoConsulta() {
    let select = document.getElementById('selectFisioterapeutaConsulta');
    if (select) select.value = '';
}

function limparInformacoesMedicasConsulta() {
    let restricao = document.getElementById('checkRestricaoMedica');
    let encaminhamento = document.getElementById('checkEncaminhamentoMedico');

    if (restricao) restricao.checked = false;
    if (encaminhamento) encaminhamento.checked = false;
}

function obterProcedimentosSelecionadosConsulta() {
    let selecionados = [];

    document.querySelectorAll('.checkProcedimentoConsulta:checked')
    .forEach(c => selecionados.push(parseInt(c.value, 10)));

    return selecionados;
}

function moverElementoAgendaParaBody(id) {
    let el = document.getElementById(id);

    if (el && el.parentNode !== document.body) {
        document.body.appendChild(el);
    }
}

function moverLogoutParaTopoAgenda() {
    let destino = document.getElementById('agendaLogoutTopo');
    if (!destino || destino.children.length > 0) return;

    let blocosLogout = Array.from(document.querySelectorAll('#wpmem_logout, .wpmem_logout, .wp-members-logout'));
    let linksLogout = Array.from(document.querySelectorAll('a[href*="logout"]'));
    let elementoPrincipal = blocosLogout[0] || linksLogout[0];

    if (!elementoPrincipal) return;

    destino.appendChild(elementoPrincipal);

    blocosLogout.forEach(el => {
        if (!destino.contains(el)) el.style.display = 'none';
    });

    linksLogout.forEach(link => {
        if (!destino.contains(link)) link.style.display = 'none';
    });
}

function formatarDataInputAgenda(data) {
    let ano = data.getFullYear();
    let mes = String(data.getMonth() + 1).padStart(2, '0');
    let dia = String(data.getDate()).padStart(2, '0');

    return `${ano}-${mes}-${dia}`;
}

function formatarDataRelatorio(valor) {
    if (!valor) return '';

    let partes = valor.split('-');
    if (partes.length !== 3) return valor;

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function formatarSimNaoAgenda(valor) {
    return parseInt(valor, 10) === 1 ? 'Sim' : 'Nao';
}

function obterCorEventoPorData(data) {
    let coresPorDia = [
        { bg: '#1f8a4c', border: '#0f5f31', text: '#ffffff' },
        { bg: '#5f8f1f', border: '#3f6511', text: '#ffffff' },
        { bg: '#00796b', border: '#004d40', text: '#ffffff' },
        { bg: '#2e7d32', border: '#1b5e20', text: '#ffffff' },
        { bg: '#7a9f1f', border: '#526d12', text: '#ffffff' },
        { bg: '#00838f', border: '#005662', text: '#ffffff' },
        { bg: '#33691e', border: '#1b3f10', text: '#ffffff' }
    ];

    let partes = String(data || '').split('-');
    if (partes.length !== 3) return coresPorDia[0];

    let dia = new Date(
        parseInt(partes[0], 10),
        parseInt(partes[1], 10) - 1,
        parseInt(partes[2], 10)
    ).getDay();

    return coresPorDia[dia] || coresPorDia[0];
}

function aplicarCoresEventosAgenda(eventos) {
    return eventos.map(evento => {
        let cor = obterCorEventoPorData(evento.extendedProps && evento.extendedProps.data ? evento.extendedProps.data : evento.start);

        return {
            ...evento,
            backgroundColor: cor.bg,
            borderColor: cor.border,
            textColor: cor.text,
            extendedProps: {
                ...(evento.extendedProps || {}),
                cor_fundo: cor.bg,
                cor_borda: cor.border,
                cor_texto: cor.text
            }
        };
    });
}

function formatarHoraEventoAgenda(info) {
    let hora = info.event.extendedProps && info.event.extendedProps.hora
        ? info.event.extendedProps.hora
        : '';

    if (hora) return hora.substring(0, 5);

    if (!info.event.start) return '';

    return String(info.event.start.getHours()).padStart(2, '0') + ':' +
        String(info.event.start.getMinutes()).padStart(2, '0');
}

function renderizarConteudoEventoAgenda(info) {
    let wrapper = document.createElement('div');
    wrapper.className = 'agenda-evento-calendario';

    let hora = document.createElement('span');
    hora.className = 'agenda-evento-hora';
    hora.textContent = formatarHoraEventoAgenda(info);

    let titulo = document.createElement('span');
    titulo.className = 'agenda-evento-titulo';
    titulo.textContent = info.event.title || 'Sem nome';

    wrapper.appendChild(hora);
    wrapper.appendChild(titulo);

    return { domNodes: [wrapper] };
}

function aplicarCorElementoEventoAgenda(info) {
    let props = info.event.extendedProps || {};
    let corBase = obterCorEventoPorData(props.data);
    let cor = {
        bg: props.cor_fundo || corBase.bg,
        border: props.cor_borda || corBase.border,
        text: props.cor_texto || corBase.text
    };

    info.el.style.setProperty('background-color', cor.bg, 'important');
    info.el.style.setProperty('border-color', cor.border, 'important');
    info.el.style.setProperty('border-left', '5px solid ' + cor.border, 'important');
    info.el.style.setProperty('color', cor.text, 'important');
    info.el.style.setProperty('border-radius', '6px', 'important');
    info.el.style.setProperty('box-shadow', 'inset 0 0 0 1px rgba(255,255,255,.18)', 'important');
    info.el.style.setProperty('padding', '5px 6px', 'important');
    info.el.style.setProperty('overflow', 'hidden', 'important');

    let main = info.el.querySelector('.fc-event-main');
    if (main) {
        main.style.setProperty('background', 'transparent', 'important');
        main.style.setProperty('color', cor.text, 'important');
    }

    info.el.querySelectorAll('*').forEach(el => {
        el.style.setProperty('color', cor.text, 'important');
    });

    let conteudo = info.el.querySelector('.agenda-evento-calendario');
    if (conteudo) {
        conteudo.style.setProperty('display', 'flex', 'important');
        conteudo.style.setProperty('flex-direction', 'column', 'important');
        conteudo.style.setProperty('justify-content', 'center', 'important');
        conteudo.style.setProperty('gap', '3px', 'important');
        conteudo.style.setProperty('line-height', '1.18', 'important');
        conteudo.style.setProperty('min-height', '34px', 'important');
        conteudo.style.setProperty('min-width', '0', 'important');
    }

    let hora = info.el.querySelector('.agenda-evento-hora');
    if (hora) {
        hora.style.setProperty('font-size', '11px', 'important');
        hora.style.setProperty('font-weight', '700', 'important');
        hora.style.setProperty('opacity', '.92', 'important');
    }

    let titulo = info.el.querySelector('.agenda-evento-titulo');
    if (titulo) {
        titulo.style.setProperty('font-size', '13px', 'important');
        titulo.style.setProperty('font-weight', '800', 'important');
        titulo.style.setProperty('white-space', 'nowrap', 'important');
        titulo.style.setProperty('overflow', 'hidden', 'important');
        titulo.style.setProperty('text-overflow', 'ellipsis', 'important');
        titulo.style.setProperty('text-transform', 'uppercase', 'important');
    }
}

function abrirModalRelatorio() {
    let hoje = new Date();
    let inicioSemana = new Date(hoje);
    inicioSemana.setDate(hoje.getDate() - hoje.getDay());

    let fimSemana = new Date(inicioSemana);
    fimSemana.setDate(inicioSemana.getDate() + 6);

    document.getElementById('inputRelatorioInicio').value = formatarDataInputAgenda(inicioSemana);
    document.getElementById('inputRelatorioFim').value = formatarDataInputAgenda(fimSemana);
    document.getElementById('modalRelatorioConsultas').style.display = 'flex';
}

function fecharModalRelatorio() {
    document.getElementById('modalRelatorioConsultas').style.display = 'none';
}

function gerarLinhasRelatorioConsultas(consultas) {
    if (!consultas || consultas.length === 0) {
        return '<tr><td colspan="9">Nenhuma consulta no periodo.</td></tr>';
    }

    return consultas.map(c => `
        <tr>
            <td>${escapeHtmlAgenda(formatarDataRelatorio(c.data || ''))}</td>
            <td>${escapeHtmlAgenda((c.hora || '').substring(0, 5))}</td>
            <td>${escapeHtmlAgenda(c.re || '')}</td>
            <td>${escapeHtmlAgenda(c.posto_grad || '')}</td>
            <td>${escapeHtmlAgenda(c.nome || '')}</td>
            <td>${escapeHtmlAgenda(c.pel_sec || '')}</td>
            <td>${escapeHtmlAgenda(formatarSimNaoAgenda(c.possui_restricao_medica))}</td>
            <td>${escapeHtmlAgenda(formatarSimNaoAgenda(c.possui_encaminhamento_medico))}</td>
            <td>${escapeHtmlAgenda(c.procedimentos || '')}</td>
        </tr>
    `).join('');
}

function montarHtmlRelatorioConsultas(relatorio) {
    let paginas = relatorio.grupos.map((grupo, index) => `
        <section class="pagina-fisioterapeuta">
            <header class="cabecalho">
                <div>
                    <h1>Relatorio de Consultas</h1>
                    <p>Periodo: ${escapeHtmlAgenda(formatarDataRelatorio(relatorio.periodo.inicio))} a ${escapeHtmlAgenda(formatarDataRelatorio(relatorio.periodo.fim))}</p>
                </div>
                <div class="selo-total">${grupo.total}</div>
            </header>

            <div class="resumo-fisio">
                <div>
                    <span class="label">Fisioterapeuta</span>
                    <h2>${escapeHtmlAgenda(grupo.fisioterapeuta.posto_grad || '')} ${escapeHtmlAgenda(grupo.fisioterapeuta.nome || '')}</h2>
                </div>
                <div>
                    <span class="label">RE</span>
                    <strong>${escapeHtmlAgenda(grupo.fisioterapeuta.re || 'Nao informado')}</strong>
                </div>
                <div>
                    <span class="label">Consultas no periodo</span>
                    <strong>${grupo.total}</strong>
                </div>
            </div>

            <table>
                <thead>
                    <tr>
                        <th>Data</th>
                        <th>Hora</th>
                        <th>RE</th>
                        <th>Posto/Grad</th>
                        <th>Paciente</th>
                        <th>Pel/Sec</th>
                        <th>Restricao</th>
                        <th>Encaminhamento</th>
                        <th>Procedimentos</th>
                    </tr>
                </thead>
                <tbody>
                    ${gerarLinhasRelatorioConsultas(grupo.consultas)}
                </tbody>
            </table>
        </section>
    `).join('');

    if (!paginas) {
        paginas = `
            <section class="pagina-fisioterapeuta">
                <header class="cabecalho">
                    <div>
                        <h1>Relatorio de Consultas</h1>
                        <p>Periodo: ${escapeHtmlAgenda(formatarDataRelatorio(relatorio.periodo.inicio))} a ${escapeHtmlAgenda(formatarDataRelatorio(relatorio.periodo.fim))}</p>
                    </div>
                </header>
                <div class="aviso-vazio">Nenhuma consulta encontrada no periodo selecionado.</div>
            </section>
        `;
    }

    return `
        <!doctype html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Relatorio de Consultas</title>
            <style>
                @page { size: A4 portrait; margin: 12mm 10mm; }

                * { box-sizing: border-box; }

                body {
                    font-family: Arial, Helvetica, sans-serif;
                    color:#1b1b1b;
                    background:#f3f5f3;
                    margin:0;
                    padding:18px;
                    line-height:1.25;
                }

                h1, h2, h3, p { margin-top:0; }

                .no-print {
                    max-width: 980px;
                    margin: 0 auto 14px auto;
                    display:flex;
                    justify-content:flex-end;
                }

                .no-print button {
                    background:#006400;
                    color:#fff;
                    border:0;
                    border-radius:6px;
                    padding:10px 14px;
                    font-weight:bold;
                    cursor:pointer;
                }

                .pagina-fisioterapeuta,
                .pagina-final {
                    width: 190mm;
                    min-height: 273mm;
                    margin: 0 auto 18px auto;
                    background:#fff;
                    padding: 0;
                    page-break-after:always;
                    break-after:page;
                }

                .pagina-final {
                    page-break-before:always;
                    break-before:page;
                }

                .cabecalho {
                    background:#006400;
                    color:#fff;
                    padding:14px 16px;
                    margin-bottom:14px;
                    display:flex;
                    align-items:center;
                    justify-content:space-between;
                    gap:12px;
                }

                .cabecalho h1 {
                    font-size:19px;
                    line-height:1.1;
                    margin:0 0 4px 0;
                }

                .cabecalho p {
                    margin:0;
                    font-size:12px;
                    opacity:.95;
                }

                .selo-total {
                    min-width:44px;
                    min-height:44px;
                    border:2px solid rgba(255,255,255,.85);
                    border-radius:50%;
                    display:flex;
                    align-items:center;
                    justify-content:center;
                    font-size:20px;
                    font-weight:bold;
                }

                .resumo-fisio {
                    margin: 0 14px 12px 14px;
                    border:1px solid #cfd8cf;
                    border-left:5px solid #006400;
                    padding:10px 12px;
                    display:grid;
                    grid-template-columns: 1fr 80px 120px;
                    gap:12px;
                    align-items:center;
                    background:#f7faf7;
                }

                .resumo-fisio h2 {
                    font-size:15px;
                    margin:2px 0 0 0;
                    line-height:1.2;
                }

                .label {
                    display:block;
                    color:#4e624e;
                    font-size:10px;
                    font-weight:bold;
                    text-transform:uppercase;
                    letter-spacing:.02em;
                    margin-bottom:2px;
                }

                table {
                    width:calc(100% - 28px);
                    margin:0 14px 12px 14px;
                    border-collapse:collapse;
                    table-layout:fixed;
                    font-size:9.8px;
                }

                th, td {
                    border:1px solid #c8d0c8;
                    padding:5px 5px;
                    vertical-align:top;
                    text-align:left;
                    word-wrap:break-word;
                }

                th {
                    background:#e9f2e9;
                    color:#173b17;
                    font-weight:bold;
                }

                tbody tr:nth-child(even) td {
                    background:#fafafa;
                }

                th:nth-child(1), td:nth-child(1) { width:11%; }
                th:nth-child(2), td:nth-child(2) { width:7%; }
                th:nth-child(3), td:nth-child(3) { width:9%; }
                th:nth-child(4), td:nth-child(4) { width:11%; }
                th:nth-child(5), td:nth-child(5) { width:17%; }
                th:nth-child(6), td:nth-child(6) { width:10%; }
                th:nth-child(7), td:nth-child(7) { width:8%; }
                th:nth-child(8), td:nth-child(8) { width:10%; }
                th:nth-child(9), td:nth-child(9) { width:17%; }

                .aviso-vazio {
                    margin: 0 14px;
                    border:1px solid #cfd8cf;
                    background:#f7faf7;
                    padding:18px;
                    font-size:14px;
                }

                .total-final {
                    margin: 20mm auto 0 auto;
                    width: 150mm;
                    border:2px solid #006400;
                    background:#f7faf7;
                    padding:22px;
                    font-size:18px;
                    text-align:center;
                }

                .total-final strong {
                    color:#006400;
                    font-size:28px;
                }

                @media print {
                    body {
                        background:#fff;
                        padding:0;
                    }

                    .no-print { display:none; }

                    .pagina-fisioterapeuta,
                    .pagina-final {
                        width:auto;
                        min-height:auto;
                        margin:0;
                        box-shadow:none;
                    }

                    .cabecalho {
                        print-color-adjust: exact;
                        -webkit-print-color-adjust: exact;
                    }

                    th {
                        print-color-adjust: exact;
                        -webkit-print-color-adjust: exact;
                    }
                }
            </style>
        </head>
        <body>
            <div class="no-print">
                <button onclick="window.print()">Salvar/Imprimir PDF</button>
            </div>
            ${paginas}
            <section class="pagina-final">
                <header class="cabecalho">
                    <div>
                        <h1>Total do Periodo</h1>
                        <p>${escapeHtmlAgenda(formatarDataRelatorio(relatorio.periodo.inicio))} a ${escapeHtmlAgenda(formatarDataRelatorio(relatorio.periodo.fim))}</p>
                    </div>
                </header>
                <div class="total-final">
                    <div>Total de consultas no periodo selecionado</div>
                    <strong>${relatorio.total}</strong>
                </div>
            </section>
        </body>
        </html>
    `;
}

function abrirJanelaRelatorioConsultas(relatorio, janela) {
    janela = janela || window.open('', '_blank');

    if (!janela) {
        alert('Permita pop-ups para gerar o relatorio.');
        return;
    }

    janela.document.open();
    janela.document.write(montarHtmlRelatorioConsultas(relatorio));
    janela.document.close();
}

function gerarRelatorioConsultas() {
    let inicio = document.getElementById('inputRelatorioInicio').value;
    let fim = document.getElementById('inputRelatorioFim').value;

    if (!inicio || !fim) {
        alert('Informe o periodo');
        return;
    }

    if (inicio > fim) {
        alert('A data inicial nao pode ser maior que a data final');
        return;
    }

    let janela = window.open('', '_blank');

    if (!janela) {
        alert('Permita pop-ups para gerar o relatorio.');
        return;
    }

    janela.document.open();
    janela.document.write('<p style="font-family:Arial,sans-serif;">Gerando relatorio...</p>');
    janela.document.close();

    showLoading();

    let url = API_URL + '/relatorio-consultas';
    url += '&inicio=' + encodeURIComponent(inicio);
    url += '&fim=' + encodeURIComponent(fim);

    fetch(url)
    .then(r => r.json())
    .then(res => {
        hideLoading();

        if (res.status === 'erro') {
            alert(res.msg);
            return;
        }

        fecharModalRelatorio();
        abrirJanelaRelatorioConsultas(res, janela);
    })
    .catch(() => {
        hideLoading();
        janela.close();
        alert('Erro ao gerar relatorio');
    });
}

function abrirCadastro(data, hora) {
    document.getElementById('inputRe').value = '';
    document.getElementById('inputData').value = data;
    document.getElementById('inputHora').value = hora.substring(0,5);
    limparProcedimentosSelecionadosConsulta();
    limparFisioterapeutaSelecionadoConsulta();
    limparInformacoesMedicasConsulta();

    document.getElementById('modalCadastro').style.display = 'flex';
}

function abrirCadastroLivre() {
    document.getElementById('inputRe').value = '';
    document.getElementById('inputData').value = '';
    document.getElementById('inputHora').value = '';
    limparProcedimentosSelecionadosConsulta();
    limparFisioterapeutaSelecionadoConsulta();
    limparInformacoesMedicasConsulta();

    document.getElementById('modalCadastro').style.display = 'flex';
}

function fecharCadastro() {
    document.getElementById('modalCadastro').style.display = 'none';
}

function confirmarCadastro() {

    let re = document.getElementById('inputRe').value.trim();
    let data = document.getElementById('inputData').value;
    let hora = document.getElementById('inputHora').value + ':00';
    let procedimentos = obterProcedimentosSelecionadosConsulta();
    let fisioterapeuta_id = document.getElementById('selectFisioterapeutaConsulta').value;
    let possui_restricao_medica = document.getElementById('checkRestricaoMedica').checked ? 1 : 0;
    let possui_encaminhamento_medico = document.getElementById('checkEncaminhamentoMedico').checked ? 1 : 0;

    if (!re || !data || !hora || procedimentos.length === 0 || !fisioterapeuta_id) {
        alert('Preencha todos os campos');
        return;
    }

    showLoading();

    fetch(API_URL + '/efetivo/' + encodeURIComponent(re))
    .then(r => r.json())
    .then(efetivo => {

        if (!efetivo || !efetivo.re) {
            hideLoading();
            alert('PM nao encontrado');
            return null;
        }

        return fetch(API_URL + '/agendar', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                re: efetivo.re,
                nome: efetivo.nome,
                data: data,
                hora: hora,
                procedimentos: procedimentos,
                fisioterapeuta_id: fisioterapeuta_id,
                possui_restricao_medica: possui_restricao_medica,
                possui_encaminhamento_medico: possui_encaminhamento_medico
            })
        });
    })
    .then(r => {
        if (!r) return null;
        return r.json();
    })
    .then(res => {
        hideLoading();

        if (!res) return;

        if (res.status === 'erro') {
            alert(res.msg);
            return;
        }

        fecharCadastro();
        abrirSucesso();
        calendar.refetchEvents();
    })
    .catch(err => {
        hideLoading();
        console.error(err);
        alert('Erro no sistema');
    });
}


const API_URL = AgendaConsultasAgenda.apiUrl;
document.addEventListener('DOMContentLoaded', function () {
    let processando = false;
    showLoading();
    calendar = new FullCalendar.Calendar(document.getElementById('calendar'), {  
        initialView: 'timeGridWeek',
        timeZone: 'local',
        weekends: false,
        selectable: true,
        locale: 'pt-br',
        height: 'auto',
        contentHeight: 'auto',
        expandRows: false,
        eventMinHeight: 38,
        eventShortHeight: 38,
        slotEventOverlap: true,
        eventOrder: 'start,title',
        slotMinTime: "07:00:00",
        slotMaxTime: "19:00:00",
        slotDuration: '01:00:00',
        //Funcao para loading do select de eventos
        events: function(fetchInfo, successCallback, failureCallback) {

            let url = API_URL + '/eventos';
            url += '&start=' + encodeURIComponent(fetchInfo.startStr);
            url += '&end=' + encodeURIComponent(fetchInfo.endStr);
            fetch(url)

            .then(r => {
                if (!r.ok) throw new Error("Erro HTTP " + r.status);
                return r.json();
            })
            .then(data => {
                if (!Array.isArray(data)) {
                    console.error("Formato invÃƒÂ¡lido:", data);
                    successCallback([]); // evita travar
                    return;
                }

                successCallback(aplicarCoresEventosAgenda(data));
            })
            .catch(err => {
                console.error("Erro ao carregar eventos:", err);
                failureCallback(err);
            });
        },

        //hook de loading do FullCalendar
        loading: function(isLoading) {
            if (isLoading) {
                showLoading();
            } else {
                hideLoading();
            }
        },

        //Event click modal
        eventContent: renderizarConteudoEventoAgenda,
        eventDidMount: aplicarCorElementoEventoAgenda,

        eventClick: function(info) {
            let e = info.event;
            // preenche modal
            document.getElementById('mData').innerText = e.extendedProps.data;
            document.getElementById('mHora').innerText = e.extendedProps.hora;
            document.getElementById('mRe').innerText = e.extendedProps.re;
            document.getElementById('mGrad').innerText = e.extendedProps.posto_grad;
            document.getElementById('mNome').innerText = e.extendedProps.nome;
            document.getElementById('mPelSec').innerText = e.extendedProps.pel_sec;
            document.getElementById('mFisioRe').innerText = e.extendedProps.fisioterapeuta_re || 'Nao informado';
            document.getElementById('mFisioGrad').innerText = e.extendedProps.fisioterapeuta_posto_grad || 'Nao informado';
            document.getElementById('mFisioNome').innerText = e.extendedProps.fisioterapeuta_nome || 'Nao informado';
            document.getElementById('mRestricaoMedica').innerText = formatarSimNaoAgenda(e.extendedProps.possui_restricao_medica);
            document.getElementById('mEncaminhamentoMedico').innerText = formatarSimNaoAgenda(e.extendedProps.possui_encaminhamento_medico);
            document.getElementById('mProcedimentos').innerText = e.extendedProps.procedimentos_nomes || 'Nao informado';
            // mostra modal
            document.getElementById('modalConsulta').style.display = 'flex';
            // botao excluir
            document.getElementById('btnExcluir').onclick = function() {
            
            if (!confirm("Confirmar exclusao?")) return;
            showLoading();
            fetch(API_URL + '/excluir/' + e.id, {
                method: 'DELETE'
            })
            .then(r => r.json())
            .then(res => {
                hideLoading();

                if (res.status === 'erro') {
                    alert(res.msg);
                    return;
                }

                alert("ExcluÃƒÂ­do!");
                e.remove(); // remove da tela
                fecharModal();

            })
            .catch(() => {
                alert("Erro ao excluir");
            });
            };
        },

        buttonText: { today: 'Hoje' },
        allDaySlot: false,
        select: function(info) {

            if (processando) return;

            let data = info.startStr.split("T")[0];
            let hora = info.startStr.split("T")[1].substring(0,8);

            abrirCadastro(data, hora);
        }
    });
    calendar.render();
    moverElementoAgendaParaBody('modalCadastro');
    moverElementoAgendaParaBody('modalSucesso');
    moverElementoAgendaParaBody('modalConsulta');
    moverElementoAgendaParaBody('modalRelatorioConsultas');
    moverElementoAgendaParaBody('loadingOverlay');
    moverLogoutParaTopoAgenda();
    carregarFisioterapeutasConsulta();
    carregarProcedimentosConsulta();
});
