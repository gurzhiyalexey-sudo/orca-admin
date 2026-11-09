/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: '#191d1c',
        body: '#29322f',
        muted: '#4e5955',
        paper: '#f3f1eb',
        card: '#ffffff',
        line: '#dadbd4',
        sage: '#e6ebe5',
        pine: '#314e44',
        rust: '#a6472b',
        step: '#f3e7dd',
        night: '#111515',
      },
      fontFamily: {
        sans: ['"ORCA Sans"', 'Arial', 'sans-serif'],
        serif: ['"ORCA Display"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}

