import express from "express";
import Session from "../models/Session.js";
import Course from "../models/Course.js";
import Cart from "../models/Cart.js";

const router = express.Router();

router.get("/", async (req, res) => {
  const { sessionId, userId } = req.session;

  const cart = await Cart.findOne({ sessionId });

  // create cart when not exists and update the session
  if (!cart) {
    const newCart = await Cart.insertOne({ sessionId, courses: [] });
    await Session.findByIdAndUpdate(sessionId, { cart: newCart.id });

    return res.status(200).json({ cart: [] });
  }

  // take all the courses available in the cart
  const courseIds = cart.courses.map((course) => course.courseId);
  const courses = await Course.find({ _id: { $in: courseIds } }).lean();

  // format the courses as per our need
  const cartCourses = courses.map(({ _id, name, image, price }) => {
    const { quantity } = cart.courses.find(({ courseId }) =>
      courseId.equals(_id),
    );

    return { _id, name, image, price, quantity };
  });

  res.status(200).json({ cart: cartCourses });
});

router.post("/:courseId", async (req, res) => {
  const { sessionId, userId } = req.session;
  const courseId = req.params.courseId;

  const result = await Cart.updateOne(
    { sessionId, "courses.courseId": courseId },
    { $inc: { "courses.$.quantity": 1 } },
  );

  if (result.matchedCount === 0) {
    const result = await Cart.updateOne(
      { sessionId },
      { $push: { courses: { courseId, quantity: 1 } } },
    );

    console.log(result);
  }

  res.status(200).json({ message: "success" });
});

router.delete("/:courseId", async (req, res) => {
  const { sessionId, userId } = req.session;
  const courseId = req.params.courseId;

  const result = await Cart.updateOne(
    { sessionId },
    // {$pull:{"courses.courseId":courseId}}
    { $pull: { courses: { courseId } } },
  );

  console.log(result);

  res.status(200).json({ message: "success" });
});

export default router;
