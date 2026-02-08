import Session from "../models/Session.js";

export const authenticateToken = async (req, res, next) => {
  const token = req.signedCookies.sessionToken;

  // create a session then forward the request
  if (!token) {
    const session = await Session.insertOne({});
    req.session = session.id;
    res.cookie("sessionToken", session.id);
  } else req.session = token;

  return next();
};
