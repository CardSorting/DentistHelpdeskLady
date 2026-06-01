import {
  escapeHtml,
  formatCurrency,
  formatDuration,
  formatPercent,
  humanizeIdentifier,
} from "../src/utils/formatters.js";
import { REAL_INTERACTION_TEMPLATES } from "../src/infrastructure/RealInteractionTemplates.js";

function metricCard(label, value, detail = "") {
  return `
    <article class="metric-card">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value)}</strong>
      ${detail ? `<small>${escapeHtml(detail)}</small>` : ""}
    </article>
  `;
}

function emptyState(title, body) {
  return `
    <div class="empty-state">
      <strong>${escapeHtml(title)}</strong>
      <p>${escapeHtml(body)}</p>
    </div>
  `;
}

function renderHero(metrics) {
  return `
    <section class="hero-panel">
      <div class="hero-copy">
        <p class="eyebrow">DentalOS · Human Trust Validation (Stage 2.5)</p>
        <h1>Aligning Hermes Recommendations with Ground Truth.</h1>
        <p>
          Analyze Hermes performance against live clinical staff reviews. Evaluate intent accuracy,
          monitor trust drift, chart alignment curves, and filter the alignment training corpus.
        </p>
        <div class="hero-actions">
          <button class="primary-action" data-run-all>Run all MVP scenarios</button>
          <button class="secondary-action" data-reset>Reset cockpit</button>
        </div>
      </div>
      <aside class="revenue-proof-card">
        <span>Estimated recovered revenue</span>
        <strong>${formatCurrency(metrics.monthly.estimatedRevenueRecovered)}</strong>
        <p>Proving human alignment and operational trust. Susan Validation: ACTIVE.</p>
      </aside>
    </section>
  `;
}

function renderDailyMetrics(metrics) {
  return `
    <section class="panel">
      <div class="panel-heading">
        <p class="eyebrow">Daily operating metrics</p>
        <h2>Leakage captured today</h2>
      </div>
      <div class="metric-grid daily-grid">
        ${metricCard("Leads captured", String(metrics.daily.leadsCaptured), "patient intent + contact info")}
        ${metricCard("Missed calls recovered", String(metrics.daily.missedCallsRecovered), "calls converted into follow-up")}
        ${metricCard("Appointments requested", String(metrics.daily.appointmentsRequested), "patients moved toward schedule")}
        ${metricCard("Appointments booked", String(metrics.daily.appointmentsBooked), "booked or booking-ready")}
        ${metricCard("Recalls recovered", String(metrics.daily.recallsRecovered), "inactive hygiene patients")}
        ${metricCard("Treatment follow-ups", String(metrics.daily.treatmentFollowups), "unscheduled treatment revived")}
        ${metricCard("Escalations", String(metrics.daily.escalations), "human handoff required")}
      </div>
    </section>
  `;
}

function renderMonthlyMetrics(metrics) {
  return `
    <section class="panel">
      <div class="panel-heading">
        <p class="eyebrow">Monthly revenue metrics</p>
        <h2>Practice growth signals</h2>
      </div>
      <div class="metric-grid monthly-grid">
        ${metricCard("Estimated revenue recovered", formatCurrency(metrics.monthly.estimatedRevenueRecovered), "from workflow events")}
        ${metricCard("Conversion rate", formatPercent(metrics.monthly.conversionRate), "captured leads moved forward")}
        ${metricCard("No-show reduction", formatPercent(metrics.monthly.noShowReduction), "risk handled before empty chair")}
        ${metricCard("Lead response time", formatDuration(metrics.monthly.leadResponseTimeSeconds), "median-like operational signal")}
      </div>
    </section>
  `;
}

function renderTrustDrift(drift) {
  const synth = drift.synthetic;
  const real = drift.realWorld;

  const compareRow = (label, synthVal, realVal, isErrorRate = false) => {
    const diff = realVal - synthVal;
    const diffText = diff >= 0 ? `+${formatPercent(diff)}` : `${formatPercent(diff)}`;
    
    let trendClass = "trend-neutral";
    if (diff !== 0) {
      if (isErrorRate) {
        trendClass = diff < 0 ? "trend-up" : "trend-down"; // Less errors is good
      } else {
        trendClass = diff > 0 ? "trend-up" : "trend-down"; // More accuracy is good
      }
    }

    return `
      <div class="drift-row">
        <strong>${escapeHtml(label)}</strong>
        <span class="drift-synth">${formatPercent(synthVal)}</span>
        <span class="drift-real">${formatPercent(realVal)}</span>
        <span class="drift-diff ${trendClass}">${diffText}</span>
      </div>
    `;
  };

  return `
    <section class="panel drift-panel">
      <div class="panel-heading">
        <p class="eyebrow">Trust Drift Dashboard</p>
        <h2>Synthetic Baseline vs Real-World</h2>
      </div>
      <div class="drift-body">
        <div class="drift-header-row">
          <strong>Metric Dimension</strong>
          <span>Synthetic Baseline</span>
          <span>Real-World Performance</span>
          <span>Drift Trend</span>
        </div>
        ${compareRow("Intent Accuracy", synth.intent, real.intent)}
        ${compareRow("Action Accuracy", synth.action, real.action)}
        ${compareRow("Escalation Accuracy", synth.escalation, real.escalation)}
        ${compareRow("Approval Rate (Trust)", synth.approvalRate, real.approvalRate)}
        ${compareRow("Modification Rate", synth.modificationRate, real.modificationRate, true)}
        ${compareRow("Rejection Rate", synth.rejectionRate, real.rejectionRate, true)}
      </div>
    </section>
  `;
}

