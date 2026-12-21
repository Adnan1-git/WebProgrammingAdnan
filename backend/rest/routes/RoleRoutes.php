<?php
/* ADMIN only: add a vehicle */
Flight::route('POST /admin/vehicles', function () {
    $data = Flight::request()->data->getData();
    Flight::json(Flight::vehicle_service()->add($data), 201);
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

/* ADMIN only: list all users */
Flight::route('GET /admin/users', function () {
    Flight::json(Flight::user_service()->get_all());
})->addMiddleware(new RoleMiddleware([Roles::ADMIN]));

/* EMPLOYEE (and admin): see customer inquiries */
Flight::route('GET /employee/inquiries', function () {
    Flight::json(Flight::inquiry_service()->get_all());
})->addMiddleware(new RoleMiddleware([Roles::EMPLOYEE, Roles::ADMIN]));

/* CUSTOMER only: add a vehicle to own wishlist */
Flight::route('POST /customer/wishlist', function () {
    $data = Flight::request()->data->getData();
    $data['user_id'] = Flight::get('user')['id'];   // never trust a user_id from the client
    Flight::json(Flight::wishlist_service()->add($data), 201);
})->addMiddleware(new RoleMiddleware([Roles::CUSTOMER]));