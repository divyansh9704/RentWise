import aiClient from './aiClient'
import { saveEvaluationRun, getEvaluationRuns, EvaluationRun } from './admin'

export interface BenchmarkMetrics {
  ndcg_at_10_topsis: number
  ndcg_at_10_mcda: number
  ndcg_improvement_percent: number
  kendall_tau: number
  spearman_rho: number
  pareto_optimal_total: number
  pareto_top10_topsis: number
  pareto_top10_mcda: number
  latency_topsis_ms: number
  latency_mcda_ms: number
}

export interface CandidateComparison {
  rank: number
  topsis_candidate: string
  topsis_score: number
  is_pareto: boolean
  mcda_candidate: string
  mcda_score: number
}

export interface BenchmarkResponse {
  sample_size: number
  seed: number
  metrics: BenchmarkMetrics
  latex_table: string
  top_5_comparison: CandidateComparison[]
}

export const runBenchmark = async (params: {
  sample_size?: number
  seed?: number
  weights?: Record<string, number>
}): Promise<BenchmarkResponse> => {
  const res = await aiClient.post<BenchmarkResponse>('/ai/evaluation/benchmark', {
    sample_size: params.sample_size || 100,
    seed: params.seed ?? 42,
    weights: params.weights,
  })
  return res.data
}

export { saveEvaluationRun, getEvaluationRuns }
export type { EvaluationRun }
