package com.abes.hrmspayroll.client;

import org.springframework.web.bind.annotation.*;
import org.springframework.cloud.openfeign.FeignClient;

import java.util.Map;

@FeignClient(name = "attendance-service")
public interface AttendanceClient {

    @GetMapping("/v1/user/api/attendance/employee/{empId}/monthly")
    Map<String, Object> getMonthlyAttendance(
            @PathVariable("empId") Long empId,
            @RequestParam("month") int month,
            @RequestParam("year") int year
    );
}