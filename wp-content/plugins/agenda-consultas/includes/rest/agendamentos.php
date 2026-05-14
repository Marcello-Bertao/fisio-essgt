<?php
if (!defined('ABSPATH')) exit;

// API efetivo por RE

add_action('rest_api_init', function () {
    register_rest_route('agenda/v1', '/efetivo/(?P<re>[^/]+)', [
        'methods' => 'GET',
        'permission_callback' => '__return_true',
        'callback' => function($req) {
            global $wpdb;
            $re = $req['re'];

            return $wpdb->get_row(
                $wpdb->prepare("SELECT * FROM {$wpdb->prefix}efetivo WHERE re = %s", $re)
            );
        }
    ]);
});

// API salvar agendamento em DB

add_action('rest_api_init', function () {
    register_rest_route('agenda/v1', '/agendar', [
        'methods' => 'POST',
        'permission_callback' => '__return_true',
        'callback' => function($req) {

            global $wpdb;

            //pega JSON corretamente
            $params = $req->get_json_params();

            if (!$params) {
                return new WP_REST_Response([
                    'status' => 'erro',
                    'msg' => 'JSON nao recebido'
                ], 400);
            }

            $re   = isset($params['re']) ? trim($params['re']) : '';
            $nome = isset($params['nome']) ? trim($params['nome']) : '';
            $data = isset($params['data']) ? $params['data'] : '';
            $hora = isset($params['hora']) ? $params['hora'] : '';
            $procedimentos_ids = isset($params['procedimentos']) && is_array($params['procedimentos'])
                ? array_values(array_filter(array_map('intval', $params['procedimentos'])))
                : [];
            $fisioterapeuta_id = isset($params['fisioterapeuta_id']) ? intval($params['fisioterapeuta_id']) : 0;
            $possui_restricao_medica = !empty($params['possui_restricao_medica']) ? 1 : 0;
            $possui_encaminhamento_medico = !empty($params['possui_encaminhamento_medico']) ? 1 : 0;

            if (!$re || !$data || !$hora || empty($procedimentos_ids) || !$fisioterapeuta_id) {
                return new WP_REST_Response([
                    'status' => 'erro',
                    'msg' => 'Dados incompletos'
                ], 400);
            }

            $placeholders = implode(',', array_fill(0, count($procedimentos_ids), '%d'));
            $procedimentos = $wpdb->get_results($wpdb->prepare(
                "SELECT id, nome FROM {$wpdb->prefix}procedimentos WHERE id IN ($placeholders) ORDER BY nome ASC",
                $procedimentos_ids
            ));

            if (empty($procedimentos)) {
                return new WP_REST_Response([
                    'status' => 'erro',
                    'msg' => 'Selecione pelo menos um procedimento valido'
                ], 400);
            }

            $procedimentos_ids_salvar = [];
            $procedimentos_nomes_salvar = [];

            foreach ($procedimentos as $procedimento) {
                $procedimentos_ids_salvar[] = intval($procedimento->id);
                $procedimentos_nomes_salvar[] = $procedimento->nome;
            }

            $fisioterapeuta = $wpdb->get_row($wpdb->prepare(
                "SELECT id, re, posto_grad, nome FROM {$wpdb->prefix}fisioterapeutas WHERE id = %d",
                $fisioterapeuta_id
            ));

            if (!$fisioterapeuta) {
                return new WP_REST_Response([
                    'status' => 'erro',
                    'msg' => 'Selecione um fisioterapeuta valido'
                ], 400);
            }

            //Verifica conflito
            $existe = $wpdb->get_var($wpdb->prepare(
                "SELECT COUNT(*) FROM {$wpdb->prefix}agendamentos WHERE data = %s AND hora = %s",
                $data, $hora
            ));

            /*if ($existe) {
                return new WP_REST_Response([
                    'status' => 'erro',
                    'msg' => 'HorÃ¡rio jÃ¡ ocupado'
                ], 200);
            }*/

            //Inserir agendamento
            $insert = $wpdb->insert("{$wpdb->prefix}agendamentos", [
                're' => $re,
                'nome' => $nome,
                'data' => $data,
                'hora' => $hora,
                'procedimentos_ids' => implode(',', $procedimentos_ids_salvar),
                'procedimentos_nomes' => implode(', ', $procedimentos_nomes_salvar),
                'fisioterapeuta_id' => intval($fisioterapeuta->id),
                'fisioterapeuta_re' => $fisioterapeuta->re,
                'fisioterapeuta_posto_grad' => $fisioterapeuta->posto_grad,
                'fisioterapeuta_nome' => $fisioterapeuta->nome,
                'possui_restricao_medica' => $possui_restricao_medica,
                'possui_encaminhamento_medico' => $possui_encaminhamento_medico
            ]);

            if ($insert === false) {
                return new WP_REST_Response([
                    'status' => 'erro',
                    'msg' => 'Erro ao salvar no banco'
                ], 500);
            }

            return new WP_REST_Response([
                'status' => 'ok'
            ], 200);
        }
    ]);
});

