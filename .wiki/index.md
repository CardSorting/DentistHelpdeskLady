# DentalOS Sovereign Knowledge Ledger

## Current System State

DentalOS is implemented as a greenfield, static browser-based MVP demo for a **Dental Revenue Operations Platform**. The system is positioned around revenue recovery and patient conversion, not generic AI reception.

The codebase currently contains:

- A static app entrypoint at `index.html`.
- A product README at `README.md`.
- A package manifest at `package.json` with `start` and `validate` scripts.
- Domain-layer revenue operations models and rules in `src/domain/`.
- Phoenix orchestration in `src/core/`.
- In-memory demo infrastructure in `src/infrastructure/`.
- Shared stateless utilities in `src/utils/`.
- Revenue cockpit UI in `webview-ui/`.
- Validation coverage in `scripts/validate-demo.mjs`.

## Verified Product Identity

DentalOS is explicitly documented and implemented as a platform for:

- missed-call recovery
- new patient conversion
- treatment acceptance recovery
- recall automation
- no-show reduction workflow support
- escalation handling
- office task creation
- dental revenue metrics

The implementation avoids clinical diagnosis, clinical decision support, billing-system behavior, insurance-platform behavior, EHR replacement behavior, and practice-management replacement behavior.

## Ledger Files

- [`architecture.md`](./architecture.md) — layer-by-layer architecture and dependency notes.
- [`product-workflows.md`](./product-workflows.md) — implemented DentalOS workflows, agents, events, and dashboard metrics.
- [`validation.md`](./validation.md) — verified validation command and observed output.
- [`changelog.md`](./changelog.md) — factual implementation changelog.