"use client"

import { useRef } from "react"
import { motion, useInView, Variants } from "framer-motion"

interface BlurTextProps {
  text: string
  as?: "div" | "h1" | "h2" | "h3" | "p" | "span"
  className?: string
  animateBy?: "words" | "letters"
  direction?: "top" | "bottom"
  delay?: number
  stepDuration?: number
  threshold?: number
}

export function BlurText({
  text,
  as = "div",
  className = "",
  animateBy = "words",
  direction = "top",
  delay = 0.1,
  stepDuration = 0.35,
  threshold = 0.1,
}: BlurTextProps) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, amount: threshold })

  const items = animateBy === "words" ? text.split(" ") : text.split("")
  const yOffset = direction === "top" ? -20 : 20

  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: delay,
      },
    },
  }

  const itemVariants: Variants = {
    hidden: {
      opacity: 0,
      y: yOffset,
      filter: "blur(10px)",
    },
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: {
        duration: stepDuration,
        ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number],
      },
    },
  }

  const children = items.map((item, index) => (
    <motion.span
      key={index}
      variants={itemVariants}
      style={{
        display: "inline-block",
        whiteSpace: item === " " ? "pre" : "normal",
      }}
    >
      {item}
      {animateBy === "words" && index < items.length - 1 ? "\u00A0" : ""}
    </motion.span>
  ))

  const sharedProps = {
    ref,
    className,
    initial: "hidden" as const,
    animate: isInView ? ("visible" as const) : ("hidden" as const),
    variants: containerVariants,
    "aria-label": text,
  }

  if (as === "h1") return <motion.h1 {...sharedProps}>{children}</motion.h1>
  if (as === "h2") return <motion.h2 {...sharedProps}>{children}</motion.h2>
  if (as === "h3") return <motion.h3 {...sharedProps}>{children}</motion.h3>
  if (as === "p") return <motion.p {...sharedProps}>{children}</motion.p>
  if (as === "span") return <motion.span {...sharedProps}>{children}</motion.span>

  return <motion.div {...sharedProps}>{children}</motion.div>
}
