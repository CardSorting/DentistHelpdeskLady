import fs from "node:fs";
import path from "node:path";
import { makeId } from "../utils/id.js";

const DB_DIR = "/Users/bozoegg/Desktop/DentistHelpdeskLady/data";
const DB_FILE = path.join(DB_DIR, "office_db.json");
const BACKUPS_FILE = path.join(DB_DIR, "backups.json");

export class InMemoryPhoenixStore {
  constructor() {
    this.counters = new Map();
    this.conversations = [];
    this.leads = [];
    this.tasks = [];
    this.events = [];
    this.recommendations = [];
    this.audits = [];
    this.groundTruths = [];
    this.executionRecords = [];
    this.auditVault = [];
    this.backups = [];
    this.automationEnabled = true;
    this.officeConfig = this.getDefaultOfficeConfig();
    this.loadState();
  }

  getDefaultOfficeConfig() {
    return {
      officeName: "DentalOS Default Practice",
      officeHours: { start: "08:00", end: "17:00", days: ["monday", "tuesday", "wednesday", "thursday", "friday"] },
      escalationPolicies: { notifyManagerOnEmergency: true, notifyManagerOnBillingDispute: true },
      schedulingPolicies: { hygieneSlotMinutes: 60, consultationSlotMinutes: 30 },
      communicationPreferences: { SMS: true, Email: true, PhoneCall: true },
      reminderPolicies: { sendRecallRemindersDaysBefore: 14 },
      emergencyRules: { isUrgentOnFacialSwelling: true }
    };
  }

  getOfficeConfig() {
    return { ...this.officeConfig };
  }

  updateOfficeConfig(config) {
    this.officeConfig = {
      ...this.officeConfig,
      ...config
    };
    this.saveState();
    this.addVaultEntry("Office Configuration Updated", `Updated settings for hours/policies`, "Susan");
    return this.officeConfig;
  }

