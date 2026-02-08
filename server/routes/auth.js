import express from "express";
import User from "../models/User.js";
import Session from "../models/Session.js";

const router = express.Router();

// Register new user
router.post("/register", async (req, res) => {
  const sessionId = req.session;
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

  res.status(201).json({
    message: "User registered successfully",
  });
});

// Login user
router.post("/login", async (req, res) => {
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

  res.json({
    message: "Login successful",
  });
});

router.get("/", async (req, res) => {
  const sessionId = req.session;
  const session = await Session.findById(sessionId).populate("user").lean();

  if (!session.user)
    return res.status(400).json({ error: "Unauthenticated User!" });

  res.status(200).json({ email: session.user.email, name: session.user.name });
});

export default router;
