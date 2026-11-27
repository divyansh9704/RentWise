package com.homebase.repository;

import com.homebase.model.VisitRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface VisitRequestRepository extends JpaRepository<VisitRequest, Long> {

    List<VisitRequest> findByRenterIdOrderByCreatedAtDesc(Long renterId);

    Page<VisitRequest> findByPartnerOrganizationIdOrderByCreatedAtDesc(Long partnerOrgId, Pageable pageable);

    List<VisitRequest> findByListingIdOrderByCreatedAtDesc(Long listingId);
}
