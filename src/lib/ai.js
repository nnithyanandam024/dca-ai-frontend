export async function prioritizeCases(cases) {
  try {
    const API_URL = import.meta.env.VITE_API_URL;

    const payloadCases = cases.map(c => ({
      case_id: c.id,
      amount: c.amount,
      aging_days: c.aging,
      segment: c.segment || "enterprise",
      industry: c.industry || "general",
      payment_history: c.paymentHistory || "unknown",
      contact_attempts: c.contactAttempts || 0,
      geographic_region: c.region || "unknown",
      customer_value_score: c.customerValueScore || 50,
      industry_risk_score: c.industryRiskScore || 0.5,
      days_since_last_contact: c.daysSinceLastContact || 30
    }));

    const response = await fetch(`${API_URL}/predict/batch`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cases: payloadCases })
    });

    if (!response.ok) {
      throw new Error("Backend prediction failed");
    }

    const data = await response.json();

    if (!data || !Array.isArray(data.predictions)) {
      throw new Error("Invalid prediction response");
    }

    return {
      analysis: data.predictions.map(p => ({
        caseId: p.case_id,
        priorityScore: Number(p.ai_priority_score),
        recoveryProbability: p.recovery_probability,
        recommendedAction: p.recommendation,
        reasoning: p.reasoning
      }))
    };

  } catch (error) {
    console.error("AI prioritization error:", error);
    throw error;
  }
}
