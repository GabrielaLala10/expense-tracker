const express = require("express");
const passport = require("passport");
const router = express.Router();

const UserObject = require("../models/user");
const AuthObject = require("../auth");

const UserAuth = new AuthObject(UserObject);

router.post("/signin", (req, res) => UserAuth.signin(req, res));
router.post("/logout", (req, res) => UserAuth.logout(req, res));
router.post("/signup", (req, res) => UserAuth.signup(req, res));

router.get("/signin_token", passport.authenticate("user", { session: false }), (req, res) => UserAuth.signinToken(req, res));

module.exports = router;
