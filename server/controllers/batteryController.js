import { db } from '../database/db.js';
import { BatteryOptimizer } from '../services/batteryOptimizer.js';
import { AIEngine } from '../services/aiEngine.js';

export const getBatteryStatus = async (req, res, next) => {
  try {
    return res.status(200).json({
      success: true,
      batteryState: db.batteryState
    });
  } catch (error) {
    next(error);
  }
};

export const runBatteryOptimization = async (req, res, next) => {
  try {
    const telemetry = AIEngine.predict24HourGridProfile();
    const result = BatteryOptimizer.optimizeDispatchSchedule(db.batteryState, [], telemetry.netSurplusCurve);

    return res.status(200).json({
      success: true,
      optimization: result
    });
  } catch (error) {
    next(error);
  }
};

export const updateBatteryParameters = async (req, res, next) => {
  try {
    const { targetReservePercent, status, dispatchMode } = req.body;
    if (targetReservePercent !== undefined) {
      db.batteryState.targetReservePercent = Number(targetReservePercent);
    }
    if (status) {
      db.batteryState.status = status;
    }
    if (dispatchMode) {
      db.batteryState.dispatchMode = dispatchMode;
    }

    return res.status(200).json({
      success: true,
      message: 'Battery parameters updated successfully',
      batteryState: db.batteryState
    });
  } catch (error) {
    next(error);
  }
};

