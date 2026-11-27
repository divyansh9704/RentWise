package com.homebase.repository;

import com.homebase.model.PartnerOrganization;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PartnerOrganizationRepository extends JpaRepository<PartnerOrganization, Long> {
    List<PartnerOrganization> findByVerificationStatusOrderByCreatedAtDesc(String verificationStatus);
    Optional<PartnerOrganization> findByCreatedByUserId(Long createdByUserId);
    long countByVerificationStatus(String verificationStatus);
}
