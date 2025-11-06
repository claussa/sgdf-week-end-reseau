# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Angular 20.3.x application called "week-end-reseau-v2". This is a modern Angular project using standalone components (no NgModules), signals for state management, and the latest Angular build system.

## Development Commands

### Start Development Server
```bash
ng serve
# or
npm start
```
Server runs at `http://localhost:4200/` with hot reload.

### Build
```bash
ng build                                    # Production build
ng build --configuration development        # Development build
npm run watch                              # Build with watch mode
```
Production builds output to `dist/` with optimization and hashing enabled.

### Testing
```bash
ng test         # Run unit tests with Karma
npm test        # Same as ng test
```
Test framework: Jasmine + Karma with Chrome launcher.

### Code Generation
```bash
ng generate component component-name    # Generate new component
ng generate service service-name        # Generate new service
ng generate --help                      # See all available schematics
```

## Architecture

### Project Structure
- **Standalone Components**: No NgModules - all components are standalone with explicit imports
- **Signals**: Uses Angular signals (`signal()`) for reactive state management
- **Routing**: Router configured via `provideRouter()` in app config, routes defined in `app.routes.ts`
- **Bootstrap**: Application bootstrapped via `bootstrapApplication()` in `main.ts`

### Key Files
- `src/main.ts`: Application entry point, bootstraps the app
- `src/app/app.ts`: Root component (standalone)
- `src/app/app.config.ts`: Application configuration (providers)
- `src/app/app.routes.ts`: Route definitions
- `angular.json`: Angular CLI configuration

### TypeScript Configuration
- Strict mode enabled with comprehensive type checking
- `noImplicitReturns`, `noFallthroughCasesInSwitch`, `noImplicitOverride` all enabled
- Strict template checking enabled in Angular compiler options
- Target: ES2022

### Coding Standards
- **Prettier**: Configured with 100 character line width, single quotes
- **HTML**: Uses Angular parser for template formatting
- **Component Naming**: Use `App` class name pattern (not `AppComponent`)
- **File Naming**: Separate files for template (`.html`), styles (`.css`), and component (`.ts`)

## Node Version
Required Node version: 22 (specified in `.nvmrc`)

## Build Budgets
- Initial bundle: 500kB warning, 1MB error
- Component styles: 4kB warning, 8kB error
