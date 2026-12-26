package com.bestoutgoing.controller;

import com.bestoutgoing.dto.DashboardResponse;
import com.bestoutgoing.service.DashboardService;

import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/summary")
    public DashboardResponse getDashboard() {

        return dashboardService.getDashboardSummary();
    }
}