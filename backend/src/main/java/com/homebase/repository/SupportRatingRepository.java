package com.homebase.repository;

import com.homebase.model.SupportRating;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SupportRatingRepository extends JpaRepository<SupportRating, Long> {

    Optional<SupportRating> findByTicketId(Long ticketId);

    List<SupportRating> findByRenterIdOrderByCreatedAtDesc(Long renterId);

    List<SupportRating> findByAgentIdOrderByCreatedAtDesc(Long agentId);

    @Query("SELECT AVG(r.score) FROM SupportRating r")
    Double getAveragePlatformScore();

    @Query("SELECT AVG(r.score) FROM SupportRating r WHERE r.agent.id = :agentId")
    Double getAverageScoreForAgent(@Param("agentId") Long agentId);
}
