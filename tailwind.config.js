/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        chondro: {
          dark: "#0a0a0f",
          card: "#12121c",
          surface: "#1a1a2b",
          border: "#2a2a40",
          red: {
            DEFAULT: "#e6193c",
            hover: "#ff2a4b",
            glow: "rgba(230, 25, 60, 0.4)",
            dark: "#990b22"
          },
          gold: {
            DEFAULT: "#ffb800",
            light: "#ffd666",
            dark: "#c28b00"
          }
        }
      },
      fontFamily: {
        sans: ['Poppins', 'Inter', 'sans-serif'],
      },
      animation: {
        'pulse-fast': 'pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-short': 'bounce 0.5s ease-in-out 2',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'wave': 'wave 1.2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 15px rgba(230, 25, 60, 0.3)' },
          '100%': { boxShadow: '0 0 30px rgba(230, 25, 60, 0.8), 0 0 45px rgba(255, 184, 0, 0.4)' },
        },
        wave: {
          '0%': { height: '20%' },
          '100%': { height: '100%' }
        }
      }
    },
  },
  plugins: [],
}
