# DentalOS Validation Ledger

## Validation Command

The following command was executed successfully from the project root:

```bash
npm run validate
```

## Observed Result

The command executed `node scripts/validate-demo.mjs` and printed:

```text
DentalOS demo validation passed.
```

## Verified Assertions

The validation script verifies:

- All five MVP demo scenarios run.
- Phoenix owns five conversations after a full demo run.
- Phoenix captures five leads after a full demo run.
- Phoenix creates five office tasks after a full demo run.
- The missed-call scenario publishes `missed_call_recovered`.
- The missed-call scenario publishes `appointment_confirmed`.
- The new-patient scenario publishes `appointment_requested`.
- The recall scenario publishes `recall_due`.
- The recall scenario publishes `recall_recovered`.
- The emergency scenario publishes `escalation_created`.
- The treatment scenario publishes `treatment_followup_created`.
- Emergency escalation creates an urgent office task.
- The urgent task prohibits automated clinical handling.
- Treatment follow-up creates an office task.
- Dashboard daily metrics match the deterministic demo run.
- Dashboard monthly estimated recovered revenue equals `$2,745` for the deterministic demo run.
- Dashboard conversion rate equals `0.6` for the deterministic demo run.

## Observed Metrics Snapshot

The successful validation run reported:

```json
{
  "daily": {
    "leadsCaptured": 5,
    "missedCallsRecovered": 1,
    "appointmentsRequested": 3,
    "appointmentsBooked": 2,
    "recallsRecovered": 1,
    "treatmentFollowups": 1,
    "escalations": 1
  },
  "monthly": {
    "estimatedRevenueRecovered": 2745,
    "conversionRate": 0.6,
    "noShowReduction": 0,
    "leadResponseTimeSeconds": 27
  },
  "operational": {
    "activeLeads": 5,
    "openTasks": 5,
    "urgentTasks": 1,
    "eventCount": 20
  }
}
```

## Validation Scope Note

The validation is deterministic and exercises the in-memory Phoenix runtime. It does not test external practice-management integrations, phone/SMS gateways, EHR systems, billing systems, insurance platforms, or clinical decision support because those systems are intentionally outside this MVP implementation.