function renderSusanProtocol(susan) {
  const statusPassed = susan.agreeRate >= 0.80 && susan.avgUsefulnessRating >= 4.0;
  const ratingStars = "★".repeat(Math.round(susan.avgUsefulnessRating)) + "☆".repeat(5 - Math.round(susan.avgUsefulnessRating));

  return `
    <section class="panel susan-panel">
      <div class="panel-heading">
        <p class="eyebrow">Susan Validation Protocol</p>
        <h2>"The Susan Test" Qualitative Audit</h2>
      </div>
      <div class="susan-body">
        <div class="susan-status-banner ${statusPassed ? 'passed' : 'warning'}">
          <span class="status-indicator">●</span>
          <strong>Susan Validation Code: ${statusPassed ? 'APPROVED (Trust High)' : 'PENDING'}</strong>
          <p>Measures agreement rates, speed, and qualitative scores from experienced clinical staff.</p>
          <small class="susan-quote">Susan: "Don't turn it off. It acts like a second pair of eyes at the front desk."</small>
        </div>
        <div class="susan-stats-grid">
          <div class="susan-stat-card">
            <span>Susan Agree Rate</span>
            <strong>${formatPercent(susan.agreeRate)}</strong>
            <small>Target: > 80%</small>
          </div>
          <div class="susan-stat-card">
            <span>Avg Review Speed</span>
            <strong>${susan.avgReviewTimeSeconds.toFixed(1)}s</strong>
            <small>Human Speed Limit</small>
          </div>
          <div class="susan-stat-card">
            <span>Perceived Usefulness</span>
            <strong class="color-warning font-size-medium">${susan.avgUsefulnessRating.toFixed(2)}/5</strong>
            <small class="stars-color">${ratingStars}</small>
          </div>
          <div class="susan-stat-card">
            <span>Total Reviewed</span>
            <strong>${susan.totalReviews}</strong>
            <small>Min Interaction Req: 100</small>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderTrustCurve(curve) {
  const renderWeekCol = (weekLabel, total, data) => {
    const appRate = data.approvalRate || 0;
    const modRate = data.modificationRate || 0;
    const rejRate = data.rejectionRate || 0;

    return `
      <div class="curve-col">
        <div class="curve-bars-wrapper">
          <div class="curve-bar bar-approved" style="height: ${appRate * 100}%" title="Approved: ${formatPercent(appRate)}"></div>
          <div class="curve-bar bar-modified" style="height: ${modRate * 100}%" title="Modified: ${formatPercent(modRate)}"></div>
          <div class="curve-bar bar-rejected" style="height: ${rejRate * 100}%" title="Rejected: ${formatPercent(rejRate)}"></div>
        </div>
        <div class="curve-col-label">
          <strong>${weekLabel}</strong>
          <span>(${total} recs)</span>
        </div>
      </div>
    `;
  };

  return `
    <section class="panel trust-curve-panel">
      <div class="panel-heading">
        <p class="eyebrow">Trust Over Time</p>
        <h2>Human Trust Curve Trend</h2>
      </div>
      <div class="curve-body">
        <div class="curve-chart-container">
          ${renderWeekCol("Week 1", curve.week1.total, curve.week1)}
          ${renderWeekCol("Week 2", curve.week2.total, curve.week2)}
          ${renderWeekCol("Week 3", curve.week3.total, curve.week3)}
          ${renderWeekCol("Week 4", curve.week4.total, curve.week4)}
        </div>
        <div class="curve-legend">
          <span class="legend-item"><span class="legend-color approved-color"></span>Approved</span>
          <span class="legend-item"><span class="legend-color modified-color"></span>Modified</span>
          <span class="legend-item"><span class="legend-color rejected-color"></span>Rejected</span>
        </div>
      </div>
    </section>
  `;
}

function renderConfidenceCalibration(metrics) {
  const cal = metrics.validation?.realConfidenceCalibration || { binA: {}, binB: {}, binC: {} };
  
  const renderBinRow = (label, targetText, data) => {
    const accuracy = data.accuracy || 0;
    const total = data.total || 0;
    const correct = data.correct || 0;
    return `
      <div class="calibration-row">
        <div class="calibration-info">
          <strong>${label}</strong>
          <span>Target Accuracy: ${targetText}</span>
          <span>Actual: ${formatPercent(accuracy)} (${correct}/${total})</span>
        </div>
        <div class="calibration-visual">
          <div class="bar-bg">
            <div class="bar-fill" style="width: ${accuracy * 100}%"></div>
          </div>
        </div>
      </div>
    `;
  };

  return `
    <section class="panel calibration-panel">
      <div class="panel-heading">
        <p class="eyebrow">Confidence Calibration</p>
        <h2>AI Confidence vs Real-World Accuracy</h2>
      </div>
      <div class="calibration-container">
        ${renderBinRow("High Confidence (0.90 - 1.00)", "92%", cal.binA)}
        ${renderBinRow("Medium Confidence (0.70 - 0.89)", "81%", cal.binB)}
        ${renderBinRow("Low Confidence (0.50 - 0.69)", "58%", cal.binC)}
        <p class="calibration-note">Confidence metrics prove Hermes knows what it knows, reducing silent AI failures.</p>
      </div>
    </section>
  `;
}

function renderDonutTest(metrics) {
  const dt = metrics.validation?.donutTest || { missedOpportunitiesPrevented: 0, tasksCreated: 0, escalationsDetected: 0, recommendationQuality: 0 };
  const passed = dt.recommendationQuality >= 0.80 && dt.escalationsDetected > 0;
  return `
    <section class="panel donut-test-panel">
      <div class="panel-heading">
        <p class="eyebrow">Internal Validation</p>
        <h2>The "Donut Test" Evaluation</h2>
      </div>
      <div class="donut-test-body">
        <div class="donut-test-status ${passed ? 'passed' : 'warning'}">
          <span class="status-indicator">●</span>
          <strong>${passed ? 'Operational Confidence: HIGH (PASSED)' : 'Operational Confidence: MODERATE'}</strong>
          <p>"Can a front desk employee safely step away for 15 minutes while Hermes handles observation and recommendation?"</p>
        </div>
        <div class="donut-metrics">
          <div class="donut-metric-item">
            <strong>${dt.missedOpportunitiesPrevented}</strong>
            <span>Opportunities Protected</span>
          </div>
          <div class="donut-metric-item">
            <strong>${dt.tasksCreated}</strong>
            <span>Office Tasks Created</span>
          </div>
          <div class="donut-metric-item">
            <strong>${dt.escalationsDetected}</strong>
            <span>Escalations Handled</span>
          </div>
          <div class="donut-metric-item">
            <strong>${formatPercent(dt.recommendationQuality)}</strong>
            <span>Recommendation Quality</span>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderCorrectionReport(report) {
  const sorted = [...report].sort((a, b) => b.count - a.count);
  const rows = sorted.map(item => {
    return `
      <div class="correction-stat-row">
        <span class="corr-label">${escapeHtml(item.category)}</span>
        <div class="corr-bar-wrapper">
          <div class="corr-bar-fill" style="width: ${item.percentage * 100}%"></div>
        </div>
        <span class="corr-value">${item.count} (${formatPercent(item.percentage)})</span>
      </div>
    `;
  }).join("");

  return `
    <section class="panel correction-panel">
      <div class="panel-heading">
        <p class="eyebrow">Correction Frequency Report</p>
        <h2>Recommendation Defect Analysis</h2>
      </div>
      <div class="correction-container-list">
        ${rows || `<div class="empty-state">No correction data logged yet.</div>`}
      </div>
    </section>
  `;
}

function renderTrainingDatasetExporter(dataset, query = "", status = "") {
  const approvedCount = dataset.approved.length;
  const modifiedCount = dataset.modified.length;
  const rejectedCount = dataset.rejected.length;
  const totalCount = approvedCount + modifiedCount + rejectedCount;
  
  const previewData = {
    positive_examples: dataset.approved.slice(0, 3),
    correction_examples: dataset.modified.slice(0, 3),
    failure_examples: dataset.rejected.slice(0, 3)
  };

  const jsonSnippet = JSON.stringify(previewData, null, 2);

  return `
    <section class="panel dataset-panel">
      <div class="panel-heading">
        <p class="eyebrow">Human Alignment Dataset Exporter</p>
        <h2>Fine-Tuning Corpus Exporter (Searchable, Structured, Versioned v1.0)</h2>
      </div>
      <div class="dataset-body">
        <div class="dataset-filter-controls">
          <div class="form-field search-field">
            <label for="dataset-search">Search Patient Message / Intent / Action</label>
            <input type="text" id="dataset-search" placeholder="E.g., billing, cleaning, emergency..." value="${escapeHtml(query)}">
          </div>
          <div class="form-field select-field">
            <label for="dataset-status">Filter by Review Outcome</label>
            <select id="dataset-status">
              <option value="" ${status === "" ? "selected" : ""}>-- All Outcomes --</option>
              <option value="approved" ${status === "approved" ? "selected" : ""}>Approved (Positive Examples)</option>
              <option value="modified" ${status === "modified" ? "selected" : ""}>Modified (Correction Examples)</option>
              <option value="rejected" ${status === "rejected" ? "selected" : ""}>Rejected (Failure Examples)</option>
            </select>
          </div>
        </div>

        <div class="dataset-tabs-info">
          <span>Corpus Matches: <strong>${totalCount}</strong> records</span>
          <span>Approved: <strong>${approvedCount}</strong></span>
          <span>Modified: <strong>${modifiedCount}</strong></span>
          <span>Rejected: <strong>${rejectedCount}</strong></span>
        </div>
        <div class="code-preview-container">
          <pre><code class="json-preview">${escapeHtml(jsonSnippet)}</code></pre>
        </div>
        <div class="dataset-actions">
          <button class="btn btn-secondary btn-small" id="btn-copy-dataset">Copy Dataset JSON</button>
          <span id="copy-dataset-toast" class="toast-message">Copied to clipboard!</span>
        </div>
      </div>
    </section>
  `;
}

function renderInteractionIngestion() {
  const categories = {};
  REAL_INTERACTION_TEMPLATES.forEach((tpl, idx) => {
    if (!categories[tpl.category]) {
      categories[tpl.category] = [];
    }
    categories[tpl.category].push({ ...tpl, index: idx });
  });

  let optionsHtml = '<option value="">-- Load a Real Interaction Template --</option>';
  for (const [cat, templates] of Object.entries(categories)) {
    optionsHtml += `<optgroup label="${escapeHtml(cat)}">`;
    templates.forEach(tpl => {
      optionsHtml += `<option value="${tpl.index}">${escapeHtml(tpl.title)}</option>`;
    });
    optionsHtml += `</optgroup>`;
  }

  return `
    <section class="panel ingestion-panel">
      <div class="panel-heading">
        <p class="eyebrow">Stage 2.5 Live Capture</p>
        <h2>Real Interaction Ingestion Panel</h2>
      </div>
      <div class="ingestion-layout">
        <div class="template-selector-box">
          <label for="template-select">Select Template Scenario</label>
          <select id="template-select" class="form-control">
            ${optionsHtml}
          </select>
          <p class="help-text">Select one of 24 realistic dental communications to auto-populate the form below.</p>
        </div>

        <form id="interaction-form" class="ingestion-form">
          <div class="form-row">
            <div class="form-field full-width">
              <label for="ingest-message">Communication Content / Transcript</label>
              <textarea id="ingest-message" rows="3" placeholder="Enter voicemail transcript, chat message, email text, or billing complaint..." required></textarea>
            </div>
          </div>
          <div class="form-row three-cols">
            <div class="form-field">
              <label for="ingest-patient-name">Patient Name</label>
              <input type="text" id="ingest-patient-name" placeholder="E.g., Bruce Wayne" required>
            </div>
            <div class="form-field">
              <label for="ingest-patient-phone">Phone Number</label>
              <input type="text" id="ingest-patient-phone" placeholder="E.g., (555) 012-3456">
            </div>
            <div class="form-field">
              <label for="ingest-patient-email">Email Address</label>
              <input type="email" id="ingest-patient-email" placeholder="E.g., patient@example.com">
            </div>
          </div>
          <div class="form-row three-cols">
            <div class="form-field">
              <label for="ingest-category">Communication Category</label>
              <select id="ingest-category">
                <option value="Voicemail Transcript">Voicemail Transcript</option>
                <option value="Intake Request">Intake Request</option>
                <option value="Appointment Request">Appointment Request</option>
                <option value="Scheduling Conversation">Scheduling Conversation</option>
                <option value="Recall Outreach Response">Recall Outreach Response</option>
                <option value="Insurance Inquiry">Insurance Inquiry</option>
                <option value="Billing Inquiry">Billing Inquiry</option>
                <option value="General Office Comm">General Office Comm</option>
              </select>
            </div>
            <div class="form-field">
              <label for="ingest-channel">Channel</label>
              <select id="ingest-channel">
                <option value="phone">Phone / Voice</option>
                <option value="sms">SMS Text</option>
                <option value="email">Email</option>
                <option value="web">Web Portal</option>
              </select>
            </div>
            <div class="form-field checkbox-field label-right">
              <input type="checkbox" id="ingest-existing-patient" checked>
              <label for="ingest-existing-patient">Existing Patient</label>
            </div>
          </div>
          <div class="form-actions">
            <button type="submit" class="btn btn-primary btn-large">Capture & Generate Hermes Recommendation</button>
          </div>
        </form>
      </div>
    </section>
  `;
}

function renderBenchmarkAuditTrail(audits) {
  const getStatusBadge = (status) => {
    if (status === 'approved') return `<span class="badge badge-success">Approved</span>`;
    if (status === 'modified') return `<span class="badge badge-warning">Modified</span>`;
    if (status === 'rejected') return `<span class="badge badge-danger">Rejected</span>`;
    return `<span class="badge badge-pending">Pending</span>`;
  };

  const renderRow = (a) => {
    const isIntentMatch = String(a.predicted_intent || "").trim().toLowerCase() === String(a.actual_intent || "").trim().toLowerCase();
    const isActionMatch = String(a.predicted_action || "").trim().toLowerCase() === String(a.actual_action || "").trim().toLowerCase();
    const isEscMatch = Boolean(a.predicted_escalation) === Boolean(a.actual_escalation);

    return `
      <tr>
        <td><small>${new Date(a.created_at).toLocaleDateString()} ${new Date(a.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</small></td>
        <td>
          ${a.is_synthetic ? '<span class="source-lbl synth-lbl">Synth</span>' : '<span class="source-lbl real-lbl">Real</span>'}
          ${getStatusBadge(a.review_status)}
        </td>
        <td>
          <div class="comparison-block">
            <span class="val-pred">P: ${escapeHtml(a.predicted_intent)}</span>
            <span class="val-act ${isIntentMatch ? 'match' : 'mismatch'}">A: ${escapeHtml(a.actual_intent || "Awaiting")}</span>
          </div>
        </td>
        <td>
          <div class="comparison-block">
            <span class="val-pred">P: ${escapeHtml(a.predicted_action)}</span>
            <span class="val-act ${isActionMatch ? 'match' : 'mismatch'}">A: ${escapeHtml(a.actual_action || "Awaiting")}</span>
          </div>
        </td>
        <td>
          <div class="comparison-block">
            <span class="val-pred">P: ${a.predicted_escalation ? "Yes" : "No"}</span>
            <span class="val-act ${isEscMatch ? 'match' : 'mismatch'}">A: ${a.actual_escalation === null ? "Awaiting" : (a.actual_escalation ? "Yes" : "No")}</span>
          </div>
        </td>
        <td><strong>${formatPercent(a.confidence)}</strong></td>
        <td><small class="notes-txt" title="${escapeHtml(a.reviewer_notes)}">${escapeHtml(a.reviewer_notes || "-")}</small></td>
      </tr>
    `;
  };

  const rows = audits.slice(0, 10).map(renderRow).join("");

  return `
    <section class="panel benchmark-trail-panel">
      <div class="panel-heading">
        <p class="eyebrow">Hermes vs Human Evaluation</p>
        <h2>Side-by-Side Audit Log (Latest 10 Interactions)</h2>
      </div>
      <div class="table-wrapper scrollable-table">
        <table class="audit-comparison-table">
          <thead>
            <tr>
              <th>Date / Time</th>
              <th>Source / Review</th>
              <th>Intent (Predicted vs Actual)</th>
              <th>Action (Predicted vs Actual)</th>
              <th>Escalate (Predicted vs Actual)</th>
              <th>Confidence</th>
              <th>Reviewer Notes</th>
            </tr>
          </thead>
          <tbody>
            ${rows || `<tr><td colspan="7" class="empty-row">No audits run yet. Run a scenario or capture an interaction.</td></tr>`}
          </tbody>
        </table>
      </div>
      <p class="panel-footer-note">Showing latest 10 of ${audits.length} total audited records in local database store.</p>
    </section>
  `;
}

function renderScenarioLauncher(scenarios, selectedScenarioId) {
  const cards = scenarios
    .map(
      (scenario) => `
        <article class="scenario-card ${scenario.id === selectedScenarioId ? "is-selected" : ""}">
          <div>
            <span class="scenario-label">${escapeHtml(scenario.demoLabel)}</span>
            <h3>${escapeHtml(scenario.title)}</h3>
            <p>${escapeHtml(scenario.sourceLeak)}</p>
          </div>
          <dl>
            <div><dt>Workflow</dt><dd>${escapeHtml(humanizeIdentifier(scenario.workflowType))}</dd></div>
            <div><dt>Revenue at risk</dt><dd>${formatCurrency(scenario.revenuePotential)}</dd></div>
          </dl>
          <button data-run-scenario="${escapeHtml(scenario.id)}">Run workflow</button>
        </article>
      `,
    )
    .join("");

  return `
    <section class="panel scenario-panel">
      <div class="panel-heading">
        <p class="eyebrow">MVP demo scenarios</p>
        <h2>Run baseline simulation scenarios</h2>
      </div>
      <div class="scenario-grid">${cards}</div>
    </section>
  `;
}

function renderWorkflowDetail(conversation) {
  if (!conversation) {
    return `
      <section class="panel workflow-detail">
        ${emptyState("No workflow has run yet", "Run a scenario or ingest a custom interaction to see Phoenix capture intent, create next actions, and publish events.")}
      </section>
    `;
  }

  return `
    <section class="panel workflow-detail">
      <div class="panel-heading">
        <p class="eyebrow">Phoenix workflow state</p>
        <h2>${escapeHtml(conversation.patient.name)} · ${escapeHtml(humanizeIdentifier(conversation.workflowStage))}</h2>
      </div>
      <div class="workflow-columns">
        <article>
          <span>Patient signal</span>
          <p>“${escapeHtml(conversation.patientMessage)}”</p>
        </article>
        <article>
          <span>DentalOS response</span>
          <p>${escapeHtml(conversation.patientFacingMessage)}</p>
        </article>
        <article>
          <span>Office next action</span>
          <p>${escapeHtml(conversation.agentPlan.nextAction)}</p>
        </article>
      </div>
      <div class="agent-strip">
        <span>Primary agent: <strong>${escapeHtml(conversation.agentPlan.primaryAgent)}</strong></span>
        <span>Intent: <strong>${escapeHtml(humanizeIdentifier(conversation.classification.primaryIntent))}</strong></span>
        <span>Contact captured: <strong>${conversation.patient.phone || conversation.patient.email ? "Yes" : "No"}</strong></span>
      </div>
    </section>
  `;
}

function renderHumanReviewWorkstation(conversation, runtime, editingRecommendationId) {
  if (!conversation) {
    return `
      <section class="panel human-review-panel">
        <div class="panel-heading">
          <p class="eyebrow">Shadow Mode Audit Trail</p>
          <h2>Human Review Workstation</h2>
        </div>
        ${emptyState("Awaiting workflow execution", "Run a scenario to observe and review Hermes's recommendations in real-time.")}
      </section>
    `;
  }

  const rec = runtime.getRecommendationByConversation(conversation.id);

  if (!rec) {
    return `
      <section class="panel human-review-panel">
        <div class="panel-heading">
          <p class="eyebrow">Shadow Mode Audit Trail</p>
          <h2>Human Review Workstation</h2>
        </div>
        ${emptyState("Analyzing signal with Hermes", "Wait a few seconds for the intelligence layer to load...")}
      </section>
    `;
  }

  const isEditing = editingRecommendationId === rec.id;
  const isReviewed = rec.humanDecision !== null;

  let decisionBadge = "";
  if (isReviewed) {
    if (rec.humanDecision === "approved") {
      decisionBadge = `<span class="badge badge-success">Approved by Staff</span>`;
    } else if (rec.humanDecision === "rejected") {
      decisionBadge = `<span class="badge badge-danger">Rejected by Staff</span>`;
    } else if (rec.humanDecision === "modified") {
      decisionBadge = `<span class="badge badge-warning">Corrected by Staff</span>`;
    }
  } else {
    decisionBadge = `<span class="badge badge-pending">Pending Staff Review</span>`;
  }

  const confidencePct = formatPercent(rec.hermes.confidence);

  if (isEditing) {
    const intents = [
      "New Patient", "Recall Appointment", "Reschedule Request", "Cancellation Request",
      "Insurance Question", "Billing Question", "Emergency", "Treatment Follow-up", "General Inquiry"
    ];
    const actions = [
      "Schedule cleaning", "Schedule consultation", "Escalate to office manager",
      "Request insurance information", "Create recall task", "Contact patient"
    ];
    const priorities = ["Low", "Normal", "High", "Urgent"];
    const tasks = [
      "Call patient back", "Verify insurance", "Schedule appointment",
      "Follow up on treatment", "Emergency callback"
    ];

    const currentVal = rec.humanModified || rec.hermes;

    return `
      <section class="panel human-review-panel editing">
        <div class="panel-heading">
          <p class="eyebrow">Shadow Mode Edit</p>
          <h2>Modify Recommendation</h2>
          ${decisionBadge}
        </div>
        
        <form class="review-modify-form" data-rec-id="${rec.id}">
          <div class="form-field">
            <label for="edit-intent">Classified Intent</label>
            <select id="edit-intent">
              ${intents.map(i => `<option value="${i}" ${i === currentVal.intent ? "selected" : ""}>${i}</option>`).join("")}
            </select>
          </div>
          
          <div class="form-field">
            <label for="edit-action">Recommended Action</label>
            <select id="edit-action">
              ${actions.map(a => `<option value="${a}" ${a === currentVal.recommended_action ? "selected" : ""}>${a}</option>`).join("")}
            </select>
          </div>

          <div class="form-field">
            <label for="edit-priority">Priority</label>
            <select id="edit-priority">
              ${priorities.map(p => `<option value="${p}" ${p === currentVal.priority ? "selected" : ""}>${p}</option>`).join("")}
            </select>
          </div>

          <div class="form-field checkbox-field">
            <input type="checkbox" id="edit-escalate" ${currentVal.escalate ? "checked" : ""}>
            <label for="edit-escalate">Escalate Flag (Requires Urgent Action)</label>
          </div>

          <div class="form-field">
            <label for="edit-task">Suggested Staff Task</label>
            <select id="edit-task">
              ${tasks.map(t => `<option value="${t}" ${t === currentVal.task ? "selected" : ""}>${t}</option>`).join("")}
            </select>
          </div>

          <div class="form-field">
            <label for="edit-reviewer-id">Reviewer ID</label>
            <input type="text" id="edit-reviewer-id" placeholder="E.g., Susan" value="${escapeHtml(rec.reviewer_id || "Susan")}">
          </div>

          <div class="form-field">
            <label for="edit-correction-category">Correction Defect Category</label>
            <select id="edit-correction-category">
              <option value="Wrong Intent" ${rec.correction_category === "Wrong Intent" ? "selected" : ""}>Wrong Intent</option>
              <option value="Wrong Action" ${rec.correction_category === "Wrong Action" ? "selected" : ""}>Wrong Action</option>
              <option value="Wrong Priority" ${rec.correction_category === "Wrong Priority" ? "selected" : ""}>Wrong Priority</option>
              <option value="Wrong Escalation" ${rec.correction_category === "Wrong Escalation" ? "selected" : ""}>Wrong Escalation</option>
              <option value="Missing Context" ${rec.correction_category === "Missing Context" ? "selected" : ""}>Missing Context</option>
              <option value="Office Preference" ${rec.correction_category === "Office Preference" ? "selected" : ""}>Office Preference</option>
              <option value="Policy Conflict" ${rec.correction_category === "Policy Conflict" ? "selected" : ""}>Policy Conflict</option>
              <option value="Other" ${rec.correction_category === "Other" ? "selected" : ""}>Other</option>
            </select>
          </div>

          <div class="form-field">
            <label for="edit-usefulness">Perceived Usefulness Rating (1-5 Stars)</label>
            <select id="edit-usefulness">
              <option value="5" ${String(rec.usefulness_rating) === "5" ? "selected" : ""}>5 Stars (Excellent)</option>
              <option value="4" ${String(rec.usefulness_rating) === "4" ? "selected" : ""}>4 Stars (Good)</option>
              <option value="3" ${String(rec.usefulness_rating) === "3" ? "selected" : ""}>3 Stars (Fair)</option>
              <option value="2" ${String(rec.usefulness_rating) === "2" ? "selected" : ""}>2 Stars (Poor)</option>
              <option value="1" ${String(rec.usefulness_rating) === "1" ? "selected" : ""}>1 Star (Irrelevant)</option>
            </select>
          </div>

          <div class="form-field">
            <label for="edit-notes">Review Notes</label>
            <input type="text" id="edit-notes" placeholder="Reason for change..." value="${escapeHtml(rec.reviewer_notes || "")}">
          </div>

          <div class="edit-actions">
            <button type="button" class="btn btn-secondary" data-cancel-edit>Cancel</button>
            <button type="submit" class="btn btn-primary-save">Save Decision</button>
          </div>
        </form>
      </section>
    `;
  }

  const isHelpfulSelected = rec.summaryRating === 'helpful';
  const isUnhelpfulSelected = rec.summaryRating === 'unhelpful';

  return `
    <section class="panel human-review-panel">
      <div class="panel-heading">
        <p class="eyebrow">Shadow Mode Audit Trail</p>
        <h2>Human Review Workstation</h2>
        ${decisionBadge}
      </div>

      <div class="review-layout">
        <div class="review-section">
          <span>AI Summary</span>
          <div class="summary-box">
            <p>“${escapeHtml(rec.hermes.summary)}”</p>
            <div class="summary-actions">
              <small>Is this summary accurate?</small>
              <button class="thumb-btn ${isHelpfulSelected ? 'active' : ''}" data-rate-summary="helpful" title="Helpful Summary">👍</button>
              <button class="thumb-btn ${isUnhelpfulSelected ? 'active' : ''}" data-rate-summary="unhelpful" title="Unhelpful Summary">👎</button>
            </div>
          </div>
        </div>

        <table class="review-table">
          <thead>
            <tr>
              <th>Entity Type</th>
              <th>Hermes AI Value</th>
              ${isReviewed && rec.humanDecision === "modified" ? `<th>Corrected Value</th>` : ""}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Classified Intent</strong></td>
              <td><span class="value-badge">${escapeHtml(rec.hermes.intent)}</span></td>
              ${isReviewed && rec.humanDecision === "modified" ? `<td><span class="value-badge modified-val">${escapeHtml(rec.humanModified.intent)}</span></td>` : ""}
            </tr>
            <tr>
              <td><strong>Recommended Action</strong></td>
              <td><span class="value-badge">${escapeHtml(rec.hermes.recommended_action)}</span></td>
              ${isReviewed && rec.humanDecision === "modified" ? `<td><span class="value-badge modified-val">${escapeHtml(rec.humanModified.recommended_action)}</span></td>` : ""}
            </tr>
            <tr>
              <td><strong>Priority</strong></td>
              <td><span class="value-badge badge-prio-${String(rec.hermes.priority).toLowerCase()}">${escapeHtml(rec.hermes.priority)}</span></td>
              ${isReviewed && rec.humanDecision === "modified" ? `<td><span class="value-badge badge-prio-${String(rec.humanModified.priority).toLowerCase()} modified-val">${escapeHtml(rec.humanModified.priority)}</span></td>` : ""}
            </tr>
            <tr>
              <td><strong>Escalation Flag</strong></td>
              <td><span class="value-badge">${rec.hermes.escalate ? "True (Alert)" : "False"}</span></td>
              ${isReviewed && rec.humanDecision === "modified" ? `<td><span class="value-badge modified-val">${rec.humanModified.escalate ? "True (Alert)" : "False"}</span></td>` : ""}
            </tr>
            <tr>
              <td><strong>Suggested Staff Task</strong></td>
              <td><span class="value-badge">${escapeHtml(rec.hermes.task)}</span></td>
              ${isReviewed && rec.humanDecision === "modified" ? `<td><span class="value-badge modified-val">${escapeHtml(rec.humanModified.task)}</span></td>` : ""}
            </tr>
          </tbody>
        </table>

        <div class="metrics-row">
          <span>Confidence Score: <strong>${confidencePct}</strong></span>
          <span>Analyst Agent: <strong>Hermes-Agent (Stage 2.5)</strong></span>
        </div>

        ${!isReviewed ? `
          <div class="review-meta-inputs">
            <div class="form-row">
              <div class="form-field">
                <label for="review-reviewer-id">Reviewer ID:</label>
                <input type="text" id="review-reviewer-id" value="Susan" placeholder="Susan">
              </div>
              <div class="form-field">
                <label for="review-usefulness">Usefulness:</label>
                <select id="review-usefulness">
                  <option value="5">5 Stars (Excellent)</option>
                  <option value="4" selected>4 Stars (Good)</option>
                  <option value="3">3 Stars (Fair)</option>
                  <option value="2">2 Stars (Poor)</option>
                  <option value="1">1 Star (Irrelevant)</option>
                </select>
              </div>
            </div>
            <div class="form-field" style="margin-top: 8px;">
              <label for="review-notes-input">Review Notes / Comments:</label>
              <input type="text" id="review-notes-input" placeholder="Comments on this recommendation...">
            </div>
          </div>
          <div class="review-actions" style="margin-top: 12px;">
            <button class="btn btn-danger" data-review-action="reject">Reject</button>
            <button class="btn btn-warning" data-review-action="modify">Modify</button>
            <button class="btn btn-success" data-review-action="approve">Approve Recommendation</button>
          </div>
        ` : `
          <div class="review-actions reviewed-state">
            <span class="audit-lock">🔒 Ground Truth Locked (${escapeHtml(rec.reviewer_id || "Susan")})</span>
            ${isReviewed && rec.humanDecision !== 'approved' ? `
              <button class="btn btn-small-secondary" data-review-action="modify">Re-edit</button>
            ` : ""}
          </div>
        `}
      </div>
    </section>
  `;
}

function renderTaskQueue(tasks) {
  const taskList = tasks.length
    ? tasks
        .map(
          (task) => `
            <article class="task-card ${task.priority === "urgent" ? "is-urgent" : ""}">
              <div>
                <span>${escapeHtml(humanizeIdentifier(task.status))} · ${escapeHtml(task.assignedAgent)}</span>
                <h3>${escapeHtml(task.title)}</h3>
                <p>${escapeHtml(task.description)}</p>
              </div>
              <small>${escapeHtml(task.nextAction)}</small>
            </article>
          `,
        )
        .join("")
    : emptyState("No office tasks yet", "Phoenix will create scheduling, recall, treatment follow-up, and escalation tasks as scenarios run.");

  return `
    <section class="panel task-panel">
      <div class="panel-heading">
        <p class="eyebrow">Front-desk workload reduction</p>
        <h2>Office task queue</h2>
      </div>
      <div class="task-list">${taskList}</div>
    </section>
  `;
}

function renderEventStream(events) {
  const eventRows = events.length
    ? events
        .map(
          (event) => `
            <li>
              <span class="event-type">${escapeHtml(event.type)}</span>
              <strong>${escapeHtml(event.label)}</strong>
              <small>${escapeHtml(event.primaryAgent)} · ${formatCurrency(event.revenueImpact)} impact</small>
            </li>
          `,
        )
        .join("")
    : `<li class="empty-event">Run a scenario to activate the Phoenix PubSub event stream.</li>`;

  return `
    <section class="panel event-panel">
      <div class="panel-heading">
        <p class="eyebrow">Phoenix PubSub</p>
        <h2>Office nervous system</h2>
      </div>
      <ol class="event-stream">${eventRows}</ol>
    </section>
  `;
}

function renderAgentPanel(agentPlaybooks) {
  const agentCards = agentPlaybooks
    .map(
      (agent) => `
        <article class="agent-card">
          <h3>${escapeHtml(agent.type)}</h3>
          <p>${escapeHtml(agent.mission)}</p>
          <small>${escapeHtml(agent.owns.join(" · "))}</small>
        </article>
      `,
    )
    .join("");

  return `
    <section class="panel agent-panel">
      <div class="panel-heading">
        <p class="eyebrow">Agent system</p>
        <h2>Agents optimize for booked revenue outcomes</h2>
      </div>
      <div class="agent-grid">${agentCards}</div>
    </section>
  `;
}

function renderStage3OversightDashboard(metrics, automationEnabled) {
  const today = metrics.validation.stage3.today;
  const thirtyDay = metrics.validation.stage3.thirtyDay;

  return `
    <section class="panel stage3-panel">
      <div class="panel-heading stage3-heading">
        <div>
          <p class="eyebrow">Stage 3: Supervised Execution</p>
          <h2>Human Oversight Dashboard</h2>
        </div>
        <div class="kill-switch-container">
          <span class="kill-switch-label">Supervised Execution Kill Switch:</span>
          <button id="kill-switch-btn" class="kill-switch-btn ${automationEnabled ? 'enabled' : 'disabled'}">
            ${automationEnabled ? 'ACTIVE (ON)' : 'MUTED (OFF)'}
          </button>
        </div>
      </div>
      
      <div class="stage3-section-title">Today's Performance</div>
      <div class="metric-grid stage3-grid">
        ${metricCard("Actions Executed", String(today.actionsExecuted), "Tier 1 & Tier 2 actions initiated")}
        ${metricCard("Actions Reviewed", String(today.actionsReviewed), "reviewed or reverted by staff")}
        ${metricCard("Actions Reverted", String(today.actionsReverted), "reverted via rollback safety")}
        ${metricCard("Today's Approval Rate", formatPercent(today.approvalRate), "approved / reviewed ratio")}
        ${metricCard("Execution Accuracy", formatPercent(today.executionAccuracy), "mismatch-free execution")}
      </div>

      <div class="stage3-section-title" style="margin-top: 24px;">30-Day Telemetry</div>
      <div class="metric-grid stage3-grid-four">
        <article class="metric-card highlight-metric">
          <span>Execution Success Rate</span>
          <strong>${formatPercent(thirtyDay.executionSuccessRate)}</strong>
          <small>Target: > 90%</small>
        </article>
        <article class="metric-card ${thirtyDay.humanOverrideRate >= 0.10 ? 'metric-warn' : ''}">
          <span>Human Override Rate</span>
          <strong>${formatPercent(thirtyDay.humanOverrideRate)}</strong>
          <small>Target: < 10%</small>
        </article>
        <article class="metric-card ${thirtyDay.rollbackRate >= 0.05 ? 'metric-warn' : ''}">
          <span>Rollback Rate</span>
          <strong>${formatPercent(thirtyDay.rollbackRate)}</strong>
          <small>Target: < 5%</small>
        </article>
        <article class="metric-card">
          <span>Automation Participation</span>
          <strong>${formatPercent(thirtyDay.automationParticipationRate)}</strong>
          <small>Tier 1/2 of total real cases</small>
        </article>
      </div>
    </section>
  `;
}

function renderSusanProtocolV2(susan) {
  const statusPassed = susan.agreeRate >= 0.80 && susan.overrideRate <= 0.10;
  const ratingStars = "★".repeat(Math.round(susan.avgUsefulnessRating)) + "☆".repeat(5 - Math.round(susan.avgUsefulnessRating));

  return `
    <section class="panel susan-panel">
      <div class="panel-heading">
        <p class="eyebrow">Susan Protocol v2</p>
        <h2>"The Susan Test" Under Supervision</h2>
      </div>
      <div class="susan-body">
        <div class="susan-status-banner ${statusPassed ? 'passed' : 'warning'}">
          <span class="status-indicator">●</span>
          <strong>Susan Supervised Execution: ${statusPassed ? 'RELIABLE (Trust Verified)' : 'UNDER EVALUATION'}</strong>
          <p>Evaluating Hermes's work safety while under active clinical staff supervision.</p>
          <small class="susan-quote">Susan: "I don't just trust it. I rely on it. It does the heavy lifting."</small>
        </div>
        <div class="susan-stats-grid">
          <div class="susan-stat-card">
            <span>Susan Agree Rate</span>
            <strong>${formatPercent(susan.agreeRate)}</strong>
            <small>Target: > 80%</small>
          </div>
          <div class="susan-stat-card">
            <span>Susan Override Rate</span>
            <strong>${formatPercent(susan.overrideRate)}</strong>
            <small>Target: < 10%</small>
          </div>
          <div class="susan-stat-card">
            <span>Review Speed</span>
            <strong>${susan.avgReviewTimeSeconds.toFixed(1)}s</strong>
            <small>Human oversight pace</small>
          </div>
          <div class="susan-stat-card">
            <span>Perceived Usefulness</span>
            <strong class="color-warning font-size-medium">${susan.avgUsefulnessRating.toFixed(2)}/5</strong>
            <small class="stars-color">${ratingStars}</small>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderTrustComparison(synthCurve, s3Curve) {
  const renderWeekComp = (weekLabel, synthVal, s3Val) => {
    return `
      <div class="comparison-bar-row">
        <strong>${weekLabel}</strong>
        <div class="comp-bars">
          <div class="comp-bar-wrapper">
            <span class="comp-bar-label">Stage 2.5:</span>
            <div class="bar-bg">
              <div class="bar-fill bar-s25" style="width: ${synthVal * 100}%" title="Stage 2.5: ${formatPercent(synthVal)}"></div>
            </div>
            <span class="comp-bar-value">${formatPercent(synthVal)}</span>
          </div>
          <div class="comp-bar-wrapper">
            <span class="comp-bar-label">Stage 3:</span>
            <div class="bar-bg">
              <div class="bar-fill bar-s3" style="width: ${s3Val * 100}%" title="Stage 3: ${formatPercent(s3Val)}"></div>
            </div>
            <span class="comp-bar-value">${formatPercent(s3Val)}</span>
          </div>
        </div>
      </div>
    `;
  };

  return `
    <section class="panel trust-comparison-panel">
      <div class="panel-heading">
        <p class="eyebrow">Trust Comparison Curve</p>
        <h2>Stage 2.5 Recommendation vs Stage 3 Execution</h2>
      </div>
      <div class="trust-comp-body">
        ${renderWeekComp("Week 1", synthCurve.week1.approvalRate, s3Curve.week1)}
        ${renderWeekComp("Week 2", synthCurve.week2.approvalRate, s3Curve.week2)}
        ${renderWeekComp("Week 3", synthCurve.week3.approvalRate, s3Curve.week3)}
        ${renderWeekComp("Week 4", synthCurve.week4.approvalRate, s3Curve.week4)}
        <div class="curve-legend" style="margin-top: 16px;">
          <span class="legend-item"><span class="legend-color s25-color"></span>Stage 2.5 Trust</span>
          <span class="legend-item"><span class="legend-color s3-color"></span>Stage 3 Trust</span>
        </div>
      </div>
    </section>
  `;
}

function renderConfidenceCalibrationReport(metrics) {
  const cal = metrics.validation.realConfidenceCalibration;
  const passed = cal.binA.accuracy >= cal.binB.accuracy && cal.binB.accuracy >= cal.binC.accuracy;

  const renderCalRow = (label, expected, actual, total, correct) => {
    return `
      <tr>
        <td><strong>${label}</strong></td>
        <td>${expected}</td>
        <td><strong>${formatPercent(actual)}</strong> (${correct}/${total})</td>
        <td>
          <div class="bar-bg" style="width: 120px; display: inline-block; vertical-align: middle; margin-right: 8px;">
            <div class="bar-fill" style="width: ${actual * 100}%;"></div>
          </div>
        </td>
      </tr>
    `;
  };

  return `
    <section class="panel cal-report-panel">
      <div class="panel-heading">
        <p class="eyebrow">Confidence Calibration Report</p>
        <h2>Hermes Predictive Calibration</h2>
      </div>
      <div class="cal-report-body">
        <div class="cal-status-banner ${passed ? 'passed' : 'warning'}">
          <span class="status-indicator">●</span>
          <strong>Calibration Check: ${passed ? 'STABLE (Predictive Order Valid)' : 'DRIFTING (Inconsistent Cal)'}</strong>
          <p>Confidence score accuracy must scale monotonically with the score size (High > Medium > Low).</p>
        </div>
        <table class="cal-comparison-table">
          <thead>
            <tr>
              <th>Confidence Level</th>
              <th>Expected Accuracy</th>
              <th>Actual Accuracy</th>
              <th>Calibration Visual</th>
            </tr>
          </thead>
          <tbody>
            ${renderCalRow("High Confidence (0.90 - 1.00)", "92%", cal.binA.accuracy, cal.binA.total, cal.binA.correct)}
            ${renderCalRow("Medium Confidence (0.70 - 0.89)", "81%", cal.binB.accuracy, cal.binB.total, cal.binB.correct)}
            ${renderCalRow("Low Confidence (0.50 - 0.69)", "58%", cal.binC.accuracy, cal.binC.total, cal.binC.correct)}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderExecutionAuditLog(executionRecords) {
  const getStatusBadge = (status) => {
    if (status === 'reviewed') return `<span class="badge badge-success">Reviewed</span>`;
    if (status === 'executed') return `<span class="badge badge-primary">Executed</span>`;
    if (status === 'reverted') return `<span class="badge badge-danger">Reverted</span>`;
    return `<span class="badge badge-pending">Pending Approval</span>`;
  };

  const rows = executionRecords.slice(0, 10).map(ex => {
    const timestampText = new Date(ex.created_at).toLocaleDateString() + " " + new Date(ex.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    
    let actionsHtml = "";
    if (ex.execution_status === 'pending') {
      actionsHtml = `<button class="btn-action-small btn-success-small" data-approve-ex="${ex.id}">Approve Draft</button>`;
    } else if (ex.rollback_available && ex.execution_status !== 'reverted') {
      actionsHtml = `<button class="btn-action-small btn-danger-small" data-revert-ex="${ex.id}">Revert (Rollback)</button>`;
    } else {
      actionsHtml = `<span class="locked-lbl">Locked</span>`;
    }

    return `
      <tr>
        <td><small>${timestampText}</small></td>
        <td><strong>${escapeHtml(ex.action_type)}</strong></td>
        <td><strong>${formatPercent(ex.confidence)}</strong></td>
        <td>${getStatusBadge(ex.execution_status)}</td>
        <td>${escapeHtml(ex.reviewed_by || "-")}</td>
        <td><small class="notes-txt">${escapeHtml(ex.review_status || "-")}</small></td>
        <td>${actionsHtml}</td>
      </tr>
    `;
  }).join("");

  return `
    <section class="panel execution-audit-panel">
      <div class="panel-heading">
        <p class="eyebrow">Execution Audit Log</p>
        <h2>Stage 3 Action Traceability & Safety Rollback (Latest 10)</h2>
      </div>
      <div class="table-wrapper scrollable-table">
        <table class="audit-comparison-table">
          <thead>
            <tr>
              <th>Date / Time</th>
              <th>Action Type</th>
              <th>Confidence</th>
              <th>Status</th>
              <th>Reviewer</th>
              <th>Outcome</th>
              <th>Safety Actions</th>
            </tr>
          </thead>
          <tbody>
            ${rows || `<tr><td colspan="7" class="empty-row">No supervised actions recorded. Ingest an interaction.</td></tr>`}
          </tbody>
        </table>
      </div>
      <p class="panel-footer-note">Showing latest 10 of ${executionRecords.length} total automated actions. Rollback is fully traceable.</p>
    </section>
  `;
}

function renderStage4HardeningPanel(runtime, metrics, activeTab = "health") {
  const config = runtime.getOfficeConfig() || {};
  const backups = runtime.getBackups() || [];
  const vault = runtime.getAuditVault() || [];
  const sys = metrics.systemHealth || { uptimeRate: 0.9994, systemAvailability: 0.9999, activeWorkflows: 0, queueHealth: "Healthy" };
  const hermes = metrics.hermesHealth || { avgLatency: 2.4, confidenceTrend: 0.85, recommendationVolume: 0, executionVolume: 0, errorRate: 0 };

  let tabContent = "";
  if (activeTab === "health") {
    tabContent = `
      <div class="hardening-tab-pane">
        <div class="hardening-sub-title">System Reliability & Availability</div>
        <div class="metric-grid stage3-grid">
          ${metricCard("System Uptime", formatPercent(sys.uptimeRate), "Continuous operations runtime")}
          ${metricCard("Availability", formatPercent(sys.systemAvailability), "API & Gateway availability")}
          ${metricCard("Active Workflows", String(sys.activeWorkflows), "Currently running state machines")}
          ${metricCard("Database Status", "PERSISTENT (Restart-Safe)", "Saved to local office_db.json")}
          ${metricCard("Queue Status", sys.queueHealth, "Follow-up tasks queue state")}
        </div>

        <div class="hardening-sub-title" style="margin-top: 24px;">Hermes Model Telemetry</div>
        <div class="metric-grid stage3-grid">
          ${metricCard("Average Latency", `${hermes.avgLatency}s`, "Recommendation compilation speed")}
          ${metricCard("Confidence Average", formatPercent(hermes.confidenceTrend), "Monotonic average calibration")}
          ${metricCard("Recommendations", String(hermes.recommendationVolume), "Total inference completions")}
          ${metricCard("Executions Triggered", String(hermes.executionVolume), "Total automated executions")}
          ${metricCard("Model Error Rate", formatPercent(hermes.errorRate), "Failed API requests")}
        </div>
      </div>
    `;
  } else if (activeTab === "config") {
    const checkDays = (day) => {
      const daysArr = config.officeHours?.days || [];
      return daysArr.includes(day) ? "checked" : "";
    };
    tabContent = `
      <div class="hardening-tab-pane">
        <form id="office-config-form" class="config-form-grid">
          <div class="form-section-title">Office Identity & Hours</div>
          <div class="form-row">
            <div class="form-field" style="flex: 2;">
              <label for="conf-office-name">Practice Name</label>
              <input type="text" id="conf-office-name" value="${escapeHtml(config.officeName || "")}" placeholder="Enter practice name" required>
            </div>
            <div class="form-field">
              <label for="conf-hours-start">Opening Time</label>
              <input type="text" id="conf-hours-start" value="${escapeHtml(config.officeHours?.start || "08:00")}" placeholder="08:00" required>
            </div>
            <div class="form-field">
              <label for="conf-hours-end">Closing Time</label>
              <input type="text" id="conf-hours-end" value="${escapeHtml(config.officeHours?.end || "17:00")}" placeholder="17:00" required>
            </div>
          </div>

          <div class="form-field" style="margin-top: 8px;">
            <label>Operating Days</label>
            <div class="days-checkboxes-row">
              <label class="checkbox-inline"><input type="checkbox" name="conf-days" value="monday" ${checkDays("monday")}> Mon</label>
              <label class="checkbox-inline"><input type="checkbox" name="conf-days" value="tuesday" ${checkDays("tuesday")}> Tue</label>
              <label class="checkbox-inline"><input type="checkbox" name="conf-days" value="wednesday" ${checkDays("wednesday")}> Wed</label>
              <label class="checkbox-inline"><input type="checkbox" name="conf-days" value="thursday" ${checkDays("thursday")}> Thu</label>
              <label class="checkbox-inline"><input type="checkbox" name="conf-days" value="friday" ${checkDays("friday")}> Fri</label>
              <label class="checkbox-inline"><input type="checkbox" name="conf-days" value="saturday" ${checkDays("saturday")}> Sat</label>
              <label class="checkbox-inline"><input type="checkbox" name="conf-days" value="sunday" ${checkDays("sunday")}> Sun</label>
            </div>
          </div>

          <div class="form-section-title">Escalation & Safety Policies</div>
          <div class="form-row">
            <div class="form-field checkbox-field" style="display: flex; align-items: center; gap: 8px; flex-direction: row;">
              <input type="checkbox" id="conf-esc-emergency" ${config.escalationPolicies?.notifyManagerOnEmergency !== false ? "checked" : ""}>
              <label for="conf-esc-emergency" style="display: inline;">Notify Manager immediately on patient emergencies</label>
            </div>
            <div class="form-field checkbox-field" style="display: flex; align-items: center; gap: 8px; flex-direction: row;">
              <input type="checkbox" id="conf-esc-billing" ${config.escalationPolicies?.notifyManagerOnBillingDispute !== false ? "checked" : ""}>
              <label for="conf-esc-billing" style="display: inline;">Escalate billing/invoice disputes to office manager</label>
            </div>
          </div>

          <div class="form-section-title">Scheduling slots (Minutes)</div>
          <div class="form-row">
            <div class="form-field">
              <label for="conf-sched-hygiene">Hygiene Cleaning Appointment</label>
              <input type="number" id="conf-sched-hygiene" value="${config.schedulingPolicies?.hygieneSlotMinutes || 60}" required>
            </div>
            <div class="form-field">
              <label for="conf-sched-consult">New Patient Consultation</label>
              <input type="number" id="conf-sched-consult" value="${config.schedulingPolicies?.consultationSlotMinutes || 30}" required>
            </div>
          </div>

          <div class="form-section-title">Channels & Reminder Settings</div>
          <div class="form-row" style="align-items: center;">
            <div class="form-field checkbox-field" style="display: flex; align-items: center; gap: 8px; flex-direction: row;">
              <input type="checkbox" id="conf-pref-sms" ${config.communicationPreferences?.SMS !== false ? "checked" : ""}>
              <label for="conf-pref-sms" style="display: inline;">SMS Outbound</label>
            </div>
            <div class="form-field checkbox-field" style="display: flex; align-items: center; gap: 8px; flex-direction: row;">
              <input type="checkbox" id="conf-pref-email" ${config.communicationPreferences?.Email !== false ? "checked" : ""}>
              <label for="conf-pref-email" style="display: inline;">Email Draft preparation</label>
            </div>
            <div class="form-field" style="margin-left: 20px;">
              <label for="conf-remind-recall">Recall Reminder Days Before</label>
              <input type="number" id="conf-remind-recall" value="${config.reminderPolicies?.sendRecallRemindersDaysBefore || 14}" required>
            </div>
          </div>

          <div class="form-section-title">Emergency Rules</div>
          <div class="form-row">
            <div class="form-field checkbox-field" style="display: flex; align-items: center; gap: 8px; flex-direction: row;">
              <input type="checkbox" id="conf-rule-swelling" ${config.emergencyRules?.isUrgentOnFacialSwelling !== false ? "checked" : ""}>
              <label for="conf-rule-swelling" style="display: inline;">Classify "Facial Swelling" as urgent emergency (escalates automatically)</label>
            </div>
          </div>

          <div style="margin-top: 18px; display: flex; align-items: center; justify-content: flex-end;">
            <button type="submit" class="btn btn-success btn-large">Save Practice Settings</button>
            <span id="config-toast-msg" class="toast-message" style="margin-left: 12px;">Settings saved successfully!</span>
          </div>
        </form>
      </div>
    `;
  } else if (activeTab === "backups") {
    let backupRows = backups.map(b => `
      <tr>
        <td><code>${escapeHtml(b.id)}</code></td>
        <td><strong>${escapeHtml(b.label)}</strong></td>
        <td>${new Date(b.timestamp).toLocaleString()}</td>
        <td>
          <div class="backup-actions">
            <button class="btn btn-action-small btn-success-small" data-restore="${escapeHtml(b.id)}">Restore</button>
            <button class="btn btn-action-small btn-secondary" style="padding: 4px 8px; border-radius: 4px; font-size: 0.7rem;" data-export="${escapeHtml(b.id)}">Export</button>
          </div>
        </td>
      </tr>
    `).join("");

    tabContent = `
      <div class="hardening-tab-pane">
        <div class="backup-controls" style="display: flex; gap: 16px; align-items: flex-end;">
          <div class="form-field" style="flex: 1;">
            <label for="backup-label-input" style="font-size: 0.8rem; color: var(--muted); margin-bottom: 4px; display: block;">Backup Label</label>
            <input type="text" id="backup-label-input" placeholder="e.g. Weekly Seed Backup" style="background: rgba(7, 19, 24, 0.7); border: 1px solid var(--line); border-radius: 8px; padding: 10px; color: var(--text); outline: none; width: 100%;">
          </div>
          <button id="btn-create-backup" class="btn btn-success" style="padding: 11px 20px;">Create Office Backup</button>
        </div>

        <div class="hardening-sub-title" style="margin-top: 24px;">Restore Points Log</div>
        <div class="table-wrapper scrollable-table" style="margin-top: 8px;">
          <table class="audit-comparison-table">
            <thead>
              <tr>
                <th>Backup ID</th>
                <th>Label</th>
                <th>Created At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${backupRows || `<tr><td colspan="4" class="empty-row">No backups recorded. Create one above.</td></tr>`}
            </tbody>
          </table>
        </div>
        <p class="panel-footer-note">All backups are stored in isolated local file backups.json and recovery is 100% restart-safe.</p>
      </div>
    `;
  } else if (activeTab === "vault") {
    let vaultRows = vault.map(v => `
      <tr>
        <td><code>${escapeHtml(v.id)}</code></td>
        <td><strong>${escapeHtml(v.action)}</strong></td>
        <td>${escapeHtml(v.details)}</td>
        <td><span class="value-badge">${escapeHtml(v.reviewer)}</span></td>
        <td>${new Date(v.timestamp).toLocaleString()}</td>
      </tr>
    `).join("");

    tabContent = `
      <div class="hardening-tab-pane">
        <div class="table-wrapper scrollable-table" style="max-height: 480px;">
          <table class="audit-comparison-table">
            <thead>
              <tr>
                <th>Vault ID</th>
                <th>Action / Operation</th>
                <th>Details</th>
                <th>Performer</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              ${vaultRows || `<tr><td colspan="5" class="empty-row">Audit vault ledger is empty.</td></tr>`}
            </tbody>
          </table>
        </div>
        <p class="panel-footer-note">Immutable Office Audit Vault logs every security action, configuration update, backup, and restore.</p>
      </div>
    `;
  }

  return `
    <section class="panel stage4-panel">
      <div class="panel-heading">
        <div>
          <p class="eyebrow">Stage 4: Single-Office Hardening</p>
          <h2>Operational Durability Appliance</h2>
        </div>
      </div>
      
      <div class="stage4-tabs-container">
        <button class="stage4-tab-btn ${activeTab === 'health' ? 'active' : ''}" data-stage4-tab="health">System & Hermes Health</button>
        <button class="stage4-tab-btn ${activeTab === 'config' ? 'active' : ''}" data-stage4-tab="config">Office Settings</button>
        <button class="stage4-tab-btn ${activeTab === 'backups' ? 'active' : ''}" data-stage4-tab="backups">Backup & Recovery</button>
        <button class="stage4-tab-btn ${activeTab === 'vault' ? 'active' : ''}" data-stage4-tab="vault">Office Audit Vault</button>
      </div>

      <div class="stage4-tab-content">
        ${tabContent}
      </div>
    </section>
  `;
}

function renderAppShell({ runtime, selectedScenarioId, selectedConversationId, editingRecommendationId, isAnalyzing, datasetQuery, datasetStatus, activeStage4Tab }) {
  const scenarios = runtime.getScenarios();
  const metrics = runtime.getMetrics();
  const state = runtime.getState();
  const selectedConversation =
    state.conversations.find((conversation) => conversation.id === selectedConversationId) || state.conversations[0];
  const dataset = runtime.getWorkflowDataset({ query: datasetQuery, status: datasetStatus });

  return `
    <main class="app-shell ${isAnalyzing ? "is-analyzing-active" : ""}">
      ${isAnalyzing ? `
        <div class="analysis-loading-overlay">
          <div class="loading-spinner-wrapper">
            <div class="pulse-glow"></div>
            <div class="spinner-ring"></div>
            <h3>Hermes Analysis Layer Active</h3>
            <p>Observing interaction, classifying intent, and compiling next actions...</p>
          </div>
        </div>
      ` : ""}
      ${renderHero(metrics)}
      
      ${renderStage3OversightDashboard(metrics, runtime.isAutomationEnabled())}

      ${renderStage4HardeningPanel(runtime, metrics, activeStage4Tab)}

      <div class="operations-grid trust-dashboard-grid">
        ${renderTrustDrift(metrics.validation.drift)}
        ${renderSusanProtocolV2(metrics.validation.susanProtocolV2)}
      </div>

      <div class="operations-grid curve-calibration-grid">
        ${renderTrustComparison(metrics.validation.trustCurve, metrics.validation.stage3TrustCurve)}
        ${renderConfidenceCalibrationReport(metrics)}
      </div>

      ${renderExecutionAuditLog(runtime.getExecutionRecords())}

      <div class="operations-grid donut-dataset-grid">
        ${renderDonutTest(metrics)}
        ${renderCorrectionReport(metrics.validation.correctionAnalysis)}
      </div>

      ${renderTrainingDatasetExporter(dataset, datasetQuery, datasetStatus)}

      ${renderInteractionIngestion()}

      ${renderScenarioLauncher(scenarios, selectedScenarioId)}
      
      <div class="operations-grid">
        ${renderWorkflowDetail(selectedConversation)}
        ${renderHumanReviewWorkstation(selectedConversation, runtime, editingRecommendationId)}
        ${renderTaskQueue(state.tasks)}
      </div>

      ${renderBenchmarkAuditTrail(state.audits)}

      <div class="operations-grid bottom-grid">
        ${renderEventStream(state.events)}
        ${renderAgentPanel(runtime.getAgentPlaybooks())}
      </div>
    </main>
  `;
}

export function renderDentalOSApp({ mountNode, runtime }) {
  if (!mountNode) {
    throw new Error("DentalOS mount node was not found.");
  }

  let selectedScenarioId = runtime.getScenarios()[0]?.id || null;
  let selectedConversationId = null;
  let editingRecommendationId = null;
  let isAnalyzing = false;
  
  let datasetQuery = "";
  let datasetStatus = "";
  let workstationLoadTime = Date.now();
  let activeStage4Tab = "health";

  function render() {
    const state = runtime.getState();
    const selectedConversation =
      state.conversations.find((conversation) => conversation.id === selectedConversationId) || state.conversations[0];

    mountNode.innerHTML = renderAppShell({
      runtime,
      selectedScenarioId,
      selectedConversationId,
      editingRecommendationId,
      isAnalyzing,
      datasetQuery,
      datasetStatus,
      activeStage4Tab
    });

    mountNode.querySelectorAll("[data-run-scenario]").forEach((button) => {
      button.addEventListener("click", async () => {
        const scenarioId = button.getAttribute("data-run-scenario");
        isAnalyzing = true;
        render();
        try {
          const result = await runtime.runScenario(scenarioId);
          selectedScenarioId = scenarioId;
          selectedConversationId = result.conversation.id;
          workstationLoadTime = Date.now();
        } catch (err) {
          console.error("Scenario execution failed:", err);
        } finally {
          isAnalyzing = false;
          render();
        }
      });
    });

    mountNode.querySelector("[data-run-all]")?.addEventListener("click", async () => {
      runtime.reset();
      isAnalyzing = true;
      render();
      try {
        const results = await runtime.runAllScenarios();
        selectedScenarioId = results.at(-1)?.scenario.id || selectedScenarioId;
        selectedConversationId = results.at(-1)?.conversation.id || null;
        workstationLoadTime = Date.now();
      } catch (err) {
        console.error("Run all scenarios failed:", err);
      } finally {
        isAnalyzing = false;
        render();
      }
    });

    mountNode.querySelector("[data-reset]")?.addEventListener("click", () => {
      runtime.reset();
      selectedConversationId = null;
      editingRecommendationId = null;
      datasetQuery = "";
      datasetStatus = "";
      render();
    });

    // Ingestion Form Handlers
    mountNode.querySelector("#template-select")?.addEventListener("change", (e) => {
      const idx = e.target.value;
      if (idx !== "") {
        const tpl = REAL_INTERACTION_TEMPLATES[idx];
        if (tpl) {
          document.getElementById("ingest-message").value = tpl.message;
          document.getElementById("ingest-patient-name").value = tpl.patient.name;
          document.getElementById("ingest-patient-phone").value = tpl.patient.phone || "";
          document.getElementById("ingest-patient-email").value = tpl.patient.email || "";
          document.getElementById("ingest-category").value = tpl.category;
          document.getElementById("ingest-channel").value = tpl.channel;
          document.getElementById("ingest-existing-patient").checked = tpl.patient.isExistingPatient;
        }
      }
    });

    mountNode.querySelector("#interaction-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const message = document.getElementById("ingest-message").value;
      const name = document.getElementById("ingest-patient-name").value;
      const phone = document.getElementById("ingest-patient-phone").value;
      const email = document.getElementById("ingest-patient-email").value;
      const category = document.getElementById("ingest-category").value;
      const channel = document.getElementById("ingest-channel").value;
      const isExistingPatient = document.getElementById("ingest-existing-patient").checked;

      isAnalyzing = true;
      render();

      try {
        const result = await runtime.captureInteraction({
          channel,
          message,
          category,
          patient: { name, phone, email, isExistingPatient }
        });
        
        selectedConversationId = result.conversation.id;
        workstationLoadTime = Date.now();
      } catch (err) {
        console.error("Failed to capture interaction:", err);
      } finally {
        isAnalyzing = false;
        render();
      }
    });

    // Dataset Filter & Exporter Handlers
    mountNode.querySelector("#dataset-search")?.addEventListener("input", (e) => {
      datasetQuery = e.target.value;
      // Re-render sub-components cleanly
      const currentSelection = document.activeElement?.id;
      const currentVal = e.target.value;
      render();
      const newEl = document.getElementById(currentSelection);
      if (newEl) {
        newEl.focus();
        if (newEl.setSelectionRange) {
          newEl.setSelectionRange(currentVal.length, currentVal.length);
        }
      }
    });

    mountNode.querySelector("#dataset-status")?.addEventListener("change", (e) => {
      datasetStatus = e.target.value;
      render();
    });

    mountNode.querySelector("#btn-copy-dataset")?.addEventListener("click", () => {
      const filtered = runtime.getWorkflowDataset({ query: datasetQuery, status: datasetStatus });
      navigator.clipboard.writeText(JSON.stringify(filtered, null, 2)).then(() => {
        const toast = document.getElementById("copy-dataset-toast");
        if (toast) {
          toast.classList.add("visible");
          setTimeout(() => {
            toast.classList.remove("visible");
          }, 2000);
        }
      });
    });

    // Stage 3 handlers
    mountNode.querySelector("#kill-switch-btn")?.addEventListener("click", () => {
      const current = runtime.isAutomationEnabled();
      runtime.setAutomationEnabled(!current);
      render();
    });

    mountNode.querySelectorAll("[data-revert-ex]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-revert-ex");
        runtime.revertExecution(id);
        render();
      });
    });

    mountNode.querySelectorAll("[data-approve-ex]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-approve-ex");
        runtime.approveExecution(id);
        render();
      });
    });

    // Shadow Mode Handlers
    if (selectedConversation) {
      const rec = runtime.getRecommendationByConversation(selectedConversation.id);
      if (rec) {
        // Approve
        mountNode.querySelector("[data-review-action='approve']")?.addEventListener("click", () => {
          const notes = document.getElementById("review-notes-input")?.value || "Approved recommendation";
          const reviewerId = document.getElementById("review-reviewer-id")?.value || "Susan";
          const usefulness = parseInt(document.getElementById("review-usefulness")?.value || "5", 10);
          const reviewTime = Math.max(5, Math.round((Date.now() - workstationLoadTime) / 1000));
          
          runtime.approveRecommendation(rec.id, { notes, reviewerId, reviewTime, usefulness });
          render();
        });

        // Reject
        mountNode.querySelector("[data-review-action='reject']")?.addEventListener("click", () => {
          const notes = document.getElementById("review-notes-input")?.value || "Rejected recommendation as irrelevant";
          const reviewerId = document.getElementById("review-reviewer-id")?.value || "Susan";
          const usefulness = parseInt(document.getElementById("review-usefulness")?.value || "1", 10);
          const reviewTime = Math.max(5, Math.round((Date.now() - workstationLoadTime) / 1000));

          runtime.rejectRecommendation(rec.id, { notes, reviewerId, reviewTime, usefulness });
          render();
        });

        // Modify
        mountNode.querySelectorAll("[data-review-action='modify']").forEach(btn => {
          btn.addEventListener("click", () => {
            editingRecommendationId = rec.id;
            render();
          });
        });

        // Cancel Edit
        mountNode.querySelector("[data-cancel-edit]")?.addEventListener("click", () => {
          editingRecommendationId = null;
          render();
        });

        // Save Decision Form
        mountNode.querySelector(".review-modify-form")?.addEventListener("submit", (e) => {
          e.preventDefault();
          const patch = {
            intent: document.getElementById("edit-intent").value,
            recommended_action: document.getElementById("edit-action").value,
            priority: document.getElementById("edit-priority").value,
            escalate: document.getElementById("edit-escalate").checked,
            task: document.getElementById("edit-task").value
          };
          const notes = document.getElementById("edit-notes").value || "Modified fields for accuracy";
          const reviewerId = document.getElementById("edit-reviewer-id").value || "Susan";
          const correctionCategory = document.getElementById("edit-correction-category").value || "Other";
          const usefulness = parseInt(document.getElementById("edit-usefulness").value || "4", 10);
          const reviewTime = Math.max(5, Math.round((Date.now() - workstationLoadTime) / 1000));

          runtime.modifyRecommendation(rec.id, patch, { notes, reviewerId, correctionCategory, reviewTime, usefulness });
          editingRecommendationId = null;
          render();
        });

        // Rate Summary (Thumbs 👍 / 👎)
        mountNode.querySelectorAll("[data-rate-summary]").forEach(btn => {
          btn.addEventListener("click", () => {
            const rating = btn.getAttribute("data-rate-summary");
            runtime.rateSummary(rec.id, rating);
            render();
          });
        });
      }
    }

    // Stage 4 Hardening Event Listeners
    mountNode.querySelectorAll("[data-stage4-tab]").forEach(btn => {
      btn.addEventListener("click", () => {
        activeStage4Tab = btn.getAttribute("data-stage4-tab");
        render();
      });
    });

    mountNode.querySelector("#office-config-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const officeName = document.getElementById("conf-office-name").value;
      const start = document.getElementById("conf-hours-start").value;
      const end = document.getElementById("conf-hours-end").value;
      const days = Array.from(document.querySelectorAll("input[name='conf-days']:checked")).map(el => el.value);
      const notifyManagerOnEmergency = document.getElementById("conf-esc-emergency").checked;
      const notifyManagerOnBillingDispute = document.getElementById("conf-esc-billing").checked;
      const hygieneSlotMinutes = parseInt(document.getElementById("conf-sched-hygiene").value, 10);
      const consultationSlotMinutes = parseInt(document.getElementById("conf-sched-consult").value, 10);
      const SMS = document.getElementById("conf-pref-sms").checked;
      const Email = document.getElementById("conf-pref-email").checked;
      const sendRecallRemindersDaysBefore = parseInt(document.getElementById("conf-remind-recall").value, 10);
      const isUrgentOnFacialSwelling = document.getElementById("conf-rule-swelling").checked;

      runtime.updateOfficeConfig({
        officeName,
        officeHours: { start, end, days },
        escalationPolicies: { notifyManagerOnEmergency, notifyManagerOnBillingDispute },
        schedulingPolicies: { hygieneSlotMinutes, consultationSlotMinutes },
        communicationPreferences: { SMS, Email, PhoneCall: true },
        reminderPolicies: { sendRecallRemindersDaysBefore },
        emergencyRules: { isUrgentOnFacialSwelling }
      });

      const toast = document.getElementById("config-toast-msg");
      if (toast) {
        toast.classList.add("visible");
        setTimeout(() => {
          toast.classList.remove("visible");
        }, 3000);
      }
      render();
    });

    mountNode.querySelector("#btn-create-backup")?.addEventListener("click", () => {
      const label = document.getElementById("backup-label-input")?.value || "";
      runtime.createBackup(label);
      render();
    });

    mountNode.querySelectorAll("[data-restore]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-restore");
        if (confirm(`Are you sure you want to restore backup "${id}"? This will overwrite current database state.`)) {
          runtime.restoreBackup(id);
          render();
        }
      });
    });

    mountNode.querySelectorAll("[data-export]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-export");
        try {
          const raw = runtime.exportBackup(id);
          const blob = new Blob([raw], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `dentalos_backup_${id}.json`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        } catch (err) {
          console.error("Backup export failed:", err);
        }
      });
    });
  }

  render();
}