const fs = require("fs");
const path = require("path");

const generateBudgetAlertEmail = (project, percentage, user) => {
  const isOverBudget = percentage >= 100;
  const remaining = (project.budget_max - project.total_expenses).toFixed(2);

  const htmlEmail = fs.readFileSync(
    path.resolve(__dirname, "./generic.html")
  ).toString();

  const title = isOverBudget ? '⚠️ Budget Exceeded!' : '⚠️ Budget Alert';

  const message = `Hello ${user.name || 'there'},\n\n` +
    `Your project "${project.name}" has reached ${percentage.toFixed(1)}% of its budget!\n\n` +
    `<strong>Budget:</strong> $${project.budget_max.toFixed(2)}<br/>` +
    `<strong>Total Expenses:</strong> $${project.total_expenses.toFixed(2)}<br/>` +
    `<strong>Remaining:</strong> $${remaining}\n\n` +
    `${isOverBudget
      ? '⚠️ <strong>You have exceeded your budget!</strong> Consider reviewing your expenses or adjusting your budget.'
      : 'Please monitor your spending to stay within budget.'}\n\n` +
    `Log in to your Budget Tracker to review your expenses.`;

  const button_title = 'View Project Details';
  const cta = `${process.env.APP_URL || 'https://yourapp.com'}/projects/${project.id}`;
  const logo = process.env.LOGO_URL || 'https://yourapp.com/logo.png';

  return htmlEmail
    .replace(/{{title}}/g, title)
    .replace(/{{message}}/g, message.replace(/\n/g, "<br/>"))
    .replace(/{{button_title}}/g, button_title)
    .replace(/{{cta}}/g, cta)
    .replace(/{{logo}}/g, logo);
};

module.exports = { generateBudgetAlertEmail };