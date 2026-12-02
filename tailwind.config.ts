import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#FAF8F5',
        linen: '#F4F0EA',
        sand: '#E7E2DA',
        tint: {
          warm: '#F7F4EE',
          sage: '#F3F5F1',
          clay: '#F6F2EC',
          stone: '#F5F3EF',
        },
        avoid: {
          bg: '#FCF4F2',
          border: '#F0DDD8',
          ink: '#8F3F2E',
        },
        stone: { 400: '#A59E95', 500: '#857E75', 600: '#6B655D' },
        ink: { DEFAULT: '#1F1E1C', soft: '#3E3B37', mute: '#706A62' },
        walnut: { DEFAULT: '#6E533E', light: '#9B7F67', deep: '#4F3A2A', wash: '#F2ECE4' },
        moss: '#4D6652',
        rust: '#A64632',
      },
      fontFamily: {
        sans: ['"PingFang SC"', '"Hiragino Sans GB"', '"Noto Sans SC"', '-apple-system', 'BlinkMacSystemFont', '"Microsoft YaHei"', 'system-ui', 'sans-serif'],
      },
      letterSpacing: { label: '0.14em' },
      boxShadow: {
        card: '0 1px 2px rgba(31,30,28,0.03)',
        drawer: '-8px 0 32px rgba(31,30,28,0.08)',
      },
    },
  },
  plugins: [],
} satisfies Config;
