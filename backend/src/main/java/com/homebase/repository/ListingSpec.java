package com.homebase.repository;

import com.homebase.model.Listing;
import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public final class ListingSpec {

    private ListingSpec() {}

    public static Specification<Listing> withFilters(
            String neighbourhood,
            Listing.ListingType type,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Integer minBedrooms,
            String roomType,
            Boolean foodIncluded,
            BigDecimal safetyMin) {

        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Only return ACTIVE listings to the public
            predicates.add(cb.or(
                    cb.equal(root.get("publicationStatus"), "ACTIVE"),
                    cb.isNull(root.get("publicationStatus"))
            ));

            if (neighbourhood != null && !neighbourhood.isBlank()) {
                String[] terms = neighbourhood.toLowerCase().split("[,\\s]+");
                List<Predicate> termPredicates = new ArrayList<>();
                for (String term : terms) {
                    if (term.length() > 2) {
                        Predicate matchNeighbourhood = cb.like(cb.lower(root.get("neighbourhood")), "%" + term + "%");
                        Predicate matchAddress = cb.like(cb.lower(root.get("address")), "%" + term + "%");
                        termPredicates.add(cb.or(matchNeighbourhood, matchAddress));
                    }
                }
                if (!termPredicates.isEmpty()) {
                    predicates.add(cb.and(termPredicates.toArray(new Predicate[0])));
                }
            }
            if (type != null) {
                predicates.add(cb.equal(root.get("type"), type));
            }
            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("price"), minPrice));
            }
            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("price"), maxPrice));
            }
            if (minBedrooms != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("bedrooms"), minBedrooms));
            }
            if (roomType != null) {
                if ("flat".equals(roomType)) {
                    predicates.add(cb.lower(root.get("roomType")).in(
                            "flat", "entire_apartment", "studio", "1bhk", "2bhk", "3bhk"));
                } else {
                    predicates.add(cb.equal(cb.lower(root.get("roomType")), roomType));
                }
            }
            if (foodIncluded != null) {
                predicates.add(cb.equal(root.get("foodIncluded"), foodIncluded));
            }
            if (safetyMin != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("safetyScore"), safetyMin));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    /**
     * Orders by an estimated true monthly cost: rent + electricity + food and
     * internet when not bundled. Transport is a constant across listings and is
     * therefore omitted from the ordering expression.
     */
    public static Specification<Listing> orderByEstimatedTrueCost() {
        return (root, query, cb) -> {
            Expression<BigDecimal> price = cb.coalesce(root.<BigDecimal>get("price"), BigDecimal.ZERO);
            Expression<BigDecimal> electricity = cb.coalesce(root.<BigDecimal>get("electricityAvg"), BigDecimal.ZERO);
            Expression<BigDecimal> food = cb.<BigDecimal>selectCase()
                    .when(cb.isTrue(root.<Boolean>get("foodIncluded")), BigDecimal.ZERO)
                    .otherwise(cb.coalesce(root.<BigDecimal>get("foodAvg"), BigDecimal.ZERO));
            Expression<BigDecimal> internet = cb.<BigDecimal>selectCase()
                    .when(cb.isTrue(root.<Boolean>get("internetIncluded")), BigDecimal.ZERO)
                    .otherwise(cb.coalesce(root.<BigDecimal>get("internetAvg"), BigDecimal.ZERO));

            Expression<BigDecimal> total = cb.sum(cb.sum(price, electricity), cb.sum(food, internet));
            query.orderBy(cb.asc(total));
            return cb.conjunction();
        };
    }
}
