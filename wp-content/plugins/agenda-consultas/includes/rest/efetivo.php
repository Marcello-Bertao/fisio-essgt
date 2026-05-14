<?php
if (!defined('ABSPATH')) exit;

// =======================
// ROTAS API
// =======================

add_action('rest_api_init', function () {

    // LISTAR
    register_rest_route('agenda/v1', '/efetivo', [
        'methods' => 'GET',
        'permission_callback' => '__return_true',
        'callback' => function() {
            global $wpdb;
            return $wpdb->get_results("SELECT * FROM {$wpdb->prefix}efetivo ORDER BY nome ASC");
        }
    ]);

    // EXCLUIR
    register_rest_route('agenda/v1', '/efetivo/excluir', [
        'methods' => 'POST',
        'permission_callback' => '__return_true',
        'callback' => function($req) {

            global $wpdb;
            $ids = $req->get_json_params()['ids'];

            foreach ($ids as $id) {
                $wpdb->delete("{$wpdb->prefix}efetivo", ['id'=>$id]);
            }

            return ['status'=>'ok'];
        }
    ]);

// IMPORTAR CSV
register_rest_route('agenda/v1', '/efetivo/importar', [
    'methods' => 'POST',
    'permission_callback' => '__return_true',
    'callback' => function() {

        if (!isset($_FILES['file'])) {
            return ['status'=>'erro','msg'=>'Arquivo nao enviado'];
        }

        global $wpdb;

        // LÃŠ O ARQUIVO COMPLETO
        $conteudo = file_get_contents($_FILES['file']['tmp_name']);

        // NORMALIZA QUEBRA DE LINHA (resolve seu problema)
        $linhas = preg_split("/\r\n|\n|\r/", $conteudo);

        foreach ($linhas as $linha) {

            if (empty(trim($linha))) continue;

            $data = str_getcsv($linha, ";");

            // evita erro de Ã­ndice
            if (count($data) < 4) continue;

            $re   = trim($data[0]);
            $grad = trim($data[1]);
            $nome = trim($data[2]);
            $pel  = trim($data[3]);

            if (!$re || !$nome) continue;

            // evita duplicado
            $existe = $wpdb->get_var($wpdb->prepare(
                "SELECT COUNT(*) FROM {$wpdb->prefix}efetivo WHERE re = %s",
                $re
            ));

            if ($existe) continue;

            $wpdb->insert("{$wpdb->prefix}efetivo", [
                're' => $re,
                'posto_grad' => $grad,
                'nome' => $nome,
                'pel_sec' => $pel
            ]);
        }

        return ['status'=>'ok'];
    }
]);

//SALVAR EFETIVO
    register_rest_route('agenda/v1', '/efetivo/salvar', [
        'methods' => 'POST',
        'permission_callback' => '__return_true',
        'callback' => function($req) {

            global $wpdb;

            $p = $req->get_json_params();

            if (!$p['re'] || !$p['nome']) {
                return ['status'=>'erro','msg'=>'Dados incompletos'];
            }

            $wpdb->insert("{$wpdb->prefix}efetivo", [
                're' => $p['re'],
                'posto_grad' => $p['posto_grad'],
                'nome' => $p['nome'],
                'pel_sec' => $p['pel_sec']
            ]);

            return ['status'=>'ok'];
        }
    ]);
});
