const passport = require("passport");
const GitHubStrategy = require("passport-github2").Strategy;

const User = require("../models/User");

passport.use(
  new GitHubStrategy(
    {
      clientID:
        process.env.GITHUB_CLIENT_ID,

      clientSecret:
        process.env.GITHUB_CLIENT_SECRET,

      callbackURL:
        process.env.GITHUB_CALLBACK_URL,
    },

    async (
      accessToken,
      refreshToken,
      profile,
      done
    ) => {
      try {
        let user = await User.findOne({
          githubId: profile.id,
        });

        if (!user) {
            console.log(user);
          user = await User.create({
            githubId: profile.id,
            username: profile.username,
            avatar: profile.photos?.[0]?.value,
            email: profile.emails?.[0]?.value || "",
            accessToken,
            tokenVersion : 0,
          });
        } else {
          console.log(user);
          user.accessToken = accessToken;
          await user.save();
        }

        return done(null, user);
      } catch (error) {
        return done(error, null);
      }
    }
  )
);