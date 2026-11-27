package com.homebase.repository;

import com.homebase.model.SupportTicket;
import com.homebase.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;

public interface SupportTicketRepository extends JpaRepository<SupportTicket, Long> {

    List<SupportTicket> findByRenterIdOrderByCreatedAtDesc(Long renterId);

    List<SupportTicket> findByRenterIdAndHiddenByRenterFalseOrderByCreatedAtDesc(Long renterId);

    List<SupportTicket> findByStatusOrderByCreatedAtAsc(String status);

    List<SupportTicket> findByAssignedAgentIdOrderByUpdatedAtDesc(Long agentId);

    List<SupportTicket> findByAssignedAgentIdAndHiddenByEmployeeFalseOrderByUpdatedAtDesc(Long agentId);

    List<SupportTicket> findAllByOrderByCreatedAtDesc();

    Optional<SupportTicket> findByIdempotencyKey(String idempotencyKey);

    Optional<SupportTicket> findFirstByRenterIdAndStatusInOrderByCreatedAtDesc(Long renterId, List<String> statuses);

    Optional<SupportTicket> findByTicketNumber(String ticketNumber);

    List<SupportTicket> findByStatusInOrderByCreatedAtDesc(List<String> statuses);

    @Query("SELECT t FROM SupportTicket t WHERE t.status = 'WAITING_FOR_AGENT' AND t.createdAt < :threshold AND t.escalatedToSupervisor = false")
    List<SupportTicket> findBreachedSlaTickets(@Param("threshold") OffsetDateTime threshold);

    @Modifying
    @Query("UPDATE SupportTicket t SET t.assignedAgent = :agent, t.status = 'IN_PROGRESS', t.updatedAt = CURRENT_TIMESTAMP " +
           "WHERE t.id = :ticketId AND t.status = 'WAITING_FOR_AGENT' AND t.assignedAgent IS NULL")
    int claimTicketAtomically(@Param("ticketId") Long ticketId, @Param("agent") User agent);

    @Modifying
    @Query("UPDATE SupportTicket t SET t.assignedAgent = NULL, t.status = 'WAITING_FOR_AGENT', t.updatedAt = CURRENT_TIMESTAMP " +
           "WHERE t.id = :ticketId AND t.assignedAgent.id = :agentId")
    int releaseTicketAtomically(@Param("ticketId") Long ticketId, @Param("agentId") Long agentId);

    long countByStatus(String status);
}
