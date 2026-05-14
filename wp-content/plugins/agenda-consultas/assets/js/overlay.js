function criarElementoAgendaOverlay(id, html) {
    let el = document.getElementById(id);

    if (el) return el;

    let wrapper = document.createElement('div');
    wrapper.innerHTML = html.trim();
    el = wrapper.firstElementChild;
    document.body.appendChild(el);

    return el;
}

function getLoadingOverlay() {
    return criarElementoAgendaOverlay('loadingOverlay', `
        <div id="loadingOverlay" style="
            display:none;
            position:absolute;
            top:0;
            left:0;
            width:100%;
            height:100%;
            background:rgba(0,0,0,0.5);
            z-index:99999;
            justify-content:center;
            align-items:center;
        ">
            <div class="loading-box">
                <div class="spinner"></div>
                <div class="loading-text">Carregando...</div>
            </div>
        </div>
    `);
}

function getModalSucesso() {
    return criarElementoAgendaOverlay('modalSucesso', `
        <div id="modalSucesso" style="display:none; position:fixed; inset:0; background:rgba(0,0,0,.55); z-index:10000; align-items:center; justify-content:center;">
            <div style="background:#fff; padding:22px; width:320px; max-width:calc(100% - 30px); text-align:center; border-radius:12px; box-shadow:0 10px 30px rgba(0,0,0,0.2); font-family:Arial, Helvetica, sans-serif; color:#1b1b1b;">
                <p style="margin:0 0 16px 0; font-size:16px; line-height:1.35;">Operacao realizada com sucesso.</p>
                <button onclick="fecharSucesso()">OK</button>
            </div>
        </div>
    `);
}

function getModalConfirmacao() {
    return criarElementoAgendaOverlay('modalConfirmacao', `
        <div id="modalConfirmacao" style="display:none; position:fixed; inset:0; background:rgba(0,0,0,.55); z-index:10000; align-items:center; justify-content:center;">
            <div style="background:#fff; padding:20px; width:360px; max-width:calc(100% - 30px); text-align:center;">
                <p id="msgConfirmacao">Confirmar?</p>
                <button id="btnConfirmar" type="button">Confirmar</button>
                <button id="btnCancelarConfirmacao" type="button">Cancelar</button>
            </div>
        </div>
    `);
}

function configurarBotoesConfirmacao() {
    let btnConfirmar = document.getElementById('btnConfirmar');
    let btnCancelar = document.getElementById('btnCancelarConfirmacao');

    if (btnConfirmar && !btnConfirmar.dataset.agendaClickConfigurado) {
        btnConfirmar.dataset.agendaClickConfigurado = '1';
        btnConfirmar.onclick = function() {
            if (acaoConfirmada) acaoConfirmada();
            fecharConfirmacao();
        };
    }

    if (btnCancelar && !btnCancelar.dataset.agendaClickConfigurado) {
        btnCancelar.dataset.agendaClickConfigurado = '1';
        btnCancelar.onclick = fecharConfirmacao;
    }
}

//Funcao mostrar loading
function showLoading() {
    getLoadingOverlay().style.display = 'flex';
}
//Funcao fechar loading
function hideLoading() {
    let loading = document.getElementById('loadingOverlay');
    if (loading) loading.style.display = 'none';
}

function abrirSucesso() {
    hideLoading();
    getModalSucesso().style.display = 'flex';
}

function fecharSucesso() {
    let modal = document.getElementById('modalSucesso');
    if (modal) modal.style.display = 'none';
}


let acaoConfirmada = null;

function abrirConfirmacao(msg, callback) {
    let modal = getModalConfirmacao();
    let mensagem = document.getElementById('msgConfirmacao');

    if (mensagem) mensagem.innerText = msg;
    configurarBotoesConfirmacao();
    modal.style.display = 'flex';

    acaoConfirmada = callback;
}

function fecharConfirmacao() {
    let modal = document.getElementById('modalConfirmacao');
    if (modal) modal.style.display = 'none';
    acaoConfirmada = null;
}

document.addEventListener('DOMContentLoaded', function() {
    configurarBotoesConfirmacao();
});
