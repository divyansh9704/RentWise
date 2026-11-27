package com.homebase.repository;

import com.homebase.model.PartnerMembership;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PartnerMembershipRepository extends JpaRepository<PartnerMembership, Long> {
    List<PartnerMembership> findByUserIdAndIsActiveTrue(Long userId);
    List<PartnerMembership> findByOrganizationIdAndIsActiveTrue(Long organizationId);
    List<PartnerMembership> findByOrganizationId(Long organizationId);
    Optional<PartnerMembership> findByOrganizationIdAndUserIdAndIsActiveTrue(Long orgId, Long userId);
}
