<?php
if (!defined('ABSPATH')) exit;

// =======================
// SHORTCODE
// =======================

add_shortcode('gestao_efetivo', function () {

wp_enqueue_script(
    'agenda-efetivo-js',
    AGENDA_CONSULTAS_URL . 'assets/js/efetivo.js',
    ['overlay-js'],
    '1.0',
    true
);

wp_localize_script('agenda-efetivo-js', 'AgendaEfetivo', [
    'apiUrl' => home_url('/?rest_route=/agenda/v1')
]);
ob_start();
?>

<button style="margin-top: 15px;" onclick="carregarEfetivo()">Atualizar</button>
<div style="margin-top:15px; margin-bottom:15px; display:flex; gap:10px;">
    <button onclick="abrirCadastroEfetivo()">+ Novo Efetivo</button>
    <button onclick="abrirImportacao()">Importar CSV</button>
    <button onclick="excluirSelecionados()">Excluir Selecionados</button>
</div>

<table border="1" width="100%" id="tabelaEfetivo">
    <thead>
        <tr>
            <th><input type="checkbox" id="checkTodosEfetivo" onclick="alternarTodosEfetivo(this)"></th>
            <th>RE</th>
            <th>Posto/Grad</th>
            <th>Nome</th>
            <th>Pel/Sec</th>
        </tr>
    </thead>
    <tbody></tbody>
</table>



<?php
return ob_get_clean();
});

