export class WeatherService {
  /**
   * Get current environmental weather metrics for grid location
   * @param {string} location Coordinates or City (default: 'Silicon Valley Smart Grid Hub')
   */
  static getLiveWeatherData(location = 'Silicon Valley Smart Grid Hub') {
    const now = Date.now();
    // Smooth sinusoidal curves + small jitter for realistic sensor feeds
    const baseTemp = 24.2 + (Math.sin(now / 60000) * 3.5) + ((Math.random() - 0.5) * 0.4);
    const windSpeed = 11.4 + (Math.cos(now / 45000) * 2.8) + ((Math.random() - 0.5) * 0.5);
    const solarGHI = Math.max(0, 840 + Math.sin(now / 50000) * 250 + ((Math.random() - 0.5) * 15));
    const cloudiness = Math.min(100, Math.max(0, Math.round(18 + Math.abs(Math.sin(now / 70000)) * 22)));

    return {
      location,
      latitude: 37.3861,
      longitude: -122.0839,
      timestamp: new Date().toISOString(),
      temperatureC: Number(baseTemp.toFixed(1)),
      windSpeedMS: Number(Math.max(0, windSpeed).toFixed(1)),
      windDirectionDeg: 285,
      solarIrradianceWM2: Math.round(solarGHI),
      cloudCoverPercent: cloudiness,
      relativeHumidityPercent: 48,
      atmosphericPressureHPa: 1013.2,
      uvIndex: 7.8,
      weatherCondition: cloudiness < 20 ? 'Clear Sun' : cloudiness < 50 ? 'Partly Cloudy' : 'Overcast'
    };
  }
}

