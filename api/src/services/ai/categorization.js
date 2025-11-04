const { getJsonCompletion } = require('./openai');
const { EXPENSE_CATEGORIES, OPENAI_MODEL, MAX_TOKENS } = require('./config');

async function categorizeExpense(expenseTitle, projectContext = null) {
  try {
    const messages = [
      {
        role: 'system',
        content: `You are an expense categorization assistant. Categorize expenses into one of these categories: ${EXPENSE_CATEGORIES.join(', ')}. 
        Respond with JSON: {"category": "CategoryName", "confidence": 0.95}`
      },
      {
        role: 'user',
        content: projectContext
          ? `Project: ${projectContext}\nExpense: ${expenseTitle}`
          : `Expense: ${expenseTitle}`
      }
    ];

    const result = await getJsonCompletion(messages, {
      model: OPENAI_MODEL,
      maxTokens: MAX_TOKENS.categorization,
      temperature: 0.3
    });

    return {
      category: result.category || 'Other',
      confidence: result.confidence || 0.5
    };
  } catch (error) {
    console.error('Categorization error:', error);
    return null;
  }
}

module.exports = {
  categorizeExpense
};