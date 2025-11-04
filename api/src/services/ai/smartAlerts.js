const { getJsonCompletion } = require('./openai');
const { OPENAI_MODEL, MAX_TOKENS, PREDICTION_THRESHOLD } = require('./config');

async function predictBudgetOverrun(project, expenses) {
  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    const last30Days = expenses.filter(e =>
      new Date(e.date) >= thirtyDaysAgo && new Date(e.date) <= now
    );
    const previous30Days = expenses.filter(e =>
      new Date(e.date) >= sixtyDaysAgo && new Date(e.date) < thirtyDaysAgo
    );

    const recent30Total = last30Days.reduce((sum, e) => sum + (e.amount || 0), 0);
    const previous30Total = previous30Days.reduce((sum, e) => sum + (e.amount || 0), 0);

    const projectStart = new Date(project.created_at);
    const daysSinceStart = Math.max(1, Math.floor((now - projectStart) / (1000 * 60 * 60 * 24)));
    const averageDailySpend = project.total_expenses / daysSinceStart;

    const predictionData = {
      projectName: project.name,
      totalBudget: project.budget_max,
      currentSpending: project.total_expenses,
      percentageUsed: ((project.total_expenses / project.budget_max) * 100).toFixed(1),
      last30DaysSpending: recent30Total,
      previous30DaysSpending: previous30Total,
      spendingTrend: previous30Total > 0
        ? (((recent30Total - previous30Total) / previous30Total) * 100).toFixed(1) + '%'
        : 'N/A',
      averageDailySpend: averageDailySpend.toFixed(2),
      daysSinceStart,
      projectedDaysToCompletion: project.estimated_duration || 'Unknown'
    };

    const messages = [
      {
        role: 'system',
        content: `You are a predictive financial analyst. Analyze spending trends and predict if the project will exceed budget.
        
        Respond with JSON:
        {
          "willExceedBudget": true/false,
          "confidence": 0.85,
          "projectedFinalCost": 12500,
          "projectedOverage": 2500,
          "reasoning": "Brief explanation of prediction",
          "recommendation": "Specific action to take"
        }`
      },
      {
        role: 'user',
        content: JSON.stringify(predictionData)
      }
    ];

    const prediction = await getJsonCompletion(messages, {
      model: OPENAI_MODEL,
      maxTokens: MAX_TOKENS.prediction,
      temperature: 0.5
    });

    if (prediction.confidence >= PREDICTION_THRESHOLD) {
      return {
        ...prediction,
        shouldAlert: prediction.willExceedBudget,
        data: predictionData
      };
    }

    return null;
  } catch (error) {
    console.error('Prediction error:', error);
    return null;
  }
}

module.exports = {
  predictBudgetOverrun
};