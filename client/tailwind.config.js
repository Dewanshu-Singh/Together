/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'DM Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        midnight: '#07060e',
        obsidian: '#0e0b1a',
        plum: '#161029',
      },
      boxShadow: {
        glow: '0 0 40px -10px rgba(168, 85, 247, 0.35)',
        'glow-pink': '0 0 40px -10px rgba(236, 72, 153, 0.35)',
      },
    },
  },
  plugins: [],
};
