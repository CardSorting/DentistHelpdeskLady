export const AGENT_TYPES = Object.freeze({
  FRONT_DESK: "FrontDeskAgent",
  INTAKE: "IntakeAgent",
  CONVERSION: "ConversionAgent",
  RECALL: "RecallAgent",
  REMINDER: "ReminderAgent",
  ESCALATION: "EscalationAgent",
});

export const WORKFLOW_TYPES = Object.freeze({
  MISSED_CALL_RECOVERY: "missed_call_recovery",
  NEW_PATIENT_CONVERSION: "new_patient_conversion",
  TREATMENT_ACCEPTANCE_RECOVERY: "treatment_acceptance_recovery",
  RECALL_AUTOMATION: "recall_automation",
  NO_SHOW_REDUCTION: "no_show_reduction",
  ESCALATION: "escalation",
});

export const REVENUE_EVENT_TYPES = Object.freeze({
  LEAD_CAPTURED: "lead_captured",
  APPOINTMENT_REQUESTED: "appointment_requested",
  APPOINTMENT_CONFIRMED: "appointment_confirmed",
  RECALL_DUE: "recall_due",
  RECALL_RECOVERED: "recall_recovered",
  TREATMENT_FOLLOWUP_CREATED: "treatment_followup_created",
  NO_SHOW_RISK_DETECTED: "no_show_risk_detected",
  MISSED_CALL_RECOVERED: "missed_call_recovered",
  ESCALATION_CREATED: "escalation_created",
  TASK_CREATED: "task_created",
});

export const LEAD_STATUSES = Object.freeze({
  CAPTURED: "captured",
  QUALIFIED: "qualified",
  APPOINTMENT_REQUESTED: "appointment_requested",
  BOOKED: "booked",
  RECALLED: "recalled",
  ESCALATED: "escalated",
  FOLLOWUP_REQUIRED: "followup_required",
});

export const TASK_STATUSES = Object.freeze({
  OPEN: "open",
  READY_TO_SCHEDULE: "ready_to_schedule",
  URGENT: "urgent",
  COMPLETED: "completed",
});

export const ESCALATION_REASONS = Object.freeze({
  EMERGENCY: "emergency",
  CLINICAL_QUESTION: "clinical_question",
  BILLING_DISPUTE: "billing_dispute",
  ANGRY_PATIENT: "angry_patient",
  UNCERTAINTY: "uncertainty",
});

export const PATIENT_INTENTS = Object.freeze({
  BOOK_APPOINTMENT: "book_appointment",
  NEW_PATIENT: "new_patient",
  RECALL: "recall",
  TREATMENT_FOLLOWUP: "treatment_followup",
  RESCHEDULE: "reschedule",
  INSURANCE: "insurance",
  EMERGENCY: "emergency",
  CLINICAL: "clinical",
  BILLING: "billing",
  ANGRY: "angry",
  UNKNOWN: "unknown",
});

export const CONTACT_CHANNELS = Object.freeze({
  PHONE: "phone",
  SMS: "sms",
  WEB: "web",
  EMAIL: "email",
});