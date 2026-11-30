tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        obsidian: '#0A0A0C',
        charcoal: '#111115',
        surface: '#16161C',
        crimson: {
          DEFAULT: '#E11D48',
          bright: '#FF2A5F',
          dark: '#9F1239',
        },
      },
      animation: {
        'marquee-left': 'marqueeLeft 34s linear infinite',
        'marquee-right': 'marqueeRight 38s linear infinite',
        'blink': 'blink 1s step-end infinite',
      },
      keyframes: {
        marqueeLeft: {
          '0%': { transform: 'translate3d(0%, 0, 0)' },
          '100%': { transform: 'translate3d(-50%, 0, 0)' },
        },
        marqueeRight: {
          '0%': { transform: 'translate3d(-50%, 0, 0)' },
          '100%': { transform: 'translate3d(0%, 0, 0)' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
      },
    },
  },
};
