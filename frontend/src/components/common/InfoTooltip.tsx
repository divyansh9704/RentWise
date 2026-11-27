import React, { useState, useRef, useEffect } from 'react'
import { Info, HelpCircle } from 'lucide-react'

interface InfoTooltipProps {
  content: string | React.ReactNode
  title?: string
  icon?: 'info' | 'help'
  className?: string
  size?: 'sm' | 'md'
  align?: 'left' | 'center' | 'right'
}

export const InfoTooltip: React.FC<InfoTooltipProps> = ({
  content,
  title,
  icon = 'info',
  className = '',
  size = 'sm',
  align = 'center',
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  // Handle click outside to close on mobile/touch
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('touchstart', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('touchstart', handleClickOutside)
    }
  }, [isOpen])

  const iconSize = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'
  const IconComponent = icon === 'info' ? Info : HelpCircle

  const alignmentClasses =
    align === 'left'
      ? 'left-0'
      : align === 'right'
      ? 'right-0'
      : 'left-1/2 -translate-x-1/2'

  return (
    <div
      ref={containerRef}
      className={`relative inline-flex items-center ${className}`}
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setIsOpen((prev) => !prev)
        }}
        aria-label="Information tooltip"
        className="p-0.5 rounded-full text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 focus:outline-none focus:ring-1 focus:ring-teal-500 transition-colors cursor-pointer inline-flex items-center justify-center"
      >
        <IconComponent className={iconSize} />
      </button>

      {isOpen && (
        <div
          role="tooltip"
          className={`absolute bottom-full mb-2 z-50 w-64 max-w-[85vw] p-3 rounded-xl bg-slate-900/95 dark:bg-slate-850/95 text-slate-100 text-xs font-normal shadow-2xl border border-slate-700/80 backdrop-blur-md animate-in fade-in duration-150 ${alignmentClasses}`}
        >
          {title && (
            <div className="font-bold text-teal-400 text-[11px] mb-1 flex items-center gap-1">
              <Info className="w-3 h-3 shrink-0" />
              <span>{title}</span>
            </div>
          )}
          <div className="leading-relaxed text-[11px] text-slate-200">{content}</div>
          {/* Subtle pointer arrow */}
          <div
            className={`absolute top-full -mt-1 w-2 h-2 bg-slate-900 border-r border-b border-slate-700/80 rotate-45 ${
              align === 'left'
                ? 'left-3'
                : align === 'right'
                ? 'right-3'
                : 'left-1/2 -translate-x-1/2'
            }`}
          />
        </div>
      )}
    </div>
  )
}
