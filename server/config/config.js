import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET || 'ecogrid_super_secret_jwt_key_2026_mit_sih_hackathon',
  jwtExpiresIn: '7d',
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/ecogrid_ai',
  openWeatherApiKey: process.env.OPENWEATHER_API_KEY || 'mock_openweather_key',
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379'
};
