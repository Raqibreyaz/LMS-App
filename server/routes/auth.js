import express from "express";
import User from "../models/User.js";
import Session from "../models/Session.js";
import createCookie from "../utils/createCookie.js";
import authenticateToken from "../middleware/auth.js";

const router = express.Router();

// Register new user
router.post("/register", async (req, res) => {
  const { sessionId, userId } = req.session;
  if (userId)
    return res.status(400).json({ message: "user already registered!" });

  const { email, password, name } = req.body;
  if (!email || !password || !name)
    return res.status(400).json({ error: "all fields are required!" });

  const session = await Session.findById(sessionId);
  if (session.user) {
    return res.status(400).json({ error: "User already registered!" });
  }

  const user = await User.insertOne({ email, password, name });
  session.user = user._id;
  await session.save();

  createCookie(res, sessionId, user.id);

  res.status(201).json({
    message: "User registered successfully",
  });
});

// Login user
router.post("/login", async (req, res) => {
  const { sessionId, userId } = req.session;
  if (userId)
    return res.status(400).json({ message: "User already logged in!" });

  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: "all fields are required!" });

  // Find user
  const user = await User.findOne({ email });
  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  // Check password
  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  createCookie(res, sessionId, user.id);
  res.json({
    message: "Login successful",
  });
});

router.post("/logout", authenticateToken, async (req, res, next) => {
  const { sessionId } = req.session;
  await Session.findByIdAndDelete(sessionId);

  res.clearCookie("sessionToken").status(204).end();
});

router.get("/", authenticateToken, async (req, res) => {
  const { userId } = req.session;
  const user = await User.findById(userId).lean();

  res.status(200).json({ email: user.email, name: user.name });
});

export default router;
