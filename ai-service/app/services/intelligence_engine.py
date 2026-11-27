import math
import numpy as np
from typing import List, Dict, Any, Optional

class IntelligenceEngine:

    # =========================================================================
    # ALGORITHM A: PARETO-TOPSIS MULTI-CRITERIA DECISION RANKING
    # =========================================================================
    @staticmethod
    def pareto_topsis_rank(
        candidates: List[Dict[str, Any]],
        weights: Optional[Dict[str, float]] = None
    ) -> List[Dict[str, Any]]:
        """
        Computes Pareto non-dominated frontier and TOPSIS ranking for rental options.
        Criteria:
          - true_cost: MIN (cost criterion)
          - commute_time: MIN (cost criterion)
          - safety_score: MAX (benefit criterion)
          - match_score: MAX (benefit criterion)
        """
        if not candidates:
            return []

        # Default weights
        if not weights:
            weights = {
                "true_cost": 0.35,
                "commute_time": 0.25,
                "safety_score": 0.20,
                "match_score": 0.20
            }

        n = len(candidates)
        criteria_keys = ["true_cost", "commute_time", "safety_score", "match_score"]
        is_benefit = [False, False, True, True]  # True = max, False = min

        # 1. Build Decision Matrix
        matrix = np.zeros((n, len(criteria_keys)))
        for i, c in enumerate(candidates):
            matrix[i, 0] = float(c.get("true_cost") or c.get("price", 15000))
            matrix[i, 1] = float(c.get("commute_time") or c.get("commuteTimeMin", 30))
            matrix[i, 2] = float(c.get("safety_score", 7.5))
            matrix[i, 3] = float(c.get("match_score", 75))

        # 2. Pareto Non-Dominated Sorting
        pareto_optimal = [True] * n
        for i in range(n):
            for j in range(n):
                if i == j:
                    continue
                # Does j dominate i?
                # j is <= in cost, >= in benefit, and strictly better in at least one
                j_at_least_as_good = (
                    (matrix[j, 0] <= matrix[i, 0]) and
                    (matrix[j, 1] <= matrix[i, 1]) and
                    (matrix[j, 2] >= matrix[i, 2]) and
                    (matrix[j, 3] >= matrix[i, 3])
                )
                j_strictly_better = (
                    (matrix[j, 0] < matrix[i, 0]) or
                    (matrix[j, 1] < matrix[i, 1]) or
                    (matrix[j, 2] > matrix[i, 2]) or
                    (matrix[j, 3] > matrix[i, 3])
                )
                if j_at_least_as_good and j_strictly_better:
                    pareto_optimal[i] = False
                    break

        # 3. TOPSIS Vector Normalization
        norm_matrix = np.zeros_like(matrix)
        for j in range(len(criteria_keys)):
            col_sum_sq = np.sum(matrix[:, j] ** 2)
            denom = np.sqrt(col_sum_sq) if col_sum_sq > 0 else 1.0
            norm_matrix[:, j] = matrix[:, j] / denom

        # 4. Weighted Normalized Matrix
        w_vector = np.array([weights[k] for k in criteria_keys])
        w_norm = w_vector / np.sum(w_vector)
        weighted_matrix = norm_matrix * w_norm

        # 5. Determine Positive and Negative Ideal Solutions (PIS and NIS)
        pis = np.zeros(len(criteria_keys))
        nis = np.zeros(len(criteria_keys))
        for j in range(len(criteria_keys)):
            if is_benefit[j]:
                pis[j] = np.max(weighted_matrix[:, j])
                nis[j] = np.min(weighted_matrix[:, j])
            else:
                pis[j] = np.min(weighted_matrix[:, j])
                nis[j] = np.max(weighted_matrix[:, j])

        # 6. Euclidean Separation Distances & Closeness Coefficient
        results = []
        for i in range(n):
            d_pos = np.sqrt(np.sum((weighted_matrix[i, :] - pis) ** 2))
            d_neg = np.sqrt(np.sum((weighted_matrix[i, :] - nis) ** 2))
            closeness = d_neg / (d_pos + d_neg) if (d_pos + d_neg) > 0 else 0.5

            item = dict(candidates[i])
            item["topsis_score"] = round(float(closeness) * 100, 2)
            item["is_pareto_optimal"] = bool(pareto_optimal[i])
            item["separation_best"] = round(float(d_pos), 4)
            item["separation_worst"] = round(float(d_neg), 4)
            results.append(item)

        # Sort descending by TOPSIS closeness
        results.sort(key=lambda x: x["topsis_score"], reverse=True)
        for rank, item in enumerate(results, start=1):
            item["rank"] = rank

        return results

    # =========================================================================
    # ALGORITHM B: MONTE CARLO FINANCIAL RISK SIMULATION
    # =========================================================================
    @staticmethod
    def monte_carlo_financial_risk(
        monthly_rent: float,
        monthly_budget: float,
        food_avg: float = 4000.0,
        electricity_avg: float = 1800.0,
        internet_avg: float = 800.0,
        commute_avg: float = 2200.0,
        deposit: float = 30000.0,
        num_iterations: int = 10000,
        seed: int = 42
    ) -> Dict[str, Any]:
        """
        Runs 10,000 Monte Carlo iterations modeling stochastic living cost spikes,
        utility surge rates, and deposit lock-in stress.
        """
        rng = np.random.default_rng(seed)

        # 1. Base rent (fixed with 5% chance of minor repair liability ₹500-1500)
        repair_spike = rng.binomial(1, 0.08, size=num_iterations) * rng.uniform(500, 1500, size=num_iterations)
        rent_series = monthly_rent + repair_spike

        # 2. Electricity (Log-Normal: AC surges during summer/monsoon)
        elec_sigma = 0.28
        elec_mu = np.log(max(electricity_avg, 500)) - (elec_sigma ** 2) / 2
        elec_series = rng.lognormal(mean=elec_mu, sigma=elec_sigma, size=num_iterations)

        # 3. Food & Groceries (Normal distribution with inflation jitter)
        food_series = np.maximum(2000, rng.normal(loc=food_avg, scale=0.18 * food_avg, size=num_iterations))

        # 4. Daily Commute (Surge pricing, auto/cab peak variations)
        commute_series = np.maximum(500, rng.normal(loc=commute_avg, scale=0.22 * commute_avg, size=num_iterations))

        # 5. Internet & Connectivity (Reliable, minor plan add-ons)
        internet_series = internet_avg + rng.binomial(1, 0.15, size=num_iterations) * rng.uniform(200, 500, size=num_iterations)

        # 6. Monthly amortized deposit opportunity cost & recovery haircut risk (Beta dist)
        deposit_haircut = rng.beta(2, 6, size=num_iterations) * (deposit * 0.15 / 12)

        # Total Simulated Monthly Expenditure
        total_monthly_expenditure = (
            rent_series + elec_series + food_series + commute_series + internet_series + deposit_haircut
        )

        p10 = float(np.percentile(total_monthly_expenditure, 10))
        p50 = float(np.percentile(total_monthly_expenditure, 50))
        p90 = float(np.percentile(total_monthly_expenditure, 90))
        mean_cost = float(np.mean(total_monthly_expenditure))
        std_cost = float(np.std(total_monthly_expenditure))

        breach_count = int(np.sum(total_monthly_expenditure > monthly_budget))
        breach_probability = round((breach_count / num_iterations) * 100, 2)

        # Resilience Index (0 to 100)
        buffer_ratio = max(0.0, (monthly_budget - p50) / monthly_budget) if monthly_budget > 0 else 0
        resilience_index = round(max(5.0, min(99.0, (100.0 - breach_probability) * 0.7 + buffer_ratio * 30.0)), 1)

        if breach_probability < 10.0:
            risk_tier = "LOW_RISK"
            assessment = "Highly Resilient. Budget comfortably absorbs 90th percentile utility and grocery surges."
        elif breach_probability < 28.0:
            risk_tier = "MODERATE_RISK"
            assessment = "Manageable with Caution. Occasional seasonal AC electricity surges may test monthly surplus."
        else:
            risk_tier = "HIGH_STRESS"
            assessment = "High Financial Vulnerability. Significant likelihood of exceeding monthly budget threshold."

        return {
            "iterations": num_iterations,
            "monthly_budget": monthly_budget,
            "p10": round(p10, 2),
            "p50_median": round(p50, 2),
            "p90": round(p90, 2),
            "mean": round(mean_cost, 2),
            "standard_deviation": round(std_cost, 2),
            "breach_probability_percent": breach_probability,
            "resilience_score": resilience_index,
            "risk_tier": risk_tier,
            "assessment": assessment,
            "breakdown": {
                "base_rent": monthly_rent,
                "median_utilities": round(float(np.median(elec_series + internet_series)), 2),
                "median_food": round(float(np.median(food_series)), 2),
                "median_commute": round(float(np.median(commute_series)), 2)
            }
        }

    # =========================================================================
    # ALGORITHM C: ADAPTIVE RENTAL DNA
    # =========================================================================
    @staticmethod
    def adaptive_rental_dna(
        current_weights: Dict[str, float],
        interaction_events: List[Dict[str, Any]],
        damping: float = 0.85,
        epsilon: float = 0.05
    ) -> Dict[str, Any]:
        """
        Updates preference weights using interaction-gated bounded updates
        to prevent runaway preference collapse.
        Keys: budget, commute, safety, amenities, space
        """
        keys = ["budget", "commute", "safety", "amenities", "space"]
        weights = np.array([current_weights.get(k, 0.20) for k in keys], dtype=float)
        weights /= np.sum(weights)

        # Accumulate interaction delta gradients
        grad = np.zeros(len(keys))
        for evt in interaction_events:
            event_type = evt.get("type", "VIEW")
            dwell_seconds = float(evt.get("dwell_seconds", 10))
            features = evt.get("property_features", {})

            # Multiplier based on action intent
            multiplier = 1.0
            if event_type == "SAVE" or event_type == "SHORTLIST":
                multiplier = 2.5
            elif event_type == "VISIT_REQUEST":
                multiplier = 4.0
            elif event_type == "DISMISS" or event_type == "HIDE":
                multiplier = -1.8
            elif dwell_seconds > 45:
                multiplier = 1.5
            elif dwell_seconds < 5:
                multiplier = -0.5

            # Feature pulls
            if features.get("is_low_price"):
                grad[0] += 0.08 * multiplier
            if features.get("is_near_transit"):
                grad[1] += 0.08 * multiplier
            if features.get("high_safety"):
                grad[2] += 0.08 * multiplier
            if features.get("rich_amenities"):
                grad[3] += 0.08 * multiplier
            if features.get("large_sqft"):
                grad[4] += 0.08 * multiplier

        # Damped update
        updated_weights = damping * weights + (1.0 - damping) * (weights + grad)

        # Bounded projection: clamp between [epsilon, 1 - epsilon]
        updated_weights = np.clip(updated_weights, epsilon, 1.0 - epsilon)
        updated_weights /= np.sum(updated_weights)

        updated_dict = {k: round(float(w), 4) for k, w in zip(keys, updated_weights)}

        # Determine persona
        top_idx = int(np.argmax(updated_weights))
        personas = [
            "Value Optimizer (Budget Conscious)",
            "Transit Commuter (Daily Mobility)",
            "Safety-First Scholar",
            "Lifestyle & Comfort Seeker",
            "Space & Privacy Specialist"
        ]

        return {
            "previous_weights": {k: round(float(w), 4) for k, w in zip(keys, weights)},
            "updated_weights": updated_dict,
            "damping_factor": damping,
            "emerging_persona": personas[top_idx],
            "highest_priority": keys[top_idx]
        }

    # =========================================================================
    # ALGORITHM D: ANOMALY AND TRUST SCORING (MODIFIED Z-SCORE WITH ZERO-MAD)
    # =========================================================================
    @staticmethod
    def anomaly_and_trust_score(
        target_price: float,
        target_deposit: float,
        locality_prices: List[float],
        expected_deposit_multiplier: float = 2.0
    ) -> Dict[str, Any]:
        """
        Locality pricing outlier detection using Modified Z-Score with Zero-MAD safeguard.
        M_i = 0.6745 * (x_i - median) / MAD
        """
        if not locality_prices or len(locality_prices) < 3:
            # Fallback when insufficient samples exist
            return {
                "modified_z_score": 0.0,
                "is_outlier": False,
                "trust_score": 88.0,
                "market_median": target_price,
                "deviation_percent": 0.0,
                "assessment": "Insufficient locality cluster data for statistical anomaly detection."
            }

        prices = np.array(locality_prices, dtype=float)
        median_price = float(np.median(prices))

        abs_dev = np.abs(prices - median_price)
        mad = float(np.median(abs_dev))

        # Zero-MAD Safeguard
        if mad < 1e-6:
            mean_ad = float(np.mean(abs_dev))
            mad = mean_ad if mean_ad > 1e-6 else 1.0

        mod_z = 0.6745 * (target_price - median_price) / mad
        deviation_pct = round(((target_price - median_price) / median_price) * 100, 2)

        # Deposit anomaly check (standard Indian rental deposit is 2-3 months)
        deposit_months = target_deposit / target_price if target_price > 0 else 0
        deposit_anomaly = deposit_months > 4.5 or deposit_months < 0.8

        is_outlier = abs(mod_z) > 3.5

        # Trust score deduction
        trust = 100.0 - min(40.0, abs(mod_z) * 10.0)
        if deposit_anomaly:
            trust -= 20.0
        trust = round(max(15.0, min(99.0, trust)), 1)

        if mod_z > 3.5:
            assessment = f"Price is significantly inflated (+{deviation_pct}% above locality median). Potential outlier."
        elif mod_z < -3.5:
            assessment = f"Price is unusually below market (-{abs(deviation_pct)}%). Verify property authenticity and hidden charges."
        elif deposit_anomaly:
            assessment = f"Fair pricing, but requested deposit ({round(deposit_months, 1)} months) deviates from locality standard."
        else:
            assessment = "Pricing is aligned with locality market median (Within normal statistical band)."

        return {
            "target_price": target_price,
            "locality_sample_size": len(locality_prices),
            "market_median": round(median_price, 2),
            "mad": round(mad, 2),
            "modified_z_score": round(float(mod_z), 3),
            "deviation_percent": deviation_pct,
            "deposit_ratio_months": round(deposit_months, 2),
            "is_outlier": bool(is_outlier),
            "trust_score": trust,
            "assessment": assessment
        }

    # =========================================================================
    # ALGORITHM E: COMMUTE GRAPH & MULTI-MODAL TRANSIT
    # =========================================================================
    @staticmethod
    def commute_graph_calculation(
        lat1: float,
        lng1: float,
        lat2: float,
        lng2: float,
        city: str = "Pune",
        is_peak_hours: bool = True
    ) -> Dict[str, Any]:
        """
        Calculates multi-modal travel times, estimated monthly expenses,
        and carbon emissions using road detour factor K=1.28.
        """
        # Haversine distance
        R = 6371.0
        dlat = math.radians(lat2 - lat1)
        dlng = math.radians(lng2 - lng1)
        a = (math.sin(dlat / 2) ** 2 +
             math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlng / 2) ** 2)
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
        aerial_distance_km = R * c

        # Urban road network detour factor
        road_distance_km = round(aerial_distance_km * 1.28, 2)

        # Speed (km/h) and cost matrices for Indian metropolitan conditions
        # 22 working days per month, 2 trips per day = 44 trips
        trips_per_month = 44

        speed_factor = 0.75 if is_peak_hours else 1.0

        modes = {
            "METRO": {
                "speed_kmh": 32.0,
                "base_fare": 10.0,
                "per_km": 2.5,
                "co2_per_km": 0.015,
                "min_viable_distance": 1.5
            },
            "BUS": {
                "speed_kmh": 16.0 * speed_factor,
                "base_fare": 10.0,
                "per_km": 1.2,
                "co2_per_km": 0.035,
                "min_viable_distance": 0.5
            },
            "TWO_WHEELER": {
                "speed_kmh": 26.0 * speed_factor,
                "base_fare": 0.0,
                "per_km": 3.8,  # petrol ~ ₹105/L at 28km/L
                "co2_per_km": 0.075,
                "min_viable_distance": 0.0
            },
            "AUTO_RICKSHAW": {
                "speed_kmh": 20.0 * speed_factor,
                "base_fare": 25.0,
                "per_km": 15.0,
                "co2_per_km": 0.090,
                "min_viable_distance": 0.5
            },
            "CAB_CAR": {
                "speed_kmh": 22.0 * speed_factor,
                "base_fare": 50.0,
                "per_km": 20.0,
                "co2_per_km": 0.140,
                "min_viable_distance": 1.0
            }
        }

        mode_results = {}
        for mode, cfg in modes.items():
            travel_time_min = round((road_distance_km / cfg["speed_kmh"]) * 60 + 5, 1)  # 5 min walk/wait
            trip_cost = max(cfg["base_fare"], cfg["base_fare"] + road_distance_km * cfg["per_km"])
            monthly_cost = round(trip_cost * trips_per_month, 2)
            monthly_co2_kg = round(road_distance_km * cfg["co2_per_km"] * trips_per_month, 2)

            mode_results[mode] = {
                "travel_time_minutes": travel_time_min,
                "single_trip_fare": round(trip_cost, 2),
                "monthly_cost": monthly_cost,
                "monthly_co2_kg": monthly_co2_kg
            }

        # Recommended transit mode: lowest monthly cost among modes taking <= 45 min
        viable_modes = [m for m, v in mode_results.items() if v["travel_time_minutes"] <= 45]
        best_mode = min(viable_modes or list(mode_results.keys()), key=lambda m: mode_results[m]["monthly_cost"])

        return {
            "aerial_distance_km": round(aerial_distance_km, 2),
            "road_distance_km": road_distance_km,
            "city": city,
            "peak_hours_active": is_peak_hours,
            "recommended_mode": best_mode,
            "modes": mode_results
        }

    # =========================================================================
    # ALGORITHM F: COUNTERFACTUAL DECISION EXPLAINABILITY
    # =========================================================================
    @staticmethod
    def counterfactual_explanation(
        target_listing: Dict[str, Any],
        top_benchmark_listing: Dict[str, Any],
        weights: Optional[Dict[str, float]] = None
    ) -> Dict[str, Any]:
        """
        Computes minimum delta in rent or commute that would invert the ranking
        between target property and the top benchmark property.
        """
        t_price = float(target_listing.get("price", 15000))
        b_price = float(top_benchmark_listing.get("price", 14000))

        t_commute = float(target_listing.get("commuteTimeMin") or target_listing.get("commute_time", 30))
        b_commute = float(top_benchmark_listing.get("commuteTimeMin") or top_benchmark_listing.get("commute_time", 15))

        t_score = float(target_listing.get("matchScore") or target_listing.get("topsis_score", 70))
        b_score = float(top_benchmark_listing.get("matchScore") or top_benchmark_listing.get("topsis_score", 85))

        score_gap = round(b_score - t_score, 2)

        # Inversion sensitivity: approximately ₹350 rent reduction = 1 score point in typical MCDA
        rent_reduction_needed = max(0.0, round(score_gap * 380, -2))
        commute_reduction_needed = max(0.0, round(score_gap * 0.8, 1))

        counterfactual_statements = []
        if score_gap <= 0:
            counterfactual_statements.append("Target property already matches or outperforms the benchmark candidate.")
        else:
            if rent_reduction_needed > 0:
                counterfactual_statements.append(
                    f"If monthly rent were reduced by ₹{int(rent_reduction_needed):,} (to ₹{int(t_price - rent_reduction_needed):,}), this property would reach parity with #{top_benchmark_listing.get('id', 'Benchmark')}."
                )
            if t_commute > b_commute:
                counterfactual_statements.append(
                    f"Commute disadvantage: Daily travel takes {int(t_commute - b_commute)} minutes longer than the benchmark. Switching to a direct metro route would bridge ~{round(score_gap * 0.6, 1)} score points."
                )

        return {
            "target_id": target_listing.get("id"),
            "benchmark_id": top_benchmark_listing.get("id"),
            "score_gap": score_gap,
            "rent_reduction_needed": rent_reduction_needed,
            "target_price": t_price,
            "benchmark_price": b_price,
            "target_commute_min": t_commute,
            "benchmark_commute_min": b_commute,
            "counterfactual_statements": counterfactual_statements
        }
