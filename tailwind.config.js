/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./public/index.html', './src/**/*.{vue,js}'],
  theme: {
    extend: {
      colors: {
        ground: 'var(--ground)',
        mid: 'var(--mid)',
        light: 'var(--light)',
        accent: 'var(--accent)',
        text: 'var(--text)',
        muted: 'var(--muted)'
      },
      fontFamily: {
        display: ['"Antonio Variable"', '"Arial Narrow"', 'sans-serif'],
        sans: ['"Instrument Sans Variable"', 'system-ui', 'sans-serif']
      }
    }
  }
}
