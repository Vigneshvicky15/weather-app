import React, {useEffect, useState, useRef} from 'react'

const API_DEFAULT = '2cbb5b58bb9d69ec6c42f07668382385'

const POPULAR_CITIES = [
  'London', 'Paris', 'Tokyo', 'New York', 'Sydney', 'Dubai', 'Singapore', 
  'Mumbai', 'Delhi', 'Bengaluru', 'Chennai', 'Hyderabad', 'Kolkata',
  'Pune', 'Ahmedabad', 'Coimbatore', 'Madurai', 'Tiruchirappalli',
  'Salem', 'Tirunelveli', 'Nagercoil',
  // extra Tamil Nadu locations (towns, villages)
  'Vellore', 'Erode', 'Tiruppur', 'Dindigul', 'Karur', 'Thanjavur',
  'Tiruvarur', 'Cuddalore', 'Villupuram', 'Kanchipuram', 'Chengalpattu',
  'Thoothukudi', 'Kanniyakumari', 'Ooty', 'Kodaikanal', 'Arakkonam',
  'Kumbakonam', 'Theni', 'Ramanathapuram', 'Sivakasi', 'Hosur',
  'Krishnagiri', 'Ranipet', 'Pudukkottai', 'Tiruvannamalai',
  'Mayiladuthurai', 'Nagapattinam', 'Tiruchengode', 'Ambur', 'Nagoor',
  'Palladam', 'Neyveli', 'Vaniyambadi', 'Srivilliputhur', 'Kovilpatti',
  'Musiri', 'Rasipuram',
  'Bangkok', 'Hong Kong', 'Barcelona', 'Rome', 'Moscow', 'Berlin',
  'Madrid', 'Amsterdam', 'Vienna', 'Toronto', 'Vancouver', 'Los Angeles',
  'Chicago', 'Houston', 'Phoenix', 'Mexico City', 'São Paulo',
  'Buenos Aires', 'Cairo', 'Istanbul', 'Seoul', 'Shanghai',
  'Beijing', 'Jakarta', 'Manila', 'Kuala Lumpur', 'Auckland', 'Dublin'
]

const mapToSkycon = (id) => {
  if (!id) return 'CLOUDY'
  if (id >= 200 && id < 300) return 'RAIN'
  if (id >= 300 && id < 400) return 'RAIN'
  if (id >= 500 && id < 600) return 'RAIN'
  if (id >= 600 && id < 700) return 'SNOW'
  if (id >= 700 && id < 800) return 'FOG'
  if (id === 800) return 'CLEAR_DAY'
  if (id === 801) return 'PARTLY_CLOUDY_DAY'
  if (id > 801) return 'CLOUDY'
  return 'CLOUDY'
}

function SkyconCanvas({type, color = '#fff', size = 64}){
  const canvasRef = useRef(null)
  useEffect(()=>{
    if(!canvasRef.current) return
    if(!window.Skycons){
      const s = document.createElement('script')
      s.src = 'https://unpkg.com/skycons@1.0.0/skycons.js'
      s.onload = () => init()
      document.body.appendChild(s)
    } else init()

    function init(){
      try{
        const sky = new window.Skycons({color})
        sky.add(canvasRef.current, window.Skycons[type] || window.Skycons.CLOUDY)
        sky.play()
        return ()=> sky.remove(canvasRef.current)
      }catch(e){ console.error('Skycons error:', e) }
    }
  },[type,color])

  return <canvas ref={canvasRef} width={size} height={size} />
}

