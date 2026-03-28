/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'government-blue': '#1e3a8a',
        'light-gray': '#f3f4f6',
        'border-gray': '#d1d5db',
      },
      fontFamily: {
        'government': ['Segoe UI', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        'government': '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
      }
    },
  },
  plugins: [],
}
