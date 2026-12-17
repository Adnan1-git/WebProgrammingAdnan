<?php
require_once __DIR__ . '/../utils/exceptions.php';

/** AUTHORIZATION – "are you allowed?"  Use AFTER AuthMiddleware. */
class RoleMiddleware
{
    private $allowed;

    public function __construct(array $allowed)
    {
        $this->allowed = $allowed;
    }

    public function before($params)
    {
        $user = Flight::get('user');
        if (!$user || !in_array($user['role'] ?? '', $this->allowed, true)) {
            Flight::halt(403, json_encode(['error' => 'You are not allowed to do this action.']));
        }
    }
}