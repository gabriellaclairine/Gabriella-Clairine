import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion } from 'motion/react'

/** Lets a mouse pick something up and move it. Touch screens keep normal scrolling. A drag never counts as a click. */
export default function Drag({ children, className, rotate = 0 }: { children: ReactNode; className?: string; rotate?: number }) {
  const [fine, setFine] = useState(false)
  const moved = useRef(false)
  useEffect(() => { setFine(window.matchMedia('(hover: hover) and (pointer: fine)').matches) }, [])
  return (
    <motion.div
      className={`drag ${className ?? ''}`} initial={false} animate={{ rotate }}
      drag={fine} dragMomentum dragElastic={0.2} dragTransition={{ power: 0.12, timeConstant: 160 }} whileHover={fine ? { rotate: 0, scale: 1.04 } : undefined} whileDrag={{ scale: 1.08, zIndex: 5 }}
      onPointerDown={() => { moved.current = false }} onDragStart={() => { moved.current = true }}
      onClickCapture={(e) => { if (moved.current) { e.preventDefault(); e.stopPropagation(); moved.current = false } }}
      onDragStartCapture={(e) => e.preventDefault()}
    >{children}</motion.div>
  )
}
