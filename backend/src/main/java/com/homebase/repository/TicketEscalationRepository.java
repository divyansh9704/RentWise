package com.homebase.repository;

import com.homebase.model.TicketEscalation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TicketEscalationRepository extends JpaRepository<TicketEscalation, Long> {

    List<TicketEscalation> findByTicketIdOrderByCreatedAtDesc(Long ticketId);

    List<TicketEscalation> findByStatusOrderByCreatedAtDesc(String status);

    List<TicketEscalation> findAllByOrderByCreatedAtDesc();

    long countByStatus(String status);
}