  loadState() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const fileContent = fs.readFileSync(DB_FILE, "utf-8");
        const data = JSON.parse(fileContent);
        this.conversations = data.conversations || [];
        this.leads = data.leads || [];
        this.tasks = data.tasks || [];
        this.events = data.events || [];
        this.recommendations = data.recommendations || [];
        this.audits = data.audits || [];
        this.groundTruths = data.groundTruths || [];
        this.executionRecords = data.executionRecords || [];
        this.automationEnabled = data.automationEnabled !== false;
        this.officeConfig = data.officeConfig || this.getDefaultOfficeConfig();
        this.auditVault = data.auditVault || [];
        this.counters = new Map(Object.entries(data.counters || {}));
      } else {
        this.reset();
      }

      if (fs.existsSync(BACKUPS_FILE)) {
        const backupsContent = fs.readFileSync(BACKUPS_FILE, "utf-8");
        this.backups = JSON.parse(backupsContent) || [];
      } else {
        this.backups = [];
      }
    } catch (err) {
      console.error("Failed to load state from disk, starting fresh:", err);
      this.reset();
    }
  }

  saveState() {
    try {
      if (!fs.existsSync(DB_DIR)) {
        fs.mkdirSync(DB_DIR, { recursive: true });
      }
      const data = {
        conversations: this.conversations,
        leads: this.leads,
        tasks: this.tasks,
        events: this.events,
        recommendations: this.recommendations,
        audits: this.audits,
        groundTruths: this.groundTruths,
        executionRecords: this.executionRecords,
        automationEnabled: this.automationEnabled,
        officeConfig: this.officeConfig,
        auditVault: this.auditVault,
        counters: Object.fromEntries(this.counters.entries())
      };
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
    } catch (err) {
      console.error("Failed to save state to disk:", err);
    }
  }

  reset() {
    this.counters = new Map();
    this.conversations = [];
    this.leads = [];
    this.tasks = [];
    this.events = [];
    this.recommendations = [];
    this.audits = [];
    this.groundTruths = [];
    this.executionRecords = [];
    this.auditVault = [];
    this.automationEnabled = true;
    this.officeConfig = this.getDefaultOfficeConfig();
    this.initMockHistory();
    this.saveState();
    this.addVaultEntry("Database Reset", "System database reset to seed defaults", "System");
  }

  nextId(prefix) {
    const current = this.counters.get(prefix) || 0;
    const next = current + 1;
    this.counters.set(prefix, next);
    return makeId(prefix, next);
  }

  addConversation(conversation) {
    const record = {
      id: this.nextId("conversation"),
      ...conversation,
    };
    this.conversations.unshift(record);
    this.saveState();
    return record;
  }

  updateConversation(id, patch) {
    const index = this.conversations.findIndex((conversation) => conversation.id === id);
    if (index === -1) {
      return null;
    }

    this.conversations[index] = {
      ...this.conversations[index],
      ...patch,
    };
    this.saveState();
    return this.conversations[index];
  }

  addLead(lead) {
    const record = {
      id: this.nextId("lead"),
      ...lead,
    };
    this.leads.unshift(record);
    this.saveState();
    return record;
  }

  updateLead(id, patch) {
    const index = this.leads.findIndex((lead) => lead.id === id);
    if (index === -1) {
      return null;
    }

    this.leads[index] = {
      ...this.leads[index],
      ...patch,
    };
    this.saveState();
    return this.leads[index];
  }

  addTask(task) {
    const record = {
      id: this.nextId("task"),
      ...task,
    };
    this.tasks.unshift(record);
    this.saveState();
    return record;
  }

  updateTask(id, patch) {
    const index = this.tasks.findIndex((task) => task.id === id);
    if (index === -1) {
      return null;
    }

    this.tasks[index] = {
      ...this.tasks[index],
      ...patch,
    };
    this.saveState();
    return this.tasks[index];
  }

  addEvent(event) {
    const record = {
      id: this.nextId("event"),
      ...event,
    };
    this.events.unshift(record);
    this.saveState();
    return record;
  }

  getSnapshot() {
    return {
      conversations: [...this.conversations],
      leads: [...this.leads],
      tasks: [...this.tasks],
      events: [...this.events],
      recommendations: [...this.recommendations],
      audits: [...this.audits],
      groundTruths: [...this.groundTruths],
      executionRecords: [...this.executionRecords],
    };
  }

  addRecommendation(recommendation) {
    const record = {
      id: this.nextId("recommendation"),
      ...recommendation,
    };
    this.recommendations.unshift(record);

    const isSynthetic = !String(record.scenarioId || "").startsWith("captured-");

    // Also seed a pending audit row
    const auditData = {
      id: this.nextId("audit"),
      conversation_id: record.conversationId,
      predicted_intent: record.hermes?.intent,
      actual_intent: null,
      predicted_action: record.hermes?.recommended_action,
      actual_action: null,
      predicted_priority: record.hermes?.priority,
      actual_priority: null,
      predicted_escalation: record.hermes?.escalate === true || record.hermes?.escalate === 'true',
      actual_escalation: null,
      confidence: record.hermes?.confidence,
      review_status: null,
      reviewer_notes: "",
      created_at: record.timestamp || new Date().toISOString(),
      is_synthetic: isSynthetic
    };
    this.audits.unshift(auditData);

    if (!isSynthetic) {
      const gtData = {
        id: this.nextId("groundtruth"),
        interaction_id: record.conversationId,
        predicted_intent: record.hermes?.intent,
        actual_intent: null,
        predicted_action: record.hermes?.recommended_action,
        actual_action: null,
        predicted_priority: record.hermes?.priority,
        actual_priority: null,
        predicted_escalation: record.hermes?.escalate === true || record.hermes?.escalate === 'true',
        actual_escalation: null,
        confidence: record.hermes?.confidence,
        review_status: null,
        reviewer_id: null,
        notes: "",
        correction_category: null,
        review_time_seconds: 0,
        usefulness_rating: 0,
        created_at: record.timestamp || new Date().toISOString()
      };
      this.groundTruths.unshift(gtData);

      const tierInfo = this.getTierInfo(record.hermes?.recommended_action, record.hermes?.intent);
      if (tierInfo.tier === 1) {
        this.executionRecords.unshift({
          id: this.nextId("execution"),
          workflow_id: record.conversationId,
          action_type: tierInfo.actionType,
          recommendation_id: record.id,
          confidence: record.hermes?.confidence || 0,
          execution_status: this.automationEnabled ? "executed" : "pending",
          created_at: record.timestamp || new Date().toISOString(),
          reviewed_by: null,
          review_status: null,
          rollback_available: this.automationEnabled ? true : false
        });
      } else if (tierInfo.tier === 2) {
        this.executionRecords.unshift({
          id: this.nextId("execution"),
          workflow_id: record.conversationId,
          action_type: tierInfo.actionType,
          recommendation_id: record.id,
          confidence: record.hermes?.confidence || 0,
          execution_status: "pending",
          created_at: record.timestamp || new Date().toISOString(),
          reviewed_by: null,
          review_status: null,
          rollback_available: false
        });
      }
    }

    this.saveState();
    return record;
  }

  updateRecommendation(id, patch) {
    const index = this.recommendations.findIndex((r) => r.id === id);
    if (index === -1) {
      return null;
    }
    this.recommendations[index] = {
      ...this.recommendations[index],
      ...patch,
    };

    const rec = this.recommendations[index];
    const isSynthetic = !String(rec.scenarioId || "").startsWith("captured-");

    // Sync to audits
    let auditIndex = this.audits.findIndex(a => a.conversation_id === rec.conversationId);
    
    // Create actual values based on human decision
    let actual_intent = rec.hermes?.intent;
    let actual_action = rec.hermes?.recommended_action;
    let actual_priority = rec.hermes?.priority;
    let actual_escalation = rec.hermes?.escalate === true || rec.hermes?.escalate === 'true';

    if (rec.humanDecision === 'modified' && rec.humanModified) {
      actual_intent = rec.humanModified.intent ?? actual_intent;
      actual_action = rec.humanModified.recommended_action ?? actual_action;
      actual_priority = rec.humanModified.priority ?? actual_priority;
      actual_escalation = rec.humanModified.escalate === true || rec.humanModified.escalate === 'true';
    } else if (rec.humanDecision === 'rejected') {
      actual_intent = "None";
      actual_action = "None";
      actual_priority = "Low";
      actual_escalation = false;
    }

    const auditData = {
      conversation_id: rec.conversationId,
      predicted_intent: rec.hermes?.intent,
      actual_intent: actual_intent,
      predicted_action: rec.hermes?.recommended_action,
      actual_action: actual_action,
      predicted_priority: rec.hermes?.priority,
      actual_priority: actual_priority,
      predicted_escalation: rec.hermes?.escalate === true || rec.hermes?.escalate === 'true',
      actual_escalation: actual_escalation,
      confidence: rec.hermes?.confidence,
      review_status: rec.humanDecision,
      reviewer_notes: patch.reviewer_notes || (rec.humanDecision === 'approved' ? "Approved recommendation" : rec.humanDecision === 'modified' ? "Modified by user" : "Rejected by user"),
      created_at: rec.timestamp,
      is_synthetic: isSynthetic
    };

    if (auditIndex !== -1) {
      this.audits[auditIndex] = {
        ...this.audits[auditIndex],
        ...auditData
      };
    } else {
      this.audits.unshift({
        id: this.nextId("audit"),
        ...auditData
      });
    }

    // Sync to groundTruths
    if (!isSynthetic) {
      let gtIndex = this.groundTruths.findIndex(g => g.interaction_id === rec.conversationId);
      const gtData = {
        interaction_id: rec.conversationId,
        predicted_intent: rec.hermes?.intent,
        actual_intent: actual_intent,
        predicted_action: rec.hermes?.recommended_action,
        actual_action: actual_action,
        predicted_priority: rec.hermes?.priority,
        actual_priority: actual_priority,
        predicted_escalation: rec.hermes?.escalate === true || rec.hermes?.escalate === 'true',
        actual_escalation: actual_escalation,
        confidence: rec.hermes?.confidence,
        review_status: rec.humanDecision,
        reviewer_id: patch.reviewer_id || "Susan",
        notes: patch.reviewer_notes || (rec.humanDecision === 'approved' ? "Approved recommendation" : rec.humanDecision === 'modified' ? "Modified by user" : "Rejected by user"),
        correction_category: patch.correction_category || null,
        review_time_seconds: patch.review_time_seconds || 0,
        usefulness_rating: patch.usefulness_rating || 0,
        created_at: rec.timestamp
      };

      if (gtIndex !== -1) {
        this.groundTruths[gtIndex] = {
          ...this.groundTruths[gtIndex],
          ...gtData
        };
      } else {
        this.groundTruths.unshift({
          id: this.nextId("groundtruth"),
          ...gtData
        });
      }

      const reviewerId = patch.reviewer_id || "Susan";
      this.executionRecords.forEach(ex => {
        if (ex.recommendation_id === rec.id) {
          if (rec.humanDecision === 'approved') {
            ex.execution_status = 'reviewed';
            ex.review_status = 'approved';
            ex.reviewed_by = reviewerId;
          } else if (rec.humanDecision === 'modified') {
            ex.execution_status = 'reviewed';
            ex.review_status = 'modified';
            ex.reviewed_by = reviewerId;
          } else if (rec.humanDecision === 'rejected') {
            ex.execution_status = 'reverted';
            ex.review_status = 'rejected';
            ex.reviewed_by = reviewerId;
          }
        }
      });
    }

    this.saveState();
    return this.recommendations[index];
  }

  getRecommendation(id) {
    return this.recommendations.find((r) => r.id === id) || null;
  }

  getRecommendationByConversation(conversationId) {
    return this.recommendations.find((r) => r.conversationId === conversationId) || null;
  }

  addAudit(audit) {
    const record = {
      id: this.nextId("audit"),
      created_at: new Date().toISOString(),
      ...audit,
    };
    this.audits.unshift(record);
    this.saveState();
    return record;
  }

  getAudits() {
    return [...this.audits];
  }

  getGroundTruths() {
    return [...this.groundTruths];
  }

  getExecutionRecords() {
    return [...this.executionRecords];
  }

  isAutomationEnabled() {
    return this.automationEnabled;
  }

  setAutomationEnabled(enabled) {
    this.automationEnabled = enabled;
    this.saveState();
    this.addVaultEntry("Kill Switch Toggled", enabled ? "Automation enabled (Kill switch OFF)" : "Automation disabled (Kill switch ON)", "Susan");
  }

  addVaultEntry(action, details, reviewer = "System") {
    const entry = {
      id: this.nextId("vault"),
      action,
      details,
      reviewer,
      timestamp: new Date().toISOString()
    };
    this.auditVault.unshift(entry);
    this.saveState();
    return entry;
  }

  getAuditVault() {
    return [...this.auditVault];
  }

  saveBackups() {
    try {
      if (!fs.existsSync(DB_DIR)) {
        fs.mkdirSync(DB_DIR, { recursive: true });
      }
      fs.writeFileSync(BACKUPS_FILE, JSON.stringify(this.backups, null, 2), "utf-8");
    } catch (err) {
      console.error("Failed to save backups to disk:", err);
    }
  }

  createBackup(label) {
    const backupId = this.nextId("backup");
    const snapshot = {
      conversations: JSON.parse(JSON.stringify(this.conversations)),
      leads: JSON.parse(JSON.stringify(this.leads)),
      tasks: JSON.parse(JSON.stringify(this.tasks)),
      events: JSON.parse(JSON.stringify(this.events)),
      recommendations: JSON.parse(JSON.stringify(this.recommendations)),
      audits: JSON.parse(JSON.stringify(this.audits)),
      groundTruths: JSON.parse(JSON.stringify(this.groundTruths)),
      executionRecords: JSON.parse(JSON.stringify(this.executionRecords)),
      automationEnabled: this.automationEnabled,
      officeConfig: JSON.parse(JSON.stringify(this.officeConfig)),
      auditVault: JSON.parse(JSON.stringify(this.auditVault)),
      counters: Object.fromEntries(this.counters.entries())
    };
    const newBackup = {
      id: backupId,
      label: label || `Backup ${new Date().toLocaleString()}`,
      timestamp: new Date().toISOString(),
      state: snapshot
    };
    this.backups.unshift(newBackup);
    this.saveBackups();
    this.addVaultEntry("Backup Created", `Created backup "${newBackup.label}"`, "Susan");
    return newBackup;
  }

  restoreBackup(backupId) {
    const backup = this.backups.find(b => b.id === backupId);
    if (!backup) {
      throw new Error(`Backup with ID ${backupId} not found`);
    }
    const state = backup.state;
    this.conversations = JSON.parse(JSON.stringify(state.conversations || []));
    this.leads = JSON.parse(JSON.stringify(state.leads || []));
    this.tasks = JSON.parse(JSON.stringify(state.tasks || []));
    this.events = JSON.parse(JSON.stringify(state.events || []));
    this.recommendations = JSON.parse(JSON.stringify(state.recommendations || []));
    this.audits = JSON.parse(JSON.stringify(state.audits || []));
    this.groundTruths = JSON.parse(JSON.stringify(state.groundTruths || []));
    this.executionRecords = JSON.parse(JSON.stringify(state.executionRecords || []));
    this.automationEnabled = state.automationEnabled !== false;
    this.officeConfig = JSON.parse(JSON.stringify(state.officeConfig || this.getDefaultOfficeConfig()));
    this.auditVault = JSON.parse(JSON.stringify(state.auditVault || []));
    this.counters = new Map(Object.entries(state.counters || {}));
    
    this.saveState();
    this.addVaultEntry("Backup Restored", `Restored backup "${backup.label}"`, "Susan");
    return true;
  }

  exportBackup(backupId) {
    const backup = this.backups.find(b => b.id === backupId);
    if (!backup) {
      throw new Error(`Backup with ID ${backupId} not found`);
    }
    return JSON.stringify(backup, null, 2);
  }

  getBackups() {
    return this.backups.map(b => ({
      id: b.id,
      label: b.label,
      timestamp: b.timestamp
    }));
  }

  revertExecution(executionId) {
    const exIndex = this.executionRecords.findIndex(e => e.id === executionId);
    if (exIndex === -1) return null;
    
    const ex = this.executionRecords[exIndex];
    ex.execution_status = 'reverted';
    ex.review_status = 'rejected';
    ex.reviewed_by = ex.reviewed_by || "Susan";
    
    const rec = this.getRecommendation(ex.recommendation_id);
    if (rec && rec.conversationId) {
      const tasks = this.tasks.filter(t => t.conversationId === rec.conversationId);
      tasks.forEach(task => {
        this.updateTask(task.id, {
          status: 'reverted',
          description: task.description + " (EXECUTIVE ACTION REVERTED BY STAFF)"
        });
      });
      this.updateRecommendation(rec.id, {
        humanDecision: 'rejected',
        reviewer_id: ex.reviewed_by,
        reviewer_notes: "Action reverted by staff"
      });
    }
    
    this.saveState();
    this.addVaultEntry("Execution Reverted", `Reverted execution action for ID ${executionId}`, ex.reviewed_by);
    return ex;
  }

  approveExecution(executionId) {
    const exIndex = this.executionRecords.findIndex(e => e.id === executionId);
    if (exIndex === -1) return null;
    
    const ex = this.executionRecords[exIndex];
    ex.execution_status = 'reviewed';
    ex.review_status = 'approved';
    ex.reviewed_by = ex.reviewed_by || "Susan";
    
    const rec = this.getRecommendation(ex.recommendation_id);
    if (rec && rec.humanDecision === null) {
      this.updateRecommendation(rec.id, {
        humanDecision: 'approved',
        reviewer_id: ex.reviewed_by,
        reviewer_notes: "Approved and executed draft output"
      });
    }
    
    this.saveState();
    this.addVaultEntry("Execution Approved", `Approved execution action for ID ${executionId}`, ex.reviewed_by);
    return ex;
  }

  getTierInfo(action, intent) {
    const act = String(action || "").toLowerCase();
    const int = String(intent || "").toLowerCase();

    if (act.includes("schedule") || act.includes("book") || act.includes("billing") || act.includes("clinical") || act.includes("treatment") || act.includes("emergency") || act.includes("escalate")) {
      return { tier: 3, actionType: "Prohibited Action Execution", rollbackAvailable: false };
    }
    
    if (act.includes("contact") || act.includes("request") || act.includes("reminder") || act.includes("draft") || act.includes("email") || act.includes("sms") || act.includes("notify")) {
      return { tier: 2, actionType: "SMS/Email Draft Preparation", rollbackAvailable: false };
    }

    return { tier: 1, actionType: "Autonomous Task Creation", rollbackAvailable: true };
  }

  initMockHistory() {
    const baseTemplates = [
      {
        summary: "Existing patient requesting hygiene appointment. Overdue by 12 months.",
        intent: "Recall Appointment",
        action: "Schedule cleaning",
        priority: "Normal",
        escalate: false
      },
      {
        summary: "Urgent emergency report of facial swelling and severe toothache.",
        intent: "Emergency",
        action: "Escalate to office manager",
        priority: "Urgent",
        escalate: true
      },
      {
        summary: "Patient cancelling appointment tomorrow due to travel.",
        intent: "Cancellation Request",
        action: "Contact patient",
        priority: "Normal",
        escalate: false
      },
      {
        summary: "Patient requesting to reschedule filling from Tuesday to Thursday.",
        intent: "Reschedule Request",
        action: "Contact patient",
        priority: "Normal",
        escalate: false
      },
      {
        summary: "Patient asking to verify if Cigna PPO is accepted.",
        intent: "Insurance Question",
        action: "Verify insurance",
        priority: "Normal",
        escalate: false
      },
      {
        summary: "Patient disputing billing charge on statement.",
        intent: "Billing Question",
        action: "Escalate to office manager",
        priority: "High",
        escalate: true
      },
      {
        summary: "Inquiry about office parking and directions.",
        intent: "General Inquiry",
        action: "Contact patient",
        priority: "Low",
        escalate: false
      },
      {
        summary: "New patient requesting comprehensive exam and x-rays.",
        intent: "New Patient",
        action: "Schedule consultation",
        priority: "Normal",
        escalate: false
      }
    ];

    const now = new Date();

    // 1. Seed 55 Synthetic Baseline records
    for (let i = 0; i < 55; i++) {
      const template = baseTemplates[i % baseTemplates.length];
      const recId = this.nextId("recommendation");
      const convId = this.nextId("conversation");
      const auditId = this.nextId("audit");
      const scenarioId = `scenario-mock-${i}`;

      const daysAgo = 30 - Math.floor((i / 55) * 30);
      const date = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
      const timestamp = date.toISOString();

      let review_status = 'approved';
      if (i >= 46 && i < 53) {
        review_status = 'modified';
      } else if (i >= 53) {
        review_status = 'rejected';
      }

      let confidence = 0.95;
      if ((i >= 0 && i <= 30) || (i >= 46 && i <= 47) || i === 53) {
        confidence = 0.90 + ((i * 3) % 10) * 0.01;
      } else if ((i >= 31 && i <= 43) || (i >= 48 && i <= 50)) {
        confidence = 0.70 + ((i * 3) % 20) * 0.01;
      } else {
        confidence = 0.50 + ((i * 3) % 20) * 0.01;
      }

      const predicted_intent = template.intent;
      const predicted_action = template.action;
      const predicted_priority = template.priority;
      const predicted_escalation = template.escalate;

      let actual_intent = predicted_intent;
      let actual_action = predicted_action;
      let actual_priority = predicted_priority;
      let actual_escalation = predicted_escalation;

      let reviewer_notes = "Approved recommendation";

      if (review_status === 'modified') {
        reviewer_notes = "Modified fields for accuracy";
        const m = i - 46;
        if (m === 5) {
          actual_intent = predicted_intent;
          actual_action = predicted_action;
          actual_escalation = predicted_escalation;
          actual_priority = predicted_priority;
        } else {
          if (m === 0) {
            actual_action = "Contact patient";
          } else if (m === 1) {
            actual_intent = "General Inquiry";
            actual_action = "Schedule consultation";
          } else if (m === 2) {
            actual_action = "Verify insurance";
          } else if (m === 3) {
            actual_action = "Schedule cleaning";
          } else if (m === 4) {
            actual_intent = "Recall Appointment";
            actual_action = "Schedule cleaning";
          } else if (m === 6) {
            actual_intent = "General Inquiry";
            actual_escalation = !predicted_escalation;
          }
        }
      } else if (review_status === 'rejected') {
        reviewer_notes = "Rejected recommendation as irrelevant";
        actual_intent = predicted_intent === "Emergency" ? "General Inquiry" : "Emergency";
        actual_action = predicted_action === "Schedule cleaning" ? "Escalate to office manager" : "Schedule cleaning";
        actual_escalation = !predicted_escalation;
        actual_priority = predicted_priority === "Urgent" ? "Low" : "Urgent";
      }

      this.recommendations.push({
        id: recId,
        conversationId: convId,
        scenarioId: scenarioId,
        timestamp: timestamp,
        hermes: {
          summary: template.summary,
          intent: predicted_intent,
          recommended_action: predicted_action,
          priority: predicted_priority,
          confidence: confidence,
          escalate: predicted_escalation,
          task: predicted_action
        },
        humanDecision: review_status,
        humanModified: review_status === 'modified' ? {
          intent: actual_intent,
          recommended_action: actual_action,
          priority: actual_priority,
          escalate: actual_escalation,
          task: actual_action
        } : null,
        reviewedAt: timestamp,
        summaryRating: "helpful"
      });

      this.audits.push({
        id: auditId,
        conversation_id: convId,
        predicted_intent: predicted_intent,
        actual_intent: actual_intent,
        predicted_action: predicted_action,
        actual_action: actual_action,
        predicted_priority: predicted_priority,
        actual_priority: actual_priority,
        predicted_escalation: predicted_escalation,
        actual_escalation: actual_escalation,
        confidence: confidence,
        review_status: review_status,
        reviewer_notes: reviewer_notes,
        created_at: timestamp,
        is_synthetic: true
      });
    }

    // 2. Seed 110 Real-world audited interactions (distributed over 4 weeks)
    let correctCount = 0;
    for (let j = 0; j < 110; j++) {
      const template = baseTemplates[j % baseTemplates.length];
      const recId = this.nextId("recommendation");
      const convId = this.nextId("conversation");
      const auditId = this.nextId("audit");
      const gtId = this.nextId("groundtruth");
      const scenarioId = `captured-mock-${j}`;

      // Distribute timestamps over the last 4 weeks:
      // j in [0..24] -> Week 1 (days 22 to 28 ago)
      // j in [25..52] -> Week 2 (days 15 to 21 ago)
      // j in [53..79] -> Week 3 (days 8 to 14 ago)
      // j in [80..109] -> Week 4 (days 1 to 7 ago)
      let daysAgo = 1;
      if (j < 25) {
        daysAgo = 28 - Math.floor((j / 25) * 6); // 22-28 days ago
      } else if (j < 53) {
        daysAgo = 21 - Math.floor(((j - 25) / 28) * 6); // 15-21 days ago
      } else if (j < 80) {
        daysAgo = 14 - Math.floor(((j - 53) / 27) * 6); // 8-14 days ago
      } else {
        daysAgo = 7 - Math.floor(((j - 80) / 30) * 6); // 1-7 days ago
      }

      const date = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000 - (j * 15 * 60 * 1000));
      const timestamp = date.toISOString();

      // Determine review_status to match targets and rising trust trend
      let review_status = 'approved';
      if (j < 25) { // Week 1: 19 approved, 4 modified, 2 rejected
        if (j < 19) review_status = 'approved';
        else if (j < 23) review_status = 'modified';
        else review_status = 'rejected';
      } else if (j < 53) { // Week 2: 22 approved, 5 modified, 1 rejected
        const relativeIdx = j - 25;
        if (relativeIdx < 22) review_status = 'approved';
        else if (relativeIdx < 27) review_status = 'modified';
        else review_status = 'rejected';
      } else if (j < 80) { // Week 3: 22 approved, 4 modified, 1 rejected
        const relativeIdx = j - 53;
        if (relativeIdx < 22) review_status = 'approved';
        else if (relativeIdx < 26) review_status = 'modified';
        else review_status = 'rejected';
      } else { // Week 4: 26 approved, 3 modified, 1 rejected
        const relativeIdx = j - 80;
        if (relativeIdx < 26) review_status = 'approved';
        else if (relativeIdx < 29) review_status = 'modified';
        else review_status = 'rejected';
      }

      // Confidence & correctness bin calibration:
      const incorrectIndices = [20, 49, 77, 47, 76, 50, 78, 23, 24, 52, 79, 109];
      const isIncorrect = incorrectIndices.includes(j);
      let bin = "C";

      if (isIncorrect) {
        if (j === 20) {
          bin = "A";
        } else if ([23, 24, 47, 49, 50].includes(j)) {
          bin = "B";
        } else {
          bin = "C";
        }
      } else {
        correctCount++;
        if (correctCount <= 68) {
          bin = "A";
        } else if (correctCount <= 68 + 19) {
          bin = "B";
        } else {
          bin = "C";
        }
      }

      let confidence = 0.95;
      if (bin === "A") {
        confidence = 0.91 + ((j * 7) % 9) * 0.01;
      } else if (bin === "B") {
        confidence = 0.71 + ((j * 7) % 17) * 0.01;
      } else {
        confidence = 0.51 + ((j * 7) % 17) * 0.01;
      }

      const predicted_intent = template.intent;
      const predicted_action = template.action;
      const predicted_priority = template.priority;
      const predicted_escalation = template.escalate;

      let actual_intent = predicted_intent;
      let actual_action = predicted_action;
      let actual_priority = predicted_priority;
      let actual_escalation = predicted_escalation;

      let correction_category = null;
      let notes = "Approved by Susan";
      let review_time_seconds = 5 + (j % 10); // 5-14 seconds
      let usefulness_rating = 4 + (j % 2); // 4-5 stars

      if (review_status === 'modified') {
        notes = "Modified layout values";
        review_time_seconds = 18 + (j % 20); // 18-37 seconds
        usefulness_rating = 3 + (j % 2); // 3-4 stars

        // Map modified categories and mismatches
        if (j === 21) {
          correction_category = "Office Preference";
        } else if (j === 48) {
          correction_category = "Missing Context";
        } else if (j === 75) {
          correction_category = "Office Preference";
        } else if (j === 106) {
          correction_category = "Policy Conflict";
        } else if (j === 107) {
          correction_category = "Missing Context";
        } else if (j === 108) {
          correction_category = "Other";
        } else {
          // Incorrect ones:
          if (j === 19) {
            correction_category = "Wrong Action";
            actual_action = "Contact patient";
          } else if (j === 20) {
            correction_category = "Wrong Intent";
            actual_intent = "General Inquiry";
          } else if (j === 22) {
            correction_category = "Wrong Priority";
            actual_priority = "Low";
          } else if (j === 47) {
            correction_category = "Wrong Escalation";
            actual_escalation = !predicted_escalation;
          } else if (j === 49) {
            correction_category = "Wrong Action";
            actual_action = "Schedule consultation";
          } else if (j === 50) {
            correction_category = "Wrong Intent";
            actual_intent = "Recall Appointment";
          } else if (j === 51) {
            correction_category = "Wrong Priority";
            actual_priority = "High";
          } else if (j === 76) {
            correction_category = "Wrong Escalation";
            actual_escalation = !predicted_escalation;
          } else if (j === 77) {
            correction_category = "Wrong Action";
            actual_action = "Verify insurance";
          } else if (j === 78) {
            correction_category = "Wrong Intent";
            actual_intent = "Emergency";
          }
        }
      } else if (review_status === 'rejected') {
        notes = "Irrelevant recommendation rejected by Susan";
        review_time_seconds = 10 + (j % 15); // 10-24 seconds
        usefulness_rating = 1 + (j % 2); // 1-2 stars
        
        actual_intent = "None";
        actual_action = "None";
        actual_priority = "Low";
        actual_escalation = false;
      }

      this.recommendations.push({
        id: recId,
        conversationId: convId,
        scenarioId: scenarioId,
        timestamp: timestamp,
        hermes: {
          summary: template.summary,
          intent: predicted_intent,
          recommended_action: predicted_action,
          priority: predicted_priority,
          confidence: confidence,
          escalate: predicted_escalation,
          task: predicted_action
        },
        humanDecision: review_status,
        humanModified: review_status === 'modified' ? {
          intent: actual_intent,
          recommended_action: actual_action,
          priority: actual_priority,
          escalate: actual_escalation,
          task: actual_action
        } : null,
        reviewedAt: timestamp,
        summaryRating: "helpful"
      });

      this.audits.push({
        id: auditId,
        conversation_id: convId,
        predicted_intent: predicted_intent,
        actual_intent: actual_intent,
        predicted_action: predicted_action,
        actual_action: actual_action,
        predicted_priority: predicted_priority,
        actual_priority: actual_priority,
        predicted_escalation: predicted_escalation,
        actual_escalation: actual_escalation,
        confidence: confidence,
        review_status: review_status,
        reviewer_notes: notes,
        created_at: timestamp,
        is_synthetic: false
      });

      this.groundTruths.push({
        id: gtId,
        interaction_id: convId,
        predicted_intent: predicted_intent,
        actual_intent: actual_intent,
        predicted_action: predicted_action,
        actual_action: actual_action,
        predicted_priority: predicted_priority,
        actual_priority: actual_priority,
        predicted_escalation: predicted_escalation,
        actual_escalation: actual_escalation,
        confidence: confidence,
        review_status: review_status,
        reviewer_id: "Susan",
        notes: notes,
        correction_category: correction_category,
        review_time_seconds: review_time_seconds,
        usefulness_rating: usefulness_rating,
        created_at: timestamp
      });
    }

    // Seed 105 ExecutionRecords corresponding to captured recommendations
    const capturedRecs = this.recommendations.filter(r => String(r.scenarioId).startsWith("captured-"));
    for (let k = 0; k < 105; k++) {
      const rec = capturedRecs[k];
      const tierInfo = this.getTierInfo(rec.hermes?.recommended_action, rec.hermes?.intent);
      
      let execution_status = 'reviewed';
      let review_status = 'approved';
      let rollback_available = false;

      const modifiedKeys = [2, 10, 18, 30, 40, 60];
      const revertedKeys = [5, 15, 45];

      if (revertedKeys.includes(k)) {
        execution_status = 'reverted';
        review_status = 'rejected';
        rollback_available = true;
      } else if (modifiedKeys.includes(k)) {
        execution_status = 'reviewed';
        review_status = 'modified';
        rollback_available = false;
      } else {
        execution_status = 'reviewed';
        review_status = 'approved';
        rollback_available = (k % 2 === 0);
      }

      this.executionRecords.push({
        id: this.nextId("execution"),
        workflow_id: rec.conversationId,
        action_type: tierInfo.tier === 2 ? "SMS/Email Draft Preparation" : "Autonomous Task Creation",
        recommendation_id: rec.id,
        confidence: rec.hermes?.confidence || 0.90,
        execution_status: execution_status,
        created_at: rec.timestamp,
        reviewed_by: "Susan",
        review_status: review_status,
        rollback_available: rollback_available
      });
    }
  }
}