const router = require("express").Router();
const passport = require("passport");

const authMiddleware = require("../middleware/auth.middleware");
const {
  loginSuccess,
  getCurrentUser,
  logout,
} = require("../controllers/auth.controller");

router.get(
  "/github",
  passport.authenticate("github", { scope: ["user:email", "repo"] })
);

router.get(
  "/github/callback",
  passport.authenticate("github", {
    session: false,
    failureRedirect: "/",
  }),
  loginSuccess
);

router.get("/me", authMiddleware, getCurrentUser);

router.post("/logout", authMiddleware, logout);

module.exports = router;