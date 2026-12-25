/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          DEFAULT: '#240A13',
          soft: '#2E0D19',
          elevated: '#381020',
          border: 'rgba(242, 162, 162, 0.18)',
        },
        maroon: {
          deep: '#240A13',
          plum: '#4E162C',
          mauve: '#7D2948',
        },
        rosegold: {
          start: '#F2A2A2',
          end: '#F7C5B8',
        },
        cream: {
          main: '#FFF7F5',
          soft: '#E2C6CC',
        },
        brand: {
          DEFAULT: '#F2A2A2',
          bright: '#F7C5B8',
          deep: '#4E162C',
          soft: '#F7C5B8',
        },
      },
      fontFamily: {
        display: ['Nunito', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        editorial: ['"Cormorant Garamond"', 'Georgia', 'serif'],
      },
      borderRadius: {
        '4xl': '2rem',
      },
      boxShadow: {
        glass: '0 24px 60px -24px rgba(10, 2, 6, 0.8)',
        brand: '0 18px 42px -14px rgba(242, 162, 162, 0.32)',
      },
      animation: {
        'float-slow': 'floatSlow 7s ease-in-out infinite',
        'pulse-soft': 'pulseSoft 3.2s ease-in-out infinite',
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '0.65' },
          '50%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
