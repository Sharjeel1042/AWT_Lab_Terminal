/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./lib/**/*.{js,jsx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: '#121212',
        mute: '#6F6F6F',
        line: '#E2E2E2',
        photo: '#EFEFEF',
        alert: '#B3261E',
      },
      fontFamily: {
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
        logo: ['var(--font-logo)', 'serif'],
      },
    },
  },
  plugins: [],
}
