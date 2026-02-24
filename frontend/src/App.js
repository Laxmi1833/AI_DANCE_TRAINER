import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import Home from "./pages/Home";
import Wacking from "./pages/Wacking";
import Practice from "./pages/Practice";
import Navbar from "./components/Navbar";

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/wacking" element={<Wacking />} />
        <Route path="/practice/:step" element={<Practice />} />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-prime text-white font-sans selection:bg-accent-purple selection:text-white">
        <Navbar />
        <div className="pt-20"> {/* Add padding for fixed navbar */}
          <AnimatedRoutes />
        </div>
      </div>
    </Router>
  );
}

export default App;