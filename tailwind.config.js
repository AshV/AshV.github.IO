/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './layouts/**/*.html',
    './static/src/js/**/*.js',
    './content/**/*.md',
  ],
  theme: {
    extend: {
      colors: {
        glassBorder: 'rgba(255, 255, 255, 0.1)',
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
};
