<?php
if (!defined('ABSPATH')) exit;

function agenda_consultas_criar_tabelas() {
    global $wpdb;

    $charset = $wpdb->get_charset_collate();

    $sql1 = "CREATE TABLE {$wpdb->prefix}efetivo (
        id INT AUTO_INCREMENT PRIMARY KEY,
        re VARCHAR(20),
        posto_grad VARCHAR(50),
        nome VARCHAR(100),
        pel_sec VARCHAR(50),
        idade INT,
        sexo VARCHAR(10)
    ) $charset;";

    $sql2 = "CREATE TABLE {$wpdb->prefix}agendamentos (
        id INT AUTO_INCREMENT PRIMARY KEY,
        re VARCHAR(20),
        nome VARCHAR(100),
        data DATE,
        hora TIME,
        procedimentos_ids TEXT,
        procedimentos_nomes TEXT,
        fisioterapeuta_id INT,
        fisioterapeuta_re VARCHAR(20),
        fisioterapeuta_posto_grad VARCHAR(50),
        fisioterapeuta_nome VARCHAR(100),
        possui_restricao_medica TINYINT(1) DEFAULT 0,
        possui_encaminhamento_medico TINYINT(1) DEFAULT 0
    ) $charset;";

    $sql3 = "CREATE TABLE {$wpdb->prefix}procedimentos (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nome VARCHAR(100)
    ) $charset;";

    $sql4 = "CREATE TABLE {$wpdb->prefix}fisioterapeutas (
        id INT AUTO_INCREMENT PRIMARY KEY,
        re VARCHAR(20),
        posto_grad VARCHAR(50),
        nome VARCHAR(100)
    ) $charset;";

    require_once(ABSPATH . 'wp-admin/includes/upgrade.php');
    dbDelta($sql1);
    dbDelta($sql2);
    dbDelta($sql3);
    dbDelta($sql4);
}

register_activation_hook(AGENDA_CONSULTAS_FILE, 'agenda_consultas_criar_tabelas');

function agenda_consultas_garantir_coluna($tabela, $coluna, $definicao) {
    global $wpdb;

    $existe = $wpdb->get_results($wpdb->prepare("SHOW COLUMNS FROM {$tabela} LIKE %s", $coluna));

    if (empty($existe)) {
        $wpdb->query("ALTER TABLE {$tabela} ADD {$coluna} {$definicao}");
    }
}

function agenda_consultas_atualizar_tabela_agendamentos() {
    global $wpdb;

    $tabela = "{$wpdb->prefix}agendamentos";

    agenda_consultas_garantir_coluna($tabela, 'procedimentos_ids', 'TEXT');
    agenda_consultas_garantir_coluna($tabela, 'procedimentos_nomes', 'TEXT');
    agenda_consultas_garantir_coluna($tabela, 'fisioterapeuta_id', 'INT');
    agenda_consultas_garantir_coluna($tabela, 'fisioterapeuta_re', 'VARCHAR(20)');
    agenda_consultas_garantir_coluna($tabela, 'fisioterapeuta_posto_grad', 'VARCHAR(50)');
    agenda_consultas_garantir_coluna($tabela, 'fisioterapeuta_nome', 'VARCHAR(100)');
    agenda_consultas_garantir_coluna($tabela, 'possui_restricao_medica', 'TINYINT(1) DEFAULT 0');
    agenda_consultas_garantir_coluna($tabela, 'possui_encaminhamento_medico', 'TINYINT(1) DEFAULT 0');
}

add_action('init', 'agenda_consultas_atualizar_tabela_agendamentos');
