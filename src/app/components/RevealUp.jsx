// components/RevealUp.jsx
"use client";

import { motion } from "framer-motion";

const revealVariants = {
  hidden: { opacity: 0, y: 56 },
  visible: {
    opacity: 1,
    y: 0,
    // transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
    transition: { type: "spring", stiffness: 80, damping: 20, mass: 0.8 },
  },
};

export default function RevealUp({ children, delay = 0, className }) {
  return (
    <motion.div
      className={className}
      variants={revealVariants}
      initial="hidden"
      whileInView="visible"
      // viewport={{ once: true, amount: 0.25 }}
      viewport={{ once: false, amount: 0.2 }}
      transition={{ delay }}
    >
      {children}
    </motion.div>
  );
}
