<?php

require_once __DIR__ . '/../../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../services/AuthService.php';
// Loads every route file
require_once __DIR__ . '/CategoryRoutes.php';
require_once __DIR__ . '/ContactMessageRoutes.php';
require_once __DIR__ . '/EventRoutes.php';
require_once __DIR__ . '/FinancingRequestRoutes.php';
require_once __DIR__ . '/InquiryRoutes.php';
require_once __DIR__ . '/RegistrationRoutes.php';
require_once __DIR__ . '/UserRoutes.php';
require_once __DIR__ . '/VehicleRoutes.php';
require_once __DIR__ . '/WishlistRoutes.php';
require_once __DIR__ . '/RoleRoutes.php';
require_once __DIR__ . '/WeatherRoutes.php';
require_once __DIR__ . '/../services/VehicleService.php';
