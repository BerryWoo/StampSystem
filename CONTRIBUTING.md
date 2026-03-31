# Contributing Guide

Thank you for your interest in the PDF Electronic Stamp System!

## Development Setup

1. Fork and clone the repository
2. `npm install`
3. `npm run dev` to start the development server
4. Open http://localhost:5173 in your browser

## Development Workflow

1. Create a branch: `git checkout -b feature/your-feature`
2. Write code and ensure all checks pass:
   - `npm run lint` — Code linting
   - `npm run typecheck` — Type checking
   - `npm run test` — Unit tests
   - `npm run build` — Build verification
3. Submit a Pull Request

## Code Standards

- Use TypeScript strict mode
- Follow ESLint + Prettier configuration
- Use functional components with Hooks
- New features must include tests

## Commit Message Format

Use Conventional Commits:

- `feat: add xxx feature`
- `fix: resolve xxx issue`
- `docs: update xxx`
- `refactor: restructure xxx`
