import { buildAgentPlan } from "../domain/agentPolicies.js";
import {
  classifyPatientIntent,
  estimateRevenueForWorkflow,
  hasCompleteContactInfo,
} from "../domain/revenueRules.js";
import {
  LEAD_STATUSES,
  REVENUE_EVENT_TYPES,
  TASK_STATUSES,
  WORKFLOW_TYPES,
} from "../domain/revenueTypes.js";
import { HermesClient } from "../infrastructure/HermesClient.js";

const WORKFLOW_STAGE = Object.freeze({
  ACTIVE: "active",
  APPOINTMENT_REQUESTED: "appointment_requested",
  BOOKED: "booked",
  RECOVERED: "recovered",
  ESCALATED: "escalated",
  FOLLOWUP_CREATED: "followup_created",
});

function uniqueValues(values) {
  return [...new Set(values.filter(Boolean))];
}

function getLeadStatus(workflowType, classification) {
  if (classification.requiresEscalation) {
    return LEAD_STATUSES.ESCALATED;
  }

  switch (workflowType) {
    case WORKFLOW_TYPES.MISSED_CALL_RECOVERY:
      return LEAD_STATUSES.BOOKED;
    case WORKFLOW_TYPES.NEW_PATIENT_CONVERSION:
      return LEAD_STATUSES.APPOINTMENT_REQUESTED;
    case WORKFLOW_TYPES.RECALL_AUTOMATION:
      return LEAD_STATUSES.RECALLED;
    case WORKFLOW_TYPES.TREATMENT_ACCEPTANCE_RECOVERY:
      return LEAD_STATUSES.FOLLOWUP_REQUIRED;
    case WORKFLOW_TYPES.NO_SHOW_REDUCTION:
      return LEAD_STATUSES.APPOINTMENT_REQUESTED;
    default:
      return LEAD_STATUSES.CAPTURED;
  }
}

function getWorkflowStage(workflowType, classification) {
  if (classification.requiresEscalation) {
    return WORKFLOW_STAGE.ESCALATED;
  }

  switch (workflowType) {
    case WORKFLOW_TYPES.MISSED_CALL_RECOVERY:
      return WORKFLOW_STAGE.BOOKED;
    case WORKFLOW_TYPES.NEW_PATIENT_CONVERSION:
      return WORKFLOW_STAGE.APPOINTMENT_REQUESTED;
    case WORKFLOW_TYPES.RECALL_AUTOMATION:
      return WORKFLOW_STAGE.RECOVERED;
    case WORKFLOW_TYPES.TREATMENT_ACCEPTANCE_RECOVERY:
      return WORKFLOW_STAGE.FOLLOWUP_CREATED;
    case WORKFLOW_TYPES.NO_SHOW_REDUCTION:
      return WORKFLOW_STAGE.APPOINTMENT_REQUESTED;
    default:
      return WORKFLOW_STAGE.ACTIVE;
  }
}

function buildTask({ scenario, classification, agentPlan, leadId, conversationId, timestamp }) {
  const patientName = scenario.patient?.name || "Patient";
  const common = {
    leadId,
    conversationId,
    patientName,
    workflowType: scenario.workflowType,
    assignedAgent: agentPlan.primaryAgent,
    nextAction: agentPlan.nextAction,
    sourceLeak: scenario.sourceLeak,
    createdAt: timestamp,
  };

  if (classification.requiresEscalation) {
    return {
      ...common,
      title: `URGENT escalation: ${patientName}`,
      description: `Escalation reason: ${classification.escalationReason}. Do not automate clinical, emergency, billing-dispute, angry-patient, or uncertain handling.`,
      status: TASK_STATUSES.URGENT,
      priority: "urgent",
    };
  }

  switch (scenario.workflowType) {
    case WORKFLOW_TYPES.MISSED_CALL_RECOVERY:
      return {
        ...common,
        title: `Schedule recovered missed call: ${patientName}`,
        description: `Patient asked for ${scenario.appointmentPreference}. DentalOS recovered the missed call and created a booking path.`,
        status: TASK_STATUSES.READY_TO_SCHEDULE,
        priority: "high",
      };
    case WORKFLOW_TYPES.NEW_PATIENT_CONVERSION:
      return {
        ...common,
        title: `Book new patient request: ${patientName}`,
        description: `New patient details, contact information, insurance, and appointment preference are ready for front-desk confirmation.`,
        status: TASK_STATUSES.READY_TO_SCHEDULE,
        priority: "high",
      };
    case WORKFLOW_TYPES.RECALL_AUTOMATION:
      return {
        ...common,
        title: `Recover hygiene recall: ${patientName}`,
        description: `Patient is overdue and expressed interest in ${scenario.appointmentPreference}. Offer matching hygiene openings.`,
        status: TASK_STATUSES.READY_TO_SCHEDULE,
        priority: "medium",
      };
    case WORKFLOW_TYPES.TREATMENT_ACCEPTANCE_RECOVERY:
      return {
        ...common,
        title: `Follow up on unscheduled treatment: ${patientName}`,
        description: `Patient has unscheduled treatment interest. Route clinical questions to the team and offer next scheduling step.`,
        status: TASK_STATUSES.OPEN,
        priority: "high",
      };
    case WORKFLOW_TYPES.NO_SHOW_REDUCTION:
      return {
        ...common,
        title: `Prevent no-show: ${patientName}`,
        description: `Patient needs confirmation or reschedule support before the chair goes empty.`,
        status: TASK_STATUSES.OPEN,
        priority: "medium",
      };
    default:
      return {
        ...common,
        title: `Create next action: ${patientName}`,
        description: agentPlan.nextAction,
        status: TASK_STATUSES.OPEN,
        priority: "medium",
      };
  }
}

