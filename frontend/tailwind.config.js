/** @type {import('tailwindcss').Config} */
const color = name => `rgb(var(--color-${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: color('bg'), surface: color('surface'), elevated: color('elevated'),
        border: color('border'), text: color('text'), muted: color('muted'),
        accent: color('accent'), success: color('success'), warning: color('warning'), danger: color('danger'),
        'on-accent': color('on-accent'),
        // Non-photo blue: grid and construction lines only, never text
        construct: color('construct'),
        // Compatibility for existing pages as they migrate to semantic tokens.
        // No DEFAULT here: it would make `text-base` (a font size) also set the
        // text colour to the page background, hiding those headings.
        base: { 950: color('bg'), 900: color('surface'), 850: color('surface'), 800: color('elevated'), 700: color('border'), 600: color('control-border') },
        amber: { 400: color('accent'), 500: color('accent-hover'), 600: color('accent-hover') },
      },
      fontFamily: {
        display: ['Archivo', 'Geist', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        body: ['Geist', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      fontSize: {
        // Archivo set wide needs far less negative tracking than Geist did
        display: ['var(--type-display)', { lineHeight: '1.02', letterSpacing: '-0.03em', fontWeight: '620' }],
        h1: ['var(--type-h1)', { lineHeight: '1.08', letterSpacing: '-0.025em', fontWeight: '620' }],
        h2: ['var(--type-h2)', { lineHeight: '1.14', letterSpacing: '-0.02em', fontWeight: '600' }],
        h3: ['var(--type-h3)', { lineHeight: '1.22', letterSpacing: '-0.015em', fontWeight: '600' }],
        h4: ['var(--type-h4)', { lineHeight: '1.3', letterSpacing: '-0.01em', fontWeight: '600' }],
        body: ['var(--type-body)', { lineHeight: '1.65' }],
        mono: ['var(--type-mono)', { lineHeight: '1.6', letterSpacing: '-0.02em' }],
      },
      borderRadius: { card: 'var(--radius-card)', control: 'var(--radius-control)', pill: 'var(--radius-pill)' },
      boxShadow: { glow: 'var(--shadow-glow)', card: 'var(--shadow-card)', floating: 'var(--shadow-floating)' },
      backgroundImage: { grid: 'radial-gradient(rgb(var(--color-muted) / 0.14) 1px, transparent 1px)' },
    },
  },
  plugins: [],
};
