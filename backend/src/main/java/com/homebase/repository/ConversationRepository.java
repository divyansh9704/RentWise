package com.homebase.repository;

import com.homebase.model.Conversation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ConversationRepository extends JpaRepository<Conversation, String> {

    List<Conversation> findByRenterIdOrderByLastMessageAtDesc(Long renterId);

    List<Conversation> findByPartnerOrganizationIdOrderByLastMessageAtDesc(Long partnerOrgId);

    Optional<Conversation> findByListingIdAndRenterId(Long listingId, Long renterId);
}
