const express = require("express");
const passport = require("passport");
const router = express.Router();

const ProjectObject = require("../models/project");
const UserObject = require("../models/user");
const { handleValidationErrors } = require("../utils");
const { projectSchema, updateProjectSchema } = require('./schemas/projectSchema');
const ExpenseObject = require("../models/expense");
const { sendEmail } = require("../services/email/index");
const { generateBudgetAlertEmail } = require("../services/email/functions");

const { categorizeExpense } = require("../services/ai/categorization");
const { cleanupExpenseTitle } = require("../services/ai/expenseCleanUp");
const { generateBudgetInsights } = require("../services/ai/budgetInsight");
const { predictBudgetOverrun } = require("../services/ai/smartAlerts");
const { FEATURES } = require("../services/ai/config");

const SERVER_ERROR = "SERVER_ERROR";
const PROJECT_ALREADY_EXISTS = "PROJECT_ALREADY_EXISTS";
const PROJECT_NOT_FOUND = "PROJECT_NOT_FOUND";
const EXPENSE_NOT_FOUND = "EXPENSE_NOT_FOUND";

async function updateProjectTotalExpenses(projectId) {
  const expenses = await ExpenseObject.find({ projectId });
  const total = expenses.reduce((sum, expense) => sum + (expense.amount || 0), 0);
  await ProjectObject.findByIdAndUpdate(projectId, {
    total_expenses: total,
    last_updated_at: Date.now()
  });
  return total;
}

async function checkAndSendBudgetAlert(projectId) {
  try {
    const project = await ProjectObject.findById(projectId);
    if (!project) return;

    const alertPercentage = project.shouldSendAlert();

    if (alertPercentage) {
      const user = await UserObject.findById(project.userId);

      if (user && user.email) {
        const percentage = (project.total_expenses / project.budget_max) * 100;
        const htmlContent = generateBudgetAlertEmail(project, percentage, user);

        await sendEmail(
          { email: user.email, name: user.name || user.email },
          `Budget Alert: ${project.name} at ${percentage.toFixed(0)}%`,
          htmlContent
        );

        project.last_alert_percentage = percentage;
        await project.save();
      }
    }
  } catch (error) {
    console.error('Error checking budget alert:', error);
  }
}

async function checkSmartBudgetAlert(projectId) {
  if (!FEATURES.smartAlerts) return;

  try {
    const project = await ProjectObject.findById(projectId);
    if (!project) return;

    const expenses = await ExpenseObject.find({ projectId });
    const prediction = await predictBudgetOverrun(project, expenses);

    if (prediction && prediction.shouldAlert) {
      const user = await UserObject.findById(project.userId);

      if (user && user.email) {
        const htmlContent = `
          <h2>⚠️ Smart Budget Alert: ${project.name}</h2>
          <p>Our AI analysis predicts this project may exceed its budget.</p>
          
          <div style="background: #fff3cd; padding: 15px; border-radius: 5px; margin: 15px 0;">
            <h3>Prediction Details</h3>
            <p><strong>Confidence:</strong> ${(prediction.confidence * 100).toFixed(0)}%</p>
            <p><strong>Projected Final Cost:</strong> $${prediction.projectedFinalCost.toFixed(2)}</p>
            <p><strong>Projected Overage:</strong> $${prediction.projectedOverage.toFixed(2)}</p>
          </div>
          
          <div style="background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 15px 0;">
            <h4>Analysis</h4>
            <p>${prediction.reasoning}</p>
          </div>
          
          <div style="background: #d1ecf1; padding: 15px; border-radius: 5px; margin: 15px 0;">
            <h4>💡 Recommendation</h4>
            <p>${prediction.recommendation}</p>
          </div>
          
          <p style="margin-top: 20px; font-size: 12px; color: #666;">
            This is an AI-generated prediction based on your spending patterns.
          </p>
        `;

        await sendEmail(
          { email: user.email, name: user.name || user.email },
          `🤖 Smart Budget Alert: ${project.name}`,
          htmlContent
        );
      }
    }
  } catch (error) {
    console.error('Error checking smart budget alert:', error);
  }
}

router.get("/", passport.authenticate("user", { session: false }), async (req, res) => {
  try {
    const data = await ProjectObject.find({ userId: req.user._id }).sort("name");
    return res.status(200).send({ data });
  } catch (error) {
    res.status(500).send({ code: SERVER_ERROR, error });
  }
});

router.get("/:id", passport.authenticate("user", { session: false }), async (req, res) => {
  try {
    const data = await ProjectObject.findOne({ _id: req.params.id, userId: req.user._id });

    if (!data) {
      return res.status(404).send({ code: PROJECT_NOT_FOUND });
    }

    if (req.query.includeInsights === 'true' && FEATURES.budgetInsights) {
      const expenses = await ExpenseObject.find({ projectId: req.params.id });
      const insights = await generateBudgetInsights(data, expenses);

      return res.status(200).send({
        data,
        aiInsights: insights
      });
    }

    return res.status(200).send({ data });
  } catch (error) {
    res.status(500).send({ code: SERVER_ERROR, error });
  }
});

router.post("/",
  passport.authenticate("user", { session: false }),
  projectSchema,
  handleValidationErrors,
  async (req, res) => {
    try {
      const projectData = {
        ...req.body,
        userId: req.user._id,
        total_expenses: 0,
        last_alert_percentage: 0,
        created_at: new Date()
      };

      const data = await ProjectObject.create(projectData);
      return res.status(200).send({ data });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).send({
          code: PROJECT_ALREADY_EXISTS,
        });
      }
      return res.status(500).send({
        code: SERVER_ERROR
      });
    }
  }
);

