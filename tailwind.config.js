const token = (name) => `hsl(var(--${name}) / <alpha-value>)`

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class'],
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      colors: {
        paper: token('paper'),
        surface: token('surface'),
        sunken: token('sunken'),
        ink: token('ink'),
        soft: token('soft'),
        mute: token('mute'),
        rule: token('rule'),
        strong: token('strong'),
        mark: token('mark'),
        'on-mark': token('on-mark'),
        better: token('better'),
        'better-bg': token('better-bg'),
        fresh: token('fresh'),
        'fresh-bg': token('fresh-bg'),
        warn: token('warn'),
        'warn-bg': token('warn-bg'),
        danger: token('danger'),
        'danger-bg': token('danger-bg'),
        nj: token('nj'),
        mi: token('mi'),
        pa: token('pa'),
        wv: token('wv'),
      },
      borderRadius: { sm: '6px', DEFAULT: '10px', md: '12px', lg: '16px', xl: '20px', '2xl': '24px' },
      boxShadow: {
        card: '0 1px 2px hsl(var(--ink) / 0.04), 0 8px 24px -12px hsl(var(--ink) / 0.10)',
        lift: '0 2px 4px hsl(var(--ink) / 0.05), 0 18px 36px -14px hsl(var(--ink) / 0.22)',
      },
      transitionTimingFunction: { out: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      maxWidth: { page: '1240px' },
      letterSpacing: { eyebrow: '0.14em' },
    },
  },
  plugins: [],
}
