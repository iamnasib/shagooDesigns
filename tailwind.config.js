/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,js}"],
  theme: {
    extend: {
      colors: {
        ink: "#122620",      // brand forest green, used as text + primary
        forest: "#1d3a31",
        paper: "#f2f3ef",    // cool green-grey neutral, not cream
        line: "#d9dbd3",
        muted: "#55625c",
        gold: "#b68d40",     // brand gold, decorative only (fails AA as text on paper)
        "gold-ink": "#7f6128" // AA-safe gold for small text
      },
      fontFamily: {
        display: ['"Cabinet Grotesk"', "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ["Satoshi", "ui-sans-serif", "system-ui", "sans-serif"],
        logo: ['"Dancing Script"', "cursive"],
      },
      maxWidth: { site: "1360px" },
    },
  },
  plugins: [],
};
