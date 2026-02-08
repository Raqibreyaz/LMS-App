import Session from "../models/Session.js";

export const createSessionWhenNotCreated = async (req, res, next) => {
  let token = req.signedCookies.sessionToken;

  // create a session when not created yet
  if (!token) {
    const expiryTimeInSec = 3600 * 24;
    const session = await Session.insertOne({ expires: expiryTimeInSec });
    res.cookie("sessionToken", session.id, {
      httpOnly: true,
      signed: true,
      sameSite: "none",
      maxAge: expiryTimeInSec * 1000,
    });

    token = session.id;
  }
  req.session = token;

  return next();
};
