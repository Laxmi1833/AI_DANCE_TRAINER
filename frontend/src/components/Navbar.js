import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";

const Navbar = () => {
    const location = useLocation();
    const links = [
        { name: "Home", path: "/" },
        { name: "Wacking", path: "/wacking" },
        { name: "Locking", path: "/locking", disabled: true },
        { name: "Hip Hop", path: "/hiphop", disabled: true },
    ];

    return (
        <nav className="fixed top-0 left-0 w-full z-50 bg-black/50 backdrop-blur-md border-b border-white/10">
            <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
                <Link to="/" className="text-2xl font-bold tracking-tighter flex items-center gap-2">
                    <span className="text-accent-yellow">AI</span>
                    <span className="text-white">DANCE</span>
                </Link>

                <ul className="flex gap-8">
                    {links.map((link) => (
                        <li key={link.name}>
                            <Link
                                to={link.disabled ? "#" : link.path}
                                className={`relative text-sm font-semibold uppercase tracking-wide transition-colors duration-300 ${location.pathname === link.path
                                        ? "text-accent-yellow"
                                        : link.disabled
                                            ? "text-gray-600 cursor-not-allowed"
                                            : "text-gray-400 hover:text-white"
                                    }`}
                            >
                                {link.name}
                                {location.pathname === link.path && (
                                    <motion.div
                                        layoutId="underline"
                                        className="absolute -bottom-1 left-0 w-full h-[2px] bg-accent-yellow shadow-[0_0_10px_#FFD700]"
                                    />
                                )}
                            </Link>
                        </li>
                    ))}
                </ul>

                <div className="hidden md:block">
                    <button className="text-sm border border-white/20 px-4 py-2 rounded-full hover:bg-white/10 transition">
                        Sign In
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
