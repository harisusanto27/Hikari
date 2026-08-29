import React, { useState, useEffect } from "react";

export default function HeroGreeting({ userName = "Jack" }) {
  const [time, setTime] = useState(new Date());
  const [weather, setWeather] = useState({
    location: "Mencari lokasi...",
    temp: "--",
    loading: true,
  });

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;

          try {
            const weatherRes = await fetch(
              `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`,
            );
            const weatherData = await weatherRes.json();

            const geoRes = await fetch(
              `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=id`,
            );
            const geoData = await geoRes.json();

            const city = geoData.city || geoData.locality || "Lokasi Anda";
            const temp = Math.round(weatherData.current_weather.temperature);

            setWeather({
              location: city,
              temp: `${temp}°C`,
              loading: false,
            });
          } catch (error) {
            setWeather({
              location: "Medan",
              temp: "31°C",
              loading: false,
            });
          }
        },
        () => {
          setWeather({
            location: "Medan",
            temp: "31°C",
            loading: false,
          });
        },
      );
    }
  }, []);

  const hours = time.getHours();
  const timeString = time.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  const dateString = time.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const getGreeting = () => {
    if (hours >= 3 && hours < 11) return "Selamat Pagi";
    if (hours >= 11 && hours < 15) return "Selamat Siang";
    if (hours >= 15 && hours < 18) return "Selamat Sore";
    return "Selamat Malam";
  };

  return (
    <div className="flex flex-col items-center text-center gap-3 mb-8">
      {/* Widget Cuaca & Jam Digital (Rata Tengah Atas) */}
      <div className="flex items-center space-x-2">
        <div className="flex items-center space-x-1.5 bg-white border border-slate-200 text-slate-700 text-xs font-semibold px-3 py-1.5 rounded-xl shadow-sm">
          <span>📍 {weather.location}</span>
          <span className="text-slate-300">•</span>
          <span>☀️ {weather.temp}</span>
        </div>

        <div className="bg-slate-900 text-emerald-400 font-mono text-xs sm:text-sm font-bold px-3 py-1.5 rounded-xl shadow-sm border border-slate-800">
          {timeString}
        </div>
      </div>

      {/* Greeting & Nama (Clean & Futuristic tanpa emoji) */}
      <div>
        <h2 className="text-3xl sm:text-4xl font-bold text-slate-800 tracking-tight">
          {getGreeting()}, <span className="text-emerald-600">{userName}.</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1">{dateString}</p>
      </div>
    </div>
  );
}
