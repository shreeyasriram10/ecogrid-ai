class InMemoryDB {
  constructor() {
    this.users = new Map();
    this.telemetry = [];
    this.forecasts = new Map();
    this.batteryState = {
      soc: 78.4, // %
      soh: 96.8, // %
      capacityKWh: 2500,
      currentPowerKW: 420.5,
      status: 'DISCHARGING', // CHARGING, DISCHARGING, IDLE, DEGRADED
      temperatureC: 28.5,
      voltageV: 480.2,
      cyclesCompleted: 1420,
      targetReservePercent: 20
    };
    this.gridState = {
      demandMW: 45.2,
      solarOutputMW: 24.8,
      windOutputMW: 18.3,
      bessOutputMW: 4.2,
      gridFrequencyHz: 50.02,
      carbonOffsetTons: 1240.5,
      efficiencyPercent: 94.6,
      revenueSavedUSD: 84290,
      healthIndex: 'OPTIMAL',
      activeAlerts: [
        { id: 'ALT-101', severity: 'WARNING', title: 'Wind Gust Surge Detected', message: 'Wind speeds spiking at North Wind Farm. Pitch control auto-engaged.', timestamp: new Date().toISOString() },
        { id: 'ALT-102', severity: 'INFO', title: 'Solar Peak Reached', message: 'Photovoltaic generation exceeded forecast by 4.2% in Zone B.', timestamp: new Date().toISOString() }
      ]
    };

    // Seed default admin user
    this.users.set('admin@ecogrid.ai', {
      id: 'usr_admin_001',
      name: 'Dr. Elena Vance',
      email: 'admin@ecogrid.ai',
      passwordHash: '$2a$10$wN3Wv2Q1.4dZ7/s9h2cZeO7pPzT5e8v6X5y8r9z0w1u2v3a4b5c6d', // demo password 'admin123'
      role: 'Utility Admin',
      organization: 'National Smart Grid Command'
    });
  }

  async connect() {
    console.log('[EcoGrid DB]: InMemory High-Performance Storage Engine Initialized.');
    return true;
  }
}

export const db = new InMemoryDB();
