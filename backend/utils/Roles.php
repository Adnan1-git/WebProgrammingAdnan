<?php
/**
 * User roles – must match the ENUM of the users.role column.
 */
class Roles
{
     const CUSTOMER = 'customer';
    const EMPLOYEE = 'employee';
    const ADMIN    = 'admin';
    public static function all()
    {
        return [self::ADMIN, self::EMPLOYEE, self::CUSTOMER];
    }
}