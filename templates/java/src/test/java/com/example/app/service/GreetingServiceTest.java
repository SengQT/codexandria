package com.example.app.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

class GreetingServiceTest {
  @Test
  void greetsByName() {
    assertEquals("Welcome to Sam", new GreetingService().greet("Sam"));
  }
}
