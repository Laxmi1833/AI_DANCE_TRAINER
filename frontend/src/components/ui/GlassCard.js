import { motion } from "framer-motion";

const GlassCard = ({ children, className = "", hoverEffect = false, onClick }) => {
    return (
        <motion.div
            onClick={onClick}
            whileHover={hoverEffect ? { scale: 1.05, y: -5 } : {}}
            className={`glass-card p-6 rounded-2xl border border-white/10 text-white transition-all duration-300 ${hoverEffect ? "cursor-pointer hover:shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:border-accent-yellow/50" : ""
                } ${className}`}
        >
            {children}
        </motion.div>
    );
};

export default GlassCard;