export default function App(){
  const [apiKey] = useState(API_DEFAULT)
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [weather, setWeather] = useState(null)
  const [themeDark, setThemeDark] = useState(true)
  const mounted = useRef(false)

  useEffect(()=>{
    const saved = localStorage.getItem('theme')
    if(saved) setThemeDark(saved === 'dark')
    else setThemeDark(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)
  },[])

  useEffect(()=>{
    document.documentElement.classList.toggle('dark', themeDark)
    localStorage.setItem('theme', themeDark ? 'dark' : 'light')
  },[themeDark])

  useEffect(()=>{
    if(mounted.current) return
    mounted.current = true
    tryGeolocation()
  },[])

  const handleQueryChange = (e) => {
    const value = e.target.value.trim()
    setQuery(value)
    
    if(value.length > 0) {
      const filtered = POPULAR_CITIES.filter(city => 
        city.toLowerCase().startsWith(value.toLowerCase())
      ).slice(0, 5)
      setSuggestions(filtered)
    } else {
      setSuggestions([])
    }
  }

  const selectSuggestion = (city) => {
    setQuery('')
    setSuggestions([])
    fetchByCity(city)
  }

  async function tryGeolocation(){
    setLoading(true)
    setError('')
    
    // Try browser geolocation first - most accurate
    if(navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const {latitude, longitude} = pos.coords
          console.log('✓ GPS location:', latitude, longitude)
          await fetchByCoords(latitude, longitude)
        }, 
        async (err) => { 
          console.warn('Browser GPS failed:', err.code, err.message)
          // If user denies permission, try IP geolocation
          await tryIPGeolocation()
        },
        { timeout: 10000, enableHighAccuracy: true, maximumAge: 0 }
      )
    } else {
      // Fallback to IP-based geolocation
      await tryIPGeolocation()
    }
  }

  async function tryIPGeolocation() {
    try {
      console.log('Trying IP-based geolocation...')
      // Use more accurate IP geolocation service
      const geoRes = await fetch('https://ipwhois.app/json/')
      const geoData = await geoRes.json()
      
      console.log('IP geolocation result:', geoData)
      
      if(geoData.latitude && geoData.longitude) {
        setError('')
        await fetchByCoords(geoData.latitude, geoData.longitude)
      } else if(geoData.city) {
        // Fallback: search by city name if coords not available
        await fetchByCity(geoData.city)
      } else {
        setError('Could not detect location. Please search manually.')
        setLoading(false)
      }
    } catch(err) {
      console.warn('IP geolocation failed:', err)
      setError('Location detection failed. Please search for a city or enable GPS permissions.')
      setLoading(false)
    }
  }

  async function fetchByCoords(lat, lon){
    if(!apiKey){ setError('API error'); setLoading(false); return }
    setError('')
    setLoading(true)
    try{
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`
      const res = await fetch(url)
      const data = await res.json()
      setLoading(false)
      if(res.ok) setWeather(data)
      else { setError(data.message || 'Location not found') }
    }catch(err){ 
      setLoading(false)
      setError('Network error') 
    }
  }

  async function fetchByCity(q){
    if(!apiKey){ setError('API error'); return }
    setError('')
    setLoading(true)
    try{
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(q)}&units=metric&appid=${apiKey}`
      const res = await fetch(url)
      const data = await res.json()
      setLoading(false)
      if(res.ok) setWeather(data)
      else { setError(data.message || 'City not found') }
    }catch(err){ 
      setLoading(false)
      setError('Network error') 
    }
  }

  function handleSearch(e){
    e.preventDefault()
    const trimmed = query.trim()
    if(!trimmed) return
    fetchByCity(trimmed)
    setQuery('')
    setSuggestions([])
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 dark:from-slate-950 dark:via-blue-950 dark:to-slate-950 p-4 md:p-6 transition-colors duration-500">
      <div className="container mx-auto max-w-6xl">
        {/* Header */}
        <header className="flex items-center justify-between mb-8 md:mb-12">
          <div className="flex items-center gap-2">
            <div className="text-4xl animate-bounce" style={{animationDelay: '0s'}}>🌤️</div>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              SkyMind
            </h1>
          </div>
          <button 
            className={`px-5 py-2 rounded-full font-semibold transition-all duration-300 transform hover:scale-105 ${themeDark ? 'bg-gradient-to-r from-amber-400 to-orange-400 text-slate-900 shadow-lg shadow-orange-400/50' : 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/50'}`} 
            onClick={()=>setThemeDark(t=>!t)} 
            aria-pressed={themeDark}
            title={themeDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {themeDark ? '☀️' : '🌙'}
          </button>
        </header>

        {/* Main Content */}
        <main className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
          {/* Weather Section */}
          <section className="lg:col-span-2">
            {/* Search Bar */}
            <div className="mb-8 animate-fade-in relative z-20">
              <form onSubmit={handleSearch} className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-full blur opacity-75 group-hover:opacity-100 transition"></div>
                <div className="relative flex gap-3 items-center">
                  <input 
                    value={query} 
                    onChange={handleQueryChange}
                    autoComplete="off"
                    className="flex-1 bg-white/10 border border-white/20 rounded-full px-6 py-3 outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all backdrop-blur-sm placeholder-white/40" 
                    placeholder="Search city..." 
                    aria-label="Search for a city"
                  />
                  <button 
                    type="submit" 
                    className="px-8 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 rounded-full transition-all font-semibold shadow-lg shadow-blue-500/50 hover:shadow-blue-600/60 transform hover:scale-105 active:scale-95"
                    aria-label="Search weather"
                  >
                    🔍
                  </button>
                </div>

                {/* Suggestions Dropdown */}
                {suggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white/10 border border-white/20 rounded-2xl backdrop-blur-xl shadow-2xl overflow-hidden z-30">
                    {suggestions.map((city, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => selectSuggestion(city)}
                        className="w-full px-6 py-3 text-left hover:bg-white/10 transition-all border-b border-white/10 last:border-b-0 flex items-center gap-2"
                      >
                        <span>📍</span>
                        <span className="font-medium">{city}</span>
                      </button>
                    ))}
                  </div>
                )}
              </form>
            </div>

            {/* Loading State */}
            {loading && (
              <div className="flex flex-col items-center justify-center py-24 animate-fade-in">
                <div className="relative w-20 h-20 mb-4">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full blur-lg opacity-50 animate-pulse"></div>
                  <div className="relative w-full h-full rounded-full border-4 border-white/20 border-t-blue-400 animate-spin"></div>
                </div>
                <p className="text-white/60 text-sm">Loading...</p>
              </div>
            )}
            
            {/* Error State */}
            {error && !loading && (
              <div role="alert" className="bg-gradient-to-r from-red-500/10 to-red-400/10 border border-red-400/50 text-red-200 rounded-2xl p-6 backdrop-blur-sm animate-shake">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">⚠️</span>
                  <div>
                    <strong className="block mb-1">Error</strong>
                    <p className="text-sm">{error}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Weather Display */}
            {weather && !loading && (
              <article className="animate-fade-in space-y-8">
                {/* Main Weather Card */}
                <div className="group relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-3xl blur-2xl group-hover:blur-3xl transition opacity-0 group-hover:opacity-100"></div>
                  <div className="relative bg-white/10 border border-white/20 rounded-3xl p-8 backdrop-blur-xl shadow-2xl">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
                      <div className="flex-1">
                        <h2 className="text-5xl font-bold text-white mb-2">{weather.name}</h2>
                        <p className="text-lg text-white/70 capitalize">{weather.weather?.[0]?.description}</p>
                      </div>
                      <div className="flex items-center gap-6 bg-white/5 rounded-2xl p-6 backdrop-blur-sm">
                        <div className="transform hover:scale-110 transition-transform duration-300">
                          <SkyconCanvas type={mapToSkycon(weather.weather?.[0]?.id)} color="#fff" size={100} />
                        </div>
                        <div className="text-right">
                          <div className="text-6xl font-extrabold text-white">{Math.round(weather.main.temp)}°</div>
                          <div className="text-sm text-white/70 mt-1">Feels {Math.round(weather.main.feels_like)}°</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Weather Details Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-fade-in" style={{animationDelay: '0.1s'}}>
                  {[
                    {emoji: '💧', label: 'Humidity', value: `${weather.main.humidity}%`},
                    {emoji: '💨', label: 'Wind', value: `${Math.round(weather.wind.speed)} m/s`},
                    {emoji: '🔽', label: 'Pressure', value: `${weather.main.pressure} hPa`},
                    {emoji: '👁️', label: 'Visibility', value: `${(weather.visibility / 1000).toFixed(1)} km`}
                  ].map((item, idx) => (
                    <div key={idx} className="group relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 opacity-0 group-hover:opacity-100 transition"></div>
                      <div className="relative bg-white/10 border border-white/20 rounded-2xl p-6 backdrop-blur-sm hover:bg-white/15 transition-all duration-300 transform group-hover:scale-105 group-hover:-translate-y-1">
                        <div className="text-3xl mb-2">{item.emoji}</div>
                        <div className="text-xs text-white/70">{item.label}</div>
                        <div className="text-2xl font-bold text-white mt-2">{item.value}</div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Additional Info */}
                {weather.wind.gust && (
                  <div className="bg-white/5 border border-white/20 rounded-xl p-4 backdrop-blur-sm">
                    <p className="text-sm text-white/70">💨 <span className="font-semibold">Wind Gust: </span>{Math.round(weather.wind.gust)} m/s</p>
                  </div>
                )}
              </article>
            )}

            {!weather && !loading && !error && (
              <div className="text-center py-24">
                <div className="text-6xl mb-4 animate-bounce">🔍</div>
                <p className="text-white/60 text-lg">Search for a city or use your location to get started</p>
              </div>
            )}
          </section>

          {/* Sidebar */}
          <aside className="group relative lg:h-fit">
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 rounded-3xl blur-2xl group-hover:blur-3xl transition opacity-0 group-hover:opacity-100"></div>
            <div className="relative bg-white/10 border border-white/20 rounded-3xl p-8 backdrop-blur-xl shadow-2xl">
              <h3 className="font-bold mb-4 text-2xl text-white flex items-center gap-2">
                <span className="text-2xl animate-bounce" style={{animationDelay: '0s'}}>📍</span>
                Your Location
              </h3>
              <p className="text-sm text-white/70 leading-relaxed mb-6">
                Click the button below to use your device's GPS to automatically load weather for your location.
              </p>
              
              <button 
                onClick={tryGeolocation} 
                disabled={loading}
                className="w-full px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:from-emerald-400 disabled:to-teal-400 rounded-full transition-all font-semibold shadow-lg shadow-emerald-500/50 hover:shadow-emerald-600/60 transform hover:scale-105 active:scale-95 text-white mb-6"
                aria-label="Use my current location"
              >
                {loading ? '⏳ Loading...' : '📍 Use My Location'}
              </button>

              <div className="space-y-4 text-sm text-white/70">
                <div className="flex gap-3">
                  <span className="text-lg">💡</span>
                  <p>Real-time weather updates powered by OpenWeatherMap API</p>
                </div>
                <div className="flex gap-3">
                  <span className="text-lg">🎨</span>
                  <p>Beautiful glassmorphism design with smooth animations</p>
                </div>
                <div className="flex gap-3">
                  <span className="text-lg">📱</span>
                  <p>Fully responsive on all devices</p>
                </div>
              </div>
            </div>
          </aside>
        </main>
      </div>
    </div>
  )
}


