const SibApiV3Sdk = require('@getbrevo/brevo');

const apiInstance = new SibApiV3Sdk.TransactionalEmailsApi();
apiInstance.setApiKey(
  SibApiV3Sdk.TransactionalEmailsApiApiKeys.apiKey,
  process.env.BREVO_API_KEY
);

const sendEmail = async (to, subject, htmlContent) => {
  try {
    const sendSmtpEmail = new SibApiV3Sdk.SendSmtpEmail();

    sendSmtpEmail.subject = subject;
    sendSmtpEmail.sender = {
      name: process.env.BREVO_SENDER_NAME || "Expenses Tracker",
      email: process.env.BREVO_SENDER_EMAIL || "gabrielalala97@gmail.com"
    };
    sendSmtpEmail.to = [{ email: to.email, name: to.name || to.email }];
    sendSmtpEmail.htmlContent = htmlContent;

    await apiInstance.sendTransacEmail(sendSmtpEmail);
    return { success: true };
  } catch (error) {
    return { success: false, error };
  }
};

module.exports = { sendEmail };