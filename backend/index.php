<?php
/*
 * Entry point of the REST API.
 *
 *   request -> [middleware] -> routes -> services -> dao -> MySQL
 */
require __DIR__ . '/vendor/autoload.php';

if (!file_exists(__DIR__ . '/config/config.php')) {
    http_response_code(500);
    exit('Missing backend/config/config.php - copy config.example.php to config.php and set your values.');
}

/* ---------- CORS (frontend and backend are on different origins) ---------- */
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

/* Optional files: if one is missing or broken, it is skipped (and listed on GET /) */
$skipped = [];
function load_optional($path)
{
    global $skipped;
    if (!file_exists($path)) {
        $skipped[] = basename($path) . ' (file does not exist)';
        return false;
    }
    try {
        require_once $path;
        return true;
    } catch (Throwable $e) {
        $skipped[] = basename($path) . ': ' . $e->getMessage();
        return false;
    }
}

/* ---------- Core files (REQUIRED for login) ---------- */
require_once __DIR__ . '/utils/exceptions.php';
require_once __DIR__ . '/utils/Validator.php';
require_once __DIR__ . '/utils/Logger.php';
require_once __DIR__ . '/utils/Roles.php';

require_once __DIR__ . '/rest/services/UserService.php';
require_once __DIR__ . '/rest/services/AuthService.php';
require_once __DIR__ . '/rest/services/EventService.php';


require_once __DIR__ . '/middleware/AuthMiddleWare.php';
require_once __DIR__ . '/middleware/RequestLogMiddleWare.php';
require_once __DIR__ . '/middleware/ErrorMiddleWare.php';
require_once __DIR__ . '/middleware/RoleMiddleware.php';

Flight::register('user_service', 'UserService');
Flight::register('auth_service', 'AuthService');

/* ---------- Other services (optional, skipped if broken) ---------- */
$services = [
    'category_service'          => 'CategoryService',
    'event_service'             => 'EventService',
    'registration_service'      => 'RegistrationService',
    'vehicle_service'           => 'VehicleService',
    'weather_service'           => 'WeatherService',
    'wishlist_service'          => 'WishlistService',
    'inquiry_service'           => 'InquiryService',
    'contact_message_service'   => 'ContactMessageService',
    'financing_request_service' => 'FinancingRequestService',
];
foreach ($services as $name => $class) {
    if (load_optional(__DIR__ . "/rest/services/$class.php") && class_exists($class)) {
        Flight::register($name, $class);
    }
}

/* ---------- Global middleware ---------- */

// 1. Request logging: every request -> logs/info.log
$request_logger = new RequestLogMiddleware();
Flight::before('start', function () use ($request_logger) {
    $request_logger->before();
});

// 2. Error handling: every unhandled exception -> JSON response (+ logs/error.log)
$error_handler = new ErrorMiddleware();
Flight::map('error', [$error_handler, 'handle']);
Flight::map('notFound', [$error_handler, 'not_found']);

/* ---------- Public routes (no token needed) ---------- */

Flight::route('GET /', function () use (&$skipped) {
    Flight::json([
        'app' => 'Auto salon Plaza API',
        'message' => 'The backend is running.',
        'skipped_files' => $skipped   // debug info, delete this line when everything works
    ]);
});

require_once __DIR__ . '/rest/routes/AuthRoutes.php';

// Public data (catalog, contact form...) - move a line to the protected group if it needs login
foreach (['VehicleRoutes', 'CategoryRoutes', 'WeatherRoutes', 'ContactMessageRoutes'] as $route) {
    load_optional(__DIR__ . "/rest/routes/$route.php");
}

/* ---------- Protected routes ----------
 * AuthMiddleware runs before EVERY route in this group.
 */
Flight::group('', function () {
    foreach ([
        'UserRoutes', 'WishlistRoutes', 'InquiryRoutes', 'FinancingRequestRoutes',
        'RegistrationRoutes', 'EventRoutes',
    ] as $route) {
        load_optional(__DIR__ . "/rest/routes/$route.php");
    }
}, [new AuthMiddleware()]);

Flight::start();