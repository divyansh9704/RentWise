package com.homebase.repository;

import com.homebase.model.Listing;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ListingRepository extends JpaRepository<Listing, Long>, JpaSpecificationExecutor<Listing> {

    @Query("SELECT AVG(l.price) FROM Listing l WHERE l.type = :type AND l.roomType = :roomType AND l.neighbourhood = :neighbourhood AND (l.publicationStatus = 'ACTIVE' OR l.publicationStatus IS NULL)")
    Double getAveragePrice(@Param("type") Listing.ListingType type, @Param("roomType") String roomType, @Param("neighbourhood") String neighbourhood);

    @Query(value = "SELECT * FROM listings l WHERE " +
            "(:lat IS NULL OR :lng IS NULL OR " +
            "(6371 * acos(cos(radians(CAST(:lat AS double precision))) * cos(radians(l.latitude)) * cos(radians(l.longitude) - radians(CAST(:lng AS double precision))) + sin(radians(CAST(:lat AS double precision))) * sin(radians(l.latitude)))) <= CAST(:radius AS double precision)) " +
            "AND (:typeStr IS NULL OR l.type = :typeStr) " +
            "AND (CAST(:minPrice AS numeric) IS NULL OR l.price >= CAST(:minPrice AS numeric)) " +
            "AND (CAST(:maxPrice AS numeric) IS NULL OR l.price <= CAST(:maxPrice AS numeric)) " +
            "AND (CAST(:minBeds AS integer) IS NULL OR l.bedrooms >= CAST(:minBeds AS integer)) " +
            "AND (CAST(:roomType AS varchar) IS NULL OR LOWER(l.room_type) = CAST(:roomType AS varchar) " +
            "     OR (CAST(:roomType AS varchar) = 'flat' AND LOWER(l.room_type) IN ('flat', 'entire_apartment', 'studio', '1bhk', '2bhk', '3bhk'))) " +
            "AND (CAST(:foodIncluded AS boolean) IS NULL OR l.food_included = CAST(:foodIncluded AS boolean)) " +
            "AND (CAST(:safetyMin AS numeric) IS NULL OR l.safety_score >= CAST(:safetyMin AS numeric)) " +
            "AND (l.publication_status = 'ACTIVE' OR l.publication_status IS NULL) " +
            "ORDER BY " +
            "CASE WHEN CAST(:sortKey AS varchar) = 'lowest-rent' THEN l.price END ASC NULLS LAST, " +
            "CASE WHEN CAST(:sortKey AS varchar) = 'highest-rated' THEN l.safety_score END DESC NULLS LAST, " +
            "CASE WHEN CAST(:sortKey AS varchar) = 'lowest-true-cost' THEN (COALESCE(l.price, 0) + COALESCE(l.electricity_avg, 0) + CASE WHEN l.food_included THEN 0 ELSE COALESCE(l.food_avg, 0) END + CASE WHEN l.internet_included THEN 0 ELSE COALESCE(l.internet_avg, 0) END) END ASC NULLS LAST, " +
            "CASE WHEN CAST(:sortKey AS varchar) = 'closest' THEN (6371 * acos(cos(radians(CAST(:lat AS double precision))) * cos(radians(l.latitude)) * cos(radians(l.longitude) - radians(CAST(:lng AS double precision))) + sin(radians(CAST(:lat AS double precision))) * sin(radians(l.latitude)))) END ASC NULLS LAST, " +
            "l.created_at DESC",
            countQuery = "SELECT count(*) FROM listings l WHERE " +
            "(:lat IS NULL OR :lng IS NULL OR " +
            "(6371 * acos(cos(radians(CAST(:lat AS double precision))) * cos(radians(l.latitude)) * cos(radians(l.longitude) - radians(CAST(:lng AS double precision))) + sin(radians(CAST(:lat AS double precision))) * sin(radians(l.latitude)))) <= CAST(:radius AS double precision)) " +
            "AND (:typeStr IS NULL OR l.type = :typeStr) " +
            "AND (CAST(:minPrice AS numeric) IS NULL OR l.price >= CAST(:minPrice AS numeric)) " +
            "AND (CAST(:maxPrice AS numeric) IS NULL OR l.price <= CAST(:maxPrice AS numeric)) " +
            "AND (CAST(:minBeds AS integer) IS NULL OR l.bedrooms >= CAST(:minBeds AS integer)) " +
            "AND (CAST(:roomType AS varchar) IS NULL OR LOWER(l.room_type) = CAST(:roomType AS varchar) " +
            "     OR (CAST(:roomType AS varchar) = 'flat' AND LOWER(l.room_type) IN ('flat', 'entire_apartment', 'studio', '1bhk', '2bhk', '3bhk'))) " +
            "AND (CAST(:foodIncluded AS boolean) IS NULL OR l.food_included = CAST(:foodIncluded AS boolean)) " +
            "AND (CAST(:safetyMin AS numeric) IS NULL OR l.safety_score >= CAST(:safetyMin AS numeric)) " +
            "AND (l.publication_status = 'ACTIVE' OR l.publication_status IS NULL)",
            nativeQuery = true)
    Page<Listing> searchWithRadius(
            @Param("lat") Double lat,
            @Param("lng") Double lng,
            @Param("radius") Double radius,
            @Param("typeStr") String typeStr,
            @Param("minPrice") Double minPrice,
            @Param("maxPrice") Double maxPrice,
            @Param("minBeds") Integer minBeds,
            @Param("roomType") String roomType,
            @Param("foodIncluded") Boolean foodIncluded,
            @Param("safetyMin") java.math.BigDecimal safetyMin,
            @Param("sortKey") String sortKey,
            Pageable pageable);

    Page<Listing> findByPartnerOrganizationId(Long partnerOrgId, Pageable pageable);

    List<Listing> findByPublicationStatusOrderBySubmittedAtDesc(String publicationStatus);

    Page<Listing> findByPublicationStatusOrderBySubmittedAtDesc(String publicationStatus, Pageable pageable);

    Optional<Listing> findByIdAndPartnerOrganizationId(Long id, Long partnerOrgId);

    long countByPublicationStatus(String publicationStatus);

    long countByPublicationStatusOrPublicationStatusIsNull(String publicationStatus);
}
