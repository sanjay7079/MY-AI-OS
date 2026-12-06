/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          bg: "#000000",
          card: "#121212",
          surface: "#1A1A1A",
          border: "#2A2A2A",
          muted: "#888888",
        },
        gold: {
          light: "#F3E5AB",
          DEFAULT: "#D4AF37",
          dark: "#AA7C11",
          glow: "#FFD700",
        }
      },
      fontFamily: {
        sans: ["Outfit", "Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        'gold-glow': '0 0 15px rgba(212, 175, 55, 0.15)',
        'gold-glow-lg': '0 0 25px rgba(212, 175, 55, 0.25)',
      },
      backgroundImage: {
        'radial-gold': 'radial-gradient(circle at top right, rgba(212, 175, 55, 0.08), transparent 45%)',
        'radial-center': 'radial-gradient(circle at center, rgba(18, 18, 18, 0.8) 0%, #000000 100%)',
      }
    },
  },
  plugins: [],
}

