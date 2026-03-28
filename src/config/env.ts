/**
 * Centralized Environment Configuration
 * Safe-guards against missing variables and standardizes typecasting.
 */

export const env = {
  // Google Auth
  GOOGLE_CLIENT_ID: import.meta.env.VITE_GOOGLE_CLIENT_ID || '',

  // AI
  GEMINI_API_KEY: import.meta.env.VITE_GEMINI_API_KEY || '',

  // Sheets & Calendar
  GOOGLE_SHEETS_API_KEY: import.meta.env.VITE_GOOGLE_SHEETS_API_KEY || '',
  GOOGLE_SHEET_ID: import.meta.env.VITE_GOOGLE_SHEET_ID || '',
  GOOGLE_CALENDAR_API_KEY: import.meta.env.VITE_GOOGLE_CALENDAR_API_KEY || '',

  // Analytics & Core Cloud Services
  GOOGLE_CLOUD_API_KEY: import.meta.env.VITE_GOOGLE_CLOUD_API_KEY || '',
  GOOGLE_MAPS_API_KEY: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
  GCP_PROJECT_ID: import.meta.env.VITE_GCP_PROJECT_ID || '',
  BQ_DATASET_ID: import.meta.env.VITE_BQ_DATASET_ID || '',
  BQ_TABLE_ID: import.meta.env.VITE_BQ_TABLE_ID || '',
} as const;
