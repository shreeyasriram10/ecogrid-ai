import { db } from '../database/db.js';

export const getGridStatus = async (req, res, next) => {
  try {
    return res.status(200).json({
      success: true,
      gridState: db.gridState
    });
  } catch (error) {
    next(error);
  }
};

export const dismissAlert = async (req, res, next) => {
  try {
    const { alertId } = req.params;
    db.gridState.activeAlerts = db.gridState.activeAlerts.filter(a => a.id !== alertId);
    return res.status(200).json({
      success: true,
      message: `Alert ${alertId} dismissed`,
      activeAlerts: db.gridState.activeAlerts
    });
  } catch (error) {
    next(error);
  }
};
