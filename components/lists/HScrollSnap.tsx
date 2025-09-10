"use client"

import { ReactNode, useRef, useState, useEffect } from "react"
import { motion } from "framer-motion"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface HScrollSnapProps {
  children: ReactNode
  className?: string
  snap?: "center" | "start"
  showGradients?: boolean
  showArrows?: boolean
  gap?: number
}

export function HScrollSnap({
  children,
  className = "",
  snap = "center",
  showGradients = true,
  showArrows = false,
  gap = 16
}: HScrollSnapProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [showLeftGradient, setShowLeftGradient] = useState(false)
  const [showRightGradient, setShowRightGradient] = useState(true)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(true)

  const checkScrollPosition = () => {
    if (!scrollRef.current) return

    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current
    setShowLeftGradient(scrollLeft > 0)
    setShowRightGradient(scrollLeft < scrollWidth - clientWidth - 1)
    setCanScrollLeft(scrollLeft > 0)
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1)
  }

  useEffect(() => {
    const scrollElement = scrollRef.current
    if (scrollElement) {
      scrollElement.addEventListener('scroll', checkScrollPosition)
      checkScrollPosition()
      
      return () => {
        scrollElement.removeEventListener('scroll', checkScrollPosition)
      }
    }
  }, [])

  const scrollTo = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return

    const scrollAmount = scrollRef.current.clientWidth * 0.8
    const newScrollLeft = scrollRef.current.scrollLeft + (direction === 'left' ? -scrollAmount : scrollAmount)
    
    scrollRef.current.scrollTo({
      left: newScrollLeft,
      behavior: 'smooth'
    })
  }

  return (
    <div className={`relative ${className}`}>
      {/* Left Arrow */}
      {showArrows && canScrollLeft && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => scrollTo('left')}
          className="absolute left-2 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white rounded-full p-2 shadow-lg border"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <ChevronLeft size={16} className="text-gray-700" />
        </motion.button>
      )}

      {/* Right Arrow */}
      {showArrows && canScrollRight && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => scrollTo('right')}
          className="absolute right-2 top-1/2 -translate-y-1/2 z-10 bg-white/90 hover:bg-white rounded-full p-2 shadow-lg border"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <ChevronRight size={16} className="text-gray-700" />
        </motion.button>
      )}

      {/* Scroll Container */}
      <div
        ref={scrollRef}
        className={`flex overflow-x-auto scrollbar-hide ${
          snap === 'center' ? 'snap-x snap-center' : 'snap-x snap-start'
        }`}
        style={{ gap: `${gap}px` }}
      >
        {children}
      </div>

      {/* Left Gradient */}
      {showGradients && showLeftGradient && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-white to-transparent pointer-events-none"
        />
      )}

      {/* Right Gradient */}
      {showGradients && showRightGradient && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-white to-transparent pointer-events-none"
        />
      )}
    </div>
  )
}

// Scroll indicator dots component
interface ScrollDotsProps {
  totalItems: number
  currentIndex: number
  onDotClick: (index: number) => void
  className?: string
}

export function ScrollDots({ totalItems, currentIndex, onDotClick, className = "" }: ScrollDotsProps) {
  return (
    <div className={`flex justify-center gap-2 mt-4 ${className}`}>
      {Array.from({ length: totalItems }).map((_, index) => (
        <motion.button
          key={index}
          onClick={() => onDotClick(index)}
          className={`w-2 h-2 rounded-full transition-colors ${
            index === currentIndex ? 'bg-purple-600' : 'bg-gray-300'
          }`}
          whileHover={{ scale: 1.2 }}
          whileTap={{ scale: 0.8 }}
        />
      ))}
    </div>
  )
}
