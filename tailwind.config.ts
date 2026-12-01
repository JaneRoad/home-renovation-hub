import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#FAF9F6',
        linen: '#F2EFE9',
        sand: '#E6E1D8',
        stone: { 400: '#A8A29A', 500: '#87817A', 600: '#6B665F' },
        ink: { DEFAULT: '#1C1B19', soft: '#3A3835', mute: '#6E6A64' },
        walnut: { DEFAULT: '#7A5C43', light: '#A3846A', deep: '#5C4331', wash: '#F1EAE2' },
        moss: '#5E6B57',
        rust: '#9A5B3F',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"PingFang SC"', '"Hiragino Sans GB"', '"Microsoft YaHei"', '"Noto Sans SC"', 'system-ui', 'sans-serif'],
        serif: ['"Songti SC"', '"Noto Serif SC"', '"Source Han Serif SC"', 'STSong', 'Georgia', 'serif'],
      },
      letterSpacing: { label: '0.18em' },
      boxShadow: { card: '0 1px 2px rgba(28,27,25,0.04), 0 8px 24px -12px rgba(28,27,25,0.10)' },
    },
  },
  plugins: [],
} satisfies Config;
