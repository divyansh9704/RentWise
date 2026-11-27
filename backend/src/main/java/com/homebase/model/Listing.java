package com.homebase.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

@Entity
@Table(name = "listings")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Listing {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 500)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(length = 500)
    private String address;

    @Column(length = 200)
    private String neighbourhood;

    @Column(precision = 12, scale = 2)
    private BigDecimal price;

    private Integer bedrooms;

    @Column(precision = 3, scale = 1)
    private BigDecimal bathrooms;

    private Integer sqft;

    @Column(nullable = false, length = 10)
    @Enumerated(EnumType.STRING)
    private ListingType type;

    @Column(precision = 10, scale = 7)
    private BigDecimal latitude;

    @Column(precision = 10, scale = 7)
    private BigDecimal longitude;

    @Column(length = 100)
    private String source;

    @Column(name = "external_id", length = 200)
    private String externalId;

    @Column(name = "image_url", length = 1000)
    private String imageUrl;

    @Column(name = "electricity_avg", precision = 10, scale = 2)
    private BigDecimal electricityAvg;

    @Column(name = "food_avg", precision = 10, scale = 2)
    private BigDecimal foodAvg;

    @Column(name = "internet_avg", precision = 10, scale = 2)
    private BigDecimal internetAvg;

    @Column(name = "safety_score", precision = 3, scale = 1)
    private BigDecimal safetyScore;

    @org.hibernate.annotations.JdbcTypeCode(org.hibernate.type.SqlTypes.JSON)
    @Column(columnDefinition = "JSONB")
    private String amenities;

    @Column(name = "room_type", length = 50)
    private String roomType;

    @Column(name = "food_included")
    private Boolean foodIncluded;

    @Column(name = "internet_included")
    private Boolean internetIncluded;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "partner_organization_id")
    private PartnerOrganization partnerOrganization;

    @Column(name = "publication_status", nullable = false, length = 50)
    @Builder.Default
    private String publicationStatus = "ACTIVE";

    @Column(name = "rejection_reason", columnDefinition = "TEXT")
    private String rejectionReason;

    @Column(name = "submitted_at")
    private OffsetDateTime submittedAt;

    @Column(name = "deposit_amount", precision = 12, scale = 2)
    private BigDecimal depositAmount;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private OffsetDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private OffsetDateTime updatedAt;

    public enum ListingType {
        RENTAL, SALE
    }
}