export class PhoenixEngine {
  constructor({ store, eventBus, clock = () => new Date() }) {
    this.store = store;
    this.eventBus = eventBus;
    this.clock = clock;
  }

  async processPatientSignal(scenario) {
    const timestamp = this.clock().toISOString();
    const config = this.store.getOfficeConfig();
    const classification = classifyPatientIntent({
      message: scenario.message,
      workflowType: scenario.workflowType,
      explicitIntent: scenario.explicitIntent,
      config,
    });
    const agentPlan = buildAgentPlan({
      workflowType: scenario.workflowType,
      classification,
      patient: scenario.patient,
      appointmentPreference: scenario.appointmentPreference,
    });
    const participatingAgents = uniqueValues([agentPlan.primaryAgent, ...agentPlan.supportingAgents]);

    const conversation = this.store.addConversation({
      scenarioId: scenario.id,
      workflowType: scenario.workflowType,
      channel: scenario.channel,
      patient: { ...scenario.patient },
      patientMessage: scenario.message,
      patientFacingMessage: agentPlan.patientFacingMessage,
      officeSummary: agentPlan.officeSummary,
      sourceLeak: scenario.sourceLeak,
      classification,
      agentPlan,
      participatingAgents,
      workflowStage: getWorkflowStage(scenario.workflowType, classification),
      createdAt: timestamp,
      updatedAt: timestamp,
    });

    const lead = this.store.addLead({
      conversationId: conversation.id,
      patient: { ...scenario.patient },
      status: getLeadStatus(scenario.workflowType, classification),
      intent: classification.primaryIntent,
      workflowType: scenario.workflowType,
      contactComplete: hasCompleteContactInfo(scenario.patient),
      appointmentPreference: scenario.appointmentPreference,
      insurance: scenario.patient?.insurance || null,
      revenuePotential: estimateRevenueForWorkflow(scenario.workflowType, scenario.revenuePotential),
      sourceLeak: scenario.sourceLeak,
      capturedAt: timestamp,
    });

    const task = this.store.addTask(
      buildTask({
        scenario,
        classification,
        agentPlan,
        leadId: lead.id,
        conversationId: conversation.id,
        timestamp,
      }),
    );

    this.store.updateConversation(conversation.id, {
      leadId: lead.id,
      taskIds: [task.id],
      updatedAt: timestamp,
    });

    this.publishRevenueEvents({ scenario, classification, agentPlan, conversationId: conversation.id, leadId: lead.id, taskId: task.id, timestamp });

    // Call Hermes completions API in Shadow Mode
    const hermesRecommendation = await HermesClient.generateRecommendation(scenario);
    const recommendation = this.store.addRecommendation({
      conversationId: conversation.id,
      scenarioId: scenario.id,
      timestamp: timestamp,
      hermes: hermesRecommendation,
      humanDecision: null,
      humanModified: null,
      reviewedAt: null,
      summaryRating: null
    });

    this.store.updateConversation(conversation.id, {
      recommendationId: recommendation.id,
      updatedAt: timestamp,
    });

    return {
      scenario,
      conversation: this.store.updateConversation(conversation.id, { updatedAt: timestamp }),
      lead,
      task,
      classification,
      agentPlan,
      recommendation,
    };
  }

