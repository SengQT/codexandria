<?php

namespace App\Services;

class Greeting
{
    public static function for(string $name): string
    {
        return "Welcome to {$name}";
    }
}
