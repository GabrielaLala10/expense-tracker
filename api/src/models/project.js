const mongoose = require("mongoose");

const MODELNAME = "project";

const Schema = new mongoose.Schema({
  userId: { type: String },
  name: { type: String, unique: true },
  description: { type: String },
  budget_max: { type: Number },
  total_expenses: { type: Number, default: 0 },
  last_alert_percentage: { type: Number, default: 0 },
  created_at: { type: Date, default: Date.now },
  last_updated_at: { type: Date, default: Date.now }
});

Schema.methods.shouldSendAlert = function() {
  if (!this.budget_max || this.budget_max === 0) return null;

  const percentage = (this.total_expenses / this.budget_max) * 100;

  const thresholds = [80, 90, 100];

  for (let threshold of thresholds) {
    if (percentage >= threshold && this.last_alert_percentage < threshold) {
      return threshold;
    }
  }

  if (percentage > 100) {
    const currentTier = Math.floor(percentage / 10) * 10;
    const lastTier = Math.floor(this.last_alert_percentage / 10) * 10;
    if (currentTier > lastTier) {
      return Math.floor(percentage);
    }
  }

  return null;
};

const OBJ = mongoose.model(MODELNAME, Schema);
module.exports = OBJ;