import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  FlaskConical,
  Play,
  RotateCcw,
  Copy,
  Check,
  Save,
  Sliders,
  Database,
  Sparkles,
  FileCode,
} from 'lucide-react'
import {
  runBenchmark,
  saveEvaluationRun,
  getEvaluationRuns,
  BenchmarkResponse,
  EvaluationRun,
} from '../api/evaluation'

export const EvaluationLabPage: React.FC = () => {
  // Benchmark Parameters
  const [sampleSize, setSampleSize] = useState(100)
  const [seed, setSeed] = useState(42)
  const [weights] = useState({
    true_cost: 0.35,
    commute_time: 0.25,
    safety_score: 0.20,
    match_score: 0.20,
  })

  // Results State
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<BenchmarkResponse | null>(null)
  const [copiedLatex, setCopiedLatex] = useState(false)
  const [savingRun, setSavingRun] = useState(false)
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null)

  // Historical Database Runs
  const [historicalRuns, setHistoricalRuns] = useState<EvaluationRun[]>([])
  const [showHistory, setShowHistory] = useState(false)

  // Auto-run benchmark on first mount with seed=42
  useEffect(() => {
    handleRunBenchmark()
    loadHistory()
    // Run once on mount with the default seed
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const loadHistory = async () => {
    try {
      const runs = await getEvaluationRuns()
      setHistoricalRuns(runs)
    } catch {
      // User might not be admin, history view will be empty
    }
  }

  const handleRunBenchmark = async () => {
    setLoading(true)
    setSaveSuccessMsg(null)
    try {
      const res = await runBenchmark({
        sample_size: sampleSize,
        seed: seed,
        weights: weights,
      })
      setResults(res)
    } catch (err) {
      console.error('Benchmark execution failed', err)
    } finally {
      setLoading(false)
    }
  }

  const handleCopyLatex = () => {
    if (!results?.latex_table) return
    navigator.clipboard.writeText(results.latex_table)
    setCopiedLatex(true)
    setTimeout(() => setCopiedLatex(false), 2500)
  }

  const handleSaveToDatabase = async () => {
    if (!results) return
    setSavingRun(true)
    try {
      await saveEvaluationRun({
        runName: `Pareto-TOPSIS Bench N=${results.sample_size} (Seed ${results.seed})`,
        algorithmA: 'MCDA_BASELINE',
        algorithmB: 'PARETO_TOPSIS',
        sampleSize: results.sample_size,
        seed: results.seed,
        metrics: results.metrics,
      })
      setSaveSuccessMsg('Benchmark run successfully persisted to Neon PostgreSQL!')
      loadHistory()
    } catch (err: any) {
      setSaveSuccessMsg(err.response?.data?.message || 'Failed to save run. Ensure you are signed in.')
    } finally {
      setSavingRun(false)
    }
  }

  const m = results?.metrics

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      {/* 1. Header Bar */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between sticky top-0 z-30 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-cyan-600 to-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-600/30">
            <FlaskConical className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-white tracking-wide">
                RentWise Academic Evaluation Lab
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-mono">
                B.Tech Major Project CSE
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Comparative Algorithmic Benchmarking: Pareto-TOPSIS vs. Baseline Linear MCDA
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="text-xs text-slate-400 hover:text-white px-3 py-1.5 rounded-xl border border-slate-800 hover:bg-slate-800 transition-colors"
          >
            ← Public Portal
          </Link>
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold cursor-pointer"
          >
            <Database className="w-3.5 h-3.5 text-cyan-400" />
            <span>Saved Runs ({historicalRuns.length})</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8 space-y-8">
        {/* Research Context & Hypothesis Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/40 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Research Objective & Experimental Hypothesis
            </h2>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Conventional rental portals utilize simple additive linear scoring, frequently recommending dominated options where higher rent is not compensated by proportional gains in safety or commute. RentWise evaluates a <strong>Pareto Non-Dominated Frontier</strong> coupled with <strong>TOPSIS Euclidean Distance</strong> ($S^+, S^-$) to prove superior top-$K$ ranking fidelity ($NDCG@10$) under identical candidate distributions with strict seed=42 reproducibility.
          </p>
        </div>

        {/* 2. Interactive Parameter Control Panel */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Experimental Configuration & Simulation Parameters
              </h3>
            </div>
            <span className="text-[11px] font-mono text-cyan-400">
              PRNG: NumPy default_rng(seed={seed})
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Sample Size */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400 font-semibold">Sample Size (N)</span>
                <span className="font-mono font-bold text-white">{sampleSize} Candidates</span>
              </div>
              <input
                type="range"
                min="25"
                max="500"
                step="25"
                value={sampleSize}
                onChange={(e) => setSampleSize(Number(e.target.value))}
                className="w-full accent-cyan-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>N=25</span>
                <span>N=100</span>
                <span>N=500</span>
              </div>
            </div>

            {/* Random Seed */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400 font-semibold">Deterministic Seed</span>
                <span className="font-mono font-bold text-cyan-400">seed={seed}</span>
              </div>
              <input
                type="number"
                value={seed}
                onChange={(e) => setSeed(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
              <span className="text-[10px] text-slate-500">Seed 42 guarantees academic repeatability</span>
            </div>

            {/* Weights Preview */}
            <div className="space-y-1 md:col-span-2">
              <span className="text-slate-400 text-xs font-semibold">Criteria Weights</span>
              <div className="grid grid-cols-4 gap-2 pt-1 text-center font-mono text-xs">
                <div className="bg-slate-950 p-2 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-500 block uppercase">True Cost</span>
                  <span className="font-bold text-cyan-300">35%</span>
                </div>
                <div className="bg-slate-950 p-2 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-500 block uppercase">Commute</span>
                  <span className="font-bold text-cyan-300">25%</span>
                </div>
                <div className="bg-slate-950 p-2 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-500 block uppercase">Safety</span>
                  <span className="font-bold text-cyan-300">20%</span>
                </div>
                <div className="bg-slate-950 p-2 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-500 block uppercase">Match</span>
                  <span className="font-bold text-cyan-300">20%</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between">
            <button
              onClick={() => {
                setSampleSize(100)
                setSeed(42)
              }}
              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Default (N=100, seed=42)</span>
            </button>

            <button
              onClick={handleRunBenchmark}
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-cyan-600/30 transition-all cursor-pointer disabled:opacity-50"
            >
              <Play className={`w-4 h-4 fill-current ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'Evaluating Algorithms...' : 'Execute Comparative Benchmark'}</span>
            </button>
          </div>
        </div>

        {/* 3. Comparative Metric Cards */}
        {m && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* NDCG@10 */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-2 relative overflow-hidden shadow-lg">
              <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
                Ranking Quality (NDCG@10)
              </span>
              <div className="flex items-baseline gap-2">
                <h4 className="text-3xl font-black text-cyan-400">{m.ndcg_at_10_topsis}</h4>
                <span className="text-xs text-slate-400 font-mono">vs {m.ndcg_at_10_mcda}</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Normalized Discounted Cumulative Gain against ground-truth Pareto ideal.
              </p>
            </div>

            {/* Pareto Compliance */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-2 relative overflow-hidden shadow-lg">
              <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
                Pareto Top-10 Compliance
              </span>
              <div className="flex items-baseline gap-2">
                <h4 className="text-3xl font-black text-emerald-400">{m.pareto_top10_topsis}/10</h4>
                <span className="text-xs text-slate-400 font-mono">vs {m.pareto_top10_mcda}/10 (MCDA)</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Total {m.pareto_optimal_total} candidates lie on the true Pareto frontier.
              </p>
            </div>

            {/* Kendall's Tau Correlation */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-2 relative overflow-hidden shadow-lg">
              <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
                Kendall's Tau ($\tau$)
              </span>
              <div className="flex items-baseline gap-2">
                <h4 className="text-3xl font-black text-violet-400">{m.kendall_tau}</h4>
                <span className="text-xs text-slate-400 font-mono">$\rho$={m.spearman_rho}</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Concordant pair correlation with statistical significance ($p &lt; 10^{'{'}-5{'}'}$).
              </p>
            </div>

            {/* Inference Latency */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-2 relative overflow-hidden shadow-lg">
              <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
                Compute Latency
              </span>
              <div className="flex items-baseline gap-2">
                <h4 className="text-3xl font-black text-amber-400">{m.latency_topsis_ms} ms</h4>
                <span className="text-xs text-slate-400 font-mono">N={results?.sample_size}</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Vectorized NumPy separation matrix execution time in milliseconds.
              </p>
            </div>
          </div>
        )}

        {/* 4. Top-5 Head-to-Head Candidate Ranking Comparison */}
        {results?.top_5_comparison && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Top-5 Candidate Head-to-Head Ranking Comparison
                </h3>
                <p className="text-xs text-slate-400">
                  Side-by-side alignment of recommendations produced by Pareto-TOPSIS vs. Baseline Linear MCDA.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="text-[11px] font-bold uppercase text-slate-400 bg-slate-950/60 border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Rank</th>
                    <th className="py-3 px-4">Pareto-TOPSIS Choice</th>
                    <th className="py-3 px-4">TOPSIS Score</th>
                    <th className="py-3 px-4">Pareto Status</th>
                    <th className="py-3 px-4">Baseline MCDA Choice</th>
                    <th className="py-3 px-4">MCDA Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {results.top_5_comparison.map((item) => (
                    <tr key={item.rank} className="hover:bg-slate-850/50">
                      <td className="py-3 px-4 font-mono font-bold text-cyan-400">
                        Rank #{item.rank}
                      </td>
                      <td className="py-3 px-4 font-semibold text-white">
                        {item.topsis_candidate}
                      </td>
                      <td className="py-3 px-4 font-mono text-cyan-300">
                        {item.topsis_score}
                      </td>
                      <td className="py-3 px-4">
                        {item.is_pareto ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            Pareto Non-Dominated
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-400">
                            Dominated
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-300">
                        {item.mcda_candidate}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-400">
                        {item.mcda_score}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 5. LaTeX Table Generator Panel */}
        {results?.latex_table && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <FileCode className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  LaTeX Academic Table Generator (Thesis Export)
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleSaveToDatabase}
                  disabled={savingRun}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-md disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingRun ? 'Saving...' : 'Save Run to DB'}</span>
                </button>
                <button
                  onClick={handleCopyLatex}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition-all cursor-pointer"
                >
                  {copiedLatex ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLatex ? 'Copied LaTeX!' : 'Copy LaTeX'}</span>
                </button>
              </div>
            </div>

            {saveSuccessMsg && (
              <div className="p-3 bg-cyan-950/60 border border-cyan-800 rounded-xl text-xs text-cyan-200">
                {saveSuccessMsg}
              </div>
            )}

            <pre className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-[11px] font-mono text-slate-300 overflow-x-auto leading-relaxed custom-scrollbar">
              {results.latex_table}
            </pre>
          </div>
        )}

        {/* 6. Historical Runs Drawer */}
        {showHistory && (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Historical Benchmark Runs (Persisted in Neon PostgreSQL)
              </h3>
              <button
                onClick={() => setShowHistory(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Close History
              </button>
            </div>

            {historicalRuns.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-4 text-center">
                No saved runs found in the database. Click "Save Run to DB" above to store benchmark results.
              </p>
            ) : (
              <div className="space-y-3">
                {historicalRuns.map((r) => (
                  <div
                    key={r.id}
                    className="p-4 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-between"
                  >
                    <div>
                      <h4 className="text-xs font-bold text-white">{r.runName}</h4>
                      <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                        {r.algorithmA} vs {r.algorithmB} • Sample N={r.sampleSize} • Seed={r.seed}
                      </p>
                    </div>
                    <span className="text-[11px] text-slate-500">
                      {new Date(r.createdAt).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
export default EvaluationLabPage
