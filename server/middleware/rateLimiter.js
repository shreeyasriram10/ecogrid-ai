const requestMap = new Map();

export const rateLimiter = (options = { windowMs: 15 * 60 * 1000, max: 200 }) => {
  return (req, res, next) => {
    const ip = req.ip || req.connection.remoteAddress || '127.0.0.1';
    const now = Date.now();

    if (!requestMap.has(ip)) {
      requestMap.set(ip, { count: 1, resetTime: now + options.windowMs });
      return next();
    }

    const record = requestMap.get(ip);
    if (now > record.resetTime) {
      record.count = 1;
      record.resetTime = now + options.windowMs;
      return next();
    }

    record.count++;
    if (record.count > options.max) {
      return res.status(429).json({
        success: false,
        message: 'Too many requests from this IP. Please try again later.'
      });
    }

    next();
  };
};
