<?php
if (!defined('ABSPATH')) exit;

// =======================
// SHORTCODE
// =======================

add_shortcode('gestao_procedimentos', function () {

wp_enqueue_script(
    'agenda-procedimentos-js',
    AGENDA_CONSULTAS_URL . 'assets/js/procedimentos.js',
    ['overlay-js'],
    '1.0',
    true
);

wp_localize_script('agenda-procedimentos-js', 'AgendaProcedimentos', [
    'apiUrl' => home_url('/?rest_route=/agenda/v1')
]);

ob_start();
?>

<button style="margin-top: 15px;" onclick="carregarProcedimentos()">Atualizar</button>
<div style="margin-top:15px; margin-bottom:15px; display:flex; gap:10px;">
    <button onclick="abrirCadastroProcedimento()">+ Novo Procedimento</button>
    <button onclick="excluirProcedimentosSelecionados()">Excluir Selecionados</button>
</div>

<table border="1" width="100%" id="tabelaProcedimentos">
    <thead>
        <tr>
            <th></th>
            <th>ID</th>
            <th>Nome do Procedimento</th>
            <th>Acao</th>
        </tr>
    </thead>
    <tbody></tbody>
</table>

<div id="modalCadastroProcedimento" style="display:none; position:fixed; inset:0; background:rgba(0,0,0,.55); z-index:9999; align-items:center; justify-content:center;">
    <div style="background:#fff; padding:20px; width:420px; max-width:calc(100% - 30px);">
        <h3 id="tituloModalProcedimento">Novo Procedimento</h3>
        <input id="inputIdProcedimento" type="hidden">
        <p><input id="inputNomeProcedimento" type="text" placeholder="Nome do procedimento" style="width:100%;"></p>
        <button onclick="salvarProcedimento()">Salvar</button>
        <button onclick="fecharModalProcedimento()">Cancelar</button>
    </div>
</div>

<?php
return ob_get_clean();
});
