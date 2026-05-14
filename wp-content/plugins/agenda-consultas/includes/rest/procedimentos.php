<?php
if (!defined('ABSPATH')) exit;

// =======================
// ROTAS API
// =======================

add_action('rest_api_init', function () {

    // LISTAR
    register_rest_route('agenda/v1', '/procedimentos', [
        'methods' => 'GET',
        'permission_callback' => '__return_true',
        'callback' => function() {
            global $wpdb;
            return $wpdb->get_results("SELECT * FROM {$wpdb->prefix}procedimentos ORDER BY nome ASC");
        }
    ]);

    // SALVAR
    register_rest_route('agenda/v1', '/procedimentos/salvar', [
        'methods' => 'POST',
        'permission_callback' => '__return_true',
        'callback' => function($req) {

            global $wpdb;

            $p = $req->get_json_params();
            $nome = isset($p['nome']) ? trim($p['nome']) : '';

            if (!$nome) {
                return ['status' => 'erro', 'msg' => 'Dados incompletos'];
            }

            $existe = $wpdb->get_var($wpdb->prepare(
                "SELECT COUNT(*) FROM {$wpdb->prefix}procedimentos WHERE nome = %s",
                $nome
            ));

            if ($existe) {
                return ['status' => 'erro', 'msg' => 'Procedimento ja cadastrado'];
            }

            $wpdb->insert("{$wpdb->prefix}procedimentos", [
                'nome' => $nome
            ]);

            return ['status' => 'ok'];
        }
    ]);

    // ALTERAR
    register_rest_route('agenda/v1', '/procedimentos/alterar', [
        'methods' => 'POST',
        'permission_callback' => '__return_true',
        'callback' => function($req) {

            global $wpdb;

            $p = $req->get_json_params();
            $id = isset($p['id']) ? intval($p['id']) : 0;
            $nome = isset($p['nome']) ? trim($p['nome']) : '';

            if (!$id || !$nome) {
                return ['status' => 'erro', 'msg' => 'Dados incompletos'];
            }

            $existe = $wpdb->get_var($wpdb->prepare(
                "SELECT COUNT(*) FROM {$wpdb->prefix}procedimentos WHERE nome = %s AND id <> %d",
                $nome,
                $id
            ));

            if ($existe) {
                return ['status' => 'erro', 'msg' => 'Procedimento ja cadastrado'];
            }

            $update = $wpdb->update(
                "{$wpdb->prefix}procedimentos",
                ['nome' => $nome],
                ['id' => $id]
            );

            if ($update === false) {
                return ['status' => 'erro', 'msg' => 'Erro ao alterar'];
            }

            return ['status' => 'ok'];
        }
    ]);

    // EXCLUIR
    register_rest_route('agenda/v1', '/procedimentos/excluir', [
        'methods' => 'POST',
        'permission_callback' => '__return_true',
        'callback' => function($req) {

            global $wpdb;

            $params = $req->get_json_params();
            $ids = isset($params['ids']) && is_array($params['ids']) ? $params['ids'] : [];

            foreach ($ids as $id) {
                $wpdb->delete("{$wpdb->prefix}procedimentos", ['id' => intval($id)]);
            }

            return ['status' => 'ok'];
        }
    ]);
});
