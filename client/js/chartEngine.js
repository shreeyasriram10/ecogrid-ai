/**
 * ⚡ EcoGrid AI - Chart.js & Visualization Engine
 * Renders smooth animated area charts, confidence intervals, and battery SoC curves
 */

export class ChartEngine {
  constructor() {
    this.generationChart = null;
    this.batteryChart = null;
    this.forecastScenarioChart = null;
  }

  initGenerationChart(canvasId, telemetryData) {
    const ctx = document.getElementById(canvasId)?.getContext('2d');
    if (!ctx) return;

    if (this.generationChart) this.generationChart.destroy();

    const hours = telemetryData?.hours || Array.from({ length: 24 }, (_, i) => `${i}:00`);
    const solar = telemetryData?.solarCurve || [0,0,0,0,0,2,8,15,22,28,32,35,34,30,24,16,8,2,0,0,0,0,0,0];
    const wind = telemetryData?.windCurve || [18,17,16,19,21,20,18,15,14,15,16,17,18,19,21,22,23,24,22,20,19,18,18,17];
    const demand = telemetryData?.demandCurve || [22,20,19,18,20,25,32,38,40,38,35,34,35,36,38,42,45,44,40,35,30,26,24,23];

    this.generationChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: hours,
        datasets: [
          {
            label: 'Solar Output (MW)',
            data: solar,
            borderColor: '#ffea00',
            backgroundColor: 'rgba(255, 234, 0, 0.15)',
            fill: true,
            tension: 0.4,
            borderWidth: 2.5
          },
          {
            label: 'Wind Output (MW)',
            data: wind,
            borderColor: '#00e5ff',
            backgroundColor: 'rgba(0, 229, 255, 0.12)',
            fill: true,
            tension: 0.4,
            borderWidth: 2.5
          },
          {
            label: 'Grid Demand (MW)',
            data: demand,
            borderColor: '#ff1744',
            borderDash: [5, 5],
            fill: false,
            tension: 0.4,
            borderWidth: 2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: { color: '#8a99ad', font: { family: 'Outfit', size: 12 } }
          },
          tooltip: {
            mode: 'index',
            intersect: false,
            backgroundColor: 'rgba(14, 19, 31, 0.9)',
            borderColor: '#00f2fe',
            borderWidth: 1,
            titleColor: '#00f2fe',
            bodyColor: '#f0f4f8'
          }
        },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#8a99ad' } },
          y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#8a99ad' }, title: { display: true, text: 'Power (MW)', color: '#8a99ad' } }
        }
      }
    });
  }

  initBatteryChart(canvasId, scheduleData) {
    const ctx = document.getElementById(canvasId)?.getContext('2d');
    if (!ctx) return;

    if (this.batteryChart) this.batteryChart.destroy();

    const schedule = scheduleData?.schedule || [];
    const hours = schedule.map(s => s.hour);
    const soc = schedule.map(s => s.resultingSoCPercent);
    const power = schedule.map(s => s.action === 'CHARGE' ? s.powerKW : s.action === 'DISCHARGE' ? -s.powerKW : 0);

    this.batteryChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: hours,
        datasets: [
          {
            type: 'line',
            label: 'State of Charge (SoC %)',
            data: soc,
            borderColor: '#00e676',
            borderWidth: 3,
            fill: false,
            yAxisID: 'ySoC',
            tension: 0.3
          },
          {
            type: 'bar',
            label: 'Dispatch Power (kW)',
            data: power,
            backgroundColor: power.map(v => v >= 0 ? 'rgba(0, 230, 118, 0.5)' : 'rgba(255, 145, 0, 0.6)'),
            yAxisID: 'yPower'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: '#8a99ad' } }
        },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#8a99ad' } },
          ySoC: {
            type: 'linear',
            position: 'left',
            min: 0,
            max: 100,
            grid: { color: 'rgba(255,255,255,0.05)' },
            ticks: { color: '#00e676' },
            title: { display: true, text: 'SoC %', color: '#00e676' }
          },
          yPower: {
            type: 'linear',
            position: 'right',
            grid: { drawOnChartArea: false },
            ticks: { color: '#ff9100' },
            title: { display: true, text: 'Charge (+ kW) / Discharge (- kW)', color: '#ff9100' }
          }
        }
      }
    });
  }

  updateForecastScenario(canvasId, predictions) {
    const ctx = document.getElementById(canvasId)?.getContext('2d');
    if (!ctx) return;

    if (this.forecastScenarioChart) this.forecastScenarioChart.destroy();

    const solarMW = predictions.solar.forecastMW;
    const solarUpper = predictions.solar.upperBoundMW;
    const solarLower = predictions.solar.lowerBoundMW;

    const windMW = predictions.wind.forecastMW;
    const windUpper = predictions.wind.upperBoundMW;
    const windLower = predictions.wind.lowerBoundMW;

    this.forecastScenarioChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Solar PV Generation', 'Wind Turbines', 'Combined Renewable Total'],
        datasets: [
          {
            label: 'Lower Bound (95% CI)',
            data: [solarLower, windLower, Number((solarLower + windLower).toFixed(2))],
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            borderColor: 'rgba(255, 255, 255, 0.3)',
            borderWidth: 1
          },
          {
            label: 'AI Forecast (MW)',
            data: [solarMW, windMW, Number((solarMW + windMW).toFixed(2))],
            backgroundColor: ['#ffea00', '#00e5ff', '#00f2fe'],
            borderRadius: 8
          },
          {
            label: 'Upper Bound (95% CI)',
            data: [solarUpper, windUpper, Number((solarUpper + windUpper).toFixed(2))],
            backgroundColor: 'rgba(0, 242, 254, 0.2)',
            borderColor: '#00f2fe',
            borderWidth: 1
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: '#8a99ad' } }
        },
        scales: {
          x: { ticks: { color: '#f0f4f8' } },
          y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#8a99ad' }, title: { display: true, text: 'Power (MW)', color: '#8a99ad' } }
        }
      }
    });
  }
}
