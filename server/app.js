import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { connectDB } from "./config/db.js";
import courseRoutes from "./routes/courses.js";
import cartRoutes from "./routes/cart.js";
import authRoutes from "./routes/auth.js";
import { createSession } from "./middleware/createSession.js";
import createCart from "./middleware/createCart.js";
import { seedDatabase } from "./seed.js";

await connectDB();
await seedDatabase();

const app = express();
const PORT = 4000;

// Middleware
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);
app.use(cookieParser("my-super-secret-key"));
app.use(express.json());

app.use(createSession);

// Routes
app.use("/courses", courseRoutes);
app.use("/cart", createCart, cartRoutes);
app.use("/auth", authRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
