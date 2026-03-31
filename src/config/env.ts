export const env = {
  appTitle: import.meta.env.VITE_APP_TITLE || 'PDF Electronic Stamp System',
  defaultLanguage: import.meta.env.VITE_DEFAULT_LANGUAGE || 'zh',
  enableAuth: import.meta.env.VITE_ENABLE_AUTH === 'true',
  pdfWorkerUrl: import.meta.env.VITE_PDF_WORKER_URL || '',
  stampsDir: import.meta.env.VITE_STAMPS_DIR || '/stamps',
} as const;

export type EnvConfig = typeof env;
