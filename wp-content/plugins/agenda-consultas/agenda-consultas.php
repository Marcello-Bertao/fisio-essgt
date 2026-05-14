<?php
/**
 * Plugin Name: Agenda de Consultas
 * Description: Sistema de agenda de consultas de fisioterapia.
 * Version: 1.0.0
 */

if (!defined('ABSPATH')) exit;

define('AGENDA_CONSULTAS_FILE', __FILE__);
define('AGENDA_CONSULTAS_PATH', plugin_dir_path(__FILE__));
define('AGENDA_CONSULTAS_URL', plugin_dir_url(__FILE__));

require_once AGENDA_CONSULTAS_PATH . 'includes/database.php';
require_once AGENDA_CONSULTAS_PATH . 'includes/efetivo.php';
require_once AGENDA_CONSULTAS_PATH . 'includes/procedimentos.php';
require_once AGENDA_CONSULTAS_PATH . 'includes/fisioterapeutas.php';
require_once AGENDA_CONSULTAS_PATH . 'includes/rest/agendamentos.php';
require_once AGENDA_CONSULTAS_PATH . 'includes/shortcodes/agenda.php';

register_activation_hook(__FILE__, function() {
    flush_rewrite_rules();
});

register_deactivation_hook(__FILE__, function() {
    flush_rewrite_rules();
});

add_action('rest_api_init', function () {
    register_rest_route('agenda/v1', '/teste', [
        'methods' => 'GET',
        'permission_callback' => '__return_true',
        'callback' => function() {
            return ['status' => 'ok'];
        }
    ]);
});

add_action('wp_enqueue_scripts', function () {
    wp_enqueue_style(
        'agenda-consultas-css',
        AGENDA_CONSULTAS_URL . 'assets/css/agenda.css',
        [],
        '2.1'
    );

    wp_enqueue_script(
        'overlay-js',
        AGENDA_CONSULTAS_URL . 'assets/js/overlay.js',
        [],
        '1.2',
        true
    );
});
