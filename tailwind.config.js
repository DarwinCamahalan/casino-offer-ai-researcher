const token = (name) => `hsl(var(--${name}) / <alpha-value>)`

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class'],
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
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
      borderRadius: { sm: '3px', DEFAULT: '5px', md: '6px', lg: '10px' },
      maxWidth: { page: '1200px' },
      letterSpacing: { eyebrow: '0.14em' },
    },
  },
  plugins: [],
}
