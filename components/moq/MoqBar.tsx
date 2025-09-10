"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Heart } from "lucide-react"

interface MoqBarProps {
  progress: number // 0 to 1
  timeLeftMs: number
  upvoted: boolean
  onUpvote: () => void
  onUnvote: () => void
  onOpenDetails: () => void
  className?: string
}

export function MoqBar({
  progress,
  timeLeftMs,
  upvoted,
  onUpvote,
  onUnvote,
  onOpenDetails,
  className = ""
}: MoqBarProps) {
  const [isPressed, setIsPressed] = useState(false)

  const formatTimeLeft = (ms: number) => {
    const days = Math.floor(ms / (24 * 60 * 60 * 1000))
    const hours = Math.floor((ms % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000))
    
    if (days > 0) return `${days}d ${hours}h`
    if (hours > 0) return `${hours}h`
    return '< 1h'
  }

  const getProgressColor = (progress: number) => {
    if (progress >= 0.8) return 'from-green-500 to-green-400'
    if (progress >= 0.6) return 'from-purple-500 to-purple-400'
    if (progress >= 0.4) return 'from-yellow-500 to-yellow-400'
    return 'from-red-500 to-red-400'
  }

  const handlePress = () => {
    setIsPressed(true)
    // Long press detection
    const timer = setTimeout(() => {
      if (isPressed) {
        // Show quick actions
        onOpenDetails()
      }
    }, 500)

    return () => clearTimeout(timer)
  }

  const handleRelease = () => {
    setIsPressed(false)
  }

  const handleUpvote = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (upvoted) {
      onUnvote()
    } else {
      onUpvote()
    }
  }

  return (
    <div className={`relative ${className}`}>
      {/* Progress Bar */}
      <motion.div
        className="relative w-full bg-gray-200 rounded-full h-2 cursor-pointer"
        onClick={onOpenDetails}
        onMouseDown={handlePress}
        onMouseUp={handleRelease}
        onTouchStart={handlePress}
        onTouchEnd={handleRelease}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <motion.div
          className={`h-2 rounded-full bg-gradient-to-r ${getProgressColor(progress)}`}
          initial={{ width: 0 }}
          animate={{ width: `${progress * 100}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
        
        {/* Progress Label */}
        <div className="absolute -top-6 left-0 text-xs font-medium text-gray-700">
          {Math.round(progress * 100)}%
        </div>
      </motion.div>

      {/* Time Left and Upvote */}
      <div className="flex justify-between items-center mt-2">
        <div className="flex items-center gap-1 text-xs text-gray-500">
          <span>{formatTimeLeft(timeLeftMs)} left</span>
        </div>
        
        <motion.button
          onClick={handleUpvote}
          className="flex items-center gap-1 p-1 rounded-full hover:bg-gray-100 transition-colors"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <Heart 
            size={14} 
            className={upvoted ? "text-red-500 fill-current" : "text-gray-400"} 
          />
        </motion.button>
      </div>

      {/* Long Press Indicator */}
      {isPressed && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded"
        >
          Tap for details
        </motion.div>
      )}
    </div>
  )
}
