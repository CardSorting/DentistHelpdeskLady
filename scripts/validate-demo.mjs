import { strict as assert } from "node:assert";
import fs from "node:fs";
import path from "node:path";
import { createDentalOSRuntime } from "../src/core/createDentalOSRuntime.js";
import { REVENUE_EVENT_TYPES, TASK_STATUSES } from "../src/domain/revenueTypes.js";
import { HermesClient } from "../src/infrastructure/HermesClient.js";

// Clean state for validation run
const DB_DIR = "/Users/bozoegg/Desktop/DentistHelpdeskLady/data";
const DB_FILE = path.join(DB_DIR, "office_db.json");
const BACKUPS_FILE = path.join(DB_DIR, "backups.json");
if (fs.existsSync(DB_FILE)) fs.unlinkSync(DB_FILE);
if (fs.existsSync(BACKUPS_FILE)) fs.unlinkSync(BACKUPS_FILE);


// Mock Hermes completions API to keep validation tests offline, fast, and deterministic
HermesClient.generateRecommendation = async (scenario) => {
  if (scenario.message === "TEST_TIER1") {
    return {
      summary: "Tier 1 autonomous action test",
      intent: "General Inquiry",
      recommended_action: "Create task",
      priority: "Normal",
      confidence: 0.95,
      escalate: false,
      task: "Call patient back"
    };
  }
  if (scenario.message === "TEST_TIER2") {
    return {
      summary: "Tier 2 draft action test",
      intent: "General Inquiry",
      recommended_action: "Contact patient",
      priority: "Normal",
      confidence: 0.85,
      escalate: false,
      task: "Call patient back"
    };
  }
  return HermesClient.getFallbackRecommendation(scenario);
};

const runtime = createDentalOSRuntime({ clock: () => new Date("2026-05-31T20:30:00.000Z") });
const results = await runtime.runAllScenarios();
const state = runtime.getState();
const metrics = runtime.getMetrics();

function eventsForScenario(scenarioId) {
  return state.events.filter((event) => event.scenarioId === scenarioId).map((event) => event.type);
}

function hasScenarioEvent(scenarioId, eventType) {
  return eventsForScenario(scenarioId).includes(eventType);
}

assert.equal(results.length, 5, "all five MVP demo scenarios should run");
assert.equal(state.conversations.length, 5, "Phoenix should own five conversations after the full demo run");
assert.equal(state.leads.length, 5, "Phoenix should capture five leads after the full demo run");
assert.equal(state.tasks.length, 5, "Phoenix should create one office task per demo scenario");

assert.ok(
  hasScenarioEvent("missed-call-booked-patient", REVENUE_EVENT_TYPES.MISSED_CALL_RECOVERED),
  "missed-call scenario should publish missed_call_recovered",
);
assert.ok(
  hasScenarioEvent("missed-call-booked-patient", REVENUE_EVENT_TYPES.APPOINTMENT_CONFIRMED),
  "missed-call scenario should move to booked appointment path",
);
assert.ok(
  hasScenarioEvent("new-patient-appointment-request", REVENUE_EVENT_TYPES.APPOINTMENT_REQUESTED),
  "new-patient scenario should publish appointment_requested",
);
assert.ok(
  hasScenarioEvent("recall-patient-returns", REVENUE_EVENT_TYPES.RECALL_DUE),
  "recall scenario should identify recall_due",
);
assert.ok(
  hasScenarioEvent("recall-patient-returns", REVENUE_EVENT_TYPES.RECALL_RECOVERED),
  "recall scenario should publish recall_recovered",
);
assert.ok(
  hasScenarioEvent("emergency-inquiry-escalated", REVENUE_EVENT_TYPES.ESCALATION_CREATED),
  "emergency scenario should publish escalation_created",
);
assert.ok(
  hasScenarioEvent("treatment-followup-office-task", REVENUE_EVENT_TYPES.TREATMENT_FOLLOWUP_CREATED),
  "treatment scenario should publish treatment_followup_created",
);

const urgentTask = state.tasks.find((task) => task.status === TASK_STATUSES.URGENT);
assert.ok(urgentTask, "emergency escalation should create an urgent office task");
assert.match(urgentTask.description, /Do not automate clinical/i, "urgent task should prohibit automated clinical handling");

const treatmentTask = state.tasks.find((task) => task.scenarioId === "treatment-followup-office-task" || /unscheduled treatment/i.test(task.title));
assert.ok(treatmentTask, "treatment follow-up should create an office task");

assert.equal(metrics.daily.leadsCaptured, 5, "dashboard should count five captured leads");
assert.equal(metrics.daily.missedCallsRecovered, 1, "dashboard should count one recovered missed call");
assert.equal(metrics.daily.appointmentsRequested, 3, "dashboard should count appointment requests from missed-call, new-patient, and recall workflows");
assert.equal(metrics.daily.appointmentsBooked, 2, "dashboard should count booked paths for missed-call and recall workflows");
assert.equal(metrics.daily.recallsRecovered, 1, "dashboard should count one recovered recall");
assert.equal(metrics.daily.treatmentFollowups, 1, "dashboard should count one treatment follow-up");
assert.equal(metrics.daily.escalations, 1, "dashboard should count one escalation");
assert.equal(metrics.monthly.estimatedRevenueRecovered, 2745, "dashboard should sum deterministic recovered revenue impact");
assert.equal(metrics.monthly.conversionRate, 0.6, "dashboard should calculate converted lead rate from lead status");

// --- STAGE 3 VALIDATION TESTS ---

