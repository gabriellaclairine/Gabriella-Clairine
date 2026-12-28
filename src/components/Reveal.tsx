import { motion } from 'motion/react'
import type { ReactNode } from 'react'

/** Moves content into place on scroll. Never hides it, so everything is readable without JS. */
export default function Reveal({ children, className, delay = 0, tilt = 0 }: { children: ReactNode; className?: string; delay?: number; tilt?: number }) {
  return (
    <motion.div className={className} initial={{ y: tilt ? 70 : 26, rotate: tilt }} whileInView={{ y: 0, rotate: 0 }} viewport={{ once: true, margin: '0px 0px -8% 0px' }} transition={{ type: 'spring', stiffness: 90, damping: 17, delay }}>
      {children}
    </motion.div>
  )
}
