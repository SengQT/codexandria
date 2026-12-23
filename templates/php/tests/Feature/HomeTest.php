<?php

namespace Tests\Feature;

use Tests\TestCase;

class HomeTest extends TestCase
{
    public function test_the_home_page_shows_a_greeting(): void
    {
        $this->get('/')->assertOk()->assertSee('Welcome to {{name}}');
    }
}
