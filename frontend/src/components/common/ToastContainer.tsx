import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useToastStore } from '../../store/toastStore'
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'

export default function ToastContainer() {
  const { toasts, remove } = useToastStore()

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="fixed bottom-6 right-6 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none"
    >
      <AnimatePresence>
        {toasts.map((t) => {
          const isSuccess = t.type === 'success'
          const isError = t.type === 'error'

          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.95 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className={`pointer-events-auto p-3.5 px-4 rounded-2xl shadow-xl border flex items-center justify-between gap-3 backdrop-blur-xl ${
                isSuccess
                  ? 'bg-slate-900/95 dark:bg-slate-900/95 text-white border-teal-500/40 shadow-teal-500/10'
                  : isError
                  ? 'bg-slate-900/95 dark:bg-slate-900/95 text-white border-rose-500/40 shadow-rose-500/10'
                  : 'bg-slate-900/95 dark:bg-slate-900/95 text-white border-slate-700/60'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {isSuccess && <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />}
                {isError && <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />}
                {!isSuccess && !isError && <Info className="w-4 h-4 text-teal-400 shrink-0" />}
                <span className="text-xs font-semibold leading-snug break-words">
                  {t.message}
                </span>
              </div>

              <button
                type="button"
                onClick={() => remove(t.id)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
