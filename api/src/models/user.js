const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const { Date } = require("mongoose");

const MODELNAME = "user";

const Schema = new mongoose.Schema({
  name: { type: String, trim: true },
  email: { type: String, trim: true, unique: true },
  password: { type: String },
  created_at: { type: Date, default: Date.now },
  organisation: { type: String, trim: true },
});

Schema.pre("save", function (next) {
  if (!(this.isModified("password") || this.isNew)) {
    return next();
  }
  bcrypt.hash(this.password, 10, (e, hash) => {
    this.password = hash;
    return next();
  });
});

Schema.methods.comparePassword = function (p) {
  return bcrypt.compare(p, this.password || "");
};

const OBJ = mongoose.model(MODELNAME, Schema);
module.exports = OBJ;
