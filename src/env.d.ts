/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_TITLE: string;
  readonly VITE_DEFAULT_LANGUAGE: string;
  readonly VITE_ENABLE_AUTH: string;
  readonly VITE_PDF_WORKER_URL: string;
  readonly VITE_STAMPS_DIR: string;
  readonly VITE_AUTH_USERNAME: string;
  readonly VITE_AUTH_PASSWORD: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare const __AUTH_USERNAME__: string;
declare const __AUTH_PASSWORD_HASH__: string;
declare const __AUTH_ENABLED__: boolean;
