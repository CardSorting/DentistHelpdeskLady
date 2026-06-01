# DentalOS Architecture Ledger

## Joy-Zoning Layer Audit

### Domain Layer: `src/domain/`

Files:

- `src/domain/revenueTypes.js`
- `src/domain/revenueRules.js`
- `src/domain/agentPolicies.js`
- `src/domain/revenueMetrics.js`

Verified responsibilities:

- Defines DentalOS agent names, workflow types, revenue event types, lead statuses, task statuses, escalation reasons, patient intents, and contact channels.
- Classifies patient intent using deterministic keyword and workflow rules.
- Detects escalation cases for emergencies, clinical questions, billing disputes, angry patients, and uncertainty-style unsafe handling.
- Estimates revenue impact by workflow.
- Builds revenue-oriented next actions.
- Defines agent playbooks for `FrontDeskAgent`, `IntakeAgent`, `ConversionAgent`, `RecallAgent`, `ReminderAgent`, and `EscalationAgent`.
- Calculates dashboard metrics from events, leads, and tasks.

Dependency audit:

- Domain files import only other domain files.
- Domain files do not import UI, infrastructure, browser APIs, filesystem APIs, network APIs, or framework libraries.

### Core Layer: `src/core/`

Files:

- `src/core/PhoenixEngine.js`
- `src/core/RevenueWorkflowRunner.js`
- `src/core/DashboardMetricsService.js`
- `src/core/createDentalOSRuntime.js`

Verified responsibilities:

- `PhoenixEngine` owns workflow orchestration for patient signals.
- Phoenix creates conversations, leads, tasks, events, workflow stage, and escalation state.
- Phoenix publishes revenue events including `lead_captured`, `appointment_requested`, `appointment_confirmed`, `recall_due`, `recall_recovered`, `treatment_followup_created`, `no_show_risk_detected`, `missed_call_recovered`, `escalation_created`, and `task_created`.
- `RevenueWorkflowRunner` runs individual and all demo scenarios.
- `DashboardMetricsService` aggregates dashboard metrics through the domain metrics function.
- `createDentalOSRuntime` wires the domain/core behavior to in-memory infrastructure adapters.

Dependency audit:

- Core imports domain modules.
- Runtime composition imports infrastructure adapters from core, which is allowed by the project dependency flow for orchestration.
- Core does not render UI directly.

### Infrastructure Layer: `src/infrastructure/`

Files:

- `src/infrastructure/InMemoryEventBus.js`
- `src/infrastructure/InMemoryPhoenixStore.js`
- `src/infrastructure/DemoScenarioRepository.js`

Verified responsibilities:

- `InMemoryEventBus` implements PubSub-style event subscription and publication.
- `InMemoryPhoenixStore` stores conversations, leads, tasks, events, and deterministic IDs in memory.
- `DemoScenarioRepository` supplies the five MVP demo scenarios.

Dependency audit:

- Infrastructure imports domain constants and plumbing ID helpers.
- Infrastructure does not define business rules beyond demo data.

### UI Layer: `webview-ui/`

Files:

- `webview-ui/app.js`
- `webview-ui/styles.css`

Verified responsibilities:

- Renders the DentalOS revenue cockpit.
- Shows daily and monthly dashboard metrics.
- Shows MVP demo scenario launchers.
- Shows Phoenix workflow state.
- Shows office task queue.
- Shows PubSub event stream.
- Shows agent playbooks.
- Dispatches scenario actions into the runtime through button handlers.

Dependency audit:

- UI imports only stateless formatting utilities.
- UI does not import infrastructure adapters directly.
- UI does not implement DentalOS business rules.

### Plumbing Layer: `src/utils/`

Files:

- `src/utils/formatters.js`
- `src/utils/id.js`

Verified responsibilities:

- Currency, percentage, duration, identifier humanization, HTML escaping, and deterministic ID formatting helpers.

Dependency audit:

- Plumbing files import no other project layers.

### Entrypoint and Tooling

Files:

- `src/main.js`
- `index.html`
- `package.json`
- `README.md`
- `scripts/validate-demo.mjs`

Verified responsibilities:

- `src/main.js` creates the DentalOS runtime and renders the browser UI.
- `index.html` mounts the app and loads CSS and JavaScript modules.
- `package.json` defines `npm start` and `npm run validate`.
- `scripts/validate-demo.mjs` exercises all five demo scenarios and asserts expected workflow outputs.