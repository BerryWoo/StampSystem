# PDF Electronic Stamp System

[中文文档](README_ZH.md)

A modern, full-featured PDF electronic stamping web application. Upload PDF files, configure stamp effects with real-time preview, and download stamped files — all in the browser, no backend required.

## Features

### PDF Management

- Single or multiple PDF upload with drag & drop
- Encrypted PDF support with automatic password prompt
- Batch processing with ZIP download

### Stamp Modes

- **Cross-page Seal (骑缝章)** — Split a stamp across page edges for tamper-proof binding
  - All pages / single page / double page / random page modes
  - Customizable max split count, left/right position, vertical offset
- **Normal Stamp** — Place stamps on specified pages
  - First page / last page / all pages / custom position
  - Click on preview to add multiple stamps on different pages
  - Stamp list management (view, delete individual stamps)

### Stamp Properties

- Size (mm), rotation (-180° ~ 180°), opacity (0% ~ 100%)
- Overlay mode: on top of or behind text

### UI & UX

- Dark mode with system preference detection
- i18n — Chinese / English switch
- Responsive design for mobile devices
- Keyboard shortcuts (page navigation, undo/redo, process)
- Optional authentication

## Tech Stack

| Category         | Technology                           |
| ---------------- | ------------------------------------ |
| Framework        | React 18 + TypeScript                |
| UI Library       | Ant Design 5                         |
| PDF Preview      | pdf.js (pdfjs-dist)                  |
| PDF Editing      | pdf-lib                              |
| State Management | Zustand                              |
| i18n             | i18next + react-i18next              |
| Build Tool       | Vite 5                               |
| Testing          | Vitest, Playwright                   |
| Code Quality     | ESLint, Prettier, Husky, lint-staged |
| Deployment       | Docker (Nginx), GitHub Actions CI/CD |

## Getting Started

### Prerequisites

- Node.js >= 18
- npm >= 9

### Install & Run

```bash
npm install
npm run dev
```

Visit http://localhost:5173

### Build for Production

```bash
npm run build
```

### Available Scripts

| Command                 | Description                   |
| ----------------------- | ----------------------------- |
| `npm run dev`           | Start dev server              |
| `npm run build`         | Type-check + production build |
| `npm run preview`       | Preview production build      |
| `npm run lint`          | Run ESLint                    |
| `npm run lint:fix`      | Fix ESLint issues             |
| `npm run format`        | Format with Prettier          |
| `npm run typecheck`     | TypeScript type checking      |
| `npm run test`          | Run unit tests (Vitest)       |
| `npm run test:watch`    | Watch mode tests              |
| `npm run test:coverage` | Tests with coverage           |
| `npm run test:e2e`      | E2E tests (Playwright)        |

## Usage

1. **Upload PDF** — Click or drag PDF files to the upload area
2. **Select Stamp** — Choose from the stamp library or upload a custom stamp
3. **Configure Mode** — Enable cross-page seal and/or normal stamp with desired settings
4. **Adjust Properties** — Set size, rotation, opacity
5. **Preview** — View PDF and stamp effects in real time; click on preview to place custom stamps
6. **Process** — Click "Start Stamping" to generate and download files

## Stamp Library

Default stamps are configured in `public/stamps/config.json`:

```json
[
  { "name": "Demo Official Seal", "file": "demo-official.png" },
  { "name": "Demo Signature", "file": "demo-signature.png" }
]
```

To add custom stamps: place PNG images (transparent background recommended) in `public/stamps/` and update `config.json`.

## Authentication

The app supports optional login authentication. When enabled, users must enter a username and password before accessing the application.

### Enable Authentication

1. Copy `.env.example` to `.env`
2. Set the following variables:

```bash
VITE_ENABLE_AUTH=true
VITE_AUTH_USERNAME=admin
VITE_AUTH_PASSWORD=your_password_here
```

> **Note:** The password is **SHA-256 hashed at build time** — the plaintext password never appears in the built assets. Users enter the plaintext password on the login page, which is then hashed client-side and compared with the build-time hash.

3. Rebuild the application:

```bash
npm run build
```

### Disable Authentication

Set `VITE_ENABLE_AUTH=false` or remove the variable. The login page will be skipped entirely.

## Environment Variables

Copy `.env.example` to `.env` and modify:

| Variable                | Default                     | Description                                            |
| ----------------------- | --------------------------- | ------------------------------------------------------ |
| `VITE_APP_TITLE`        | PDF Electronic Stamp System | App title                                              |
| `VITE_DEFAULT_LANGUAGE` | zh                          | Default language (zh/en)                               |
| `VITE_ENABLE_AUTH`      | false                       | Enable login authentication                            |
| `VITE_AUTH_USERNAME`    | admin                       | Auth username (requires `VITE_ENABLE_AUTH=true`)       |
| `VITE_AUTH_PASSWORD`    | —                           | Auth password, hashed at build time (requires auth on) |
| `VITE_PDF_WORKER_URL`   | —                           | Custom PDF.js worker URL                               |
| `VITE_STAMPS_DIR`       | /stamps                     | Stamp assets directory                                 |

## Deployment

### Docker (Recommended)

```bash
docker compose up -d --build
```

The app will be available at http://localhost:8080.

To use custom stamps, mount a volume:

```bash
docker run -d -p 8080:80 -v ./custom-stamps:/usr/share/nginx/html/stamps:ro pdf-stamp-web
```

### Nginx (Static Hosting)

```bash
npm run build
# Deploy the dist/ directory to your web server
```

### One-click Deployment (Ubuntu)

```bash
chmod +x pdf-stamp.sh
sudo ./pdf-stamp.sh deploy <server-ip> <username>
```

## Project Structure

```
├── public/
│   └── stamps/                  # Stamp images & config
├── src/
│   ├── components/
│   │   ├── control-panel/       # Left panel (file upload, stamp config)
│   │   │   ├── FileUpload.tsx
│   │   │   ├── SeamStampConfig.tsx
│   │   │   ├── NormalStampConfig.tsx
│   │   │   ├── StampPropertyConfig.tsx
│   │   │   └── StampManager.tsx
│   │   ├── PDFPreview.tsx       # PDF preview with coordinate picking
│   │   ├── ErrorBoundary.tsx
│   │   └── LoginPage.tsx
│   ├── config/                  # Runtime config & env
│   ├── hooks/                   # Custom React hooks
│   ├── i18n/                    # i18n setup & locale files
│   │   └── locales/
│   │       ├── en.json
│   │       └── zh.json
│   ├── services/                # Auth & stamp services
│   ├── store/                   # Zustand store
│   ├── utils/                   # PDF processing engine
│   │   └── pdfProcessor.ts
│   ├── types.ts                 # TypeScript type definitions
│   ├── App.tsx
│   └── main.tsx
├── e2e/                         # Playwright E2E tests
├── scripts/                     # Utility scripts
├── Dockerfile
├── docker-compose.yml
├── nginx.conf
└── vite.config.ts
```

## Browser Support

Chrome 80+, Firefox 75+, Safari 13+, Edge 80+

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for development setup, code standards, and PR guidelines.

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for release history.

## License

[MIT](LICENSE)
