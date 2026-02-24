import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import PageTransition from "../components/ui/PageTransition";
import GlassCard from "../components/ui/GlassCard";
import NeonButton from "../components/ui/NeonButton";

function Home() {
    const navigate = useNavigate();

    const danceForms = [
        {
            title: "Wacking",
            description: "Master arm lines, poses & sharp movements.",
            path: "/wacking",
            active: true,
            accent: "border-accent-yellow",
        },
        {
            title: "Locking",
            description: "Funky locks and expressive groove.",
            path: "/locking",
            active: false,
            accent: "border-accent-purple",
        },
        {
            title: "Hip Hop",
            description: "Learn groove, bounce & freestyle basics.",
            path: "/hiphop",
            active: false,
            accent: "border-accent-blue",
        },
    ];

    return (
        <PageTransition>
            <div className="relative min-h-[90vh] flex flex-col items-center justify-center p-6 overflow-hidden">
                {/* Animated Background */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-accent-purple/20 via-black to-black z-[-1]" />

                {/* Hero Section */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="text-center mb-16 max-w-3xl"
                >
                    <h1 className="text-6xl md:text-8xl font-extrabold tracking-tighter mb-6 bg-clip-text text-transparent bg-gradient-to-r from-accent-yellow via-white to-accent-blue">
                        AI DANCE TRAINER
                    </h1>
                    <p className="text-xl md:text-2xl text-gray-400 max-w-2xl mx-auto">
                        Master dance with <span className="text-accent-yellow font-semibold">AI Precision</span>.
                        Real-time pose correction & step-by-step mastery.
                    </p>

                    <div className="mt-8">
                        <NeonButton onClick={() => navigate("/wacking")}>
                            Start Training
                        </NeonButton>
                    </div>
                </motion.div>

                {/* Dance Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-6xl">
                    {danceForms.map((form, index) => (
                        <motion.div
                            key={form.title}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 + index * 0.1 }}
                        >
                            <GlassCard
                                hoverEffect={form.active}
                                onClick={form.active ? () => navigate(form.path) : null}
                                className={`h-full flex flex-col items-center justify-center text-center p-8 border-t-4 ${form.active ? form.accent : "border-gray-700"} ${!form.active && "opacity-50 grayscale"}`}
                            >
                                <h2 className="text-3xl font-bold mb-4">{form.title}</h2>
                                <p className="text-gray-400 mb-8">{form.description}</p>
                                <NeonButton
                                    variant={form.active ? "outline" : "disabled"}
                                    disabled={!form.active}
                                    onClick={form.active ? () => navigate(form.path) : null}
                                >
                                    {form.active ? "Start" : "Coming Soon"}
                                </NeonButton>
                            </GlassCard>
                        </motion.div>
                    ))}
                </div>
            </div>
        </PageTransition>
    );
}

export default Home;
