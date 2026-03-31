import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const PageTransition = ({ children, mode = 'fade' }) => {
    const variants = {
        fade: {
            initial: { opacity: 0 },
            animate: { opacity: 1 },
            exit: { opacity: 0 },
        },
        slideUp: {
            initial: { opacity: 0, y: 20 },
            animate: { opacity: 1, y: 0 },
            exit: { opacity: 0, y: -20 },
        },
        slideRight: {
            initial: { opacity: 0, x: -20 },
            animate: { opacity: 1, x: 0 },
            exit: { opacity: 0, x: 20 },
        },
        scale: {
            initial: { opacity: 0, scale: 0.95 },
            animate: { opacity: 1, scale: 1 },
            exit: { opacity: 0, scale: 1.05 },
        },
    };

    const selectedVariant = variants[mode] || variants.fade;

    return (
        <motion.div
            initial="initial"
            animate="animate"
            exit="exit"
            variants={selectedVariant}
            transition={{
                duration: 0.3,
                ease: [0.4, 0, 0.2, 1], // Custom easing for smooth feel
            }}
        >
            {children}
        </motion.div>
    );
};

export default PageTransition;
