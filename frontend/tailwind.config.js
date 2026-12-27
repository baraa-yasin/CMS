/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0E1A2B',
        paper: '#F4F7F9',
        muted: '#51606F',
        line: '#D5DEE6',
        horizon: { DEFAULT: '#0B7A75', dark: '#095E5A', soft: '#E3F2F1' },
        dawn: { DEFAULT: '#E8A23A', soft: '#FBF0DA' },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque Variable"', 'system-ui', 'sans-serif'],
        sans: ['"Bricolage Grotesque Variable"', 'system-ui', 'sans-serif'],
        serif: ['"Source Serif 4 Variable"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
