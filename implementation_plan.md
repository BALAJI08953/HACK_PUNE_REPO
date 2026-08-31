# FINSHIELD Frontend Implementation Plan

**Goal**: Build a mobile-first, premium fintech frontend using React, Vite, TypeScript, Tailwind CSS, React Router, Framer Motion, and Lucide React icons. The frontend will communicate with a separate FastAPI backend via a clean REST API.

## User Review Required

> [!IMPORTANT]
> This plan outlines the file structure, key components, pages, API client, hooks, types, utilities, and basic styling. The implementation follows the specifications provided. Please approve to begin code generation.

## Open Questions

- None at this stage; the plan follows the given requirements.

## Proposed Changes

### Project Setup
- `package.json` with required dependencies.
- `vite.config.ts` for Vite configuration.
- `tsconfig.json` for TypeScript settings.
- `tailwind.config.cjs` and `postcss.config.cjs` for Tailwind.
- `index.html` entry point.

### Core Files
- `src/main.tsx` – React entry point.
- `src/App.tsx` – Router setup and layout.
- `src/index.css` – Tailwind base imports.

### API Layer (`src/api/`)
- `client.ts` – Centralized Axios instance.
- `safety.api.ts` – Safety endpoints (message, url).
- `opportunities.api.ts` – Opportunity recommendations.
- `investments.api.ts` – Comparison endpoint.
- `global.api.ts` – Placeholder for future global module.

### Types (`src/types/`)
- `api.ts` – Generic API request/response types.
- `safety.ts`, `opportunities.ts`, `investments.ts`, `global.ts` – Domain-specific interfaces.

### Hooks (`src/hooks/`)
- `useSafetyAnalysis.ts` – Handles message/url analysis.
- `useOpportunities.ts` – Fetches opportunity recommendations.
- `useComparison.ts` – Handles investment comparison logic.

### Components (`src/components/`)
- `common/` – `Button`, `Input`, `Card`, `Loader`, `ErrorBanner`.
- `navigation/` – `BottomNav`, `TopBar`.
- `dashboard/` – Home dashboard cards.
- `safety/` – MessageInput, UrlInput, RiskResultCard.
- `opportunities/` – OpportunityCard, OpportunityList.
- `investments/` – ComparisonTable.
- `global/` – Placeholder preview component.

### Pages (`src/pages/`)
- `Home.tsx` – Hero and navigation to modules.
- `Protect.tsx` – Protect module overview.
- `MessageAnalysis.tsx` – UI for message analysis.
- `UrlAnalysis.tsx` – UI for URL analysis.
- `RiskResult.tsx` – Detailed risk result view.
- `Opportunities.tsx` – Explorer input form and results.
- `OpportunityDetails.tsx` – Detailed card view.
- `Compare.tsx` – Investment comparison UI.
- `Global.tsx` – Planned global comparison preview.
- `History.tsx` – List of past analyses.
- `Settings.tsx` – Settings page.
- `NotFound.tsx` – 404 fallback.

### Utils (`src/utils/`)
- `validators.ts` – Input validation helpers.
- `formatters.ts` – Formatting functions for numbers, dates, etc.

### Assets (`src/assets/`)
- `images/` – Placeholder images.
- `icons/` – SVG icons (or use Lucide React).

### Styling and Design System
- Tailwind theme extensions for brand colors, spacing, radii, shadows.
- Consistent button, card, and typography classes.
- Accessible focus states and touch targets.

### Animation
- Use Framer Motion for page transitions, card entrance, loading spinners.

### Error Handling & Demo Mode
- Centralized error handling in hooks.
- Mock data in demo mode when `VITE_DEMO_MODE` is true.

### Development & Build
- Scripts in `package.json` for `dev`, `build`, `preview`.
- Ensure no TypeScript errors, linting passes.

## Verification Plan
- Run `npm install` and `npm run dev`.
- Verify mobile layout via Chrome dev tools (viewport 390x844).
- Check routes load without console errors.
- Simulate API calls using mock data in demo mode.
- Ensure loading, error, empty states render correctly.
- Validate accessibility (focus order, aria labels).
- Perform a full build `npm run build` and serve locally.

Once approved, we will generate the file scaffolding accordingly. display.

### Demo Mode
- Detect `import.meta.env.VITE_DEMO_MODE === "true"`.
- If enabled, API hooks return synthetic responses defined in `src/mock/demoData.ts`.
- UI prominently shows "Synthetic demo" label.

### History & Settings
- `History` page reads from `/api/v1/history` (fallback to `localStorage`).
- `Settings` page provides toggles for Demo Mode, Privacy notice, About.

### Accessibility & Performance
- Ensure all interactive elements have `aria-label`s, focus rings, and meet WCAG contrast.
- Lazy‑load images and heavy components.
- Use `framer-motion` for subtle entrance/exit animations only when `prefers-reduced-motion` is not set.

### Verification Plan
- Run `npm run dev` to verify routes load without TypeScript errors.
- Use Storybook (optional) to test component states.
- Mock API responses to test loading, error, empty states.
- Perform manual mobile viewport testing (iPhone X / Android phone size) for tap‑target size.
- Run `npm run build` to ensure production bundle size < 1 MB gzipped.

---
## Timeline (30‑hour hackathon)
1. **Hour 0‑2** – Project bootstrap, Tailwind config, API client skeleton.
2. **Hour 2‑5** – Core navigation (BottomNav, Header) and Home screen.
3. **Hour 5‑9** – Protect module: Message & URL analysis UI, hooks, demo responses.
4. **Hour 9‑12** – Explore module UI and mock recommendation logic.
5. **Hour 12‑15** – Compare module UI and comparison table.
6. **Hour 15‑18** – History & Settings pages, localStorage fallback.
7. **Hour 18‑22** – polish loading/error/empty states, animations, accessibility checks.
8. **Hour 22‑26** – Responsive tweaks, desktop enhancement, final visual polish.
9. **Hour 26‑30** – Testing, bug‑fixes, build and final demo preparation.

---
**Next Steps**: Await your approval of this implementation plan and any decisions on the open questions (brand colors, demo toggle, font). Once approved, we will start scaffolding the project and implementing the Home and Protect features.
