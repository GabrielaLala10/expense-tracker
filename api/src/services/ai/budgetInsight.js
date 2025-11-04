const { getJsonCompletion } = require('./openai');
const { OPENAI_MODEL, MAX_TOKENS } = require('./config');

async function generateBudgetInsights(project, expenses) {
  try {
    const totalExpenses = project.total_expenses || 0;
    const budget = project.budget_max || 0;
    const percentageUsed = budget > 0 ? (totalExpenses / budget) * 100 : 0;

    const categoryBreakdown = expenses.reduce((acc, expense) => {
      const category = expense.category || 'Other';
      acc[category] = (acc[category] || 0) + (expense.amount || 0);
      return acc;
    }, {});

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentExpenses = expenses.filter(e => new Date(e.date) >= thirtyDaysAgo);
    const recentTotal = recentExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);
    const dailyBurnRate = recentTotal / 30;

    const analysisData = {
      projectName: project.name,
      totalBudget: budget,
      totalSpent: totalExpenses,
      percentageUsed: percentageUsed.toFixed(1),
      remainingBudget: budget - totalExpenses,
      categoryBreakdown,
      expenseCount: expenses.length,
      dailyBurnRate: dailyBurnRate.toFixed(2),
      daysOfBudgetRemaining: dailyBurnRate > 0
        ? Math.floor((budget - totalExpenses) / dailyBurnRate)
        : null
    };

    const messages = [
      {
        role: 'system',
        content: `You are a financial analyst providing budget insights. Analyze spending data and provide:
        1. Brief overview (2-3 sentences)
        2. Top 3 spending categories with actionable recommendations
        3. Budget health status (Good/Warning/Critical)
        4. One key recommendation
        
        Respond with JSON:
        {
          "overview": "Brief analysis...",
          "topCategories": [{"category": "Materials", "amount": 5000, "recommendation": "..."}],
          "healthStatus": "Warning",
          "keyRecommendation": "..."
        }`
      },
      {
        role: 'user',
        content: JSON.stringify(analysisData)
      }
    ];

    const insights = await getJsonCompletion(messages, {
      model: OPENAI_MODEL,
      maxTokens: MAX_TOKENS.insights,
      temperature: 0.7
    });

    return {
      ...insights,
      analytics: analysisData
    };
  } catch (error) {
    console.error('Budget insights error:', error);
    return null;
  }
}

module.exports = {
  generateBudgetInsights
};