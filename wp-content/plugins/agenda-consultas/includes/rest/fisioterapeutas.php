<?php
if (!defined('ABSPATH')) exit;

// =======================
// ROTAS API
// =======================

add_action('rest_api_init', function () {

    // LISTAR
    register_rest_route('agenda/v1', '/fisioterapeutas', [
        'methods' => 'GET',
        'permission_callback' => '__return_true',
        'callback' => function() {
            global $wpdb;
            return $wpdb->get_results("SELECT * FROM {$wpdb->prefix}fisioterapeutas ORDER BY nome ASC");
        }
    ]);

    // BUSCAR EFETIVO POR RE
    register_rest_route('agenda/v1', '/fisioterapeutas/efetivo/(?P<re>[^/]+)', [
        'methods' => 'GET',
        'permission_callback' => '__return_true',
        'callback' => function($req) {
            global $wpdb;
            $re = $req['re'];

            $efetivo = $wpdb->get_row(
                $wpdb->prepare("SELECT re, posto_grad, nome FROM {$wpdb->prefix}efetivo WHERE re = %s", $re)
            );

            if (!$efetivo) {
                return ['status' => 'nao_encontrado'];
            }

            return [
                'status' => 'ok',
                'efetivo' => $efetivo
            ];
        }
    ]);

    // SALVAR
    register_rest_route('agenda/v1', '/fisioterapeutas/salvar', [
        'methods' => 'POST',
        'permission_callback' => '__return_true',
        'callback' => function($req) {

            global $wpdb;

            $p = $req->get_json_params();
            $re = isset($p['re']) ? trim($p['re']) : '';
            $posto_grad = isset($p['posto_grad']) ? trim($p['posto_grad']) : '';
            $nome = isset($p['nome']) ? trim($p['nome']) : '';

            if (!$re || !$posto_grad || !$nome) {
                return ['status' => 'erro', 'msg' => 'Dados incompletos'];
            }

            $existe = $wpdb->get_var($wpdb->prepare(
                "SELECT COUNT(*) FROM {$wpdb->prefix}fisioterapeutas WHERE re = %s",
                $re
            ));

            if ($existe) {
                return ['status' => 'erro', 'msg' => 'Fisioterapeuta ja cadastrado'];
            }

            $wpdb->insert("{$wpdb->prefix}fisioterapeutas", [
                're' => $re,
                'posto_grad' => $posto_grad,
                'nome' => $nome
            ]);

            return ['status' => 'ok'];
        }
    ]);

    // ALTERAR
    register_rest_route('agenda/v1', '/fisioterapeutas/alterar', [
        'methods' => 'POST',
        'permission_callback' => '__return_true',
        'callback' => function($req) {

            global $wpdb;

            $p = $req->get_json_params();
            $id = isset($p['id']) ? intval($p['id']) : 0;
            $re = isset($p['re']) ? trim($p['re']) : '';
            $posto_grad = isset($p['posto_grad']) ? trim($p['posto_grad']) : '';
            $nome = isset($p['nome']) ? trim($p['nome']) : '';

            if (!$id || !$re || !$posto_grad || !$nome) {
                return ['status' => 'erro', 'msg' => 'Dados incompletos'];
            }

            $existe = $wpdb->get_var($wpdb->prepare(
                "SELECT COUNT(*) FROM {$wpdb->prefix}fisioterapeutas WHERE re = %s AND id <> %d",
                $re,
                $id
            ));

            if ($existe) {
                return ['status' => 'erro', 'msg' => 'Fisioterapeuta ja cadastrado'];
            }

            $update = $wpdb->update(
                "{$wpdb->prefix}fisioterapeutas",
                [
                    're' => $re,
                    'posto_grad' => $posto_grad,
                    'nome' => $nome
                ],
                ['id' => $id]
            );

            if ($update === false) {
                return ['status' => 'erro', 'msg' => 'Erro ao alterar'];
            }

            return ['status' => 'ok'];
        }
    ]);

    // EXCLUIR
    register_rest_route('agenda/v1', '/fisioterapeutas/excluir', [
        'methods' => 'POST',
        'permission_callback' => '__return_true',
        'callback' => function($req) {

            global $wpdb;

            $params = $req->get_json_params();
            $ids = isset($params['ids']) && is_array($params['ids']) ? $params['ids'] : [];

            foreach ($ids as $id) {
                $wpdb->delete("{$wpdb->prefix}fisioterapeutas", ['id' => intval($id)]);
            }

            return ['status' => 'ok'];
        }
    ]);
});
