/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        purple: Object.fromEntries([50,100,200,300,400,500,600,700,800,900,950].map(shade => [shade, `rgb(var(--accent-${shade}) / <alpha-value>)`])),
        surface: 'rgb(var(--surface) / <alpha-value>)',
        slate: Object.fromEntries([50,100,200,300,400,500,600,700,800,900,950].map(shade => [shade, `rgb(var(--slate-${shade}) / <alpha-value>)`])),
        nova: {
          50: '#faf5ff',
          100: '#f3e8ff',
          200: '#e9d5ff',
          300: '#d8b4fe',
          400: '#c084fc',
          500: '#a855f7',
          600: '#9333ea',
          700: '#7e22ce',
          800: '#6b21a8',
          900: '#581c87',
          brand: '#7c1c87',
        },
        finto: {
          50: '#faf5ff',
          100: '#f3e8ff',
          200: '#e9d5ff',
          300: '#d8b4fe',
          400: '#c084fc',
          500: '#a855f7',
          600: '#9333ea',
          700: '#7e22ce',
          800: '#6b21a8',
          900: '#581c87',
          brand: '#7c1c87',
        }
      },
      fontFamily: {
        sans: ['var(--font-vazir)', 'Vazirmatn', 'Tahoma', 'sans-serif'],
        mono: ['var(--font-vazir)', 'Vazirmatn', 'Tahoma', 'monospace'],
      },
    },
  },
  plugins: [],
}
