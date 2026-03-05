module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: '#6EE7B7',
        accent: '#60A5FA'
      },
      backdropBlur: {
        xs: '2px'
      }
    }
  },
  plugins: []
};
