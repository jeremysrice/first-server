import dotenv from 'dotenv';

// Loads .env into process.env and returns the app's config values.
// Database connection setup will go in this file when the app has one.
export function loadConfig() {
  dotenv.config();
  return {
    port: process.env.PORT || 4000,
  };
}
