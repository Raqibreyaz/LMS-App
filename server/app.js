import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { connectDB } from "./config/db.js";
import courseRoutes from "./routes/courses.js";
import cartRoutes from "./routes/cart.js";
import authRoutes from "./routes/auth.js";
import { createSessionWhenNotCreated } from "./middleware/createSession.js";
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

// Routes
app.use("/courses", createSessionWhenNotCreated, courseRoutes);
app.use("/cart", createSessionWhenNotCreated, cartRoutes);
app.use("/auth", createSessionWhenNotCreated, authRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
