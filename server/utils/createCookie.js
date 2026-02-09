export default function createCookie(
  res,
  sessionId,
  userId,
  cartId,
  expiryTime = Math.round(Date.now() / 1000) + 3600 * 24,
) {
  const payload = JSON.stringify({
    sessionId,
    userId,
    cartId,
  });

  res.cookie("sessionToken", payload, {
    httpOnly: true,
    signed: true,
    sameSite: "none",
    maxAge: expiryTime * 1000,
    secure: true,
  });

  return payload;
}
