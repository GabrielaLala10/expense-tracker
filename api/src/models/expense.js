const mongoose = require("mongoose");

const MODELNAME = "expense";

const Schema = new mongoose.Schema({
  projectId: { type: String },
  title: { type: String },
  originalTitle: { type: String },
  date: { type: Date },
  amount: { type: Number, default: 0 },
  created_at: { type: Date, default: Date.now },
  description: { type: String },
  category: { type: String },
  categoryConfidence: { type: Number },
  aiCleanedTitle: { type: String }
});

const OBJ = mongoose.model(MODELNAME, Schema);
module.exports = OBJ;