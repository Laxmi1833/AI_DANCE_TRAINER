import { motion } from "framer-motion";

const NeonButton = ({ children, onClick, className = "", variant = "primary", disabled = false }) => {
    const baseStyles = "px-6 py-3 rounded-lg font-bold uppercase tracking-wider transition-all duration-300 relative overflow-hidden";

    const variants = {
        primary: "bg-accent-yellow text-black shadow-[0_0_10px_#FFD700] hover:shadow-[0_0_20px_#FFD700] hover:scale-105",
        secondary: "bg-accent-purple text-white shadow-[0_0_10px_#7C3AED] hover:shadow-[0_0_20px_#7C3AED] hover:scale-105",
        outline: "border-2 border-accent-blue text-accent-blue hover:bg-accent-blue hover:text-black shadow-[0_0_5px_#00E5FF] hover:shadow-[0_0_15px_#00E5FF]",
        disabled: "bg-gray-700 text-gray-400 cursor-not-allowed opacity-50",
    };

    return (
        <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={disabled ? null : onClick}
            className={`${baseStyles} ${disabled ? variants.disabled : variants[variant]} ${className}`}
            disabled={disabled}
        >
            <span className="relative z-10">{children}</span>
            {!disabled && (
                <div className="absolute inset-0 bg-white opacity-0 hover:opacity-20 transition-opacity duration-300"></div>
            )}
        </motion.button>
    );
};

export default NeonButton;