  publishRevenueEvents({ scenario, classification, agentPlan, conversationId, leadId, taskId, timestamp }) {
    const basePayload = {
      scenarioId: scenario.id,
      workflowType: scenario.workflowType,
      conversationId,
      leadId,
      patientName: scenario.patient?.name,
      primaryAgent: agentPlan.primaryAgent,
      sourceLeak: scenario.sourceLeak,
      responseTimeSeconds: scenario.responseTimeSeconds,
      createdAt: timestamp,
    };

    this.emit({
      ...basePayload,
      type: REVENUE_EVENT_TYPES.LEAD_CAPTURED,
      label: `Captured ${scenario.patient?.name || "patient"} with ${classification.primaryIntent} intent`,
      revenueImpact: 0,
    });

    if (classification.requiresEscalation) {
      this.emit({
        ...basePayload,
        type: REVENUE_EVENT_TYPES.ESCALATION_CREATED,
        label: `Escalated ${scenario.patient?.name || "patient"} for ${classification.escalationReason}`,
        escalationReason: classification.escalationReason,
        taskId,
        revenueImpact: 0,
      });
      this.emitTaskCreated({ ...basePayload, taskId, revenueImpact: 0 });
      return;
    }

    const revenueImpact = estimateRevenueForWorkflow(scenario.workflowType, scenario.revenuePotential);

    switch (scenario.workflowType) {
      case WORKFLOW_TYPES.MISSED_CALL_RECOVERY:
        this.emit({
          ...basePayload,
          type: REVENUE_EVENT_TYPES.MISSED_CALL_RECOVERED,
          label: `Recovered missed call from ${scenario.patient?.name}`,
          revenueImpact,
        });
        this.emitAppointmentRequested(basePayload, scenario);
        this.emitAppointmentConfirmed(basePayload, scenario);
        break;
      case WORKFLOW_TYPES.NEW_PATIENT_CONVERSION:
        this.emitAppointmentRequested(basePayload, scenario, revenueImpact);
        break;
      case WORKFLOW_TYPES.RECALL_AUTOMATION:
        this.emit({
          ...basePayload,
          type: REVENUE_EVENT_TYPES.RECALL_DUE,
          label: `${scenario.patient?.name} was due for recall`,
          revenueImpact: 0,
        });
        this.emit({
          ...basePayload,
          type: REVENUE_EVENT_TYPES.RECALL_RECOVERED,
          label: `Recovered recall visit for ${scenario.patient?.name}`,
          revenueImpact,
        });
        this.emitAppointmentRequested(basePayload, scenario);
        this.emitAppointmentConfirmed(basePayload, scenario);
        break;
      case WORKFLOW_TYPES.TREATMENT_ACCEPTANCE_RECOVERY:
        this.emit({
          ...basePayload,
          type: REVENUE_EVENT_TYPES.TREATMENT_FOLLOWUP_CREATED,
          label: `Created treatment follow-up for ${scenario.patient?.name}`,
          revenueImpact,
        });
        break;
      case WORKFLOW_TYPES.NO_SHOW_REDUCTION:
        this.emit({
          ...basePayload,
          type: REVENUE_EVENT_TYPES.NO_SHOW_RISK_DETECTED,
          label: `Detected no-show risk for ${scenario.patient?.name}`,
          revenueImpact,
        });
        this.emitAppointmentConfirmed(basePayload, scenario);
        break;
      default:
        break;
    }

    this.emitTaskCreated({ ...basePayload, taskId, revenueImpact: 0 });
  }

  emitAppointmentRequested(basePayload, scenario, revenueImpact = 0) {
    this.emit({
      ...basePayload,
      type: REVENUE_EVENT_TYPES.APPOINTMENT_REQUESTED,
      label: `${scenario.patient?.name} requested ${scenario.appointmentPreference || "an appointment"}`,
      appointmentPreference: scenario.appointmentPreference,
      revenueImpact,
    });
  }

  emitAppointmentConfirmed(basePayload, scenario, revenueImpact = 0) {
    this.emit({
      ...basePayload,
      type: REVENUE_EVENT_TYPES.APPOINTMENT_CONFIRMED,
      label: `${scenario.patient?.name} moved to a booked appointment path`,
      appointmentPreference: scenario.appointmentPreference,
      revenueImpact,
    });
  }

  emitTaskCreated(payload) {
    this.emit({
      ...payload,
      type: REVENUE_EVENT_TYPES.TASK_CREATED,
      label: `Created office task for ${payload.patientName}`,
    });
  }

  emit(event) {
    const record = this.store.addEvent(event);
    this.eventBus.publish(record);
    return record;
  }
}