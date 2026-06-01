# DentalOS

DentalOS is a **Dental Revenue Operations Platform** demo. It is intentionally not a generic chatbot, not clinical decision support, and not a practice-management replacement.

The MVP demonstrates how an office can recover revenue leakage from missed calls, after-hours inquiries, abandoned leads, unscheduled treatment, recall gaps, no-show risk, and front-desk overload.

## Run locally

```bash
npm start
```

Then open <http://localhost:4173>.

No package installation is required for the static demo.

## Validate the demo workflows

```bash
npm run validate
```

The validation script runs the Phoenix workflow engine through all five MVP scenarios and verifies the required revenue events, office tasks, escalations, and dashboard metrics.

## Product lens

DentalOS sells measurable outcomes:

- More booked appointments
- More new patient conversion
- More treatment follow-up
- More recall recovery
- Less no-show leakage
- Less administrative burden

## Architecture

- `src/domain/` — pure revenue operations models, business rules, agent policies, and metric calculations.
- `src/core/` — Phoenix workflow orchestration and dashboard aggregation.
- `src/infrastructure/` — in-memory PubSub/store/demo scenario adapters.
- `webview-ui/` — browser presentation for the revenue cockpit.
- `src/utils/` — stateless formatting and ID helpers.
- `.wiki/` — Sovereign Knowledge Ledger documenting verified structure and changes.