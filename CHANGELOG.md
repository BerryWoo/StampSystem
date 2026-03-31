# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/),
and this project adheres to [Semantic Versioning](https://semver.org/).

## [2.0.0] - 2026-03-28

### Added

- Docker support with multi-stage build
- i18n support (Chinese/English)
- Custom stamp upload with multi-stamp management
- Dark mode with system preference detection
- Responsive design for mobile devices
- Zustand state management
- React Error Boundary
- ESLint + Prettier code formatting
- Vitest testing framework
- GitHub Actions CI/CD pipeline
- Environment variable configuration
- Configurable stamp library
- PDF preview performance optimization with layered canvas rendering
- Code splitting with lazy loading
- PDF Worker local bundling

### Changed

- Migrated to Zustand state management from prop drilling
- Refactored ControlPanel into modular sub-components
- Improved security model (removed hardcoded credentials)
- Updated to Ant Design 5 `items` API for Collapse component
- Unified PDF.js Worker configuration

### Removed

- Hardcoded credentials and authentication bypass
- Company-specific internal stamps
- Deprecated `Collapse.Panel` usage
