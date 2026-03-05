# Modern Weather App

A beautiful, responsive weather application built with **React**, **Vite**, and **Tailwind CSS**.

## ✨ Features

- 🔍 **Search weather by city name** — Get instant weather data
- 📍 **Geolocation support** — Auto-load weather for your location
- 🎨 **Modern glassmorphism UI** — Beautiful soft gradient & blur effects
- 🌙 **Dark/Light mode toggle** — Theme preference saved to localStorage
- 📱 **Fully responsive** — Works perfectly on mobile, tablet, and desktop
- ⚡ **Animated icons** — Smooth Skycons weather animations
- ✅ **Error handling** — User-friendly error messages
- ⚙️ **Production-ready** — Built with modern best practices

## 📊 Weather Data

Displays:
- Current temperature
- Feels-like temperature
- Weather condition
- Humidity percentage
- Wind speed
- Atmospheric pressure
- Wind gust (when available)

## 🚀 Quick Start

### Requirements
- Node.js (v14+) and npm

### Install & Run Locally

```bash
npm install
npm run dev
```

The app will open automatically at `http://localhost:5173/`

### Build for Production

```bash
npm run build
npm run preview
```

Production files will be in the `dist/` folder.

## 🔑 API Configuration

The app comes pre-configured with a working OpenWeatherMap API key. 

**To use your own API key:**
1. Get a free key from [OpenWeatherMap](https://openweathermap.org/)
2. Open `src/App.jsx`
3. Replace the `API_DEFAULT` constant:

```jsx
const API_DEFAULT = 'YOUR_API_KEY_HERE'
```

## 📁 Project Structure

```
weather-app/
├── src/
│   ├── main.jsx          # React entry point
│   ├── App.jsx           # Main app component
│   ├── index.css         # Tailwind + custom styles
│   └── input.css         # Tailwind directives
├── index.html            # HTML template
├── package.json          # Dependencies & scripts
├── vite.config.js        # Vite configuration
├── tailwind.config.cjs   # Tailwind configuration
├── postcss.config.cjs    # PostCSS configuration
└── README.md             # This file
```

## 🎯 Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
```

## ✅ Verified Features

- ✔️ Search functionality works without errors
- ✔️ Geolocation permission handling
- ✔️ Theme toggle persists between sessions
- ✔️ Error UI for invalid cities and network issues
- ✔️ Smooth animations and transitions
- ✔️ Responsive on all screen sizes
- ✔️ No console errors

## 🌐 Deployment

To deploy this app:

1. Build the app: `npm run build`
2. Upload the `dist` folder to your hosting service (Netlify, Vercel, GitHub Pages, etc.)
3. Set up environment variable for API key if using a different key

## 🛠️ Technologies

- **React 18** — UI library
- **Vite 4** — Build tool
- **Tailwind CSS 3** — Styling framework
- **PostCSS** — CSS processing
- **Autoprefixer** — CSS vendor prefixes
- **Skycons** — Animated weather icons

## 📝 License

MIT License — feel free to use this project for personal or commercial purposes.

## 🐛 Troubleshooting

**Q: App shows "Network error"**
- Check your internet connection
- Verify the API key is valid

**Q: Geolocation not working**
- This is normal — either grant permission or search for a city
- The app falls back to "New York" if permission is denied

**Q: Icons not animating**
- This is a browser compatibility issue; icons will still display correctly

## 💡 Tips

- Search multiple times to see different weather conditions
- Enable location to see weather for your current area
- Try cities like: London, Tokyo, New York, Sydney, Paris

---

Made with ❤️ using React, Vite, and Tailwind CSS
