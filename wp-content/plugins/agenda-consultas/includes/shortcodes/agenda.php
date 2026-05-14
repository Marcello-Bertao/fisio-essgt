<?php
if (!defined('ABSPATH')) exit;

add_shortcode('agenda_consultas', function () {
    wp_enqueue_script(
        'agenda-js',
        AGENDA_CONSULTAS_URL . 'assets/js/agenda.js',
        ['overlay-js'],
        '2.2',
        true
    );

    wp_localize_script('agenda-js', 'AgendaConsultasAgenda', [
        'apiUrl' => home_url('/?rest_route=/agenda/v1')
    ]);
    ob_start();
    ?>
    <div class="agenda-consultas-acoes">
        <div class="agenda-consultas-acoes-principais">
            <button onclick="abrirCadastroLivre()">
                + Nova Consulta
            </button>
            <button onclick="abrirModalRelatorio()">
                Gerar relatorio
            </button>
        </div>
        <div id="agendaLogoutTopo" class="agenda-consultas-logout-topo"></div>
    </div>

    <div id="calendar"></div>

    <div id="modalCadastro" style="display:none; position:fixed; inset:0; width:100%; min-height:100vh; background:rgba(0,0,0,0.6); z-index:9999; align-items:center; justify-content:center;">
        <div style="
            background:#fff;
            padding:22px;
            width:100%;
            max-width:460px;
            max-height:82vh;
            overflow-y:auto;
            border-radius:12px;
            box-shadow:0 10px 30px rgba(0,0,0,0.2);
        ">
            <h3 style="margin-top:0;">Nova Consulta</h3>

            <label style="display:block; margin-bottom:6px;">RE</label>
            <input id="inputRe" type="text" style="width:100%; margin-bottom:12px;">

            <label style="display:block; margin-bottom:6px;">Data</label>
            <input id="inputData" type="date" style="width:100%; margin-bottom:12px;">

            <label style="display:block; margin-bottom:6px;">Hora</label>
            <input id="inputHora" type="time" style="width:100%; margin-bottom:12px;">

            <label style="display:block; font-weight:bold; margin-bottom:6px;">Fisioterapeuta</label>
            <select id="selectFisioterapeutaConsulta" style="display:block; width:100%; padding:8px; margin-bottom:12px;">
                <option value="">Selecione</option>
            </select>

            <label style="display:block; font-weight:bold; margin-bottom:6px;">Procedimentos</label>
            <div id="listaProcedimentosConsulta" style="display:block; width:100%; margin-bottom:16px;"></div>

            <label style="display:block; font-weight:bold; margin-bottom:6px;">Informacoes medicas</label>
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(190px, 1fr)); gap:10px; margin-bottom:16px;">
                <label style="display:flex; align-items:center; gap:8px;">
                    <input id="checkRestricaoMedica" type="checkbox" value="1">
                    Possui restricao medica?
                </label>
                <label style="display:flex; align-items:center; gap:8px;">
                    <input id="checkEncaminhamentoMedico" type="checkbox" value="1">
                    Possui encaminhamento medico?
                </label>
            </div>

            <div style="display:flex; gap:10px; justify-content:flex-end;">
                <button onclick="confirmarCadastro()">Salvar</button>
                <button onclick="fecharCadastro()">Cancelar</button>
            </div>
        </div>
    </div>

    <div id="modalRelatorioConsultas" style="display:none; position:fixed; inset:0; width:100%; min-height:100vh; background:rgba(0,0,0,0.6); z-index:9999; align-items:center; justify-content:center;">
        <div style="background:#fff; padding:22px; width:100%; max-width:420px; border-radius:12px; box-shadow:0 10px 30px rgba(0,0,0,0.2);">
            <h3 style="margin-top:0;">Gerar relatorio</h3>
            <p>Selecione o periodo das consultas.</p>

            <label style="display:block; margin-bottom:6px;">Data inicial</label>
            <input id="inputRelatorioInicio" type="date" style="width:100%; margin-bottom:12px;">

            <label style="display:block; margin-bottom:6px;">Data final</label>
            <input id="inputRelatorioFim" type="date" style="width:100%; margin-bottom:16px;">

            <div style="display:flex; gap:10px; justify-content:flex-end;">
                <button onclick="gerarRelatorioConsultas()">Gerar PDF</button>
                <button onclick="fecharModalRelatorio()">Cancelar</button>
            </div>
        </div>
    </div>

    <div id="modalConsulta" style="display:none; position:fixed; inset:0; width:100%; min-height:100vh; background:rgba(0,0,0,0.6); z-index:9999; align-items:center; justify-content:center;">
        <div style="
            background:#fff;
            padding:0;
            width:100%;
            max-width:680px;
            max-height:82vh;
            overflow-y:auto;
            border-radius:12px;
            margin:auto;
            position:relative;
            box-shadow:0 10px 30px rgba(0,0,0,0.2);
        ">
            <div style="padding:22px 25px; border-bottom:1px solid #e5e5e5; display:flex; justify-content:space-between; gap:15px; align-items:flex-start;">
                <div>
                    <h3 style="margin:0 0 6px 0;">Detalhes da Consulta</h3>
                    <div style="font-size:14px; color:#555;">Consulta agendada no calendario</div>
                </div>
                <button onclick="fecharModal()">Fechar</button>
            </div>

            <div style="padding:22px 25px; display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:16px;">
                <section style="border:1px solid #e5e5e5; border-radius:8px; padding:14px;">
                    <h4 style="margin:0 0 12px 0;">Horario</h4>
                    <p style="margin:6px 0;"><b>Data:</b> <span id="mData"></span></p>
                    <p style="margin:6px 0;"><b>Hora:</b> <span id="mHora"></span></p>
                </section>

                <section style="border:1px solid #e5e5e5; border-radius:8px; padding:14px;">
                    <h4 style="margin:0 0 12px 0;">Paciente</h4>
                    <p style="margin:6px 0;"><b>RE:</b> <span id="mRe"></span></p>
                    <p style="margin:6px 0;"><b>Posto/Grad:</b> <span id="mGrad"></span></p>
                    <p style="margin:6px 0;"><b>Nome:</b> <span id="mNome"></span></p>
                    <p style="margin:6px 0;"><b>Pelotao/Secao:</b> <span id="mPelSec"></span></p>
                </section>

                <section style="border:1px solid #e5e5e5; border-radius:8px; padding:14px;">
                    <h4 style="margin:0 0 12px 0;">Fisioterapeuta</h4>
                    <p style="margin:6px 0;"><b>RE:</b> <span id="mFisioRe"></span></p>
                    <p style="margin:6px 0;"><b>Posto/Grad:</b> <span id="mFisioGrad"></span></p>
                    <p style="margin:6px 0;"><b>Nome:</b> <span id="mFisioNome"></span></p>
                </section>

                <section style="border:1px solid #e5e5e5; border-radius:8px; padding:14px;">
                    <h4 style="margin:0 0 12px 0;">Informacoes medicas</h4>
                    <p style="margin:6px 0;"><b>Restricao medica:</b> <span id="mRestricaoMedica"></span></p>
                    <p style="margin:6px 0;"><b>Encaminhamento medico:</b> <span id="mEncaminhamentoMedico"></span></p>
                </section>

                <section style="border:1px solid #e5e5e5; border-radius:8px; padding:14px;">
                    <h4 style="margin:0 0 12px 0;">Procedimentos</h4>
                    <div id="mProcedimentos" style="line-height:1.5;"></div>
                </section>
            </div>

            <div style="padding:16px 25px; border-top:1px solid #e5e5e5; display:flex; justify-content:flex-end; gap:10px;">
                <button id="btnExcluir">Excluir Consulta</button>
                <button onclick="fecharModal()">Fechar</button>
            </div>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/fullcalendar@6.1.8/index.global.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/fullcalendar@6.1.8/locales-all.global.min.js"></script>


    <?php
    return ob_get_clean();
    //importar_efetivo('arquivo.csv');
});

