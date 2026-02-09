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
  expiresAt: {
    type: Date,
    default: Date.now,
  },
});

sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

sessionSchema.pre("save", function (next) {
  if (this.isModified("expires"))
    this.expiresAt = new Date(this.expires * 1000);

  next();
});

sessionSchema.pre("findOneAndUpdate", function (next) {
  const update = this.getUpdate();

  if (update?.$set.expires) {
    update.expiresAt = new Date(update.$set.expires * 1000);
  }
  next();
});

export default mongoose.model("session", sessionSchema);