//Rota de eventos/agendamentos

add_action('rest_api_init', function () {
    register_rest_route('agenda/v1', '/eventos', [
        'methods' => 'GET',
        'permission_callback' => '__return_true',
        'callback' => function() {

            global $wpdb;

            // pega parÃ¢metros com seguranÃ§a
            $data_inicio = isset($_GET['start']) ? $_GET['start'] : null;
            $data_fim    = isset($_GET['end']) ? $_GET['end'] : null;

            // se nao vier filtro, busca tudo
            if ($data_inicio && $data_fim) {
                $dados = $wpdb->get_results($wpdb->prepare(
                    "SELECT a.*, c.posto_grad, c.pel_sec
                    FROM {$wpdb->prefix}agendamentos a
                    LEFT JOIN {$wpdb->prefix}efetivo c ON a.re = c.re
                    WHERE a.data BETWEEN %s AND %s",
                    substr($data_inicio, 0, 10),
                    substr($data_fim, 0, 10)
                ));
            } else {
                $dados = $wpdb->get_results(
                    "SELECT a.*, c.posto_grad, c.pel_sec
                    FROM {$wpdb->prefix}agendamentos a
                    LEFT JOIN {$wpdb->prefix}efetivo c ON a.re = c.re"
                );
            }

            $eventos = [];

            foreach ($dados as $r) {
                $eventos[] = [
                    'id' => $r->id,
                    'title' => $r->nome ?: 'Sem nome',
                    'start' => $r->data . 'T' . $r->hora,
                    'extendedProps' => [
                        're' => $r->re,
                        'posto_grad' => isset($r->posto_grad) ? $r->posto_grad : '',
                        'nome' => $r->nome,
                        'data' => $r->data,
                        'hora' => $r->hora,
                        'pel_sec' => isset($r->pel_sec) ? $r->pel_sec : '',
                        'procedimentos_ids' => isset($r->procedimentos_ids) ? $r->procedimentos_ids : '',
                        'procedimentos_nomes' => isset($r->procedimentos_nomes) ? $r->procedimentos_nomes : '',
                        'fisioterapeuta_id' => isset($r->fisioterapeuta_id) ? $r->fisioterapeuta_id : '',
                        'fisioterapeuta_re' => isset($r->fisioterapeuta_re) ? $r->fisioterapeuta_re : '',
                        'fisioterapeuta_posto_grad' => isset($r->fisioterapeuta_posto_grad) ? $r->fisioterapeuta_posto_grad : '',
                        'fisioterapeuta_nome' => isset($r->fisioterapeuta_nome) ? $r->fisioterapeuta_nome : '',
                        'possui_restricao_medica' => isset($r->possui_restricao_medica) ? intval($r->possui_restricao_medica) : 0,
                        'possui_encaminhamento_medico' => isset($r->possui_encaminhamento_medico) ? intval($r->possui_encaminhamento_medico) : 0
                    ]
                ];
            }

            return $eventos;
        }
    ]);
});