// 1. Assert Monotonic Confidence Calibration
const cal = metrics.validation.realConfidenceCalibration;
assert.ok(cal.binA.accuracy > cal.binB.accuracy, `High confidence accuracy (${cal.binA.accuracy}) should exceed medium confidence accuracy (${cal.binB.accuracy})`);
assert.ok(cal.binB.accuracy > cal.binC.accuracy, `Medium confidence accuracy (${cal.binB.accuracy}) should exceed low confidence accuracy (${cal.binC.accuracy})`);

// 2. Assert Stage 3 Metrics & Thresholds
const exRecords = runtime.getExecutionRecords();
assert.ok(exRecords.length >= 100, `Should have 100+ executed actions (found ${exRecords.length})`);

const s3 = metrics.validation.stage3.thirtyDay;
assert.ok(s3.executionSuccessRate > 0.90, `Execution success rate (${s3.executionSuccessRate}) should exceed 90%`);
assert.ok(s3.humanOverrideRate < 0.10, `Human override rate (${s3.humanOverrideRate}) should be below 10%`);
assert.ok(s3.rollbackRate < 0.05, `Rollback rate (${s3.rollbackRate}) should be below 5%`);
assert.ok(s3.trustScore > 0.80, `Trust score (${s3.trustScore}) should exceed 80%`);
assert.ok(s3.approvalRate > 0.80, `Approval rate (${s3.approvalRate}) should exceed 80%`);

// 3. Assert Kill Switch Function
assert.ok(runtime.isAutomationEnabled(), "Automation should be enabled by default");

const r1 = await runtime.captureInteraction({
  channel: "phone",
  message: "TEST_TIER1",
  category: "General Office Comm"
});

const ex1 = runtime.getExecutionRecords().find(e => e.recommendation_id === r1.recommendation.id);
assert.ok(ex1, "Should have created an execution record for new capture");
assert.equal(ex1.execution_status, "executed", "Should execute automatically when Kill Switch is disabled (ON)");

// Disable automation (Kill Switch activated)
runtime.setAutomationEnabled(false);
assert.ok(!runtime.isAutomationEnabled(), "Automation should be disabled");

const r2 = await runtime.captureInteraction({
  channel: "phone",
  message: "TEST_TIER1",
  category: "General Office Comm"
});

const ex2 = runtime.getExecutionRecords().find(e => e.recommendation_id === r2.recommendation.id);
assert.ok(ex2, "Should have created an execution record");
assert.equal(ex2.execution_status, "pending", "Should NOT execute automatically when Kill Switch is enabled (OFF)");

// Re-enable automation
runtime.setAutomationEnabled(true);

// 4. Assert Rollback/Revert action
const testEx = runtime.getExecutionRecords().find(e => e.execution_status === 'executed');
assert.ok(testEx, "Should have an executed record to test rollback");

runtime.revertExecution(testEx.id);
const updatedEx = runtime.getExecutionRecords().find(e => e.id === testEx.id);
assert.equal(updatedEx.execution_status, 'reverted', "Execution record status should be reverted");
assert.equal(updatedEx.review_status, 'rejected', "Review status should be rejected on rollback");

// --- STAGE 4 VALIDATION TESTS ---

// 1. Assert Persistence / Restart Recovery
runtime.updateOfficeConfig({ officeName: "Stage 4 validation Clinic" });

const restartedRuntime = createDentalOSRuntime({ clock: () => new Date("2026-05-31T20:30:00.000Z") });
const restartedConfig = restartedRuntime.getOfficeConfig();
assert.equal(restartedConfig.officeName, "Stage 4 validation Clinic", "Persisted config should survive restart");

// 2. Assert Backup & Restore Loop
const initialBackups = restartedRuntime.getBackups();
const initialBackupCount = initialBackups.length;

restartedRuntime.createBackup("Test Validation Backup");
const updatedBackups = restartedRuntime.getBackups();
assert.equal(updatedBackups.length, initialBackupCount + 1, "Backup list should increase by 1");

restartedRuntime.updateOfficeConfig({ officeName: "Clinic name after backup" });
assert.equal(restartedRuntime.getOfficeConfig().officeName, "Clinic name after backup", "Clinic name should update");

const backupId = updatedBackups[0].id;
restartedRuntime.restoreBackup(backupId);
assert.equal(restartedRuntime.getOfficeConfig().officeName, "Stage 4 validation Clinic", "Restoring backup should restore office config");

// 3. Assert Config-Governed Escalation Rules
const emergencyResult1 = await restartedRuntime.captureInteraction({
  message: "I have severe facial swelling and pain",
  category: "Emergency",
  channel: "phone"
});
assert.ok(emergencyResult1.classification.requiresEscalation, "Default emergency policy should trigger escalation");

restartedRuntime.updateOfficeConfig({
  emergencyRules: { isUrgentOnFacialSwelling: false }
});

const emergencyResult2 = await restartedRuntime.captureInteraction({
  message: "I have severe facial swelling and pain",
  category: "Emergency",
  channel: "phone"
});
assert.ok(!emergencyResult2.classification.requiresEscalation, "Disabling emergency notifications should block escalation");

// Restore default settings
restartedRuntime.updateOfficeConfig({
  emergencyRules: { isUrgentOnFacialSwelling: true }
});

// 4. Assert Audit Vault logs operations
const vault = restartedRuntime.getAuditVault();
assert.ok(vault.length > 0, "Audit vault should record operations");
const configUpdateEntries = vault.filter(v => v.action === "Office Configuration Updated");
assert.ok(configUpdateEntries.length > 0, "Should contain config update logs");

console.log("DentalOS demo validation passed.");
console.log(JSON.stringify({ 
  metrics: {
    ...metrics,
    validation: {
      ...metrics.validation,
      stage3: metrics.validation.stage3
    }
  }, 
  eventCount: state.events.length, 
  taskCount: state.tasks.length 
}, null, 2));