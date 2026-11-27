package com.homebase.repository;

import com.homebase.model.SupportComplaint;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SupportComplaintRepository extends JpaRepository<SupportComplaint, Long> {

    Optional<SupportComplaint> findByComplaintReference(String complaintReference);

    List<SupportComplaint> findByRenterIdOrderByCreatedAtDesc(Long renterId);

    List<SupportComplaint> findByRenterIdAndHiddenByRenterFalseOrderByCreatedAtDesc(Long renterId);

    List<SupportComplaint> findBySupervisorIdOrderByCreatedAtDesc(Long supervisorId);

    List<SupportComplaint> findByArchivedBySupervisorFalseOrderByCreatedAtDesc();

    List<SupportComplaint> findByStatusOrderByCreatedAtDesc(String status);

    List<SupportComplaint> findAllByOrderByCreatedAtDesc();

    long countByStatus(String status);
}
