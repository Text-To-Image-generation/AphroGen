/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#8B5CF6',
        secondary: '#1F2937',
        accent: '#EC4899',
      },
      backgroundImage: {
        gradient: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)',
      },
    },
  },
  plugins: [],
}
