/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        sidebar: {
          DEFAULT: '#0B132B',
          dark: '#080E1E',
          active: '#FF6B00',
          hover: 'rgba(255, 255, 255, 0.06)',
          border: '#1E293B',
          text: '#94A3B8',
        },
        navy: {
          50: '#f0f5ff',
          100: '#e5edff',
          200: '#cddbfe',
          300: '#b0c2fd',
          400: '#8ba0fa',
          500: '#6378f5',
          600: '#3b4deb',
          700: '#1d2fd8',
          800: '#0B1F4D',
          900: '#071533',
        },
        accent: {
          orange: '#FF6B00',
          'orange-hover': '#e66000',
          'orange-light': '#FFF7ED',
        },
        trust: {
          green: '#16A34A',
          'green-light': '#F0FDF4',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        'admin-card': '0 2px 10px 0 rgba(0, 0, 0, 0.03), 0 1px 3px 0 rgba(0, 0, 0, 0.02)',
        'admin-hover': '0 12px 24px -6px rgba(0, 0, 0, 0.08), 0 4px 10px -2px rgba(0, 0, 0, 0.03)',
      }
    },
  },
  plugins: [],
}