// Excluir agendamentos
add_action('rest_api_init', function () {
    register_rest_route('agenda/v1', '/excluir/(?P<id>\d+)', [
        'methods' => 'DELETE',
        'permission_callback' => '__return_true',
        'callback' => function($req) {

            global $wpdb;

            $id = $req['id'];

            $delete = $wpdb->delete(
                "{$wpdb->prefix}agendamentos",
                ['id' => $id]
            );

            if ($delete === false) {
                return ['status' => 'erro', 'msg' => 'Erro ao excluir'];
            }

            return ['status' => 'ok'];
        }
    ]);
});

// Relatorio de consultas por fisioterapeuta
add_action('rest_api_init', function () {
    register_rest_route('agenda/v1', '/relatorio-consultas', [
        'methods' => 'GET',
        'permission_callback' => '__return_true',
        'callback' => function($req) {

            global $wpdb;

            $inicio = $req->get_param('inicio');
            $fim = $req->get_param('fim');

            if (!$inicio || !$fim) {
                return new WP_REST_Response([
                    'status' => 'erro',
                    'msg' => 'Periodo nao informado'
                ], 400);
            }

            $inicio = substr($inicio, 0, 10);
            $fim = substr($fim, 0, 10);

            $dados = $wpdb->get_results($wpdb->prepare(
                "SELECT a.*, e.posto_grad, e.pel_sec
                FROM {$wpdb->prefix}agendamentos a
                LEFT JOIN {$wpdb->prefix}efetivo e ON a.re = e.re
                WHERE a.data BETWEEN %s AND %s
                ORDER BY a.fisioterapeuta_nome ASC, a.data ASC, a.hora ASC",
                $inicio,
                $fim
            ));

            $grupos = [];
            $total = 0;

            foreach ($dados as $r) {
                $fisio_id = isset($r->fisioterapeuta_id) && $r->fisioterapeuta_id ? $r->fisioterapeuta_id : 'sem_fisioterapeuta';
                $chave = (string) $fisio_id;

                if (!isset($grupos[$chave])) {
                    $grupos[$chave] = [
                        'fisioterapeuta' => [
                            'id' => $fisio_id,
                            're' => isset($r->fisioterapeuta_re) ? $r->fisioterapeuta_re : '',
                            'posto_grad' => isset($r->fisioterapeuta_posto_grad) ? $r->fisioterapeuta_posto_grad : '',
                            'nome' => isset($r->fisioterapeuta_nome) && $r->fisioterapeuta_nome ? $r->fisioterapeuta_nome : 'Nao informado'
                        ],
                        'total' => 0,
                        'consultas' => []
                    ];
                }

                $grupos[$chave]['consultas'][] = [
                    'id' => $r->id,
                    'data' => $r->data,
                    'hora' => $r->hora,
                    're' => $r->re,
                    'posto_grad' => isset($r->posto_grad) ? $r->posto_grad : '',
                    'nome' => $r->nome,
                    'pel_sec' => isset($r->pel_sec) ? $r->pel_sec : '',
                    'procedimentos' => isset($r->procedimentos_nomes) ? $r->procedimentos_nomes : '',
                    'possui_restricao_medica' => isset($r->possui_restricao_medica) ? intval($r->possui_restricao_medica) : 0,
                    'possui_encaminhamento_medico' => isset($r->possui_encaminhamento_medico) ? intval($r->possui_encaminhamento_medico) : 0
                ];

                $grupos[$chave]['total']++;
                $total++;
            }

            return [
                'status' => 'ok',
                'periodo' => [
                    'inicio' => $inicio,
                    'fim' => $fim
                ],
                'total' => $total,
                'grupos' => array_values($grupos)
            ];
        }
    ]);
});


