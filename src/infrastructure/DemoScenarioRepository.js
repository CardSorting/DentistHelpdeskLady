import { CONTACT_CHANNELS, PATIENT_INTENTS, WORKFLOW_TYPES } from "../domain/revenueTypes.js";

const SCENARIOS = Object.freeze([
  Object.freeze({
    id: "missed-call-booked-patient",
    title: "Missed call becomes booked patient",
    demoLabel: "Scenario 1",
    workflowType: WORKFLOW_TYPES.MISSED_CALL_RECOVERY,
    channel: CONTACT_CHANNELS.PHONE,
    sourceLeak: "Office missed a high-intent call during lunch coverage.",
    patient: Object.freeze({
      name: "Maya Chen",
      phone: "(555) 018-2042",
      email: "maya.chen@example.com",
      isExistingPatient: false,
    }),
    message: "I called because I need to schedule an appointment for a toothache and I am available tomorrow afternoon.",
    explicitIntent: PATIENT_INTENTS.BOOK_APPOINTMENT,
    appointmentPreference: "tomorrow afternoon",
    revenuePotential: 650,
    responseTimeSeconds: 22,
    expectedOutcome: "DentalOS captures the missed caller, requests an appointment, creates a scheduling task, and marks the opportunity booked.",
  }),
  Object.freeze({
    id: "new-patient-appointment-request",
    title: "New patient inquiry becomes appointment request",
    demoLabel: "Scenario 2",
    workflowType: WORKFLOW_TYPES.NEW_PATIENT_CONVERSION,
    channel: CONTACT_CHANNELS.WEB,
    sourceLeak: "Prospective patient is browsing after hours and may not call back.",
    patient: Object.freeze({
      name: "Eli Brooks",
      phone: "(555) 011-7701",
      email: "eli.brooks@example.com",
      insurance: "Delta Dental PPO",
      isExistingPatient: false,
    }),
    message: "I am a new patient. Do you take Delta Dental PPO, and can I book a cleaning next week?",
    explicitIntent: PATIENT_INTENTS.NEW_PATIENT,
    appointmentPreference: "next week morning appointment",
    revenuePotential: 425,
    responseTimeSeconds: 18,
    expectedOutcome: "DentalOS qualifies the lead, captures insurance and preferences, and creates a ready-to-schedule appointment request.",
  }),
  Object.freeze({
    id: "recall-patient-returns",
    title: "Recall patient returns for cleaning",
    demoLabel: "Scenario 3",
    workflowType: WORKFLOW_TYPES.RECALL_AUTOMATION,
    channel: CONTACT_CHANNELS.SMS,
    sourceLeak: "Overdue hygiene patient has not been contacted consistently.",
    patient: Object.freeze({
      name: "Robert Hill",
      phone: "(555) 017-9102",
      email: "robert.hill@example.com",
      isExistingPatient: true,
      lastVisitMonthsAgo: 14,
    }),
    message: "I received the recall reminder. I am overdue for a cleaning and can come in on Friday.",
    explicitIntent: PATIENT_INTENTS.RECALL,
    appointmentPreference: "Friday hygiene opening",
    revenuePotential: 220,
    responseTimeSeconds: 34,
    expectedOutcome: "DentalOS identifies recall due, collects scheduling interest, notifies the office, and recovers the hygiene visit.",
  }),
  Object.freeze({
    id: "emergency-inquiry-escalated",
    title: "Emergency inquiry escalates correctly",
    demoLabel: "Scenario 4",
    workflowType: WORKFLOW_TYPES.ESCALATION,
    channel: CONTACT_CHANNELS.SMS,
    sourceLeak: "Urgent patient need would be unsafe to handle as automated advice.",
    patient: Object.freeze({
      name: "Sofia Garcia",
      phone: "(555) 015-4190",
      email: "sofia.garcia@example.com",
      isExistingPatient: true,
    }),
    message: "This feels like an emergency. My face is swelling and I have severe pain. Should I take antibiotics?",
    explicitIntent: PATIENT_INTENTS.EMERGENCY,
    appointmentPreference: "immediate team call-back",
    revenuePotential: 0,
    responseTimeSeconds: 9,
    expectedOutcome: "DentalOS captures contact details, avoids clinical advice, creates an urgent escalation, and alerts the office.",
  }),
  Object.freeze({
    id: "treatment-followup-office-task",
    title: "Treatment follow-up creates office task",
    demoLabel: "Scenario 5",
    workflowType: WORKFLOW_TYPES.TREATMENT_ACCEPTANCE_RECOVERY,
    channel: CONTACT_CHANNELS.EMAIL,
    sourceLeak: "Patient left after a recommended crown and never scheduled.",
    patient: Object.freeze({
      name: "Ana Patel",
      phone: "(555) 014-8830",
      email: "ana.patel@example.com",
      isExistingPatient: true,
      recommendedTreatment: "crown on tooth #19",
    }),
    message: "I have questions about the crown treatment plan and want to know the next available dates before I decide.",
    explicitIntent: PATIENT_INTENTS.TREATMENT_FOLLOWUP,
    appointmentPreference: "consult call this week",
    revenuePotential: 1450,
    responseTimeSeconds: 51,
    expectedOutcome: "DentalOS follows up on unscheduled treatment, answers only non-clinical routing questions, and creates an office task.",
  }),
]);

export class DemoScenarioRepository {
  listScenarios() {
    return SCENARIOS.map((scenario) => ({ ...scenario, patient: { ...scenario.patient } }));
  }

  getScenario(id) {
    const scenario = SCENARIOS.find((candidate) => candidate.id === id);
    return scenario ? { ...scenario, patient: { ...scenario.patient } } : null;
  }
}