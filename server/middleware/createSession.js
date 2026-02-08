import Session from "../models/Session.js";
import createCookie from "../utils/createCookie.js";

export const createSessionWhenNotCreated = async (req, res, next) => {
  let token = req.signedCookies.sessionToken;

  // create a session when not created yet
  if (!token) {
    const expiryTime = Math.round(Date.now() / 1000) + 3600 * 24;
    const session = await Session.insertOne({ expires: expiryTime });
    token = createCookie(res, session.id, null, expiryTime);
  }
  req.session = JSON.parse(token);
  return next();
};
