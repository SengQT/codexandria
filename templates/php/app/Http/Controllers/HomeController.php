<?php

namespace App\Http\Controllers;

use App\Services\Greeting;

class HomeController extends Controller
{
    public function index()
    {
        return view('home', ['message' => Greeting::for('{{name}}')]);
    }
}
