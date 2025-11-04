const jwt = require("jsonwebtoken");

const config = require("./config");
const { validatePassword } = require("./utils");

const EMAIL_OR_PASSWORD_INVALID = "EMAIL_OR_PASSWORD_INVALID";
const EMAIL_AND_PASSWORD_REQUIRED = "EMAIL_AND_PASSWORD_REQUIRED";
const SERVER_ERROR = "SERVER_ERROR";
const EMAIL_ALREADY_REGISTERED = "EMAIL_ALREADY_REGISTERED";
const PASSWORD_NOT_VALIDATED = "PASSWORD_NOT_VALIDATED";
const USER_NOT_EXISTS = "USER_NOT_EXISTS";

const COOKIE_MAX_AGE = 31557600000;
const JWT_MAX_AGE = "1y";

class Auth {
  constructor(model) {
    this.model = model;
  }

  async signin(req, res) {
    let { password, email } = req.body;
    email = (email || "").trim().toLowerCase();

    if (!email || !password) return res.status(400).send({ code: EMAIL_AND_PASSWORD_REQUIRED });

    try {
      const user = await this.model.findOne({ email });
      if (!user) return res.status(401).send({ code: USER_NOT_EXISTS });

      const match = await user.comparePassword(password);
      if (!match) return res.status(401).send({ code: EMAIL_OR_PASSWORD_INVALID });

      const cookieOptions = { maxAge: COOKIE_MAX_AGE, httpOnly: true,  secure: false, domain: "localhost", sameSite: "Lax"  };

      const token = jwt.sign({ _id: user.id }, config.secret, { expiresIn: JWT_MAX_AGE });
      res.cookie("jwt", token, cookieOptions);

      return res.status(200).send({ token, user });
    } catch (error) {
      return res.status(500).send({ code: SERVER_ERROR });
    }
  }

  async signup(req, res) {
    try {
      const { password, name, organisation, email } = req.body;

      if (password && !validatePassword(password)) return res.status(400).send({ code: PASSWORD_NOT_VALIDATED });

      const user = await this.model.create({ name, organisation, password, email });
      const token = jwt.sign({ _id: user._id }, config.secret, { expiresIn: JWT_MAX_AGE });
      const opts = { maxAge: COOKIE_MAX_AGE, secure: false, httpOnly: false };
      res.cookie("jwt", token, opts);

      return res.status(200).send({ user, token});
    } catch (error) {
      if (error.code === 11000) return res.status(409).send({ code: EMAIL_ALREADY_REGISTERED });
      return res.status(500).send({ code: SERVER_ERROR });
    }
  }

  async logout(req, res) {
    try {
      res.clearCookie("jwt");
      return res.status(200).send({message: 'Successfully logged out'});
    } catch (error) {
      return res.status(500).send({ error });
    }
  }

  async signinToken(req, res) {
    try {
      const { user } = req;
      return res.status(200).send({ user, token: req.cookies.jwt });
    } catch (error) {
      return res.status(500).send({ code: SERVER_ERROR });
    }
  }
}

module.exports = Auth;
