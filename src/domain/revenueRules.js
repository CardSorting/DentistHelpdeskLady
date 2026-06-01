import {
  ESCALATION_REASONS,
  PATIENT_INTENTS,
  WORKFLOW_TYPES,
} from "./revenueTypes.js";

const KEYWORDS = Object.freeze({
  emergency: ["emergency", "swelling", "bleeding", "knocked out", "can't breathe", "severe pain", "abscess"],
  clinical: ["diagnose", "antibiotic", "infection", "x-ray result", "medical advice", "should i take", "is this normal"],
  billing: ["refund", "charged twice", "bill is wrong", "collections", "dispute", "claim denied"],
  angry: ["furious", "angry", "lawsuit", "never coming back", "terrible", "complaint"],
  recall: ["cleaning", "recall", "hygiene", "six month", "overdue"],
  treatment: ["crown", "implant", "filling", "root canal", "treatment plan", "recommended treatment"],
  appointment: ["appointment", "schedule", "book", "come in", "available", "tomorrow", "today"],
  insurance: ["insurance", "benefits", "delta dental", "aetna", "cigna", "ppo"],
});

const WORKFLOW_DEFAULT_INTENT = Object.freeze({
  [WORKFLOW_TYPES.MISSED_CALL_RECOVERY]: PATIENT_INTENTS.BOOK_APPOINTMENT,
  [WORKFLOW_TYPES.NEW_PATIENT_CONVERSION]: PATIENT_INTENTS.NEW_PATIENT,
  [WORKFLOW_TYPES.TREATMENT_ACCEPTANCE_RECOVERY]: PATIENT_INTENTS.TREATMENT_FOLLOWUP,
  [WORKFLOW_TYPES.RECALL_AUTOMATION]: PATIENT_INTENTS.RECALL,
  [WORKFLOW_TYPES.NO_SHOW_REDUCTION]: PATIENT_INTENTS.RESCHEDULE,
  [WORKFLOW_TYPES.ESCALATION]: PATIENT_INTENTS.UNKNOWN,
});

const DEFAULT_REVENUE_BY_WORKFLOW = Object.freeze({
  [WORKFLOW_TYPES.MISSED_CALL_RECOVERY]: 650,
  [WORKFLOW_TYPES.NEW_PATIENT_CONVERSION]: 425,
  [WORKFLOW_TYPES.TREATMENT_ACCEPTANCE_RECOVERY]: 1450,
  [WORKFLOW_TYPES.RECALL_AUTOMATION]: 220,
  [WORKFLOW_TYPES.NO_SHOW_REDUCTION]: 275,
  [WORKFLOW_TYPES.ESCALATION]: 0,
});

function normalizeText(value) {
  return String(value || "").trim().toLowerCase();
}

function findMatches(text, keywordGroup) {
  return keywordGroup.filter((keyword) => text.includes(keyword));
}

function detectEscalation(text, config) {
  const emergencyMatches = findMatches(text, KEYWORDS.emergency);
  if (emergencyMatches.length > 0) {
    const notifyOnEmergency = !config || config.escalationPolicies?.notifyManagerOnEmergency !== false;
    const isUrgentSwelling = !config || config.emergencyRules?.isUrgentOnFacialSwelling !== false;
    if (notifyOnEmergency && isUrgentSwelling) {
      return {
        escalationReason: ESCALATION_REASONS.EMERGENCY,
        matchedKeywords: emergencyMatches,
        primaryIntent: PATIENT_INTENTS.EMERGENCY,
      };
    }
  }

  const billingMatches = findMatches(text, KEYWORDS.billing);
  if (billingMatches.length > 0) {
    const notifyOnBilling = !config || config.escalationPolicies?.notifyManagerOnBillingDispute !== false;
    if (notifyOnBilling) {
      return {
        escalationReason: ESCALATION_REASONS.BILLING_DISPUTE,
        matchedKeywords: billingMatches,
        primaryIntent: PATIENT_INTENTS.BILLING,
      };
    }
  }

  const angryMatches = findMatches(text, KEYWORDS.angry);
  if (angryMatches.length > 0) {
    return {
      escalationReason: ESCALATION_REASONS.ANGRY_PATIENT,
      matchedKeywords: angryMatches,
      primaryIntent: PATIENT_INTENTS.ANGRY,
    };
  }

  const clinicalMatches = findMatches(text, KEYWORDS.clinical);
  if (clinicalMatches.length > 0) {
    return {
      escalationReason: ESCALATION_REASONS.CLINICAL_QUESTION,
      matchedKeywords: clinicalMatches,
      primaryIntent: PATIENT_INTENTS.CLINICAL,
    };
  }

  return null;
}

