let fisioterapeutasCache = [];

function carregarFisioterapeutas() {
    showLoading();
    fetch(AgendaFisioterapeutas.apiUrl + '/fisioterapeutas')
    .then(r => r.json())
    .then(data => {

        fisioterapeutasCache = Array.isArray(data) ? data : [];

        let tbody = document.querySelector('#tabelaFisioterapeutas tbody');
        tbody.innerHTML = '';

        fisioterapeutasCache.forEach(f => {
            tbody.innerHTML += `
                <tr>
                    <td><input type="checkbox" value="${f.id}"></td>
                    <td>${f.id}</td>
                    <td>${escapeHtmlFisioterapeuta(f.re || '')}</td>
                    <td>${escapeHtmlFisioterapeuta(f.posto_grad || '')}</td>
                    <td>${escapeHtmlFisioterapeuta(f.nome || '')}</td>
                    <td><button onclick="abrirEdicaoFisioterapeuta(${f.id})">Alterar</button></td>
                </tr>
            `;
        });

    })
    .catch(() => {
        alert('Erro ao carregar');
    })
    .finally(() => {
        hideLoading();
    });
}

function escapeHtmlFisioterapeuta(valor) {
    return String(valor)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function setMensagemBuscaFisioterapeuta(msg, cor) {
    let el = document.getElementById('msgBuscaFisioterapeuta');
    el.innerText = msg;
    el.style.color = cor || '#333';
    el.style.display = msg ? 'block' : 'none';
}

function abrirCadastroFisioterapeuta() {
    document.getElementById('tituloModalFisioterapeuta').innerText = 'Novo Fisioterapeuta';
    document.getElementById('inputIdFisioterapeuta').value = '';
    document.getElementById('inputReFisioterapeuta').value = '';
    document.getElementById('inputGradFisioterapeuta').value = '';
    document.getElementById('inputNomeFisioterapeuta').value = '';
    setMensagemBuscaFisioterapeuta('', '');
    document.getElementById('modalCadastroFisioterapeuta').style.display = 'flex';
}

function abrirEdicaoFisioterapeuta(id) {
    let fisioterapeuta = fisioterapeutasCache.find(f => parseInt(f.id, 10) === parseInt(id, 10));

    if (!fisioterapeuta) {
        alert('Fisioterapeuta nao encontrado');
        return;
    }

    document.getElementById('tituloModalFisioterapeuta').innerText = 'Alterar Fisioterapeuta';
    document.getElementById('inputIdFisioterapeuta').value = fisioterapeuta.id;
    document.getElementById('inputReFisioterapeuta').value = fisioterapeuta.re || '';
    document.getElementById('inputGradFisioterapeuta').value = fisioterapeuta.posto_grad || '';
    document.getElementById('inputNomeFisioterapeuta').value = fisioterapeuta.nome || '';
    setMensagemBuscaFisioterapeuta('', '');
    document.getElementById('modalCadastroFisioterapeuta').style.display = 'flex';
}

function fecharModalFisioterapeuta() {
    document.getElementById('modalCadastroFisioterapeuta').style.display = 'none';
}

function buscarEfetivoFisioterapeuta() {
    let re = document.getElementById('inputReFisioterapeuta').value.trim();

    if (!re) return;

    showLoading();

    fetch(AgendaFisioterapeutas.apiUrl + '/fisioterapeutas/efetivo/' + encodeURIComponent(re))
    .then(r => r.json())
    .then(res => {
        hideLoading();

        if (res.status === 'ok' && res.efetivo) {
            document.getElementById('inputGradFisioterapeuta').value = res.efetivo.posto_grad || '';
            document.getElementById('inputNomeFisioterapeuta').value = res.efetivo.nome || '';
            setMensagemBuscaFisioterapeuta('Dados encontrados no efetivo.', '#006400');
            return;
        }

        setMensagemBuscaFisioterapeuta('RE nao encontrado no efetivo. Preencha manualmente.', '#a15c00');
    })
    .catch(() => {
        hideLoading();
        setMensagemBuscaFisioterapeuta('Erro ao consultar efetivo. Preencha manualmente.', '#a15c00');
    });
}

function excluirFisioterapeutasSelecionados() {

    let ids = [];

    document.querySelectorAll('#tabelaFisioterapeutas input[type="checkbox"]:checked')
    .forEach(c => ids.push(c.value));

    if (ids.length === 0) {
        alert('Selecione pelo menos um');
        return;
    }

    abrirConfirmacao("Excluir selecionados?", function() {

        showLoading();

        fetch(AgendaFisioterapeutas.apiUrl + '/fisioterapeutas/excluir', {
            method: 'POST',
            headers: {'Content-Type':'application/json'},
            body: JSON.stringify({ ids })
        })
        .then(r => r.json())
        .then(res => {

            hideLoading();

            if (res.status === 'erro') {
                alert(res.msg);
                return;
            }

            carregarFisioterapeutas();
            abrirSucesso();

        })
        .catch(() => {
            hideLoading();
            alert('Erro');
        });

    });
}

function salvarFisioterapeuta() {

    let id = document.getElementById('inputIdFisioterapeuta').value;
    let re = document.getElementById('inputReFisioterapeuta').value.trim();
    let posto_grad = document.getElementById('inputGradFisioterapeuta').value.trim();
    let nome = document.getElementById('inputNomeFisioterapeuta').value.trim();
    let rota = id ? '/fisioterapeutas/alterar' : '/fisioterapeutas/salvar';

    if (!re || !posto_grad || !nome) {
        alert('Preencha todos os campos');
        return;
    }

    showLoading();

    fetch(AgendaFisioterapeutas.apiUrl + rota, {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ id, re, posto_grad, nome })
    })
    .then(r => r.json())
    .then(res => {

        hideLoading();

        if (res.status === 'erro') {
            alert(res.msg);
            return;
        }

        fecharModalFisioterapeuta();
        carregarFisioterapeutas();
        abrirSucesso();

    })
    .catch(() => {
        hideLoading();
        alert('Erro no sistema');
    });
}

document.addEventListener('DOMContentLoaded', function () {
    ['modalConfirmacao','modalSucesso','loadingOverlay','modalCadastroFisioterapeuta']
    .forEach(id => {
        let el = document.getElementById(id);

        if (el && el.parentNode !== document.body) {
            document.body.appendChild(el);
        }
    });

    if (document.getElementById('tabelaFisioterapeutas')) {
        carregarFisioterapeutas();
    }
});
