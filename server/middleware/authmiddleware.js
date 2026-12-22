const jwt = require("jsonwebtoken");
module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return res.status(401).json({ message: "Login required" });
  try { req.user = jwt.verify(authHeader.split(" ")[1], process.env.JWT_SECRET); next(); }
  catch { return res.status(401).json({ message: "Invalid or expired token" }); }
};
