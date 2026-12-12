/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
          950: '#1e1b4b',
        },
        surface: {
          canvas: '#fafafa',
          card: '#ffffff',
          subtle: '#f4f4f5',
          dark: '#09090b',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(9, 9, 11, 0.04)',
        'card-hover': '0 8px 24px -6px rgba(9, 9, 11, 0.08), 0 2px 6px rgba(9, 9, 11, 0.04)',
      },
    },
  },
  plugins: [],
};
