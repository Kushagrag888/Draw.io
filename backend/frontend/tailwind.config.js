/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Nunito', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: { 500: '#6366f1', 600: '#4f46e5', 700: '#4338ca' },
        accent: { 400: '#fbbf24', 500: '#f59e0b' },
      },
    },
  },
  plugins: [],
};
