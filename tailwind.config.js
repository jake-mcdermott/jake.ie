// tailwind.config.js
module.exports = {
    darkMode: 'class',
    content: ['./app/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'], // adjust to your folder structure
    theme: {
        extend: {
            fontFamily: {
                sans: ['var(--font-geist-sans)'],
                mono: ['var(--font-geist-mono)'],
                cartoon: ['var(--font-cartoon)'],
                yoga: ['var(--font-yoga)'],
                japanese: ['var(--font-japanese)'],
                fjalla: ['var(--font-fjalla)'],
            },
        },
      },
    plugins: [],
};
