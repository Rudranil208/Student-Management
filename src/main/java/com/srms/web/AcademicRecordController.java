package com.srms.web;

import com.srms.dto.AcademicRecordRequest;
import com.srms.dto.AcademicRecordResponse;
import com.srms.service.AcademicRecordService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/academic-records")
public class AcademicRecordController {

    private final AcademicRecordService academicRecordService;

    public AcademicRecordController(AcademicRecordService academicRecordService) {
        this.academicRecordService = academicRecordService;
    }

    @GetMapping
    public List<AcademicRecordResponse> list(@RequestParam(required = false) Long studentId) {
        return academicRecordService.findAll(studentId);
    }

    @GetMapping("/{id}")
    public AcademicRecordResponse get(@PathVariable Long id) {
        return academicRecordService.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AcademicRecordResponse create(@Valid @RequestBody AcademicRecordRequest request) {
        return academicRecordService.create(request);
    }

    @PutMapping("/{id}")
    public AcademicRecordResponse update(@PathVariable Long id, @Valid @RequestBody AcademicRecordRequest request) {
        return academicRecordService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        academicRecordService.delete(id);
    }
}
