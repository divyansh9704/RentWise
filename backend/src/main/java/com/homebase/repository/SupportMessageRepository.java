package com.homebase.repository;

import com.homebase.model.SupportMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SupportMessageRepository extends JpaRepository<SupportMessage, Long> {

    List<SupportMessage> findByTicketIdOrderByCreatedAtAsc(Long ticketId);

    Optional<SupportMessage> findFirstByTicketIdAndClientMessageId(Long ticketId, String clientMessageId);

    @Modifying
    @Query("UPDATE SupportMessage m SET m.isRead = true WHERE m.ticket.id = :ticketId AND m.sender.id <> :readerId AND m.isRead = false")
    int markAllReadForTicket(@Param("ticketId") Long ticketId, @Param("readerId") Long readerId);

    long countByTicketIdAndIsReadFalseAndSenderIdNot(Long ticketId, Long readerId);
}
