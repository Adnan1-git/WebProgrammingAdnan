<?php
class Config
{
    public static function DB_HOST()     { return self::get_env('DB_HOST', 'localhost'); }
    public static function DB_PORT()     { return self::get_env('DB_PORT', 3306); }
    public static function DB_NAME()     { return self::get_env('DB_NAME', 'plaza'); }
    public static function DB_USER()     { return self::get_env('DB_USER', 'root'); }
    public static function DB_PASSWORD() { return self::get_env('DB_PASSWORD', ''); }

    // Environment variables (set on the server) win over the default values above.
    public static function get_env(String $name, $default=null)
    {
        $value = getenv($name);
        return ($value !== false && trim($value) !== '') ? $value : $default;
    }



    /** Long random string (at least 32 characters). Anybody who knows it can create valid tokens! */
    public static function JWT_SECRET()     { return self::get_env('JWT_SECRET', 'I love javascript and do some coding by heart!'); }
    /** How long a token is valid, in seconds (default: 24 hours). */
    public static function JWT_EXPIRATION() { return self::get_env('JWT_EXPIRATION', 60 * 60 * 24); }


    public static function API_NINJAS_KEY()
{
    return getenv('API_NINJAS_KEY') ?: 'PUT_YOUR_KEY_HERE';
}


    public static function WEATHER_API_KEY()
    {
        return getenv('WEATHER_API_KEY') ?: 'PUT_YOUR_KEY_HERE';
    }

    public static function WEATHER_API_BASE_URL()
    {
        return 'https://api.openweathermap.org/data/2.5';
    }

    public static function WEATHER_CONNECT_TIMEOUT()
    {
        return 3; // seconds
    }

    public static function WEATHER_TIMEOUT()
    {
        return 5; // seconds
    }
}


if (!defined('BASE_URL')) {
    define('BASE_URL', '/WebProgramming%20milestone1/WebProgrammingAdnan');
}