router.put("/:id", passport.authenticate("user", { session: false }),
  updateProjectSchema,
  handleValidationErrors,
  async (req, res) => {
    try {
      const obj = {
        ...req.body,
        last_updated_at: Date.now()
      };

      const data = await ProjectObject.findByIdAndUpdate(req.params.id, obj, { new: true });

      res.status(200).send({ data });
    } catch (error) {
      res.status(500).send({ code: SERVER_ERROR, error });
    }
  });

router.delete("/:id", passport.authenticate("user", { session: false }), async (req, res) => {
  try {
    await ProjectObject.findOneAndRemove({ _id: req.params.id });
    res.status(200).send({ message: "Successfully deleted" });
  } catch (error) {
    res.status(500).send({ code: SERVER_ERROR, error });
  }
});

router.get("/:id/expenses", passport.authenticate("user", { session: false }), async (req, res) => {
  try {
    const project = await ProjectObject.findOne({ _id: req.params.id, userId: req.user._id });

    if(!project) {
      return res.status(400).send({ code: PROJECT_NOT_FOUND });
    }

    const query = {
      projectId: req.params.id,
    };
    if (req.query.date) {
      if (req.query.date.startsWith("gte:")) {
        const date = new Date(parseInt(req.query.date.replace("gte:", "")));
        query.date = { $gte: date };
      } else {
        query.date = req.query.date;
      }
    }

    if (req.query.dateFrom) {
      const date = new Date(parseInt(req.query.dateFrom));
      query.date = { ...query.date, $gte: date };
    }
    if (req.query.dateTo) {
      const date = new Date(parseInt(req.query.dateTo));
      query.date = { ...query.date, $lte: date };
    }

    const data = await ExpenseObject.find({ ...query }).sort("-created_at");

    if (req.query.includeInsights === 'true' && FEATURES.budgetInsights) {
      const insights = await generateBudgetInsights(project, data);
      return res.status(200).send({ data, aiInsights: insights });
    }

    return res.status(200).send({ data });
  } catch (error) {
    res.status(500).send({ code: SERVER_ERROR, error });
  }
});

router.post("/:id/expenses", passport.authenticate("user", { session: false }), async (req, res) => {
  try {
    const project = await ProjectObject.findOne({ _id: req.params.id, userId: req.user._id });

    if(!project) {
      return res.status(400).send({ code: PROJECT_NOT_FOUND });
    }

    const body = { ...req.body, projectId: req.params.id };

    if (FEATURES.autoCategorize && body.title && !body.category) {
      const categoryResult = await categorizeExpense(body.title, project.name);
      if (categoryResult) {
        body.category = categoryResult.category;
        body.categoryConfidence = categoryResult.confidence;
      }
    }

    if (FEATURES.cleanupTitles && body.title && req.query.cleanupTitle === 'true') {
      const cleanedTitle = await cleanupExpenseTitle(body.title);
      if (cleanedTitle) {
        body.aiCleanedTitle = cleanedTitle;
      }
    }

    const expense = await ExpenseObject.create(body);

    await updateProjectTotalExpenses(req.params.id);

    await checkAndSendBudgetAlert(req.params.id);
    await checkSmartBudgetAlert(req.params.id);

    res.status(200).send({ data: expense });
  } catch (error) {
    res.status(500).send({ code: SERVER_ERROR, error });
  }
});

router.put("/:id/expenses/:expenseId", passport.authenticate("user", { session: false }), async (req, res) => {
  try {
    const project = await ProjectObject.findOne({ _id: req.params.id, userId: req.user._id });

    if(!project) {
      return res.status(400).send({ code: PROJECT_NOT_FOUND });
    }

    const existingExpense = await ExpenseObject.findOne({
      _id: req.params.expenseId,
      projectId: req.params.id
    });

    if (!existingExpense) {
      return res.status(404).send({ code: EXPENSE_NOT_FOUND });
    }

    const body = { ...req.body };

    if (FEATURES.autoCategorize && body.title && !body.category && body.title !== existingExpense.title) {
      const categoryResult = await categorizeExpense(body.title, project.name);
      if (categoryResult) {
        body.category = categoryResult.category;
        body.categoryConfidence = categoryResult.confidence;
      }
    }

    if (FEATURES.cleanupTitles && body.title && req.query.cleanupTitle === 'true') {
      const cleanedTitle = await cleanupExpenseTitle(body.title);
      if (cleanedTitle) {
        body.aiCleanedTitle = cleanedTitle;
      }
    }

    const expense = await ExpenseObject.findByIdAndUpdate(
      req.params.expenseId,
      body,
      { new: true }
    );

    await updateProjectTotalExpenses(req.params.id);

    await checkAndSendBudgetAlert(req.params.id);
    await checkSmartBudgetAlert(req.params.id);

    res.status(200).send({ data: expense });
  } catch (error) {
    res.status(500).send({ code: SERVER_ERROR, error });
  }
});

router.delete("/:id/expenses/:expenseId", passport.authenticate("user", { session: false }), async (req, res) => {
  try {
    const project = await ProjectObject.findOne({ _id: req.params.id, userId: req.user._id });

    if(!project) {
      return res.status(400).send({ code: PROJECT_NOT_FOUND });
    }

    await ExpenseObject.findByIdAndDelete(req.params.expenseId);

    await updateProjectTotalExpenses(req.params.id);

    res.status(200).send({ data: null });
  } catch (error) {
    res.status(500).send({ code: SERVER_ERROR, error });
  }
});

module.exports = router;