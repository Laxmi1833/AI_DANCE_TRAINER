import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Camera, Activity, AlertCircle } from "lucide-react";
import PageTransition from "../components/ui/PageTransition";
import GlassCard from "../components/ui/GlassCard";
import NeonButton from "../components/ui/NeonButton";

function Practice() {
    const { step } = useParams();
    const navigate = useNavigate();
    const videoRef = useRef(null);
    const canvasRef = useRef(null);

    const [accuracy, setAccuracy] = useState(0);
    const [feedback, setFeedback] = useState([]);
    const [isCapturing, setIsCapturing] = useState(true);

    // Colors based on accuracy
    const getStatusColor = (acc) => {
        if (acc >= 75) return "#00FF88"; // Green
        if (acc >= 50) return "#FFD700"; // Yellow
        return "#FF4D4D"; // Red
    };

    const statusColor = getStatusColor(accuracy);

    // Start Camera
    useEffect(() => {
        navigator.mediaDevices.getUserMedia({ video: true })
            .then((stream) => {
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
            })
            .catch(err => console.error("Camera Error:", err));
    }, []);

    // Reset sequence on start
    useEffect(() => {
        fetch(`http://127.0.0.1:8000/start`, { method: "POST" })
            .then(res => res.json())
            .then(data => console.log(data.message))
            .catch(err => console.error("Start Error:", err));
    }, [step]);

    // Capture Loop
    useEffect(() => {
        if (!isCapturing) return;

        const interval = setInterval(() => {
            captureFrame();
        }, 1000);

        return () => clearInterval(interval);
    }, [step, isCapturing]);

    const captureFrame = async () => {
        if (!videoRef.current || !canvasRef.current) return;

        const video = videoRef.current;
        const canvas = canvasRef.current;
        const context = canvas.getContext("2d");

        if (video.videoWidth === 0 || video.videoHeight === 0) return;

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0);

        canvas.toBlob(async (blob) => {
            const formData = new FormData();
            formData.append("file", blob);

            try {
                const response = await fetch(`http://127.0.0.1:8000/analyze/${step}`, {
                    method: "POST",
                    body: formData,
                });

                if (response.ok) {
                    const data = await response.json();
                    setAccuracy(data.accuracy);
                    setFeedback(data.feedback);
                }
            } catch (error) {
                console.error("Analysis Error:", error);
            }
        }, "image/jpeg");
    };

    return (
        <PageTransition>
            <div className="h-[calc(100vh-80px)] overflow-hidden flex flex-col md:flex-row p-6 gap-6">

                {/* Left: Camera Feed */}
                <div className="flex-1 relative bg-black/50 rounded-3xl border border-white/10 overflow-hidden shadow-2xl flex items-center justify-center">
                    <video
                        ref={videoRef}
                        autoPlay
                        className="w-full h-full object-cover transform scale-x-[-1]" // Mirror effect
                    />
                    <canvas ref={canvasRef} className="hidden" />

                    {/* Overlay UI */}
                    <div className="absolute top-6 left-6 bg-black/60 backdrop-blur-md px-4 py-2 rounded-full flex items-center gap-2 border border-white/10">
                        <Camera size={18} className="text-accent-blue" />
                        <span className="text-sm font-semibold">Live Feed</span>
                    </div>

                    <div className="absolute bottom-6 left-6">
                        <NeonButton variant="outline" onClick={() => navigate("/wacking")} className="text-xs py-2 px-4">
                            <ArrowLeft size={16} className="inline mr-2" /> End Session
                        </NeonButton>
                    </div>
                </div>

                {/* Right: Accuracy & Feedback */}
                <div className="w-full md:w-[400px] flex flex-col gap-6">

                    {/* Accuracy Meter */}
                    <GlassCard className="flex flex-col items-center justify-center py-10 relative overflow-hidden">
                        <div className="relative w-48 h-48 flex items-center justify-center">
                            {/* Background Circle */}
                            <svg className="absolute w-full h-full transform -rotate-90">
                                <circle
                                    className="text-gray-800"
                                    strokeWidth="12"
                                    stroke="currentColor"
                                    fill="transparent"
                                    r="80"
                                    cx="96"
                                    cy="96"
                                />
                                {/* Progress Circle */}
                                <motion.circle
                                    stroke={statusColor}
                                    strokeWidth="12"
                                    strokeDasharray={502} // 2 * PI * 80
                                    strokeDashoffset={502 - (502 * accuracy) / 100}
                                    strokeLinecap="round"
                                    fill="transparent"
                                    r="80"
                                    cx="96"
                                    cy="96"
                                    animate={{ strokeDashoffset: 502 - (502 * accuracy) / 100, stroke: statusColor }}
                                    transition={{ duration: 1, ease: "easeOut" }}
                                />
                            </svg>

                            <div className="absolute flex flex-col items-center">
                                <span className="text-5xl font-bold tracking-tighter" style={{ color: statusColor }}>
                                    {Math.round(accuracy)}%
                                </span>
                                <span className="text-gray-400 text-sm uppercase tracking-widest mt-1">Accuracy</span>
                            </div>
                        </div>

                        {/* Pulse Glow Background */}
                        <div
                            className="absolute inset-0 z-[-1] opacity-20 blur-3xl transition-colors duration-500"
                            style={{ backgroundColor: statusColor }}
                        />
                    </GlassCard>

                    {/* Real-time Feedback */}
                    <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                        <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
                            <Activity className="text-accent-blue" /> AI Feedback
                        </h3>

                        <AnimatePresence>
                            {feedback.length > 0 ? (
                                feedback.map((msg, index) => (
                                    <motion.div
                                        key={`${index}-${msg}`}
                                        initial={{ opacity: 0, x: 50 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                        transition={{ type: "spring", stiffness: 200, damping: 20 }}
                                    >
                                        <GlassCard className="p-4 border-l-4 border-accent-blue relative overflow-hidden group">
                                            <div className="absolute inset-0 bg-accent-blue/10 translate-x-full group-hover:translate-x-0 transition-transform duration-300" />
                                            <p className="flex items-start gap-3 relative z-10 text-sm">
                                                <AlertCircle size={18} className="text-accent-blue shrink-0 mt-0.5" />
                                                {msg}
                                            </p>
                                        </GlassCard>
                                    </motion.div>
                                ))
                            ) : (
                                <div className="text-center text-gray-500 py-10 italic">
                                    Waiting for analysis...
                                </div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

            </div>
        </PageTransition>
    );
}

export default Practice;
