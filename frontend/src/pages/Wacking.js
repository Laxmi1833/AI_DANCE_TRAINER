import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle, Lock, PlayCircle } from "lucide-react"; // Icons
import PageTransition from "../components/ui/PageTransition";
import GlassCard from "../components/ui/GlassCard";
import ProgressBar from "../components/ui/ProgressBar";

function Wacking() {
    const navigate = useNavigate();

    // Mock Data for Steps
    const steps = [
        { id: 1, title: "Arm Extension", description: "Basic linear extension", locked: false, accuracy: 92 },
        { id: 2, title: "Right Arm Pose", description: "Hold the pose firmly", locked: false, accuracy: 88 },
        { id: 3, title: "Locked Pose", description: "Combine snap and lock", locked: false, accuracy: 75 },
        { id: 4, title: "Overhead Swing", description: "Fluid circular motion", locked: true, accuracy: 0 },
        { id: 5, title: "Double Time", description: "Speed and precision", locked: true, accuracy: 0 },
    ];

    const currentStepIndex = steps.findIndex(s => s.locked) === -1 ? steps.length : steps.findIndex(s => s.locked);
    const progress = (currentStepIndex / steps.length) * 100;

    return (
        <PageTransition>
            <div className="min-h-screen py-10 px-6 max-w-4xl mx-auto">
                <div className="mb-12">
                    <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
                        <span className="text-accent-yellow">Wacking</span> Mastery
                    </h1>
                    <p className="text-gray-400 mb-6">Complete each step with >85% accuracy to unlock the next.</p>

                    <div className="flex items-center gap-4">
                        <span className="text-sm font-bold text-accent-yellow">{Math.round(progress)}% Complete</span>
                        <ProgressBar progress={progress} />
                    </div>
                </div>

                <div className="relative border-l-2 border-gray-800 ml-4 pl-8 space-y-8">
                    {steps.map((step, index) => (
                        <motion.div
                            key={step.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="relative"
                        >
                            {/* Timeline Dot */}
                            <div
                                className={`absolute -left-[41px] top-6 w-6 h-6 rounded-full border-4 border-black flex items-center justify-center 
                ${step.locked ? "bg-gray-800" : "bg-accent-yellow shadow-[0_0_10px_#FFD700]"}`}
                            >
                                {!step.locked && step.accuracy >= 85 && (
                                    <div className="w-2 h-2 bg-black rounded-full" />
                                )}
                            </div>

                            <GlassCard
                                hoverEffect={!step.locked}
                                onClick={!step.locked ? () => navigate(`/practice/${step.id}`) : null}
                                className={`flex justify-between items-center p-6 ${step.locked ? "opacity-50 grayscale" : "border-l-4 border-accent-yellow"}`}
                            >
                                <div>
                                    <h3 className="text-xl font-bold flex items-center gap-3">
                                        Step {step.id}: {step.title}
                                        {step.accuracy >= 85 && <CheckCircle className="text-success w-5 h-5" />}
                                    </h3>
                                    <p className="text-gray-400 text-sm">{step.description}</p>
                                </div>

                                <div className="flex items-center gap-4">
                                    {!step.locked && (
                                        <div className={`text-xl font-bold ${step.accuracy >= 85 ? "text-success" : "text-accent-yellow"}`}>
                                            {step.accuracy}%
                                        </div>
                                    )}

                                    <button
                                        disabled={step.locked}
                                        className={`p-3 rounded-full transition-all ${step.locked
                                                ? "bg-gray-800 text-gray-500"
                                                : "bg-accent-yellow text-black hover:scale-110 hover:shadow-[0_0_15px_#FFD700]"
                                            }`}
                                    >
                                        {step.locked ? <Lock size={20} /> : <PlayCircle size={24} />}
                                    </button>
                                </div>
                            </GlassCard>
                        </motion.div>
                    ))}
                </div>
            </div>
        </PageTransition>
    );
}

export default Wacking;
