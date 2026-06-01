# DentalOS Changelog

## 2026-05-31 — Greenfield MVP Implementation

### Added Product Shell

- Added `package.json` with:
  - `npm start` mapped to `python3 -m http.server 4173`.
  - `npm run validate` mapped to `node scripts/validate-demo.mjs`.
- Added `index.html` as the static browser entrypoint.
- Added `README.md` describing DentalOS as a dental revenue operations platform.

### Added Domain Layer

- Added `src/domain/revenueTypes.js` with agent, workflow, event, lead, task, escalation, intent, and channel constants.
- Added `src/domain/revenueRules.js` with deterministic intent classification, escalation detection, contact completeness, workflow revenue estimates, and next-action copy.
- Added `src/domain/agentPolicies.js` with agent playbooks and workflow-to-agent selection.
- Added `src/domain/revenueMetrics.js` with dashboard metric aggregation.

### Added Core Layer

- Added `src/core/PhoenixEngine.js` to orchestrate patient signals into conversations, leads, tasks, events, workflow stages, and escalation states.
- Added `src/core/RevenueWorkflowRunner.js` to run individual demo scenarios or all demo scenarios.
- Added `src/core/DashboardMetricsService.js` to expose calculated metrics from Phoenix state.
- Added `src/core/createDentalOSRuntime.js` to compose Phoenix with in-memory adapters.

### Added Infrastructure Layer

- Added `src/infrastructure/InMemoryEventBus.js` as PubSub-style office event nervous system.
- Added `src/infrastructure/InMemoryPhoenixStore.js` for in-memory conversations, leads, tasks, events, and deterministic IDs.
- Added `src/infrastructure/DemoScenarioRepository.js` with the five MVP demo scenarios.

### Added UI Layer

- Added `webview-ui/app.js` rendering:
  - revenue hero panel
  - daily metrics
  - monthly metrics
  - demo scenario launcher
  - Phoenix workflow detail panel
  - office task queue
  - Phoenix PubSub event stream
  - agent playbook panel
- Added `webview-ui/styles.css` for responsive dashboard styling.

### Added Plumbing Layer

- Added `src/utils/formatters.js` for currency, percentage, duration, identifier, and HTML escaping helpers.
- Added `src/utils/id.js` for deterministic ID formatting.

### Added Validation

- Added `scripts/validate-demo.mjs`.
- Verified `npm run validate` passes.
- Verified the full demo run creates 5 conversations, 5 leads, 5 tasks, 20 events, 1 urgent escalation task, and `$2,745` in deterministic estimated recovered revenue.