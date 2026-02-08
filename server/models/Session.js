import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
  },
  cart: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Cart",
    default: null,
  },
  expires: {
    type: Number,
    default: Date.now() / 1000 + 3600,
  },
});

export default mongoose.model("session", sessionSchema);
