function carregarEfetivo() {
    showLoading();
    fetch(AgendaEfetivo.apiUrl + '/efetivo')
    .then(r => r.json())
    .then(data => {

        let tbody = document.querySelector('#tabelaEfetivo tbody');
        tbody.innerHTML = '';

        data.forEach(e => {
            tbody.innerHTML += `
                <tr>
                    <td><input type="checkbox" class="checkEfetivo" value="${e.id}" onchange="atualizarCheckTodosEfetivo()"></td>
                    <td>${escapeHtmlEfetivo(e.re || '')}</td>
                    <td>${escapeHtmlEfetivo(e.posto_grad || '')}</td>
                    <td>${escapeHtmlEfetivo(e.nome || '')}</td>
                    <td>${escapeHtmlEfetivo(e.pel_sec || '')}</td>
                </tr>
            `;
        });

        atualizarCheckTodosEfetivo();

    })
    .catch(() => {
        alert('Erro ao carregar');
    })
    .finally(() => {
        hideLoading();
    });
}

function escapeHtmlEfetivo(valor) {
    return String(valor)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function alternarTodosEfetivo(checkTodos) {
    document.querySelectorAll('#tabelaEfetivo tbody .checkEfetivo')
    .forEach(c => {
        c.checked = checkTodos.checked;
    });
}

function atualizarCheckTodosEfetivo() {
    let checkTodos = document.getElementById('checkTodosEfetivo');
    let checks = document.querySelectorAll('#tabelaEfetivo tbody .checkEfetivo');
    let marcados = document.querySelectorAll('#tabelaEfetivo tbody .checkEfetivo:checked');

    if (!checkTodos) return;

    checkTodos.checked = checks.length > 0 && checks.length === marcados.length;
    checkTodos.indeterminate = marcados.length > 0 && marcados.length < checks.length;
}

function abrirCadastroEfetivo() {
    document.getElementById('modalCadastroEfetivo').style.display = 'flex';
}

function fecharModalEfetivo() {
    document.getElementById('modalCadastroEfetivo').style.display = 'none';
}

function abrirImportacao() {
    document.getElementById('modalCSV').style.display = 'flex';
}

function fecharModalCSV() {
    document.getElementById('modalCSV').style.display = 'none';
}

function excluirSelecionados() {

    let ids = [];

    document.querySelectorAll('#tabelaEfetivo tbody .checkEfetivo:checked')
    .forEach(c => ids.push(c.value));

    if (ids.length === 0) {
        alert('Selecione pelo menos um');
        return;
    }

    abrirConfirmacao("Excluir selecionados?", function() {

        showLoading();

        fetch(AgendaEfetivo.apiUrl + '/efetivo/excluir', {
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

            carregarEfetivo();
            abrirSucesso();

        })
        .catch(() => {
            hideLoading();
            alert('Erro');
        });

    });
}

function salvarEfetivo() {

    let re = document.getElementById('inputReEfetivo').value.trim();
    let grad = document.getElementById('inputGradEfetivo').value.trim();
    let nome = document.getElementById('inputNomeEfetivo').value.trim();
    let inputPelSec = document.getElementById('inputPelSecEfetivo');
    let pel_sec = inputPelSec ? inputPelSec.value.trim() : '';

    if (!re || !grad || !nome) {
        alert('Preencha todos os campos');
        return;
    }

    showLoading();

    fetch(AgendaEfetivo.apiUrl + '/efetivo/salvar', {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ re, posto_grad: grad, nome, pel_sec })
    })
    .then(r => r.json())
    .then(res => {

        hideLoading();

        if (res.status === 'erro') {
            alert(res.msg);
            return;
        }

        fecharModalEfetivo();
        carregarEfetivo();

    })
    .catch(() => {
        hideLoading();
        alert('Erro no sistema');
    });
}

function importarCSV() {

    let file = document.getElementById('fileCSV').files[0];

    if (!file) {
        alert('Selecione um arquivo');
        return;
    }

    let form = new FormData();
    form.append('file', file);

    showLoading();

    fetch(AgendaEfetivo.apiUrl + '/efetivo/importar', {
        method:'POST',
        body: form
    })
    .then(r => r.json())
    .then(res => {

        hideLoading();

        if (res.status === 'erro') {
            alert(res.msg);
            return;
        }

        fecharModalCSV();
        carregarEfetivo();

    })
    .catch(() => {
        hideLoading();
        alert('Erro no sistema');
    });
}

document.addEventListener('DOMContentLoaded', function () {
    ['modalConfirmacao','modalSucesso','loadingOverlay','modalConsulta','modalCadastro', 'modalCSV', 'modalCadastroEfetivo']
    .forEach(id => {
        let el = document.getElementById(id);

        if (el && el.parentNode !== document.body) {
            document.body.appendChild(el);
        }
    });

    if (document.getElementById('tabelaEfetivo')) {
        carregarEfetivo();
    }
});
