package com.homebase.dto;

import java.time.Instant;
import java.util.Map;

public record EvaluationRunDto(
        Long id,
        String runName,
        String algorithmA,
        String algorithmB,
        Integer sampleSize,
        Integer seed,
        String metricsJson,
        Long createdBy,
        Instant createdAt
) {}
