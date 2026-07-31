/**
 * ⚡ EcoGrid AI - REST API Client Module
 */

export class APIClient {
  static get baseURL() {
    return window.location.origin + '/api';
  }

  static get token() {
    return localStorage.getItem('ecogrid_jwt_token') || '';
  }

  static get headers() {
    return {
      'Content-Type': 'application/json',
      'Authorization': this.token ? `Bearer ${this.token}` : ''
    };
  }

  static async request(endpoint, options = {}) {
    try {
      const res = await fetch(`${this.baseURL}${endpoint}`, {
        ...options,
        headers: {
          ...this.headers,
          ...(options.headers || {})
        }
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'API Request Failed');
      }
      return data;
    } catch (err) {
      console.warn(`[API Warning]: ${endpoint}`, err.message);
      throw err;
    }
  }

  // Auth Endpoints
  static login(email, password) {
    return this.request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
  }

  static register(userData) {
    return this.request('/auth/register', { method: 'POST', body: JSON.stringify(userData) });
  }

  static getProfile() {
    return this.request('/auth/me');
  }

  static getUsers() {
    return this.request('/auth/users');
  }

  static updateUserRole(email, role) {
    return this.request('/auth/role', { method: 'PUT', body: JSON.stringify({ email, role }) });
  }


  // Energy & Telemetry
  static getRealtimeMetrics() {
    return this.request('/energy/realtime');
  }

  static getHistoricalTelemetry() {
    return this.request('/energy/telemetry');
  }

  // AI Forecasting & Scenario Simulation
  static runAIForecast(scenarioParams) {
    return this.request('/ai/forecast', { method: 'POST', body: JSON.stringify(scenarioParams) });
  }

  // Battery Storage Optimization
  static getBatteryStatus() {
    return this.request('/battery/status');
  }

  static runBatteryOptimization() {
    return this.request('/battery/optimize', { method: 'POST' });
  }

  static updateBatterySettings(settings) {
    return this.request('/battery/settings', { method: 'PUT', body: JSON.stringify(settings) });
  }

  // Grid & Alerts
  static getGridStatus() {
    return this.request('/grid/status');
  }

  static dismissAlert(alertId) {
    return this.request(`/grid/alerts/${alertId}`, { method: 'DELETE' });
  }
}
