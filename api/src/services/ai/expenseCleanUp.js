const { getCompletion } = require('./openai');
const { OPENAI_MODEL, MAX_TOKENS } = require('./config');

async function cleanupExpenseTitle(title) {
  try {
    const messages = [
      {
        role: 'system',
        content: `You are an expense title formatter. Clean up messy expense descriptions into clear, concise titles. 
        Remove extra spaces, fix capitalization, standardize format. Keep it under 60 characters. Only return the cleaned title, nothing else.`
      },
      {
        role: 'user',
        content: title
      }
    ];

    const cleaned = await getCompletion(messages, {
      model: OPENAI_MODEL,
      maxTokens: MAX_TOKENS.cleanup,
      temperature: 0.3
    });

    return cleaned.trim();
  } catch (error) {
    console.error('Cleanup error:', error);
    return null;
  }
}

module.exports = {
  cleanupExpenseTitle
};