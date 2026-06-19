/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      screens: {
        'max-sm': { 'max': '639px' }
      },
      colors: {
        'bgColor': 'var(--color-base-100)',
        'textColor': 'var(--color-base-900)',
        'componentColor': 'var(--color-base-component)',
        'buttonColor': 'var(--color-primary)',
      },
      transitionProperty: {
        'width': 'width',
        'spacing': 'margin, padding',
      },
    },
  },
  plugins: [],
}