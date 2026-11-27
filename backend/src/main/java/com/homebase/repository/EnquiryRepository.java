package com.homebase.repository;

import com.homebase.model.Enquiry;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EnquiryRepository extends JpaRepository<Enquiry, Long> {

    List<Enquiry> findByRenterIdOrderByCreatedAtDesc(Long renterId);

    Page<Enquiry> findByPartnerOrganizationIdOrderByCreatedAtDesc(Long partnerOrgId, Pageable pageable);

    List<Enquiry> findByListingIdOrderByCreatedAtDesc(Long listingId);
}
