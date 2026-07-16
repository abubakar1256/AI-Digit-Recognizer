/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      boxShadow: {
        glow: '0 0 0 1px rgba(148,163,184,0.12), 0 20px 60px rgba(15,23,42,0.45)',
      },
      backgroundImage: {
        'grid-radial':
          'radial-gradient(circle at 1px 1px, rgba(148,163,184,0.16) 1px, transparent 0)',
      },
      colors: {
        surface: {
          950: '#050816',
          900: '#0B1020',
          800: '#11182F',
        },
      },
    },
  },
  plugins: [],
};

