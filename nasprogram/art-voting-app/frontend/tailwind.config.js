/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'bg-primary': '#0f0f0f',
        'bg-secondary': '#1a1a1a',
        'bg-card': '#262626',
        'text-primary': '#f5f5f5',
        'text-secondary': '#a3a3a3',
        'accent': '#3b82f6',
        'accent-hover': '#2563eb',
        'border': '#404040',
      },
    },
  },
  plugins: [],
}
