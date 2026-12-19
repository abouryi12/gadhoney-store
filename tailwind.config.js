/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{html,vue,jsx,js,tsx,ts}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          burgundy: "#6B1B2A",
          green: "#1F4D2B",
          gold: "#E8A317",
          cream: "#FBF1D9",
          "cream-deep": "#F3E4BE",
          "cream-soft": "#FFFDF7",
        },
        mint: {
          50: "#EEF5F0",
          100: "#DCEADF",
          200: "#BBD6C2",
          600: "#1F4D2B",
          700: "#183D22",
          800: "#13301A",
          900: "#0D2212",
        },
        gold: {
          400: "#F0B63A",
          500: "#E8A317",
          600: "#C9890E",
        },
        forest: {
          50: "#EEF5F0",
          100: "#DCEADF",
          200: "#BBD6C2",
          300: "#8FB899",
          400: "#5D926B",
          500: "#376E46",
          600: "#1F4D2B",
          700: "#183D22",
          800: "#1F4D2B",
          900: "#16381F",
          950: "#112817",
        },
        amber: {
          50: "#FBF1D9",
          100: "#F6E3B6",
          200: "#F1CF84",
          300: "#ECB94B",
          400: "#E8A317",
          500: "#E8A317",
          600: "#C9890E",
          700: "#6B1B2A",
          800: "#581622",
          900: "#45111B",
        },
        linen: {
          DEFAULT: "#FBF1D9",
          soft: "#F5E7C4",
          border: "#E8A317",
        },
        mist: {
          DEFAULT: "#FBF1D9",
          dark: "#F4E5C0",
        },
        honey: {
          DEFAULT: "#FBF1D9",
          soft: "#FFFDF7",
          deep: "#F3E2B8",
        },
      },
      fontFamily: {
        display: ['"IBM Plex Sans Arabic"', '"Inter"', "system-ui", "sans-serif"],
        sans: ['"IBM Plex Sans Arabic"', '"Inter"', "system-ui", "sans-serif"],
      },
      translate: ["active", "group-hover"],
      flex: ["hover", "focus"],
      space: ["hover", "focus"],
      animation: {
        "fade-up": "fadeUp 0.8s ease-out forwards",
        "fade-in": "fadeIn 1s ease-out forwards",
        "slow-zoom": "slowZoom 18s ease-out forwards",
        marquee: "marquee 28s linear infinite",
        "marquee-rtl": "marqueeRtl 28s linear infinite",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slowZoom: {
          "0%": { transform: "scale(1)" },
          "100%": { transform: "scale(1.08)" },
        },
        marquee: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
        marqueeRtl: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(50%)" },
        },
      },
    },
  },
  plugins: [
    require("@tailwindcss/forms"),
    require("@tailwindcss/aspect-ratio"),
  ],
  variants: {
    extend: {
      display: ["responsive", "group-hover", "group-focus"],
    },
  },
};
