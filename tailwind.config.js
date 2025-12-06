/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                background: '#0B0F19', // Deep Slate
                surface: '#111827', // Charcoal
                primary: '#4F8CF4', // Neon Blue
                secondary: '#7C3AED', // Purple
                accent: '#06B6D4', // Cyan
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
            },
            backgroundImage: {
                'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
                'hero-glow': 'conic-gradient(from 180deg at 50% 50%, #7C3AED 0deg, #4F8CF4 180deg, #06B6D4 360deg)',
            },
        },
    },
    plugins: [],
}
