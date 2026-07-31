import { db } from '../database/db.js';
import { WeatherService } from '../services/weatherService.js';
import { AIEngine } from '../services/aiEngine.js';

export const getRealtimeEnergyMetrics = async (req, res, next) => {
  try {
    const weather = WeatherService.getLiveWeatherData();
    const solarPrediction = AIEngine.predictSolarOutput(weather.solarIrradianceWM2, weather.cloudCoverPercent, weather.temperatureC);
    const windPrediction = AIEngine.predictWindOutput(weather.windSpeedMS);

    const totalRenewableMW = Number((solarPrediction.forecastMW + windPrediction.forecastMW).toFixed(2));
    const demandMW = db.gridState.demandMW;
    const netBalanceMW = Number((totalRenewableMW - demandMW).toFixed(2));
    const renewableSharePercent = Math.min(100, Number(((totalRenewableMW / (demandMW || 1)) * 100).toFixed(1)));

    return res.status(200).json({
      success: true,
      timestamp: new Date().toISOString(),
      metrics: {
        solarOutputMW: solarPrediction.forecastMW,
        windOutputMW: windPrediction.forecastMW,
        totalRenewableMW,
        gridDemandMW: demandMW,
        netBalanceMW,
        batterySoCPercent: db.batteryState.soc,
        batteryPowerKW: db.batteryState.currentPowerKW,
        renewableSharePercent,
        gridFrequencyHz: db.gridState.gridFrequencyHz,
        carbonOffsetTons: db.gridState.carbonOffsetTons,
        efficiencyPercent: db.gridState.efficiencyPercent,
        revenueSavedUSD: db.gridState.revenueSavedUSD,
        gridHealth: db.gridState.healthIndex
      },
      weather
    });
  } catch (error) {
    next(error);
  }
};

export const getHistoricalTelemetry = async (req, res, next) => {
  try {
    const telemetry = AIEngine.predict24HourGridProfile();
    return res.status(200).json({
      success: true,
      data: telemetry
    });
  } catch (error) {
    next(error);
  }
};
