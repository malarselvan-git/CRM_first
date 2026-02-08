import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Back from "../../assests/handshake.jpg";

const Home = () => {
  const navigate = useNavigate();

  const handleSignIn = () => {
    navigate("/login");
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center text-white px-6"
      style={{
        backgroundImage: `url(${Back})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backdropFilter: "blur(40px)",
        filter:"3",
        height:"100vh",
        overflow:"hidden"
      }}
    >
      {/* Overlay for dark effect */}
      <div className="absolute inset-0 bg-black/40"></div>

      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="relative text-center max-w-3xl z-10"
      >
        <h1 className="text-5xl font-bold mb-4">Welcome to Our CRM</h1>
        <p className="text-lg text-gray-300 mb-8">
          Manage your clients, projects, and teams — all in one place.  
          Streamline your workflow and stay ahead of your goals.
        </p>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleSignIn}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3 rounded-full shadow-lg transition"
        >
          Sign In
        </motion.button>
      </motion.div>
    </div>
  );
};

export default Home;
