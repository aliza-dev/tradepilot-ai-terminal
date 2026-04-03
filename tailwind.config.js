/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        mono: [
          '"JetBrains Mono"',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'Liberation Mono',
          'monospace',
        ],
      },
      colors: {
        // Deep canvas and elevated surfaces (zinc-inspired, trading-terminal feel).
        surface: {
          DEFAULT: '#09090b',
          elevated: '#0c0c0f',
          muted: '#18181b',
        },
        // Subtle slate borders for panels, dividers, and focus rings.
        border: {
          DEFAULT: 'rgb(51 65 85 / 0.35)',
          subtle: 'rgb(51 65 85 / 0.45)',
        },
        foreground: {
          DEFAULT: '#fafafa',
          muted: '#a1a1aa',
        },
        // Neon trading accents: buy (emerald), sell (rose), active / focus (indigo).
        accent: {
          buy: '#34d399',
          sell: '#fb7185',
          active: '#818cf8',
        },
      },
      boxShadow: {
        'glow-buy': '0 0 24px -8px rgba(52, 211, 153, 0.45)',
        'glow-sell': '0 0 24px -8px rgba(251, 113, 133, 0.45)',
        'glow-active': '0 0 24px -8px rgba(129, 140, 248, 0.45)',
        'neon-cyan':
          '0 0 20px -4px rgba(34, 211, 238, 0.55), 0 0 48px -12px rgba(34, 211, 238, 0.35), inset 0 1px 0 rgba(255,255,255,0.06)',
        'neon-purple':
          '0 0 22px -4px rgba(167, 139, 250, 0.55), 0 0 52px -14px rgba(129, 140, 248, 0.4), inset 0 1px 0 rgba(255,255,255,0.07)',
      },
      keyframes: {
        'palette-enter': {
          '0%': { opacity: '0', transform: 'scale(0.96) translateY(-8px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        'backdrop-enter': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'whale-alert-in': {
          '0%': { opacity: '0', transform: 'translateX(14px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        /** Avoid animating opacity here — starting at opacity-0 can leave content invisible if the animation does not run (e.g. reduced motion). */
        'elite-stagger-in': {
          '0%': { transform: 'translateY(12px)' },
          '100%': { transform: 'translateY(0)' },
        },
        'elite-pulse-glow': {
          '0%, 100%': {
            boxShadow:
              '0 0 28px -6px rgba(167, 139, 250, 0.45), 0 0 56px -16px rgba(99, 102, 241, 0.35), inset 0 1px 0 rgba(255,255,255,0.08)',
          },
          '50%': {
            boxShadow:
              '0 0 36px -4px rgba(129, 140, 248, 0.6), 0 0 72px -12px rgba(59, 130, 246, 0.45), inset 0 1px 0 rgba(255,255,255,0.1)',
          },
        },
      },
      animation: {
        'palette-enter': 'palette-enter 0.22s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'backdrop-enter': 'backdrop-enter 0.18s ease-out forwards',
        'whale-alert-in': 'whale-alert-in 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'elite-stagger-in': 'elite-stagger-in 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'elite-pulse-glow': 'elite-pulse-glow 2.8s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
