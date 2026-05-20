package com.srms.service;

import com.srms.dto.AcademicRecordRequest;
import com.srms.dto.AcademicRecordResponse;
import com.srms.entity.AcademicRecord;
import com.srms.entity.Course;
import com.srms.entity.Student;
import com.srms.repository.AcademicRecordRepository;
import com.srms.repository.CourseRepository;
import com.srms.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class AcademicRecordService {

    private final AcademicRecordRepository academicRecordRepository;
    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;

    public AcademicRecordService(
            AcademicRecordRepository academicRecordRepository,
            StudentRepository studentRepository,
            CourseRepository courseRepository) {
        this.academicRecordRepository = academicRecordRepository;
        this.studentRepository = studentRepository;
        this.courseRepository = courseRepository;
    }

    public List<AcademicRecordResponse> findAll(Long studentId) {
        List<AcademicRecord> list = studentId == null
                ? academicRecordRepository.findAllWithAssociations()
                : academicRecordRepository.findByStudentIdWithAssociations(studentId);
        return list.stream().map(AcademicRecordResponse::from).toList();
    }

    public AcademicRecordResponse findById(Long id) {
        AcademicRecord r = academicRecordRepository.findByIdWithAssociations(id)
                .orElseThrow(() -> new NotFoundException("Academic record not found: " + id));
        return AcademicRecordResponse.from(r);
    }

    @Transactional
    public AcademicRecordResponse create(AcademicRecordRequest req) {
        Student student = studentRepository.findById(req.getStudentId())
                .orElseThrow(() -> new NotFoundException("Student not found: " + req.getStudentId()));
        Course course = courseRepository.findById(req.getCourseId())
                .orElseThrow(() -> new NotFoundException("Course not found: " + req.getCourseId()));

        AcademicRecord r = new AcademicRecord();
        r.setStudent(student);
        r.setCourse(course);
        r.setGrade(req.getGrade().trim());
        r.setSemester(req.getSemester().trim());
        r.setAcademicYear(req.getAcademicYear().trim());
        r.setNotes(req.getNotes() != null ? req.getNotes().trim() : null);
        r.setRecordedAt(req.getRecordedAt() != null ? req.getRecordedAt() : LocalDate.now());

        AcademicRecord saved = academicRecordRepository.save(r);
        return AcademicRecordResponse.from(
                academicRecordRepository.findByIdWithAssociations(saved.getId())
                        .orElseThrow());
    }

    @Transactional
    public AcademicRecordResponse update(Long id, AcademicRecordRequest req) {
        AcademicRecord r = academicRecordRepository.findByIdWithAssociations(id)
                .orElseThrow(() -> new NotFoundException("Academic record not found: " + id));

        Student student = studentRepository.findById(req.getStudentId())
                .orElseThrow(() -> new NotFoundException("Student not found: " + req.getStudentId()));
        Course course = courseRepository.findById(req.getCourseId())
                .orElseThrow(() -> new NotFoundException("Course not found: " + req.getCourseId()));

        r.setStudent(student);
        r.setCourse(course);
        r.setGrade(req.getGrade().trim());
        r.setSemester(req.getSemester().trim());
        r.setAcademicYear(req.getAcademicYear().trim());
        r.setNotes(req.getNotes() != null ? req.getNotes().trim() : null);
        if (req.getRecordedAt() != null) {
            r.setRecordedAt(req.getRecordedAt());
        }

        academicRecordRepository.save(r);
        return AcademicRecordResponse.from(
                academicRecordRepository.findByIdWithAssociations(id).orElseThrow());
    }

    @Transactional
    public void delete(Long id) {
        if (!academicRecordRepository.existsById(id)) {
            throw new NotFoundException("Academic record not found: " + id);
        }
        academicRecordRepository.deleteById(id);
    }
}
