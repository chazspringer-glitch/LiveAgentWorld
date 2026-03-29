import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        pixel: ['"Press Start 2P"', 'cursive'],
      },
      colors: {
        gb: {
          darkest: '#0f380f',
          dark: '#306230',
          light: '#8bac0f',
          lightest: '#9bbc0f',
          white: '#e0f8cf',
        },
      },
      keyframes: {
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        idleBounce: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-4px)' },
        },
        levelUp: {
          '0%': { transform: 'scale(1)', filter: 'brightness(1)' },
          '25%': { transform: 'scale(1.15)', filter: 'brightness(2.5)' },
          '50%': { transform: 'scale(1)', filter: 'brightness(4)' },
          '75%': { transform: 'scale(1.15)', filter: 'brightness(2.5)' },
          '100%': { transform: 'scale(1)', filter: 'brightness(1)' },
        },
        evolveFlash: {
          '0%': { filter: 'brightness(1) invert(0)', transform: 'scale(1)' },
          '33%': { filter: 'brightness(8) invert(1)', transform: 'scale(1.2)' },
          '66%': { filter: 'brightness(1) invert(0)', transform: 'scale(0.9)' },
          '100%': { filter: 'brightness(1) invert(0)', transform: 'scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
        slideInUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        statFill: {
          '0%': { width: '0%' },
          '100%': { width: 'var(--stat-width)' },
        },
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 5px var(--glow-color)' },
          '50%': { boxShadow: '0 0 20px var(--glow-color), 0 0 40px var(--glow-color)' },
        },
      },
      animation: {
        blink: 'blink 1s step-end infinite',
        float: 'float 3s ease-in-out infinite',
        'idle-bounce': 'idleBounce 2s ease-in-out infinite',
        'level-up': 'levelUp 0.8s ease-in-out 3',
        'evolve-flash': 'evolveFlash 1.2s ease-in-out 2',
        shimmer: 'shimmer 2s linear infinite',
        'slide-up': 'slideInUp 0.3s ease-out',
        'fade-in': 'fadeIn 0.5s ease-out',
        'glow-pulse': 'glowPulse 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}

export default config
