import Cart from "../models/Cart.js";
import Session from "../models/Session.js";
import User from "../models/User.js";
import createCookie from "../utils/createCookie.js";

export default async function createCart(req, res, next) {
  const { sessionId, userId, cartId } = req.session;

  // get the cart
  let cart = cartId ? await Cart.findById(cartId).lean() : null;

  const session = await Session.findById(sessionId);

  // remove unauthenticated cart when session expires
  if (session && session.expires <= Date.now() / 1000) {
    if (cart && !session.user) await cart.deleteOne();
    await session.deleteOne();
    return res.status(400).json({ error: "Invalid session!" });
  }

  // create cart when not exists and add it to user and session
  if (!session.cart) {
    const newCart = await Cart.insertOne({ courses: [] });
    session.cart = newCart.id;
    await session.save();

    if (userId) await User.findByIdAndUpdate(userId, { cart: newCart.id });

    createCookie(res, sessionId, userId, newCart.id, session.expires);
  }

  // avoiding race condition, when cart exists but cartId still null
  if (!cartId) req.session.cartId = session.cart;

  next();
}
