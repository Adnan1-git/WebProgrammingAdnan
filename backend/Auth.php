<?php
session_start();
require_once __DIR__ . '/config/config.php';

function require_role(array $roles): void {
    if (empty($_SESSION['user_id'])) {
        header('Location: ' . BASE_URL . '/backend/utils/Login.php'); exit;
    }
    if (!in_array($_SESSION['role'], $roles, true)) {
        http_response_code(403);
        exit('Access denied.');
    }
}