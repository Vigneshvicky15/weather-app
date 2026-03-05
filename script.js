/* Modern Weather App - script.js
   Replace API_KEY with your OpenWeatherMap API key in the API_KEY constant below.
*/
const API_KEY = '2cbb5b58bb9d69ec6c42f07668382385';
const elements = {};
let skycons;

document.addEventListener('DOMContentLoaded', () => {
  cacheElements();
  initTheme();
  bindEvents();
  initSkycons();
  tryGeolocation();
});

function cacheElements(){
  elements.searchForm = document.getElementById('searchForm');
  elements.searchInput = document.getElementById('searchInput');
  elements.searchBtn = document.getElementById('searchBtn');
  elements.loader = document.getElementById('loader');
  elements.error = document.getElementById('error');
  elements.weatherCard = document.getElementById('weatherCard');
  elements.cityName = document.getElementById('cityName');
  elements.condition = document.getElementById('condition');
  elements.temp = document.getElementById('temp');
  elements.feels = document.getElementById('feels');
  elements.humidity = document.getElementById('humidity');
  elements.wind = document.getElementById('wind');
  elements.pressure = document.getElementById('pressure');
  elements.useLocation = document.getElementById('useLocation');
  elements.icon = document.getElementById('icon');
}

function bindEvents(){
  elements.searchForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    const q = elements.searchInput.value.trim();
    if(q) fetchWeatherByCity(q);
  });
  document.getElementById('themeToggle').addEventListener('change', toggleTheme);
  elements.useLocation.addEventListener('click', tryGeolocation);
}

function initSkycons(){
  if(window.Skycons){
    skycons = new Skycons({color: '#fff'});
    skycons.add('icon', Skycons.CLEAR_DAY);
    skycons.play();
  }
}

function showLoading(){ elements.loader.classList.remove('hidden'); elements.error.classList.add('hidden'); elements.weatherCard.classList.add('hidden'); }
function hideLoading(){ elements.loader.classList.add('hidden'); }
function showError(msg){ elements.error.textContent = msg; elements.error.classList.remove('hidden'); elements.weatherCard.classList.add('hidden'); }

async function fetchWeatherByCity(city){
  if(!API_KEY || API_KEY === 'YOUR_OPENWEATHERMAP_API_KEY') return showError('Please set your OpenWeatherMap API key in script.js');
  showLoading();
  try{
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`;
    const res = await fetch(url);
    const data = await res.json();
    hideLoading();
    if(res.ok) renderWeather(data);
    else showError(data.message || 'Location not found');
  }catch(err){ hideLoading(); showError('Network error — please try again'); }
}

async function fetchWeatherByCoords(lat, lon){
  if(!API_KEY || API_KEY === 'YOUR_OPENWEATHERMAP_API_KEY') return showError('Please set your OpenWeatherMap API key in script.js');
  showLoading();
  try{
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`;
    const res = await fetch(url);
    const data = await res.json();
    hideLoading();
    if(res.ok) renderWeather(data);
    else showError(data.message || 'Location not found');
  }catch(err){ hideLoading(); showError('Network error — please try again'); }
}

function renderWeather(data){
  elements.cityName.textContent = `${data.name}, ${data.sys?.country || ''}`;
  elements.condition.textContent = data.weather?.[0]?.description || '';
  elements.temp.textContent = `${Math.round(data.main.temp)}°C`;
  elements.feels.textContent = `Feels like ${Math.round(data.main.feels_like)}°C`;
  elements.humidity.textContent = `${data.main.humidity}%`;
  elements.wind.textContent = `${Math.round(data.wind.speed)} m/s`;
  elements.pressure.textContent = `${data.main.pressure} hPa`;
  setSkycon(data.weather?.[0]);
  elements.weatherCard.classList.remove('hidden');
  elements.weatherCard.classList.add('fade-in');
}

function setSkycon(weather){
  if(!skycons) return;
  const icon = mapToSkycon(weather);
  skycons.set('icon', icon);
}

function mapToSkycon(weather){
  if(!weather) return Skycons.CLOUDY;
  const id = weather.id; // openweathermap weather id
  if(id >=200 && id <300) return Skycons.RAIN;
  if(id >=300 && id <600) return Skycons.RAIN;
  if(id >=600 && id <700) return Skycons.SNOW;
  if(id >=700 && id <800) return Skycons.FOG;
  if(id === 800) return Skycons.CLEAR_DAY;
  if(id === 801) return Skycons.PARTLY_CLOUDY_DAY;
  if(id > 801) return Skycons.CLOUDY;
  return Skycons.CLOUDY;
}

function tryGeolocation(){
  if(!navigator.geolocation){ fetchWeatherByCity('New York'); return; }
  navigator.geolocation.getCurrentPosition(pos => {
    const {latitude, longitude} = pos.coords;
    fetchWeatherByCoords(latitude, longitude);
  }, err => { fetchWeatherByCity('New York'); });
}

/* Theme handling */
function initTheme(){
  const saved = localStorage.getItem('theme');
  if(saved === 'dark' || (!saved && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)){
    document.documentElement.classList.add('dark');
    document.getElementById('themeToggle').checked = true;
    document.getElementById('themeCircle').style.transform = 'translateX(16px)';
  } else {
    document.documentElement.classList.remove('dark');
    document.getElementById('themeToggle').checked = false;
    document.getElementById('themeCircle').style.transform = '';
  }
}

function toggleTheme(e){
  if(e.target.checked){ document.documentElement.classList.add('dark'); localStorage.setItem('theme','dark'); document.getElementById('themeCircle').style.transform = 'translateX(16px)'; }
  else { document.documentElement.classList.remove('dark'); localStorage.setItem('theme','light'); document.getElementById('themeCircle').style.transform = ''; }
}
