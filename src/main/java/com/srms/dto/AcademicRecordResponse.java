package com.srms.dto;

import com.srms.entity.AcademicRecord;

import java.time.LocalDate;

public class AcademicRecordResponse {

    private Long id;
    private Long studentId;
    private String studentNumber;
    private String studentName;
    private Long courseId;
    private String courseCode;
    private String courseTitle;
    private int courseCredits;
    private String grade;
    private String semester;
    private String academicYear;
    private String notes;
    private LocalDate recordedAt;

    public static AcademicRecordResponse from(AcademicRecord r) {
        AcademicRecordResponse dto = new AcademicRecordResponse();
        dto.setId(r.getId());
        dto.setStudentId(r.getStudent().getId());
        dto.setStudentNumber(r.getStudent().getStudentNumber());
        dto.setStudentName(r.getStudent().getFirstName() + " " + r.getStudent().getLastName());
        dto.setCourseId(r.getCourse().getId());
        dto.setCourseCode(r.getCourse().getCode());
        dto.setCourseTitle(r.getCourse().getTitle());
        dto.setCourseCredits(r.getCourse().getCredits());
        dto.setGrade(r.getGrade());
        dto.setSemester(r.getSemester());
        dto.setAcademicYear(r.getAcademicYear());
        dto.setNotes(r.getNotes());
        dto.setRecordedAt(r.getRecordedAt());
        return dto;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getStudentId() {
        return studentId;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public String getStudentNumber() {
        return studentNumber;
    }

    public void setStudentNumber(String studentNumber) {
        this.studentNumber = studentNumber;
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public Long getCourseId() {
        return courseId;
    }

    public void setCourseId(Long courseId) {
        this.courseId = courseId;
    }

    public String getCourseCode() {
        return courseCode;
    }

    public void setCourseCode(String courseCode) {
        this.courseCode = courseCode;
    }

    public String getCourseTitle() {
        return courseTitle;
    }

    public void setCourseTitle(String courseTitle) {
        this.courseTitle = courseTitle;
    }

    public int getCourseCredits() {
        return courseCredits;
    }

    public void setCourseCredits(int courseCredits) {
        this.courseCredits = courseCredits;
    }

    public String getGrade() {
        return grade;
    }

    public void setGrade(String grade) {
        this.grade = grade;
    }

    public String getSemester() {
        return semester;
    }

    public void setSemester(String semester) {
        this.semester = semester;
    }

    public String getAcademicYear() {
        return academicYear;
    }

    public void setAcademicYear(String academicYear) {
        this.academicYear = academicYear;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public LocalDate getRecordedAt() {
        return recordedAt;
    }

    public void setRecordedAt(LocalDate recordedAt) {
        this.recordedAt = recordedAt;
    }
}
