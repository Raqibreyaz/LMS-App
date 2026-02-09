import express from "express";
import Cart from "../models/Cart.js";
import User from "../models/User.js";
import Session from "../models/Session.js";
import createCookie from "../utils/createCookie.js";
import authenticateToken from "../middleware/auth.js";

const router = express.Router();

// Register new user
router.post("/register", async (req, res) => {
  const { sessionId, userId } = req.session;

  const session = await Session.findById(sessionId);
  if (userId || session.user)
    return res.status(400).json({ message: "user already registered!" });

  const { email, password, name } = req.body;
  if (!email || !password || !name)
    return res.status(400).json({ error: "all fields are required!" });

  const user = await User.insertOne({
    email,
    password,
    name,
    cart: session.cart,
  });

  // a new time will be assigned
  session.user = user._id;
  session.expires = Date.now() / 1000 + 24 * 3600;
  await session.save();

  createCookie(res, sessionId, user.id, session.cart, session.expires);

  res.status(201).json({
    message: "User registered successfully",
  });
});

// Login user
router.post("/login", async (req, res) => {
  const { sessionId, userId, cartId } = req.session;
  if (userId)
    return res.status(400).json({ message: "User already logged in!" });

  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: "all fields are required!" });

  // Find user and check password
  const user = await User.findOne({ email });
  const isPasswordValid = user ? await user.comparePassword(password) : false;
  if (!user || !isPasswordValid) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  // a new time will be assigned
  const session = await Session.findByIdAndUpdate(
    sessionId,
    {
      $set: {
        user: user._id,
        expires: Date.now() / 1000 + 24 * 3600,
        ...(user.cart && { cart: user.cart }),
      },
    },
    { new: true },
  );

  // take all the data of session's cart to user's cart and delete the session's cart
  if (user.cart && cartId) {
    const sessionCart = await Cart.findByIdAndDelete(cartId).lean();

    if (sessionCart && sessionCart.courses?.length) {
      const userCart = await Cart.findById(user.cart).lean();
      const exisitingCourseIds = new Set(
        userCart.courses.map(({ courseId }) => courseId.toString()),
      );

      // remove courses which are already in user's cart
      const newCourses = sessionCart.courses.filter(
        ({ courseId }) => !exisitingCourseIds.has(courseId.toString()),
      );

      if (newCourses.length)
        await Cart.findByIdAndUpdate(user.cart, {
          $push: {
            courses: { $each: sessionCart.courses },
          },
        });
    }
  }

  createCookie(res, sessionId, user.id, user.cart || session.cart);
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
  const { userId, sessionId } = req.session;

  const session = sessionId ? await Session.findById(sessionId) : null;

  if (
    !sessionId ||
    !session ||
    session.expires < Math.round(Date.now() / 1000)
  ) {
    if (session) await session.deleteOne();
    return res.status(400).json({ error: "Unauthenticated user!" });
  }

  const user = await User.findById(userId).lean();

  res.status(200).json({ email: user.email, name: user.name });
});

export default router;
