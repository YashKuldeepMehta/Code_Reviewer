const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const generateToken = (userId, tokenVersion) => {
  return jwt.sign(
    {
      userId,
      tokenVersion,
      jti: crypto.randomUUID(),
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d",
    }
  );
};

module.exports = {
  generateToken,
};