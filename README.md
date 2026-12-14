# Wiki Custom app Web

A React + TypeScript web application scaffolded with Vite.

## Tech Stack

| Layer | Choice |
|-------|--------|
| Framework | React 19.3.1 |
| Language | TypeScript 6.0.3 |
| Build tool | Vite 8.4.2 |
| Linter | ESLint 10.17.0 (flat config) |
| Formatter | Prettier 3.10.2 |
| Package manager | npm |

## Project Structure

```
wiki-custom-app-web/
├── public/              # Static assets served as-is
│   └── favicon.svg
├── src/
│   ├── assets/          # Processed static assets (images, fonts)
│   ├── components/      # Shared/reusable UI components
│   ├── hooks/           # Custom React hooks
│   ├── pages/           # Route-level page components
│   ├── types/           # Shared TypeScript type definitions
│   ├── utils/           # Pure utility functions
│   ├── App.tsx          # Root component
│   ├── App.css          # Root component styles
│   ├── main.tsx         # Application entry point
│   ├── index.css        # Global styles / CSS reset
│   └── vite-env.d.ts    # Vite type declarations
├── index.html           # HTML shell
├── vite.config.ts       # Vite configuration
├── tsconfig.json        # TypeScript project references root
├── tsconfig.app.json    # TypeScript config for src/
├── tsconfig.node.json   # TypeScript config for Vite config file
├── eslint.config.js     # ESLint flat config
└── .prettierrc          # Prettier config
```

## Getting Started

```bash
# Install dependencies
npm install

# Start the development server (http://localhost:5173)
npm run dev
```

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | Type-check then build for production |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Lint all TypeScript/TSX files |
| `npm run lint:fix` | Lint and auto-fix |
| `npm run format` | Format all files with Prettier |
| `npm run format:check` | Check formatting without writing |
| `npm run typecheck` | Type-check without emitting files |

## Path Aliases

`@` maps to the `src/` directory (configured in `vite.config.ts`).

```ts
import { MyComponent } from '@/components/MyComponent'
```

## Security Audit

Audited on 2026-12-12 using `npm audit`: **0 vulnerabilities found**.
