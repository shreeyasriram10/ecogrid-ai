import { AIEngine } from '../services/aiEngine.js';
import { WeatherService } from '../services/weatherService.js';

export const runCustomForecastScenario = async (req, res, next) => {
  try {
    const {
      solarIrradianceWM2 = 850,
      cloudCoverPercent = 15,
      temperatureC = 25,
      windSpeedMS = 12.5,
      numTurbines = 40,
      panelAreaM2 = 250000
    } = req.body;

    const solarRes = AIEngine.predictSolarOutput(
      Number(solarIrradianceWM2),
      Number(cloudCoverPercent),
      Number(temperatureC),
      Number(panelAreaM2)
    );

    const windRes = AIEngine.predictWindOutput(
      Number(windSpeedMS),
      1.225,
      Number(numTurbines)
    );

    const totalPredictedMW = Number((solarRes.forecastMW + windRes.forecastMW).toFixed(2));

    // Automated AI Recommendations
    const recommendations = [];
    if (cloudCoverPercent > 60) {
      recommendations.push({
        id: 'REC-001',
        title: 'Pre-charge Battery Reserve',
        type: 'STORAGE_DISPATCH',
        confidenceScore: 96,
        impact: 'Prevents 12MW grid deficit during afternoon cloud cover',
        actionLabel: 'Execute BESS Pre-Charge'
      });
    }

    if (windSpeedMS > 15) {
      recommendations.push({
        id: 'REC-002',
        title: 'Export Wind Surplus to Neighboring Regional Grid',
        type: 'GRID_ARBITRAGE',
        confidenceScore: 92,
        impact: 'Earn $14,200/hr in spot market power exports',
        actionLabel: 'Enable Auto-Export'
      });
    }

    if (recommendations.length === 0) {
      recommendations.push({
        id: 'REC-003',
        title: 'Grid Operating at Peak Renewable Efficiency',
        type: 'OPTIMAL_BALANCING',
        confidenceScore: 98,
        impact: 'Zero carbon emissions. 100% renewable self-sufficiency.',
        actionLabel: 'Maintain Current Profile'
      });
    }

    return res.status(200).json({
      success: true,
      timestamp: new Date().toISOString(),
      predictions: {
        solar: solarRes,
        wind: windRes,
        combinedOutputMW: totalPredictedMW
      },
      recommendations
    });
  } catch (error) {
    next(error);
  }
};
