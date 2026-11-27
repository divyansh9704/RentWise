import { motion } from 'framer-motion'
import { TrendingDown, TrendingUp } from 'lucide-react'

interface PriceFairnessBadgeProps {
  fairness: {
    diffAmount: number
    isBelowAverage: boolean
    explanation: string
  }
}

export default function PriceFairnessBadge({ fairness }: PriceFairnessBadgeProps) {
  const isFair = fairness.isBelowAverage
  const isExact = fairness.diffAmount === 0

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${
        isExact
          ? 'bg-blue-50 text-blue-700 border-blue-200'
          : isFair
          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
          : 'bg-amber-50 text-amber-700 border-amber-200'
      }`}
      title={fairness.explanation}
    >
      {isExact ? (
        <span className="w-3.5 h-3.5 flex items-center justify-center font-bold">=</span>
      ) : isFair ? (
        <TrendingDown className="w-3.5 h-3.5" />
      ) : (
        <TrendingUp className="w-3.5 h-3.5" />
      )}
      <span>
        {isExact
          ? 'Fair Price'
          : `₹${fairness.diffAmount} ${isFair ? 'below' : 'above'} avg`}
      </span>
    </motion.div>
  )
}
