# DentalOS Product Workflow Ledger

## Implemented Revenue Workflows

### Missed Call Recovery

Demo scenario ID: `missed-call-booked-patient`

Verified behavior:

- Captures a patient signal from a missed call.
- Creates a lead with booking intent.
- Creates a ready-to-schedule office task.
- Publishes `missed_call_recovered`.
- Publishes `appointment_requested`.
- Publishes `appointment_confirmed`.
- Contributes to estimated recovered revenue.

### New Patient Conversion

Demo scenario ID: `new-patient-appointment-request`

Verified behavior:

- Captures a prospective new patient inquiry.
- Captures insurance and appointment preference data from demo scenario input.
- Creates a ready-to-schedule new-patient office task.
- Publishes `appointment_requested`.
- Contributes to estimated recovered revenue.

### Recall Automation

Demo scenario ID: `recall-patient-returns`

Verified behavior:

- Captures an overdue hygiene patient response.
- Creates a recall scheduling office task.
- Publishes `recall_due`.
- Publishes `recall_recovered`.
- Publishes `appointment_requested`.
- Publishes `appointment_confirmed`.
- Contributes to estimated recovered revenue.

### Emergency Escalation

Demo scenario ID: `emergency-inquiry-escalated`

Verified behavior:

- Detects emergency and clinical-risk language.
- Routes the case to `EscalationAgent`.
- Creates an urgent office task.
- Publishes `escalation_created`.
- Avoids automated clinical advice by using escalation copy and urgent task instructions.

### Treatment Acceptance Recovery

Demo scenario ID: `treatment-followup-office-task`

Verified behavior:

- Captures unscheduled treatment interest.
- Creates an office follow-up task.
- Publishes `treatment_followup_created`.
- Contributes to estimated recovered revenue.

## Implemented Agent System

The system defines and displays these agent playbooks:

- `FrontDeskAgent` — inbound inquiries, FAQs, office information, and lead capture.
- `IntakeAgent` — patient information, insurance details, visit reasons, appointment preferences.
- `ConversionAgent` — appointment conversion, abandoned leads, treatment follow-up.
- `RecallAgent` — recall outreach, inactive patients, hygiene reactivation.
- `ReminderAgent` — reminder sequences, confirmation requests, no-show reduction.
- `EscalationAgent` — emergencies, clinical questions, billing disputes, angry patients, uncertainty.

Every agent playbook uses the same optimization loop:

1. Capture intent.
2. Capture contact information.
3. Create next action.
4. Move patient toward appointment.
5. Escalate when appropriate.

## Implemented Phoenix Event Types

The domain event catalog includes:

- `lead_captured`
- `appointment_requested`
- `appointment_confirmed`
- `recall_due`
- `recall_recovered`
- `treatment_followup_created`
- `no_show_risk_detected`
- `missed_call_recovered`
- `escalation_created`
- `task_created`

The five MVP scenarios validated during implementation publish 20 total events.

## Implemented Dashboard Metrics

Daily metrics rendered by the UI:

- Leads captured
- Missed calls recovered
- Appointments requested
- Appointments booked
- Recalls recovered
- Treatment follow-ups
- Escalations

Monthly metrics rendered by the UI:

- Estimated revenue recovered
- Conversion rate
- No-show reduction
- Lead response time

Operational metrics calculated internally:

- Active leads
- Open tasks
- Urgent tasks
- Event count