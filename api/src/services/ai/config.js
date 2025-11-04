module.exports = {
  EXPENSE_CATEGORIES: [
    'Materials',
    'Labor',
    'Equipment',
    'Software',
    'Marketing',
    'Travel',
    'Office Supplies',
    'Professional Services',
    'Utilities',
    'Other'
  ],

  OPENAI_MODEL: 'gpt-3.5-turbo',

  MAX_TOKENS: {
    categorization: 50,
    cleanup: 100,
    insights: 500,
    prediction: 200
  },

  PREDICTION_THRESHOLD: 0.85,

  FEATURES: {
    autoCategorize: true,
    cleanupTitles: true,
    budgetInsights: true,
    smartAlerts: true
  }
};