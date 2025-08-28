package com.sourish.hbd.controller;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class BirthdayController {

    @GetMapping("/")
    public String home(Model model) {
        model.addAttribute("name", "Sourish");
        return "birthday";
    }

    @GetMapping("/name-meaning")
    public String nameMeaning(Model model) {
        return "name-meaning";
    }

}