export function classifyPatientIntent({ message, workflowType, explicitIntent, config } = {}) {
  const normalized = normalizeText(message);
  const escalation = detectEscalation(normalized, config);

  if (escalation) {
    return {
      ...escalation,
      confidence: 0.98,
      requiresEscalation: true,
    };
  }

  if (explicitIntent) {
    return {
      primaryIntent: explicitIntent,
      escalationReason: null,
      matchedKeywords: [],
      confidence: 0.94,
      requiresEscalation: false,
    };
  }

  const intentChecks = [
    [PATIENT_INTENTS.RECALL, KEYWORDS.recall],
    [PATIENT_INTENTS.TREATMENT_FOLLOWUP, KEYWORDS.treatment],
    [PATIENT_INTENTS.INSURANCE, KEYWORDS.insurance],
    [PATIENT_INTENTS.BOOK_APPOINTMENT, KEYWORDS.appointment],
  ];

  for (const [intent, keywords] of intentChecks) {
    const matches = findMatches(normalized, keywords);
    if (matches.length > 0) {
      return {
        primaryIntent: intent,
        escalationReason: null,
        matchedKeywords: matches,
        confidence: 0.88,
        requiresEscalation: false,
      };
    }
  }

  return {
    primaryIntent: WORKFLOW_DEFAULT_INTENT[workflowType] || PATIENT_INTENTS.UNKNOWN,
    escalationReason: null,
    matchedKeywords: [],
    confidence: 0.72,
    requiresEscalation: false,
  };
}

export function hasCompleteContactInfo(patient = {}) {
  return Boolean(patient.name && (patient.phone || patient.email));
}

export function estimateRevenueForWorkflow(workflowType, overrideAmount) {
  if (Number.isFinite(overrideAmount)) {
    return overrideAmount;
  }

  return DEFAULT_REVENUE_BY_WORKFLOW[workflowType] || 0;
}

export function buildNextAction({ workflowType, classification, patient, appointmentPreference } = {}) {
  const patientName = patient?.name || "the patient";

  if (classification?.requiresEscalation) {
    return `Escalate ${patientName} to the office immediately and keep the thread open until a team member responds.`;
  }

  switch (workflowType) {
    case WORKFLOW_TYPES.MISSED_CALL_RECOVERY:
      return `Call or text ${patientName} with the captured appointment intent and offer ${appointmentPreference || "the next available slot"}.`;
    case WORKFLOW_TYPES.NEW_PATIENT_CONVERSION:
      return `Convert ${patientName} into a scheduled new-patient visit by confirming preferences, insurance, and contact details.`;
    case WORKFLOW_TYPES.TREATMENT_ACCEPTANCE_RECOVERY:
      return `Create a treatment follow-up task for ${patientName} and route clinical or financial objections to the right staff member.`;
    case WORKFLOW_TYPES.RECALL_AUTOMATION:
      return `Invite ${patientName} back for hygiene recall and notify the office when the patient shows scheduling interest.`;
    case WORKFLOW_TYPES.NO_SHOW_REDUCTION:
      return `Confirm attendance for ${patientName}; if they cannot attend, collect reschedule preferences before the chair goes empty.`;
    default:
      return `Capture intent, contact details, and a clear next action for ${patientName}.`;
  }
}