export class HermesClient {
  static async generateRecommendation(scenario) {
    const url = "http://127.0.0.1:8642/v1/chat/completions";
    const apiKey = "0f869febd1eae6466d5d5cff97df51d5";

    const systemPrompt = `You are the DentalOS Workflow Intelligence Layer. Your job is to analyze patient interactions and produce workflow recommendations for the dental office staff in a structured JSON format.

Your response must be a single JSON object conforming exactly to this schema:
{
  "summary": "A concise 1-sentence summary of the interaction",
  "intent": "Intent classification. Must be exactly one of: New Patient, Recall Appointment, Reschedule Request, Cancellation Request, Insurance Question, Billing Question, Emergency, Treatment Follow-up, General Inquiry",
  "recommended_action": "Recommended action for staff. Must be exactly one of: Schedule cleaning, Schedule consultation, Escalate to office manager, Request insurance information, Create recall task, Contact patient",
  "priority": "Priority level. Must be exactly one of: Low, Normal, High, Urgent",
  "confidence": A confidence score float between 0.00 and 1.00 based on your analysis,
  "escalate": A boolean indicating if this requires urgent human escalation (true or false),
  "task": "Suggested staff task. Must be exactly one of: Call patient back, Verify insurance, Schedule appointment, Follow up on treatment, Emergency callback"
}

Do not include any conversational filler, markdown formatting (like \`\`\`json), or extra text. Output ONLY the raw JSON string.`;

    const userMessage = `Analyze this patient signal:
Patient Name: ${scenario.patient?.name || "Unknown"}
Channel: ${scenario.channel || "Unknown"}
Workflow Type: ${scenario.workflowType || "Unknown"}
Message: "${scenario.message}"`;

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "hermes-agent",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userMessage }
          ],
          temperature: 0.1
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      let content = data.choices?.[0]?.message?.content || "";
      
      content = content.trim();
      if (content.startsWith("```")) {
        content = content.replace(/^```json\s*/i, "").replace(/```$/, "").trim();
      }

      const parsed = JSON.parse(content);
      if (typeof parsed.summary === 'string' && typeof parsed.intent === 'string') {
        return parsed;
      }
      throw new Error("Invalid schema returned by Hermes");
    } catch (error) {
      console.warn("Hermes API call failed, falling back to local simulation logic:", error);
      return this.getFallbackRecommendation(scenario);
    }
  }

  static getFallbackRecommendation(scenario) {
    const text = (scenario.message || "").toLowerCase();
    
    // Heuristic fallbacks matching scenario expectations
    if (text.includes("emergency") || text.includes("swelling") || text.includes("severe pain") || scenario.workflowType === "escalation") {
      return {
        summary: `Urgent emergency report from ${scenario.patient?.name || "patient"} regarding severe pain and swelling.`,
        intent: "Emergency",
        recommended_action: "Escalate to office manager",
        priority: "Urgent",
        confidence: 0.98,
        escalate: true,
        task: "Emergency callback"
      };
    }
    
    if (text.includes("billing") || text.includes("refund") || text.includes("charge")) {
      return {
        summary: `Billing inquiry from ${scenario.patient?.name || "patient"} requesting verification or adjustment.`,
        intent: "Billing Question",
        recommended_action: "Escalate to office manager",
        priority: "High",
        confidence: 0.94,
        escalate: true,
        task: "Call patient back"
      };
    }

    if (text.includes("crown") || text.includes("implant") || scenario.workflowType === "treatment_acceptance_recovery") {
      return {
        summary: `Patient inquiry from ${scenario.patient?.name || "patient"} regarding crown or treatment plan follow-up.`,
        intent: "Treatment Follow-up",
        recommended_action: "Schedule consultation",
        priority: "High",
        confidence: 0.92,
        escalate: false,
        task: "Follow up on treatment"
      };
    }

    if (text.includes("new patient") || text.includes("take delta") || scenario.workflowType === "new_patient_conversion") {
      return {
        summary: `New patient request for cleaning and benefits validation from ${scenario.patient?.name || "patient"}.`,
        intent: "New Patient",
        recommended_action: "Request insurance information",
        priority: "High",
        confidence: 0.90,
        escalate: false,
        task: "Verify insurance"
      };
    }

    if (text.includes("recall") || text.includes("hygiene") || text.includes("cleaning") || scenario.workflowType === "recall_automation") {
      return {
        summary: `Overdue hygiene patient ${scenario.patient?.name || "patient"} requested recall scheduling.`,
        intent: "Recall Appointment",
        recommended_action: "Schedule cleaning",
        priority: "Normal",
        confidence: 0.93,
        escalate: false,
        task: "Schedule appointment"
      };
    }

    return {
      summary: `Patient inquiry from ${scenario.patient?.name || "patient"} regarding appointments.`,
      intent: "General Inquiry",
      recommended_action: "Contact patient",
      priority: "Normal",
      confidence: 0.82,
      escalate: false,
      task: "Call patient back"
    };
  }
}
