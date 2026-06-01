import { listAgentPlaybooks } from "../domain/agentPolicies.js";
import { DemoScenarioRepository } from "../infrastructure/DemoScenarioRepository.js";
import { InMemoryEventBus } from "../infrastructure/InMemoryEventBus.js";
import { InMemoryPhoenixStore } from "../infrastructure/InMemoryPhoenixStore.js";
import { DashboardMetricsService } from "./DashboardMetricsService.js";
import { PhoenixEngine } from "./PhoenixEngine.js";
import { RevenueWorkflowRunner } from "./RevenueWorkflowRunner.js";

export function createDentalOSRuntime({ clock } = {}) {
  const store = new InMemoryPhoenixStore();
  const eventBus = new InMemoryEventBus();
  const scenarioRepository = new DemoScenarioRepository();
  const engine = new PhoenixEngine({ store, eventBus, clock });
  const metricsService = new DashboardMetricsService({ store });
  const runner = new RevenueWorkflowRunner({ engine, scenarioRepository, store });

  return {
    events: eventBus,
    getAgentPlaybooks: () => listAgentPlaybooks(),
    getScenarios: () => scenarioRepository.listScenarios(),
    getMetrics: () => metricsService.getMetrics(),
    getState: () => store.getSnapshot(),
    runScenario: (id) => runner.runScenario(id),
    runAllScenarios: () => runner.runAllScenarios(),
    reset: () => runner.reset(),
    getRecommendationByConversation: (convId) => store.getRecommendationByConversation(convId),
    approveRecommendation: (id, { notes = "Approved recommendation", reviewerId = "Susan", reviewTime = 10, usefulness = 5 } = {}) => {
      return store.updateRecommendation(id, {
        humanDecision: "approved",
        reviewer_notes: notes,
        reviewer_id: reviewerId,
        review_time_seconds: reviewTime,
        usefulness_rating: usefulness,
        reviewedAt: new Date().toISOString()
      });
    },
    rejectRecommendation: (id, { notes = "Rejected recommendation", reviewerId = "Susan", reviewTime = 10, usefulness = 1 } = {}) => {
      return store.updateRecommendation(id, {
        humanDecision: "rejected",
        reviewer_notes: notes,
        reviewer_id: reviewerId,
        review_time_seconds: reviewTime,
        usefulness_rating: usefulness,
        reviewedAt: new Date().toISOString()
      });
    },
    modifyRecommendation: (id, patch, { notes = "Modified recommendation", reviewerId = "Susan", correctionCategory = "Other", reviewTime = 20, usefulness = 4 } = {}) => {
      return store.updateRecommendation(id, {
        humanDecision: "modified",
        humanModified: patch,
        reviewer_notes: notes,
        reviewer_id: reviewerId,
        correction_category: correctionCategory,
        review_time_seconds: reviewTime,
        usefulness_rating: usefulness,
        reviewedAt: new Date().toISOString()
      });
    },
    rateSummary: (id, rating) => {
      return store.updateRecommendation(id, {
        summaryRating: rating
      });
    },
    getAudits: () => store.getAudits(),
    getGroundTruths: () => store.getGroundTruths(),
    getExecutionRecords: () => store.getExecutionRecords(),
    isAutomationEnabled: () => store.isAutomationEnabled(),
    setAutomationEnabled: (enabled) => store.setAutomationEnabled(enabled),
    revertExecution: (executionId) => store.revertExecution(executionId),
    approveExecution: (executionId) => store.approveExecution(executionId),
    getOfficeConfig: () => store.getOfficeConfig(),
    updateOfficeConfig: (config) => store.updateOfficeConfig(config),
    createBackup: (label) => store.createBackup(label),
    restoreBackup: (backupId) => store.restoreBackup(backupId),
    getBackups: () => store.getBackups(),
    exportBackup: (backupId) => store.exportBackup(backupId),
    getAuditVault: () => store.getAuditVault(),
    getSystemHealth: () => {
      const metrics = metricsService.getMetrics();
      return metrics.systemHealth;
    },
    getHermesHealth: () => {
      const metrics = metricsService.getMetrics();
      return metrics.hermesHealth;
    },
    getWorkflowDataset: ({ query, status } = {}) => {
      const audits = store.getAudits();
      
      const filterFn = (a) => {
        if (status && a.review_status !== status) return false;
        
        if (query) {
          const q = String(query).toLowerCase();
          const conv = store.conversations.find(c => c.id === a.conversation_id);
          const messageText = conv ? conv.patientMessage : (store.getRecommendationByConversation(a.conversation_id)?.hermes?.summary || "");
          const matchesMessage = String(messageText).toLowerCase().includes(q);
          const matchesIntent = String(a.predicted_intent || "").toLowerCase().includes(q) || String(a.actual_intent || "").toLowerCase().includes(q);
          const matchesAction = String(a.predicted_action || "").toLowerCase().includes(q) || String(a.actual_action || "").toLowerCase().includes(q);
          return matchesMessage || matchesIntent || matchesAction;
        }
        
        return true;
      };

      const filteredAudits = audits.filter(filterFn);

      const approved = filteredAudits.filter(a => a.review_status === 'approved').map(a => {
        const conv = store.conversations.find(c => c.id === a.conversation_id);
        const messageText = conv ? conv.patientMessage : (store.getRecommendationByConversation(a.conversation_id)?.hermes?.summary || "");
        return {
          id: a.id,
          message: messageText,
          predicted: {
            intent: a.predicted_intent,
            action: a.predicted_action,
            priority: a.predicted_priority,
            escalation: a.predicted_escalation
          },
          reviewer_notes: a.reviewer_notes,
          created_at: a.created_at
        };
      });

      const modified = filteredAudits.filter(a => a.review_status === 'modified').map(a => {
        const conv = store.conversations.find(c => c.id === a.conversation_id);
        const messageText = conv ? conv.patientMessage : (store.getRecommendationByConversation(a.conversation_id)?.hermes?.summary || "");
        return {
          id: a.id,
          message: messageText,
          predicted: {
            intent: a.predicted_intent,
            action: a.predicted_action,
            priority: a.predicted_priority,
            escalation: a.predicted_escalation
          },
          corrected: {
            intent: a.actual_intent,
            action: a.actual_action,
            priority: a.actual_priority,
            escalation: a.actual_escalation
          },
          reviewer_notes: a.reviewer_notes,
          created_at: a.created_at
        };
      });

      const rejected = filteredAudits.filter(a => a.review_status === 'rejected').map(a => {
        const conv = store.conversations.find(c => c.id === a.conversation_id);
        const messageText = conv ? conv.patientMessage : (store.getRecommendationByConversation(a.conversation_id)?.hermes?.summary || "");
        return {
          id: a.id,
          message: messageText,
          predicted: {
            intent: a.predicted_intent,
            action: a.predicted_action,
            priority: a.predicted_priority,
            escalation: a.predicted_escalation
          },
          reviewer_notes: a.reviewer_notes,
          created_at: a.created_at
        };
      });

      return {
        approved,
        modified,
        rejected
      };
    },
    captureInteraction: async ({ channel, message, patient, category }) => {
      let workflowType = "general-inquiry";
      const cat = String(category || "").toLowerCase();
      if (cat.includes("voicemail") || cat.includes("missed")) {
        workflowType = "missed-call";
      } else if (cat.includes("intake") || cat.includes("new patient")) {
        workflowType = "new-patient";
      } else if (cat.includes("recall")) {
        workflowType = "recall";
      } else if (cat.includes("emergency") || cat.includes("clinical")) {
        workflowType = "emergency";
      } else if (cat.includes("treatment")) {
        workflowType = "treatment-followup";
      } else if (cat.includes("billing") || cat.includes("invoice")) {
        workflowType = "billing-dispute";
      } else if (cat.includes("insurance")) {
        workflowType = "insurance-query";
      } else if (cat.includes("appointment") || cat.includes("schedule")) {
        workflowType = "appointment-scheduling";
      }

      const scenario = {
        id: `captured-${Date.now()}`,
        workflowType,
        channel: channel || "phone",
        message: message || "",
        patient: {
          name: patient?.name || "Anonymous",
          phone: patient?.phone || "",
          email: patient?.email || "",
          isExistingPatient: patient?.isExistingPatient ?? true,
          insurance: patient?.insurance || null,
        },
        sourceLeak: "Captured Interaction",
        appointmentPreference: {
          timeOfDay: "morning",
          dayOfWeek: "any"
        }
      };

      return await engine.processPatientSignal(scenario);
    }
  };
}
