/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          dark: "#2A2A2A",
          accent: "#FFA726",
          "accent-hover": "#F57C00",
          "accent-light": "#FFB74D",
          "accent-muted": "#FFCC80",
          "dark-hover": "#3A3A3A",
          "dark-muted": "#1F1F1F",
        },
        light: {
          bg: {
            page: "#F8F8FF",
            card: "#F5F5F5",
            input: "#FAFAFA",
          },
          text: {
            primary: "#1A1A1A",
            secondary: "#666666",
            tertiary: "#999999",
          },
          border: {
            DEFAULT: "#E0E0E0",
            subtle: "#EEEEEE",
            strong: "#CCCCCC",
          },
          shadow: {
            DEFAULT: "rgba(26, 26, 26, 0.08)",
            md: "rgba(26, 26, 26, 0.12)",
            lg: "rgba(26, 26, 26, 0.16)",
          },
          hover: "#EEEEEE",
          highlight: "#FFF3E0",
        },
        dark: {
          bg: {
            page: "#2A2A2A",
            card: "#333333",
            input: "#1F1F1F",
          },
          text: {
            primary: "#FFFFFF",
            secondary: "#B0B0B0",
            tertiary: "#808080",
          },
          border: {
            DEFAULT: "rgba(255, 255, 255, 0.1)",
            subtle: "rgba(255, 255, 255, 0.06)",
            strong: "rgba(255, 255, 255, 0.18)",
          },
          shadow: {
            DEFAULT: "rgba(0, 0, 0, 0.25)",
            md: "rgba(0, 0, 0, 0.35)",
            lg: "rgba(0, 0, 0, 0.45)",
          },
          hover: "#3A3A3A",
          highlight: "#3D2A1A",
        },
        support: {
          navy: "#1A3A5C",
          "navy-light": "#2A5A8C",
          "navy-dark": "#0F2840",
          gold: "#FFD54F",
          "gold-light": "#FFE082",
          "gold-dark": "#FFC107",
        },
        status: {
          success: "#4CAF50",
          "success-light": "#81C784",
          "success-dark": "#388E3C",
          error: "#F44336",
          "error-light": "#E57373",
          "error-dark": "#D32F2F",
          warning: "#FFC107",
          "warning-light": "#FFD54F",
          "warning-dark": "#FFA000",
        },
      },
    },
  },
  plugins: [],
};
