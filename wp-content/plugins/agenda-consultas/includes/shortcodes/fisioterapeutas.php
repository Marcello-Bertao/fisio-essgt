<?php
if (!defined('ABSPATH')) exit;

// =======================
// SHORTCODE
// =======================

add_shortcode('gestao_fisioterapeutas', function () {

wp_enqueue_script(
    'agenda-fisioterapeutas-js',
    AGENDA_CONSULTAS_URL . 'assets/js/fisioterapeutas.js',
    ['overlay-js'],
    '1.0',
    true
);

wp_localize_script('agenda-fisioterapeutas-js', 'AgendaFisioterapeutas', [
    'apiUrl' => home_url('/?rest_route=/agenda/v1')
]);
ob_start();
?>

<button style="margin-top: 15px;" onclick="carregarFisioterapeutas()">Atualizar</button>
<div style="margin-top:15px; margin-bottom:15px; display:flex; gap:10px;">
    <button onclick="abrirCadastroFisioterapeuta()">+ Novo Fisioterapeuta</button>
    <button onclick="excluirFisioterapeutasSelecionados()">Excluir Selecionados</button>
</div>

<table border="1" width="100%" id="tabelaFisioterapeutas">
    <thead>
        <tr>
            <th></th>
            <th>ID</th>
            <th>RE</th>
            <th>Posto/Grad</th>
            <th>Nome</th>
            <th>Acao</th>
        </tr>
    </thead>
    <tbody></tbody>
</table>

<div id="modalCadastroFisioterapeuta" style="display:none; position:fixed; inset:0; background:rgba(0,0,0,.55); z-index:9999; align-items:center; justify-content:center;">
    <div style="background:#fff; padding:20px; width:420px; max-width:calc(100% - 30px);">
        <h3 id="tituloModalFisioterapeuta">Novo Fisioterapeuta</h3>
        <input id="inputIdFisioterapeuta" type="hidden">
        <p><input id="inputReFisioterapeuta" type="text" placeholder="RE" style="width:100%;" onblur="buscarEfetivoFisioterapeuta()"></p>
        <p><input id="inputGradFisioterapeuta" type="text" placeholder="Posto/Grad" style="width:100%;"></p>
        <p><input id="inputNomeFisioterapeuta" type="text" placeholder="Nome" style="width:100%;"></p>
        <p id="msgBuscaFisioterapeuta" style="display:none; margin:8px 0;"></p>
        <button onclick="salvarFisioterapeuta()">Salvar</button>
        <button onclick="fecharModalFisioterapeuta()">Cancelar</button>
    </div>
</div>



<?php
return ob_get_clean();
});

