const router =
  require("express").Router();

const authMiddleware =
  require(
    "../middleware/auth.middleware"
  );

const {
  getGithubRepositories,
  getConnectedRepositories,
  connectRepository,
  disconnectRepository,
  handleIndexCallback,
} = require(
  "../controllers/repository.controller"
);

router.get(
  "/github",
  authMiddleware,
  getGithubRepositories
);

router.get(
  "/",
  authMiddleware,
  getConnectedRepositories
);

router.post(
  "/connect",
  authMiddleware,
  connectRepository
);

router.delete(
  "/:id",
  authMiddleware,
  disconnectRepository
);

router.post("/index-callback",
  handleIndexCallback)
  
module.exports = router;