package com.example.app

import com.example.app.data.greet
import kotlin.test.Test
import kotlin.test.assertEquals

class GreetingTest {
    @Test
    fun greetsByName() {
        assertEquals("Welcome to Sam", greet("Sam"))
    }
}
