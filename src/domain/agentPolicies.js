import { buildNextAction } from "./revenueRules.js";
import { AGENT_TYPES, WORKFLOW_TYPES } from "./revenueTypes.js";

const OPTIMIZATION_LOOP = Object.freeze([
  "Capture intent",
  "Capture contact information",
  "Create next action",
  "Move patient toward appointment",
  "Escalate when appropriate",
]);

export const AGENT_PLAYBOOKS = Object.freeze({
  [AGENT_TYPES.FRONT_DESK]: Object.freeze({
    type: AGENT_TYPES.FRONT_DESK,
    label: "Front Desk Agent",
    mission: "Handle inbound inquiries, office FAQs, office information, and first-touch lead capture.",
    owns: ["inbound inquiries", "FAQs", "office information", "lead capture"],
    optimizesFor: OPTIMIZATION_LOOP,
  }),
  [AGENT_TYPES.INTAKE]: Object.freeze({
    type: AGENT_TYPES.INTAKE,
    label: "Intake Agent",
    mission: "Collect patient identity, contact details, insurance information, visit reasons, and appointment preferences.",
    owns: ["patient information", "insurance details", "visit reasons", "appointment preferences"],
    optimizesFor: OPTIMIZATION_LOOP,
  }),
  [AGENT_TYPES.CONVERSION]: Object.freeze({
    type: AGENT_TYPES.CONVERSION,
    label: "Conversion Agent",
    mission: "Turn inquiries, missed calls, and abandoned opportunities into appointment requests and office follow-up tasks.",
    owns: ["appointment conversion", "abandoned leads", "treatment follow-up"],
    optimizesFor: OPTIMIZATION_LOOP,
  }),
  [AGENT_TYPES.RECALL]: Object.freeze({
    type: AGENT_TYPES.RECALL,
    label: "Recall Agent",
    mission: "Bring inactive hygiene and recall patients back into the schedule.",
    owns: ["recall outreach", "inactive patients", "hygiene reactivation"],
    optimizesFor: OPTIMIZATION_LOOP,
  }),
  [AGENT_TYPES.REMINDER]: Object.freeze({
    type: AGENT_TYPES.REMINDER,
    label: "Reminder Agent",
    mission: "Confirm appointments, collect reschedule intent, and reduce empty-chair risk.",
    owns: ["reminder sequences", "confirmation requests", "no-show reduction"],
    optimizesFor: OPTIMIZATION_LOOP,
  }),
  [AGENT_TYPES.ESCALATION]: Object.freeze({
    type: AGENT_TYPES.ESCALATION,
    label: "Escalation Agent",
    mission: "Route emergencies, clinical questions, billing disputes, angry patients, and uncertainty to the office.",
    owns: ["emergencies", "clinical questions", "billing disputes", "angry patients", "uncertainty"],
    optimizesFor: OPTIMIZATION_LOOP,
  }),
});

const SUPPORTING_AGENTS_BY_WORKFLOW = Object.freeze({
  [WORKFLOW_TYPES.MISSED_CALL_RECOVERY]: [AGENT_TYPES.INTAKE, AGENT_TYPES.CONVERSION],
  [WORKFLOW_TYPES.NEW_PATIENT_CONVERSION]: [AGENT_TYPES.INTAKE, AGENT_TYPES.CONVERSION],
  [WORKFLOW_TYPES.TREATMENT_ACCEPTANCE_RECOVERY]: [AGENT_TYPES.ESCALATION],
  [WORKFLOW_TYPES.RECALL_AUTOMATION]: [AGENT_TYPES.CONVERSION],
  [WORKFLOW_TYPES.NO_SHOW_REDUCTION]: [AGENT_TYPES.CONVERSION],
});

export function listAgentPlaybooks() {
  return Object.values(AGENT_PLAYBOOKS);
}

export function selectAgentForWorkflow({ workflowType, classification } = {}) {
  if (classification?.requiresEscalation) {
    return AGENT_TYPES.ESCALATION;
  }

  switch (workflowType) {
    case WORKFLOW_TYPES.MISSED_CALL_RECOVERY:
      return AGENT_TYPES.FRONT_DESK;
    case WORKFLOW_TYPES.NEW_PATIENT_CONVERSION:
    case WORKFLOW_TYPES.TREATMENT_ACCEPTANCE_RECOVERY:
      return AGENT_TYPES.CONVERSION;
    case WORKFLOW_TYPES.RECALL_AUTOMATION:
      return AGENT_TYPES.RECALL;
    case WORKFLOW_TYPES.NO_SHOW_REDUCTION:
      return AGENT_TYPES.REMINDER;
    default:
      return AGENT_TYPES.FRONT_DESK;
  }
}

export function buildAgentPlan({ workflowType, classification, patient, appointmentPreference } = {}) {
  const primaryAgent = selectAgentForWorkflow({ workflowType, classification });
  const supportingAgents = classification?.requiresEscalation
    ? []
    : SUPPORTING_AGENTS_BY_WORKFLOW[workflowType] || [];
  const nextAction = buildNextAction({ workflowType, classification, patient, appointmentPreference });
  const patientName = patient?.name || "the patient";

  const escalationCopy = classification?.requiresEscalation
    ? `DentalOS detected ${classification.escalationReason}. The safest revenue operation is immediate office escalation, not automated advice.`
    : null;

  return {
    primaryAgent,
    supportingAgents,
    optimizationLoop: OPTIMIZATION_LOOP,
    nextAction,
    officeSummary: escalationCopy || `${AGENT_PLAYBOOKS[primaryAgent].label} created a revenue-recovery path for ${patientName}.`,
    patientFacingMessage: classification?.requiresEscalation
      ? "I’m going to alert the dental team right away so a person can help with this safely."
      : "Thanks — I captured your request and the office now has the information needed to move you toward an appointment.",
  };
}