let procedimentosCache = [];

function carregarProcedimentos() {
    showLoading();
    fetch(AgendaProcedimentos.apiUrl + '/procedimentos')
    .then(r => r.json())
    .then(data => {

        procedimentosCache = Array.isArray(data) ? data : [];

        let tbody = document.querySelector('#tabelaProcedimentos tbody');
        tbody.innerHTML = '';

        procedimentosCache.forEach(p => {
            tbody.innerHTML += `
                <tr>
                    <td><input type="checkbox" value="${p.id}"></td>
                    <td>${p.id}</td>
                    <td>${escapeHtmlProcedimento(p.nome || '')}</td>
                    <td><button onclick="abrirEdicaoProcedimento(${p.id})">Alterar</button></td>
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

function escapeHtmlProcedimento(valor) {
    return String(valor)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function abrirCadastroProcedimento() {
    document.getElementById('tituloModalProcedimento').innerText = 'Novo Procedimento';
    document.getElementById('inputIdProcedimento').value = '';
    document.getElementById('inputNomeProcedimento').value = '';
    document.getElementById('modalCadastroProcedimento').style.display = 'flex';
}

function abrirEdicaoProcedimento(id) {
    let procedimento = procedimentosCache.find(p => parseInt(p.id, 10) === parseInt(id, 10));

    if (!procedimento) {
        alert('Procedimento nao encontrado');
        return;
    }

    document.getElementById('tituloModalProcedimento').innerText = 'Alterar Procedimento';
    document.getElementById('inputIdProcedimento').value = id;
    document.getElementById('inputNomeProcedimento').value = procedimento.nome || '';
    document.getElementById('modalCadastroProcedimento').style.display = 'flex';
}

function fecharModalProcedimento() {
    document.getElementById('modalCadastroProcedimento').style.display = 'none';
}

function excluirProcedimentosSelecionados() {

    let ids = [];

    document.querySelectorAll('#tabelaProcedimentos input[type="checkbox"]:checked')
    .forEach(c => ids.push(c.value));

    if (ids.length === 0) {
        alert('Selecione pelo menos um');
        return;
    }

    abrirConfirmacao("Excluir selecionados?", function() {

        showLoading();

        fetch(AgendaProcedimentos.apiUrl + '/procedimentos/excluir', {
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

            carregarProcedimentos();
            abrirSucesso();

        })
        .catch(() => {
            hideLoading();
            alert('Erro');
        });

    });
}

function salvarProcedimento() {

    let id = document.getElementById('inputIdProcedimento').value;
    let nome = document.getElementById('inputNomeProcedimento').value.trim();
    let rota = id ? '/procedimentos/alterar' : '/procedimentos/salvar';

    if (!nome) {
        alert('Preencha o nome');
        return;
    }

    showLoading();

    fetch(AgendaProcedimentos.apiUrl + rota, {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ id, nome })
    })
    .then(r => r.json())
    .then(res => {

        hideLoading();

        if (res.status === 'erro') {
            alert(res.msg);
            return;
        }

        fecharModalProcedimento();
        carregarProcedimentos();
        abrirSucesso();

    })
    .catch(() => {
        hideLoading();
        alert('Erro no sistema');
    });
}

document.addEventListener('DOMContentLoaded', function () {
    ['modalConfirmacao','modalSucesso','loadingOverlay','modalCadastroProcedimento']
    .forEach(id => {
        let el = document.getElementById(id);

        if (el && el.parentNode !== document.body) {
            document.body.appendChild(el);
        }
    });

    if (document.getElementById('tabelaProcedimentos')) {
        carregarProcedimentos();
    }
});
