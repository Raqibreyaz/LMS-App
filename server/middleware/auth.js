export default async function authenticateToken(req, res, next) {
  const { userId } = req.session;
  if (!userId) return res.status(400).json({ error: "Unauthenticated user!" });
  next();
}
