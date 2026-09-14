const { generateToken } = require("../services/auth.service");

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: false,
  sameSite: "lax",
};

const loginSuccess = async (req, res) => {
  try {
    const token = generateToken(req.user._id, req.user.tokenVersion);
    res.cookie("token", token, {
      ...COOKIE_OPTIONS,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.redirect(`${process.env.FRONTEND_URL}/dashboard`);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getCurrentUser = async (req, res) => {
  res.json(req.user);
};

const logout = async (req, res) => {
  try {
    req.user.tokenVersion += 1;
    await req.user.save();

    res.clearCookie("token", COOKIE_OPTIONS);
    return res.json({ success: true, message: "Logged out successfully" });

  } catch (error) {
    console.error("Logout error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

module.exports = {
  loginSuccess,
  getCurrentUser,
  logout,
};