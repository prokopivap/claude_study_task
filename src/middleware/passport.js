const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const GitHubStrategy = require('passport-github2').Strategy;
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await prisma.user.findUnique({ where: { id } });
    done(null, user);
  } catch (err) {
    done(err);
  }
});

passport.use(new GoogleStrategy(
  {
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: '/auth/google/callback',
  },
  async (_accessToken, _refreshToken, profile, done) => {
    try {
      const user = await prisma.user.upsert({
        where: {
          provider_providerId: {
            provider: 'google',
            providerId: profile.id,
          },
        },
        update: {
          name: profile.displayName,
          email: profile.emails?.[0]?.value ?? null,
        },
        create: {
          provider: 'google',
          providerId: profile.id,
          name: profile.displayName,
          email: profile.emails?.[0]?.value ?? null,
        },
      });
      return done(null, user);
    } catch (err) {
      return done(err);
    }
  }
));

passport.use(new GitHubStrategy(
  {
    clientID: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    callbackURL: '/auth/github/callback',
    scope: ['user:email'],
  },
  async (_accessToken, _refreshToken, profile, done) => {
    try {
      const user = await prisma.user.upsert({
        where: {
          provider_providerId: {
            provider: 'github',
            providerId: String(profile.id),
          },
        },
        update: {
          name: profile.displayName || profile.username,
          email: profile.emails?.[0]?.value ?? null,
        },
        create: {
          provider: 'github',
          providerId: String(profile.id),
          name: profile.displayName || profile.username,
          email: profile.emails?.[0]?.value ?? null,
        },
      });
      return done(null, user);
    } catch (err) {
      return done(err);
    }
  }
));
