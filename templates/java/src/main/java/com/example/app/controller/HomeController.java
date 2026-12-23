package com.example.app.controller;

import com.example.app.service.GreetingService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class HomeController {
  private final GreetingService greetings;

  public HomeController(GreetingService greetings) {
    this.greetings = greetings;
  }

  @GetMapping("/")
  public String home(Model model) {
    model.addAttribute("message", greetings.greet("{{name}}"));
    return "home";
  }
}
