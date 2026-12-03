/** @type {import('tailwindcss').Config} */
const slimSerifBody = [
  'Newsreader',
  '"Times New Roman"',
  'Times',
  'Georgia',
  'serif',
];

const slimSerifDisplay = [
  '"Cormorant Garamond"',
  'Newsreader',
  '"Times New Roman"',
  'Times',
  'serif',
];

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: slimSerifBody,
        serif: slimSerifBody,
        display: slimSerifDisplay,
        mono: slimSerifBody,
      },
      colors: {
        ink: {
          950: '#020612',
          900: '#040a18',
          800: '#081228',
          700: '#0d1d3d',
          600: '#132a57',
        },
        navy: {
          500: '#0a2a66',
          400: '#0f3d8f',
          300: '#1d5fd1',
        },
        accent: {
          DEFAULT: '#60a5fa',
          soft: '#bae6fd',
        },
      },
      borderRadius: {
        glass: '28px',
      },
      boxShadow: {
        glass: '0 26px 65px -20px rgba(0, 0, 0, 0.95), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
      },
      keyframes: {
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(14px) scale(0.985)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'color-slide': {
          '0%': { backgroundPosition: '0% 20%' },
          '50%': { backgroundPosition: '100% 80%' },
          '100%': { backgroundPosition: '0% 20%' },
        },
        'shadow-drift': {
          '0%, 100%': { transform: 'translate3d(-4%, -2%, 0) scale(1)', opacity: '0.75' },
          '50%': { transform: 'translate3d(6%, 5%, 0) scale(1.12)', opacity: '0.95' },
        },
        'shadow-drift-reverse': {
          '0%, 100%': { transform: 'translate3d(5%, 3%, 0) scale(1.06)', opacity: '0.8' },
          '50%': { transform: 'translate3d(-6%, -4%, 0) scale(0.94)', opacity: '0.55' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        'orb-drift': {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) scale(1)' },
          '33%': { transform: 'translate3d(34px, -24px, 0) scale(1.08)' },
          '66%': { transform: 'translate3d(-22px, 20px, 0) scale(0.95)' },
        },
        'orb-drift-reverse': {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) scale(1)' },
          '33%': { transform: 'translate3d(-30px, 22px, 0) scale(1.07)' },
          '66%': { transform: 'translate3d(24px, -18px, 0) scale(0.94)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '0.35', transform: 'scale(0.96)' },
          '50%': { opacity: '0.95', transform: 'scale(1.05)' },
        },
        'spin-ultra-slow': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        'rain-fall': {
          '0%': { transform: 'translate3d(4vw, -14vh, 0)', opacity: '0' },
          '10%': { opacity: '0.85' },
          '90%': { opacity: '0.8' },
          '100%': { transform: 'translate3d(-7vw, 112vh, 0)', opacity: '0' },
        },
        'rain-ripple': {
          '0%': { transform: 'scale(0.3)', opacity: '0.55' },
          '100%': { transform: 'scale(2.2)', opacity: '0' },
        },
        'snow-fall': {
          '0%': { transform: 'translate3d(0, -10vh, 0) rotate(0deg)', opacity: '0' },
          '12%': { opacity: '0.9' },
          '50%': { transform: 'translate3d(26px, 50vh, 0) rotate(180deg)' },
          '88%': { opacity: '0.85' },
          '100%': { transform: 'translate3d(-20px, 112vh, 0) rotate(360deg)', opacity: '0' },
        },
        'summer-rise': {
          '0%': { transform: 'translate3d(0, 12vh, 0) scale(0.7)', opacity: '0' },
          '20%': { opacity: '0.8' },
          '65%': { transform: 'translate3d(14px, -45vh, 0) scale(1.1)', opacity: '0.55' },
          '100%': { transform: 'translate3d(-10px, -95vh, 0) scale(0.6)', opacity: '0' },
        },
        'summer-shimmer': {
          '0%, 100%': { opacity: '0.45', transform: 'scale(1) translateY(0px)' },
          '50%': { opacity: '0.85', transform: 'scale(1.06) translateY(-8px)' },
        },
        'cloud-drift': {
          '0%, 100%': { transform: 'translate3d(-4%, 0, 0)' },
          '50%': { transform: 'translate3d(5%, 0, 0)' },
        },
        'lightning-flash': {
          '0%, 91%, 100%': { opacity: '0' },
          '92%': { opacity: '0.18' },
          '93.5%': { opacity: '0.02' },
          '95%': { opacity: '0.24' },
          '97%': { opacity: '0' },
        },
        'shimmer-sweep': {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        'fade-in-up': 'fade-in-up 0.55s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fade-in 0.4s ease-out both',
        'color-slide': 'color-slide 16s ease-in-out infinite',
        'shadow-drift': 'shadow-drift 14s ease-in-out infinite',
        'shadow-drift-reverse': 'shadow-drift-reverse 18s ease-in-out infinite',
        'float-slow': 'float-slow 5s ease-in-out infinite',
        'orb-drift': 'orb-drift 18s ease-in-out infinite',
        'orb-drift-reverse': 'orb-drift-reverse 22s ease-in-out infinite',
        'pulse-soft': 'pulse-soft 4s ease-in-out infinite',
        'spin-ultra-slow': 'spin-ultra-slow 28s linear infinite',
        'rain-fall': 'rain-fall 1.15s linear infinite',
        'rain-ripple': 'rain-ripple 1.8s ease-out infinite',
        'snow-fall': 'snow-fall 8.5s linear infinite',
        'summer-rise': 'summer-rise 9s ease-in-out infinite',
        'summer-shimmer': 'summer-shimmer 6s ease-in-out infinite',
        'cloud-drift': 'cloud-drift 14s ease-in-out infinite',
        'lightning-flash': 'lightning-flash 8s ease-in-out infinite',
        'shimmer-sweep': 'shimmer-sweep 1.8s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
