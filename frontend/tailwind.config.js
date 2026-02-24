module.exports = {
  content: ["./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        prime: "#0F0F0F",
        accent: {
          yellow: "#FFD700",
          purple: "#7C3AED",
          blue: "#00E5FF",
        },
        success: "#00FF88",
        danger: "#FF4D4D",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },
      animation: {
        "spin-slow": "spin 3s linear infinite",
        "pulse-glow": "pulse-glow 2s infinite",
      },
      keyframes: {
        "pulse-glow": {
          "0%, 100%": { boxShadow: "0 0 10px #FFD700" },
          "50%": { boxShadow: "0 0 20px #FFD700" },
        }
      }
    },
  },
  plugins: [],
}
