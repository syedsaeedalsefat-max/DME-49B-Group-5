/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        marine: {
          bg: '#0B1220',
          panel: '#111A2E',
          border: '#1E293B',
          brass: '#D97706',
          critical: '#DC2626',
          nominal: '#16A34A',
        },
      },
    },
  },
  plugins: [],
};
