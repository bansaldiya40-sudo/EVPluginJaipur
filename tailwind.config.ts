import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: 'var(--color-forest)',
        sage: 'var(--color-sage)',
        bg: 'var(--color-bg)',
        surface: 'var(--color-surface)',
        ink: 'var(--color-ink)',
        muted: 'var(--color-muted)',
        border: 'var(--color-border)',
        'status-ok': 'var(--color-status-ok)',
        'status-warn': 'var(--color-status-warn)',
        'status-err': 'var(--color-status-err)',
      },
      fontFamily: {
        sans: [
          'Inter',
          'Manrope',
          'Noto Sans Devanagari',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
      },
      fontSize: {
        display: ['28px', { lineHeight: '34px', fontWeight: '600', letterSpacing: '-0.01em' }],
        h1: ['22px', { lineHeight: '28px', fontWeight: '600', letterSpacing: '-0.01em' }],
        h2: ['17px', { lineHeight: '24px', fontWeight: '600', letterSpacing: '-0.01em' }],
        body: ['15px', { lineHeight: '22px', fontWeight: '400' }],
        caption: ['13px', { lineHeight: '18px', fontWeight: '400' }],
      },
      spacing: {
        screen: '20px',
        section: '24px',
      },
      borderRadius: {
        control: '8px',
        card: '12px',
      },
      boxShadow: {
        sheet: '0 1px 2px rgba(36, 43, 39, 0.06)',
      },
      transitionDuration: {
        ui: '180ms',
      },
    },
  },
  plugins: [],
};

export default config;
