package com.homebase.repository;

import com.homebase.model.TicketNote;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TicketNoteRepository extends JpaRepository<TicketNote, Long> {

    List<TicketNote> findByTicketIdOrderByCreatedAtAsc(Long ticketId);

    List<TicketNote> findByTicketIdAndIsInternalFalseOrderByCreatedAtAsc(Long ticketId);
}
