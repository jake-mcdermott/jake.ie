// tailwind.config.js
module.exports = {
    darkMode: 'class',
    content: ['./app/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
    theme: {
      extend: {
        fontFamily: {
          'shadows-into-light': ['"Shadows Into Light"', 'cursive'],
          'dela-gothic-one': ['"Dela Gothic One"', 'sans-serif'],
          'bebas-neue': ['"Bebas Neue"', 'sans-serif'],
          'fjalla-one': ['"Fjalla One"', 'sans-serif'],
          'comic-neue': ['"Comic Neue"', 'cursive'],
        },
      },
    },
    plugins: [],
  };