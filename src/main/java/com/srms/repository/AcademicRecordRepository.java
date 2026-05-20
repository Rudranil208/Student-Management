package com.srms.repository;

import com.srms.entity.AcademicRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface AcademicRecordRepository extends JpaRepository<AcademicRecord, Long> {

    @Query("SELECT DISTINCT r FROM AcademicRecord r JOIN FETCH r.student JOIN FETCH r.course")
    List<AcademicRecord> findAllWithAssociations();

    @Query("SELECT DISTINCT r FROM AcademicRecord r JOIN FETCH r.student JOIN FETCH r.course WHERE r.id = :id")
    Optional<AcademicRecord> findByIdWithAssociations(@Param("id") Long id);

    @Query("SELECT DISTINCT r FROM AcademicRecord r JOIN FETCH r.student JOIN FETCH r.course WHERE r.student.id = :studentId")
    List<AcademicRecord> findByStudentIdWithAssociations(@Param("studentId") Long studentId);
}
