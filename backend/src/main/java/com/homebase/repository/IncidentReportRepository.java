package com.homebase.repository;

import com.homebase.model.IncidentReport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface IncidentReportRepository extends JpaRepository<IncidentReport, Long> {

    Optional<IncidentReport> findByIncidentReference(String incidentReference);

    List<IncidentReport> findAllByOrderByCreatedAtDesc();

    List<IncidentReport> findByStatusOrderByCreatedAtDesc(String status);

    List<IncidentReport> findByReportedByIdOrderByCreatedAtDesc(Long reportedById);

    List<IncidentReport> findBySubjectUserIdOrderByCreatedAtDesc(Long subjectUserId);

    long countByStatus(String status);
}
