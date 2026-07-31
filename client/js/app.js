import { APIClient } from './api.js';
import { DigitalTwinEngine } from './digitalTwin.js';
import { ChartEngine } from './chartEngine.js';
import { initCyberCursor, initBackgroundParticles } from './uiEffects.js';

class EcoGridApp {
  constructor() {
    this.chartEngine = new ChartEngine();
    this.digitalTwin = null;
    this.currentUser = null;
    this.pollingInterval = null;

    this.init();
  }

  async init() {
    initCyberCursor();
    initBackgroundParticles();
    this.bindNavigation();
    this.bindAuthEvents();
    this.bindScenarioSliders();

    // Init Digital Twin Canvas
    this.digitalTwin = new DigitalTwinEngine('digital-twin-canvas');

    // Load initial data
    await this.fetchRealtimeData();
    await this.fetchTelemetryAndInitCharts();

    // Start live polling every 5 seconds
    this.pollingInterval = setInterval(() => this.fetchRealtimeData(), 5000);
  }

  bindNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.tab-section');

    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetTab = link.getAttribute('data-tab');

        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');

        sections.forEach(sec => {
          if (sec.id === `tab-${targetTab}`) {
            sec.style.display = 'block';
            if (targetTab === 'digital-twin' && this.digitalTwin) {
              setTimeout(() => this.digitalTwin.resizeCanvas(), 100);
            }
          } else {
            sec.style.display = 'none';
          }
        });
      });
    });

    // Theme toggle
    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const nextTheme = currentTheme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', nextTheme);
        themeBtn.innerText = nextTheme === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode';
      });
    }
  }

  bindAuthEvents() {
    const loginBtn = document.getElementById('open-login-btn');
    const modal = document.getElementById('auth-modal');
    const closeBtn = document.getElementById('close-auth-modal');
    const authForm = document.getElementById('auth-form');

    if (loginBtn && modal) {
      loginBtn.addEventListener('click', () => modal.classList.add('active'));
    }
    if (closeBtn && modal) {
      closeBtn.addEventListener('click', () => modal.classList.remove('active'));
    }

    if (authForm) {
      authForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('auth-email').value;
        const password = document.getElementById('auth-password').value;

        try {
          const res = await APIClient.login(email, password);
          if (res.success) {
            localStorage.setItem('ecogrid_jwt_token', res.token);
            this.currentUser = res.user;
            document.getElementById('user-profile-badge').innerText = `${res.user.name} (${res.user.role})`;
            modal.classList.remove('active');
            alert(`Welcome back, ${res.user.name}!`);
          }
        } catch (err) {
          alert(`Auth Error: ${err.message}`);
        }
      });
    }
  }

  bindScenarioSliders() {
    const irradianceInput = document.getElementById('slider-irradiance');
    const cloudInput = document.getElementById('slider-cloud');
    const windInput = document.getElementById('slider-wind');
    const tempInput = document.getElementById('slider-temp');

    const updateForecast = async () => {
      if (!irradianceInput) return;
      document.getElementById('val-irradiance').innerText = `${irradianceInput.value} W/m²`;
      document.getElementById('val-cloud').innerText = `${cloudInput.value} %`;
      document.getElementById('val-wind').innerText = `${windInput.value} m/s`;
      document.getElementById('val-temp').innerText = `${tempInput.value} °C`;

      try {
        const scenarioRes = await APIClient.runAIForecast({
          solarIrradianceWM2: irradianceInput.value,
          cloudCoverPercent: cloudInput.value,
          windSpeedMS: windInput.value,
          temperatureC: tempInput.value
        });

        if (scenarioRes.success) {
          this.chartEngine.updateForecastScenario('forecast-scenario-chart', scenarioRes.predictions);
          this.renderRecommendations(scenarioRes.recommendations);
        }
      } catch (err) {
        console.warn('Scenario forecast failed', err);
      }
    };

    [irradianceInput, cloudInput, windInput, tempInput].forEach(slider => {
      if (slider) slider.addEventListener('input', updateForecast);
    });
  }

  async fetchRealtimeData() {
    try {
      const data = await APIClient.getRealtimeMetrics();
      if (!data.success) return;

      const m = data.metrics;
      const w = data.weather;

      // Update KPI DOM Cards
      document.getElementById('kpi-solar-val').innerText = `${m.solarOutputMW} MW`;
      document.getElementById('kpi-wind-val').innerText = `${m.windOutputMW} MW`;
      document.getElementById('kpi-bess-val').innerText = `${m.batterySoCPercent}%`;
      document.getElementById('kpi-demand-val').innerText = `${m.gridDemandMW} MW`;
      document.getElementById('kpi-co2-val').innerText = `${m.carbonOffsetTons} T`;
      document.getElementById('kpi-revenue-val').innerText = `$${m.revenueSavedUSD.toLocaleString()}`;
      document.getElementById('kpi-renew-share').innerText = `${m.renewableSharePercent}%`;

      // Update Digital Twin power values
      if (this.digitalTwin) {
        this.digitalTwin.updateNodePower('solar', m.solarOutputMW);
        this.digitalTwin.updateNodePower('wind', m.windOutputMW);
      }

      // Update weather info
      document.getElementById('weather-temp').innerText = `${w.temperatureC} °C`;
      document.getElementById('weather-wind').innerText = `${w.windSpeedMS} m/s`;
      document.getElementById('weather-ghi').innerText = `${w.solarIrradianceWM2} W/m²`;
      document.getElementById('weather-cond').innerText = w.weatherCondition;
    } catch (err) {
      console.warn('Realtime fetch failed', err);
    }
  }

  async fetchTelemetryAndInitCharts() {
    try {
      const telemetryRes = await APIClient.getHistoricalTelemetry();
      if (telemetryRes.success) {
        this.chartEngine.initGenerationChart('generation-chart', telemetryRes.data);
      }

      const bessRes = await APIClient.runBatteryOptimization();
      if (bessRes.success) {
        this.chartEngine.initBatteryChart('battery-chart', bessRes.optimization);
      }

      // Run default scenario forecast
      const defaultForecastRes = await APIClient.runAIForecast({
        solarIrradianceWM2: 850,
        cloudCoverPercent: 15,
        windSpeedMS: 12.5,
        temperatureC: 25
      });
      if (defaultForecastRes.success) {
        this.chartEngine.updateForecastScenario('forecast-scenario-chart', defaultForecastRes.predictions);
        this.renderRecommendations(defaultForecastRes.recommendations);
      }
    } catch (err) {
      console.warn('Telemetry fetch failed', err);
    }
  }

  renderRecommendations(recommendations = []) {
    const container = document.getElementById('recommendations-container');
    if (!container) return;

    container.innerHTML = recommendations.map(r => `
      <div class="rec-card">
        <div class="rec-title">
          <span>⚡ ${r.title}</span>
          <span class="badge-pill status-optimal">${r.confidenceScore}% Confidence</span>
        </div>
        <p style="color: var(--text-muted); font-size: 0.85rem; margin: 0.4rem 0;">${r.impact}</p>
        <button class="btn-secondary" style="padding: 0.35rem 0.8rem; font-size: 0.8rem; margin-top: 0.4rem;">${r.actionLabel}</button>
      </div>
    `).join('');
  }
}

// Bootstrap app on DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
  window.ecoGridApp = new EcoGridApp();
});
