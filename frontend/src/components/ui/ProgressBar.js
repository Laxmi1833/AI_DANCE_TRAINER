import { motion } from "framer-motion";

const ProgressBar = ({ progress, color = "bg-accent-yellow" }) => {
    return (
        <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
            <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className={`h-full ${color} shadow-[0_0_10px_currentColor]`}
            />
        </div>
    );
};

export default ProgressBar;
